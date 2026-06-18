import { useCallback, useEffect, useMemo, useState } from "react";
import { Message, Table, Tag } from "@arco-design/web-react";
import type { TableColumnProps } from "@arco-design/web-react";
import { useNavigate } from "react-router-dom";
import {
  listAdminPermissionsApi,
  type IAdminPermissionType,
} from "../../shared/api/admin";
import { MioAdminPageHeader } from "../../components/admin-page-header";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout, selectAuthState } from "../../store/slices/authSlice";
import {
  AdminPermissionsPageDiv,
  AdminPermissionsPanelSection,
  AdminPermissionsResizeHandleSpan,
  AdminPermissionsTitleSpan,
} from "./style";

type PermissionColumnKeyType = "code" | "name" | "status";

const minColumnWidth = 120;
const defaultColumnWidths: Record<PermissionColumnKeyType, number> = {
  code: 360,
  name: 260,
  status: 160,
};

const isUnauthorizedApiError = (error: unknown) => {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 401
  );
};

export const AdminPermissionsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector(selectAuthState);
  const [permissions, setPermissions] = useState<IAdminPermissionType[]>([]);
  const [loading, setLoading] = useState(false);
  const [columnWidths, setColumnWidths] = useState(defaultColumnWidths);

  const createResizeTitle = useCallback(
    (label: string, key: PermissionColumnKeyType) => (
      <AdminPermissionsTitleSpan>
        <span>{label}</span>
        <AdminPermissionsResizeHandleSpan
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${label} column`}
          onMouseDown={(event) => {
            event.preventDefault();
            event.stopPropagation();

            const startX = event.clientX;
            const startWidth = columnWidths[key];

            const handleMouseMove = (moveEvent: MouseEvent) => {
              const nextWidth = Math.max(
                minColumnWidth,
                startWidth + moveEvent.clientX - startX,
              );

              setColumnWidths((current) => ({
                ...current,
                [key]: nextWidth,
              }));
            };

            const handleMouseUp = () => {
              window.removeEventListener("mousemove", handleMouseMove);
              window.removeEventListener("mouseup", handleMouseUp);
              document.body.style.cursor = "";
              document.body.style.userSelect = "";
            };

            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
          }}
        />
      </AdminPermissionsTitleSpan>
    ),
    [columnWidths],
  );

  const columns = useMemo<TableColumnProps<IAdminPermissionType>[]>(
    () => [
      {
        title: createResizeTitle("Code", "code"),
        dataIndex: "code",
        width: columnWidths.code,
      },
      {
        title: createResizeTitle("Name", "name"),
        dataIndex: "name",
        width: columnWidths.name,
      },
      {
        title: createResizeTitle("Status", "status"),
        dataIndex: "status",
        width: columnWidths.status,
        render: (status) => (
          <Tag color={status === "active" ? "green" : "gray"}>{status}</Tag>
        ),
      },
    ],
    [columnWidths, createResizeTitle],
  );

  useEffect(() => {
    if (!auth.accessToken) {
      return;
    }

    let ignore = false;
    setLoading(true);

    void listAdminPermissionsApi(auth.accessToken)
      .then((result) => {
        if (!ignore) {
          setPermissions(result);
        }
      })
      .catch((error) => {
        if (ignore) {
          return;
        }

        if (isUnauthorizedApiError(error)) {
          dispatch(logout());
          navigate("/login", { replace: true });
          return;
        }

        Message.error(
          error instanceof Error
            ? error.message
            : "\u52a0\u8f7d\u6743\u9650\u5931\u8d25",
        );
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [auth.accessToken, dispatch, navigate]);

  return (
    <AdminPermissionsPageDiv>
      <MioAdminPageHeader
        eyebrow="Permission Management"
        title={"\u6743\u9650\u7ba1\u7406"}
      />

      <AdminPermissionsPanelSection>
        <Table
          rowKey="code"
          columns={columns}
          data={permissions}
          loading={loading}
          pagination={false}
          tableLayoutFixed
          scroll={{ x: Object.values(columnWidths).reduce((a, b) => a + b, 0) }}
        />
      </AdminPermissionsPanelSection>
    </AdminPermissionsPageDiv>
  );
};
