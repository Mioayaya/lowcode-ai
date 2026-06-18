import { useEffect, useState } from "react";
import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import {
  listSystemSettingsApi,
  updateSystemSettingApi,
} from "../../shared/api/admin";
import { MioAdminPageHeader } from "../../components/admin-page-header";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import {
  AdminSettingsPageDiv,
  AdminSettingsPanelSection,
} from "./style";

const defaultPasswordSettingKey = "auth.default_user_password";

type SettingsFormType = {
  defaultUserPassword: string;
};

export const AdminSettingsPage = () => {
  const auth = useAppSelector(selectAuthState);
  const [loading, setLoading] = useState(false);
  const [defaultUserPassword, setDefaultUserPassword] = useState("");

  useEffect(() => {
    if (!auth.accessToken) {
      return;
    }

    let ignore = false;
    void listSystemSettingsApi(auth.accessToken)
      .then((result) => {
        if (ignore) {
          return;
        }
        const setting = result.find((item) => item.key === defaultPasswordSettingKey);
        setDefaultUserPassword(setting?.value ?? "password123");
      })
      .catch((error) => {
        if (!ignore) {
          Message.error(
            error instanceof Error
              ? error.message
              : "\u52a0\u8f7d\u8bbe\u7f6e\u5931\u8d25",
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, [auth.accessToken]);

  const handleSubmit: FormProps<SettingsFormType>["onSubmit"] = async (values) => {
    if (!auth.accessToken) {
      return;
    }

    setLoading(true);
    try {
      await updateSystemSettingApi(
        auth.accessToken,
        defaultPasswordSettingKey,
        values.defaultUserPassword,
      );
      setDefaultUserPassword(values.defaultUserPassword);
      Message.success("\u7cfb\u7edf\u8bbe\u7f6e\u5df2\u4fdd\u5b58");
    } catch (error) {
      Message.error(
        error instanceof Error ? error.message : "\u4fdd\u5b58\u5931\u8d25",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminSettingsPageDiv>
      <MioAdminPageHeader
        eyebrow="System Settings"
        title={"\u7cfb\u7edf\u8bbe\u7f6e"}
      />

      <AdminSettingsPanelSection>
        <Form<SettingsFormType>
          key={defaultUserPassword}
          layout="vertical"
          initialValues={{ defaultUserPassword }}
          onSubmit={handleSubmit}
        >
          <Form.Item
            field="defaultUserPassword"
            label="Default user password"
            rules={[{ required: true }]}
          >
            <Input.Password placeholder="password123" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {"\u4fdd\u5b58"}
          </Button>
        </Form>
      </AdminSettingsPanelSection>
    </AdminSettingsPageDiv>
  );
};
