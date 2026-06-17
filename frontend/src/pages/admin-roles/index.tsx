import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Drawer,
  Form,
  Input,
  Message,
  Modal,
  Select,
  Table,
  Tag,
} from "@arco-design/web-react";
import type { FormProps, TableColumnProps } from "@arco-design/web-react";
import { useNavigate } from "react-router-dom";
import {
  assignAdminRolePermissionsApi,
  createAdminRoleApi,
  listAdminPermissionsApi,
  listAdminRolesApi,
  type IAdminPermissionType,
  type IAdminRoleType,
} from "../../api/admin";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout, selectAuthState } from "../../store/slices/authSlice";
import {
  AdminRolesDrawerSection,
  AdminRolesHeaderSection,
  AdminRolesPageDiv,
  AdminRolesPanelSection,
  AdminRolesPermissionSummaryDiv,
  AdminRolesToolbarSection,
} from "./style";

type RoleFormType = {
  code: string;
  name: string;
  description?: string;
  status?: string;
};

type AddPermissionFormType = {
  permissionId: number;
};

function isUnauthorizedApiError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 401
  );
}

function permissionSummary(codes: string[] | undefined) {
  return codes && codes.length > 0 ? codes.join(", ") : "-";
}

export function AdminRolesPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector(selectAuthState);
  const [roles, setRoles] = useState<IAdminRoleType[]>([]);
  const [permissions, setPermissions] = useState<IAdminPermissionType[]>([]);
  const [selectedRole, setSelectedRole] = useState<IAdminRoleType | null>(null);
  const [loading, setLoading] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [addPermissionVisible, setAddPermissionVisible] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const permissionByCode = useMemo(
    () => new Map(permissions.map((item) => [item.code, item])),
    [permissions],
  );

  const selectedRolePermissions = useMemo(() => {
    return (selectedRole?.permissions ?? []).flatMap((code) => {
      const permission = permissionByCode.get(code);
      return permission ? [permission] : [];
    });
  }, [permissionByCode, selectedRole]);

  const availablePermissions = useMemo(() => {
    const selectedCodes = new Set(selectedRole?.permissions ?? []);
    return permissions.filter((item) => !selectedCodes.has(item.code));
  }, [permissions, selectedRole]);

  const handleAuthError = useCallback(
    (error: unknown) => {
      if (isUnauthorizedApiError(error)) {
        dispatch(logout());
        navigate("/login", { replace: true });
        return true;
      }

      return false;
    },
    [dispatch, navigate],
  );

  const loadData = useCallback(async () => {
    if (!auth.accessToken) {
      return;
    }

    setLoading(true);
    try {
      const [roleResult, permissionResult] = await Promise.all([
        listAdminRolesApi(auth.accessToken),
        listAdminPermissionsApi(auth.accessToken),
      ]);

      setRoles(roleResult);
      setPermissions(permissionResult);
      setSelectedRole((current) => {
        if (!current) {
          return null;
        }

        return roleResult.find((item) => item.id === current.id) ?? null;
      });
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u52a0\u8f7d\u89d2\u8272\u5931\u8d25",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [auth.accessToken, handleAuthError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const roleColumns = useMemo<TableColumnProps<IAdminRoleType>[]>(
    () => [
      {
        title: "Code",
        dataIndex: "code",
        width: 220,
      },
      {
        title: "Name",
        dataIndex: "name",
        width: 180,
      },
      {
        title: "Status",
        dataIndex: "status",
        width: 120,
        render: (status) => (
          <Tag color={status === "active" ? "green" : "gray"}>{status}</Tag>
        ),
      },
      {
        title: "Permissions",
        dataIndex: "permissions",
        render: (_, record) => (
          <AdminRolesPermissionSummaryDiv
            title={permissionSummary(record.permissions)}
          >
            {permissionSummary(record.permissions)}
          </AdminRolesPermissionSummaryDiv>
        ),
      },
    ],
    [],
  );

  const permissionColumns = useMemo<TableColumnProps<IAdminPermissionType>[]>(
    () => [
      {
        title: "Name",
        dataIndex: "name",
      },
      {
        title: "Code",
        dataIndex: "code",
      },
    ],
    [],
  );

  const handleCreateRole: FormProps<RoleFormType>["onSubmit"] = async (values) => {
    if (!auth.accessToken) {
      return;
    }

    try {
      await createAdminRoleApi(auth.accessToken, {
        code: values.code,
        name: values.name,
        description: values.description,
        status: values.status || "active",
      });
      Message.success("\u89d2\u8272\u5df2\u521b\u5efa");
      setCreateVisible(false);
      await loadData();
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u521b\u5efa\u89d2\u8272\u5931\u8d25",
        );
      }
    }
  };

  const handleAddPermission: FormProps<AddPermissionFormType>["onSubmit"] =
    async (values) => {
      if (!auth.accessToken || !selectedRole) {
        return;
      }

      const currentPermissionIds = selectedRolePermissions.map((item) => item.id);
      const permissionIds = Array.from(
        new Set([...currentPermissionIds, values.permissionId]),
      );

      try {
        await assignAdminRolePermissionsApi(
          auth.accessToken,
          selectedRole.id,
          permissionIds,
        );
        Message.success("\u6743\u9650\u5df2\u6dfb\u52a0");
        setAddPermissionVisible(false);
        await loadData();
      } catch (error) {
        if (!handleAuthError(error)) {
          Message.error(
            error instanceof Error
              ? error.message
              : "\u6dfb\u52a0\u6743\u9650\u5931\u8d25",
          );
        }
      }
    };

  return (
    <AdminRolesPageDiv>
      <AdminRolesHeaderSection>
        <div>
          <p>Role Management</p>
          <h1>{"\u89d2\u8272\u7ba1\u7406"}</h1>
        </div>
        <AdminRolesToolbarSection>
          <Button type="primary" onClick={() => setCreateVisible(true)}>
            {"\u65b0\u5efa"}
          </Button>
        </AdminRolesToolbarSection>
      </AdminRolesHeaderSection>

      <AdminRolesPanelSection>
        <Table
          rowKey="id"
          columns={roleColumns}
          data={roles}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            sizeCanChange: true,
            showTotal: true,
            onChange: (current) => {
              setPagination((value) => ({ ...value, current }));
            },
            onPageSizeChange: (pageSize) => {
              setPagination({ current: 1, pageSize });
            },
          }}
          onRow={(record) => ({ onClick: () => setSelectedRole(record) })}
        />
      </AdminRolesPanelSection>

      <Modal
        title={"\u65b0\u5efa\u89d2\u8272"}
        visible={createVisible}
        footer={null}
        onCancel={() => setCreateVisible(false)}
      >
        <Form<RoleFormType> layout="vertical" onSubmit={handleCreateRole}>
          <Form.Item field="code" label="Code" rules={[{ required: true }]}>
            <Input placeholder="role_code" />
          </Form.Item>
          <Form.Item field="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder={"\u89d2\u8272\u540d\u79f0"} />
          </Form.Item>
          <Form.Item field="description" label="Description">
            <Input.TextArea placeholder={"\u89d2\u8272\u8bf4\u660e"} />
          </Form.Item>
          <Form.Item field="status" label="Status" initialValue="active">
            <Select>
              <Select.Option value="active">active</Select.Option>
              <Select.Option value="disabled">disabled</Select.Option>
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" long>
            {"\u521b\u5efa"}
          </Button>
        </Form>
      </Modal>

      <Drawer
        title={"\u89d2\u8272\u8be6\u60c5"}
        visible={Boolean(selectedRole)}
        width={560}
        footer={null}
        onCancel={() => setSelectedRole(null)}
      >
        {selectedRole ? (
          <AdminRolesDrawerSection>
            <dl>
              <dt>Code</dt>
              <dd>{selectedRole.code}</dd>
              <dt>Name</dt>
              <dd>{selectedRole.name}</dd>
              <dt>Status</dt>
              <dd>{selectedRole.status}</dd>
              <dt>Description</dt>
              <dd>{selectedRole.description || "-"}</dd>
            </dl>

            <header>
              <h2>{"\u6743\u9650\u5217\u8868"}</h2>
              <Button size="small" onClick={() => setAddPermissionVisible(true)}>
                {"\u65b0\u589e"}
              </Button>
            </header>

            <Table
              rowKey="code"
              columns={permissionColumns}
              data={selectedRolePermissions}
              pagination={false}
            />
          </AdminRolesDrawerSection>
        ) : null}
      </Drawer>

      <Modal
        title={"\u6dfb\u52a0\u6743\u9650"}
        visible={addPermissionVisible}
        footer={null}
        onCancel={() => setAddPermissionVisible(false)}
      >
        <Form<AddPermissionFormType>
          layout="vertical"
          onSubmit={handleAddPermission}
        >
          <Form.Item
            field="permissionId"
            label="Permission"
            rules={[{ required: true }]}
          >
            <Select placeholder={"\u8bf7\u9009\u62e9\u6743\u9650"} showSearch>
              {availablePermissions.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name} - {item.code}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" long>
            {"\u6dfb\u52a0"}
          </Button>
        </Form>
      </Modal>
    </AdminRolesPageDiv>
  );
}
