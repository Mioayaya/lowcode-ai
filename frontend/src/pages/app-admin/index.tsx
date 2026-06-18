import { useEffect, useState } from "react";
import { Button, Form, Input, Message } from "@arco-design/web-react";
import {
  IconApps,
  IconArrowLeft,
  IconFile,
  IconSettings,
  IconStorage,
} from "@arco-design/web-react/icon";
import { useNavigate, useParams } from "react-router-dom";
import {
  getAppsApi,
  updateAppApi,
  type IAppItemType,
} from "../../shared/api/appForm";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import {
  AppAdminContentMain,
  AppAdminPageDiv,
  AppAdminSidebarAside,
  AppAdminTopbarHeader,
} from "./style";

type AppInfoFormType = {
  name: string;
};

export const AppAdminPage = () => {
  const navigate = useNavigate();
  const params = useParams<{ appId: string }>();
  const auth = useAppSelector(selectAuthState);
  const [app, setApp] = useState<IAppItemType | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<AppInfoFormType>();

  const appId = Number(params.appId);

  const loadApp = async () => {
    if (!auth.accessToken || !Number.isFinite(appId) || appId <= 0) {
      return;
    }

    try {
      const apps = await getAppsApi(auth.accessToken);
      const nextApp = apps.find((item) => item.id === appId) ?? null;
      setApp(nextApp);
      form.setFieldsValue({
        name: nextApp?.name ?? "",
      });
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载应用失败");
    }
  };

  useEffect(() => {
    void loadApp();
  }, [auth.accessToken, appId]);

  const handleSaveApp = async (values: AppInfoFormType) => {
    if (!auth.accessToken) {
      return;
    }

    setSaving(true);
    try {
      const nextApp = await updateAppApi(auth.accessToken, appId, {
        name: values.name,
      });
      setApp(nextApp);
      form.setFieldsValue({
        name: nextApp.name,
      });
      Message.success("保存成功");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppAdminPageDiv>
      <AppAdminTopbarHeader>
        <div>
          <span>
            <IconSettings />
          </span>
          <strong>{app?.name ?? "应用后台"}</strong>
        </div>
        <Button
          type="secondary"
          icon={<IconArrowLeft />}
          onClick={() => navigate(`/apps/${appId}`)}
        >
          返回应用
        </Button>
      </AppAdminTopbarHeader>

      <div className="app-admin-layout">
        <AppAdminSidebarAside>
          <button type="button" data-active="true">
            <IconFile />
            <span>表单</span>
          </button>
          <button type="button">
            <IconApps />
            <span>目录</span>
          </button>
          <button type="button">
            <IconStorage />
            <span>数据源</span>
          </button>
        </AppAdminSidebarAside>

        <AppAdminContentMain>
          <div>
            <div className="app-admin-content__header">
              <strong>基础信息</strong>
              <span>修改当前应用展示给用户看的基础配置。</span>
            </div>
            <Form<AppInfoFormType>
              form={form}
              layout="vertical"
              onSubmit={handleSaveApp}
            >
              <Form.Item
                field="name"
                label="应用名称"
                rules={[{ required: true, message: "应用名称为必填项" }]}
              >
                <Input placeholder="请输入应用名称" />
              </Form.Item>
              <Button
                type="primary"
                loading={saving}
                onClick={() => form.submit()}
              >
                保存
              </Button>
            </Form>
          </div>
        </AppAdminContentMain>
      </div>
    </AppAdminPageDiv>
  );
};
