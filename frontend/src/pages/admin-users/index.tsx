import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Drawer,
  Dropdown,
  Form,
  Input,
  Menu,
  Message,
  Modal,
  Select,
  Table,
  Tag,
} from "@arco-design/web-react";
import type { FormProps, TableColumnProps } from "@arco-design/web-react";
import { useNavigate } from "react-router-dom";
import {
  assignAdminUserRolesApi,
  createAdminUserApi,
  deleteAdminUserApi,
  listAdminRolesApi,
  listAdminUsersApi,
  resetAdminUserPasswordApi,
  type IAdminRoleType,
  type IAdminUserType,
} from "../../shared/api/admin";
import { MioAdminPageHeader } from "../../components/admin-page-header";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout, selectAuthState } from "../../store/slices/authSlice";
import {
  AdminUsersDrawerSection,
  AdminUsersPageDiv,
  AdminUsersPanelSection,
  AdminUsersSummaryDiv,
} from "./style";

type UserFormType = {
  username: string;
  displayName: string;
  email: string;
  phone?: string;
  status?: string;
};

type AddRoleFormType = {
  roleId: number;
};

const isUnauthorizedApiError = (error: unknown) => {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 401
  );
};

const codeSummary = (codes: string[] | undefined) => {
  return codes && codes.length > 0 ? codes.join(", ") : "-";
};

export const AdminUsersPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector(selectAuthState);
  const [users, setUsers] = useState<IAdminUserType[]>([]);
  const [roles, setRoles] = useState<IAdminRoleType[]>([]);
  const [selectedUser, setSelectedUser] = useState<IAdminUserType | null>(null);
  const [loading, setLoading] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [addRoleVisible, setAddRoleVisible] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const roleByCode = useMemo(
    () => new Map(roles.map((item) => [item.code, item])),
    [roles],
  );

  const selectedUserRoles = useMemo(() => {
    return (selectedUser?.roles ?? []).flatMap((code) => {
      const role = roleByCode.get(code);
      return role ? [role] : [];
    });
  }, [roleByCode, selectedUser]);

  const availableRoles = useMemo(() => {
    const selectedCodes = new Set(selectedUser?.roles ?? []);
    return roles.filter((item) => !selectedCodes.has(item.code));
  }, [roles, selectedUser]);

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
      const [userResult, roleResult] = await Promise.all([
        listAdminUsersApi(auth.accessToken),
        listAdminRolesApi(auth.accessToken),
      ]);

      setUsers(userResult);
      setRoles(roleResult);
      setSelectedUser((current) => {
        if (!current) {
          return null;
        }

        return userResult.find((item) => item.id === current.id) ?? null;
      });
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u52a0\u8f7d\u7528\u6237\u5931\u8d25",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [auth.accessToken, handleAuthError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const userColumns = useMemo<TableColumnProps<IAdminUserType>[]>(
    () => [
      {
        title: "Username",
        dataIndex: "username",
        width: 180,
      },
      {
        title: "Display name",
        dataIndex: "displayName",
        width: 180,
      },
      {
        title: "Email",
        dataIndex: "email",
        width: 240,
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
        title: "Roles",
        dataIndex: "roles",
        render: (_, record) => (
          <AdminUsersSummaryDiv title={codeSummary(record.roles)}>
            {codeSummary(record.roles)}
          </AdminUsersSummaryDiv>
        ),
      },
      {
        title: "Actions",
        width: 96,
        render: (_, record) => (
          <Dropdown
            trigger="click"
            droplist={
              <Menu
                onClickMenuItem={(key) => {
                  if (key === "delete") {
                    handleConfirmDeleteUser(record);
                  }
                  if (key === "reset-password") {
                    handleConfirmResetPassword(record);
                  }
                }}
              >
                <Menu.Item key="delete">{"\u5220\u9664"}</Menu.Item>
                <Menu.Item key="reset-password">{"\u91cd\u7f6e\u5bc6\u7801"}</Menu.Item>
              </Menu>
            }
          >
            <Button
              size="small"
              onClick={(event) => event.stopPropagation()}
            >
              &#8942;
            </Button>
          </Dropdown>
        ),
      },
    ],
    [],
  );

  const handleCreateUser: FormProps<UserFormType>["onSubmit"] = async (values) => {
    if (!auth.accessToken) {
      return;
    }

    try {
      await createAdminUserApi(auth.accessToken, {
        username: values.username,
        displayName: values.displayName,
        email: values.email,
        phone: values.phone,
        status: values.status || "active",
      });
      Message.success("\u7528\u6237\u5df2\u521b\u5efa");
      setCreateVisible(false);
      await loadData();
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u521b\u5efa\u7528\u6237\u5931\u8d25",
        );
      }
    }
  };

  const handleDeleteUser = async (user: IAdminUserType) => {
    if (!auth.accessToken) {
      return;
    }

    try {
      await deleteAdminUserApi(auth.accessToken, user.id);
      Message.success("\u7528\u6237\u5df2\u5220\u9664");
      if (selectedUser?.id === user.id) {
        setSelectedUser(null);
      }
      await loadData();
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u5220\u9664\u7528\u6237\u5931\u8d25",
        );
      }
    }
  };

  const handleConfirmDeleteUser = (user: IAdminUserType) => {
    Modal.confirm({
      title: "\u5220\u9664\u7528\u6237",
      content: "\u786e\u8ba4\u5220\u9664\u8be5\u7528\u6237\uff1f",
      onOk: () => handleDeleteUser(user),
    });
  };

  const handleConfirmResetPassword = (user: IAdminUserType) => {
    Modal.confirm({
      title: "\u91cd\u7f6e\u5bc6\u7801",
      content:
        "\u786e\u8ba4\u5c06\u8be5\u7528\u6237\u5bc6\u7801\u91cd\u7f6e\u4e3a\u7cfb\u7edf\u9ed8\u8ba4\u5bc6\u7801\uff1f",
      onOk: () => handleResetPassword(user),
    });
  };

  const handleResetPassword = async (user: IAdminUserType) => {
    if (!auth.accessToken) {
      return;
    }

    try {
      await resetAdminUserPasswordApi(auth.accessToken, user.id);
      Message.success("\u5bc6\u7801\u5df2\u91cd\u7f6e");
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u91cd\u7f6e\u5bc6\u7801\u5931\u8d25",
        );
      }
    }
  };

  const handleAddRole: FormProps<AddRoleFormType>["onSubmit"] = async (values) => {
    if (!auth.accessToken || !selectedUser) {
      return;
    }

    const currentRoleIds = selectedUserRoles.map((item) => item.id);
    const roleIds = Array.from(new Set([...currentRoleIds, values.roleId]));

    try {
      await assignAdminUserRolesApi(auth.accessToken, selectedUser.id, roleIds);
      Message.success("\u89d2\u8272\u5df2\u6dfb\u52a0");
      setAddRoleVisible(false);
      await loadData();
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u6dfb\u52a0\u89d2\u8272\u5931\u8d25",
        );
      }
    }
  };

  const handleRemoveRole = async (role: IAdminRoleType) => {
    if (!auth.accessToken || !selectedUser) {
      return;
    }

    const roleIds = selectedUserRoles
      .filter((item) => item.id !== role.id)
      .map((item) => item.id);

    try {
      await assignAdminUserRolesApi(auth.accessToken, selectedUser.id, roleIds);
      Message.success("\u89d2\u8272\u5df2\u79fb\u9664");
      await loadData();
    } catch (error) {
      if (!handleAuthError(error)) {
        Message.error(
          error instanceof Error
            ? error.message
            : "\u79fb\u9664\u89d2\u8272\u5931\u8d25",
        );
      }
    }
  };

  const handleConfirmRemoveRole = (role: IAdminRoleType) => {
    Modal.confirm({
      title: "\u79fb\u9664\u89d2\u8272",
      content: "\u786e\u8ba4\u4ece\u5f53\u524d\u7528\u6237\u4e2d\u79fb\u9664\u8be5\u89d2\u8272\uff1f",
      onOk: () => handleRemoveRole(role),
    });
  };

  const roleColumns = useMemo<TableColumnProps<IAdminRoleType>[]>(
    () => [
      {
        title: "Name",
        dataIndex: "name",
      },
      {
        title: "Code",
        dataIndex: "code",
      },
      {
        title: "Actions",
        width: 96,
        render: (_, record) => (
          <Button
            size="small"
            status="danger"
            onClick={() => handleConfirmRemoveRole(record)}
          >
            {"\u79fb\u9664"}
          </Button>
        ),
      },
    ],
    [selectedUserRoles],
  );

  return (
    <AdminUsersPageDiv>
      <MioAdminPageHeader
        eyebrow="User Management"
        title={"\u7528\u6237\u7ba1\u7406"}
        actions={
          <Button type="primary" onClick={() => setCreateVisible(true)}>
            {"\u65b0\u5efa"}
          </Button>
        }
      />

      <AdminUsersPanelSection>
        <Table
          rowKey="id"
          columns={userColumns}
          data={users}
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
          onRow={(record) => ({ onClick: () => setSelectedUser(record) })}
        />
      </AdminUsersPanelSection>

      <Modal
        title={"\u65b0\u5efa\u7528\u6237"}
        visible={createVisible}
        footer={null}
        onCancel={() => setCreateVisible(false)}
      >
        <Form<UserFormType> layout="vertical" onSubmit={handleCreateUser}>
          <Form.Item field="username" label="Username" rules={[{ required: true }]}>
            <Input placeholder="username" />
          </Form.Item>
          <Form.Item
            field="displayName"
            label="Display name"
            rules={[{ required: true }]}
          >
            <Input placeholder="display name" />
          </Form.Item>
          <Form.Item
            field="email"
            label="Email"
            rules={[{ required: true }, { type: "email" }]}
          >
            <Input placeholder="name@example.com" />
          </Form.Item>
          <Form.Item field="phone" label="Phone">
            <Input placeholder="phone" />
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
        title={"\u7528\u6237\u8be6\u60c5"}
        visible={Boolean(selectedUser)}
        width={560}
        footer={null}
        onCancel={() => setSelectedUser(null)}
      >
        {selectedUser ? (
          <AdminUsersDrawerSection>
            <dl>
              <dt>ID</dt>
              <dd>{selectedUser.id}</dd>
              <dt>Username</dt>
              <dd>{selectedUser.username}</dd>
              <dt>Display name</dt>
              <dd>{selectedUser.displayName}</dd>
              <dt>Email</dt>
              <dd>{selectedUser.email || "-"}</dd>
              <dt>Phone</dt>
              <dd>{selectedUser.phone || "-"}</dd>
              <dt>Status</dt>
              <dd>{selectedUser.status}</dd>
            </dl>

            <header>
              <h2>{"\u89d2\u8272\u5217\u8868"}</h2>
              <Button size="small" onClick={() => setAddRoleVisible(true)}>
                {"\u65b0\u589e"}
              </Button>
            </header>

            <Table
              rowKey="code"
              columns={roleColumns}
              data={selectedUserRoles}
              pagination={false}
            />
          </AdminUsersDrawerSection>
        ) : null}
      </Drawer>

      <Modal
        title={"\u6dfb\u52a0\u89d2\u8272"}
        visible={addRoleVisible}
        footer={null}
        onCancel={() => setAddRoleVisible(false)}
      >
        <Form<AddRoleFormType> layout="vertical" onSubmit={handleAddRole}>
          <Form.Item field="roleId" label="Role" rules={[{ required: true }]}>
            <Select placeholder={"\u8bf7\u9009\u62e9\u89d2\u8272"} showSearch>
              {availableRoles.map((item) => (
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
    </AdminUsersPageDiv>
  );
};
