import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, DragEvent } from "react";
import { Button, Form, Input, Message, Modal, Select } from "@arco-design/web-react";
import {
  IconApps,
  IconDragDotVertical,
  IconEdit,
  IconFolder,
  IconPlus,
  IconSettings,
} from "@arco-design/web-react/icon";
import { useNavigate, useParams } from "react-router-dom";
import {
  createAppDirectoryApi,
  getAppDirectoriesApi,
  getAppFormsApi,
  getAppsApi,
  moveAppDirectoryApi,
  type IAppDirectoryItemType,
  type IAppItemType,
  type IFormItemType,
} from "../../shared/api/appForm";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import {
  AppRuntimeContentMain,
  AppRuntimeDirectoryButton,
  AppRuntimeDirectoryItemDiv,
  AppRuntimeDirectoryListAside,
  AppRuntimePageDiv,
  AppRuntimeSidebarDropDiv,
  AppRuntimeTopbarHeader,
} from "./style";

type CreateDirectoryFormType = {
  name: string;
  formId?: number;
};

type DirectoryLevelStyleType = CSSProperties & {
  "--level": number;
};

const directoryDragType = "application/x-mio-directory";

const findDirectory = (
  items: IAppDirectoryItemType[],
  directoryId: number | null,
): IAppDirectoryItemType | null => {
  if (directoryId === null) {
    return null;
  }

  for (const item of items) {
    if (item.id === directoryId) {
      return item;
    }
    const found = findDirectory(item.children, directoryId);
    if (found) {
      return found;
    }
  }

  return null;
};

export const AppRuntimePage = () => {
  const navigate = useNavigate();
  const params = useParams<{ appId: string }>();
  const auth = useAppSelector(selectAuthState);
  const [app, setApp] = useState<IAppItemType | null>(null);
  const [directories, setDirectories] = useState<IAppDirectoryItemType[]>([]);
  const [forms, setForms] = useState<IFormItemType[]>([]);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<number | null>(null);
  const [createParentId, setCreateParentId] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<CreateDirectoryFormType>();

  const token = auth.accessToken;
  const appId = Number(params.appId);

  const selectedDirectory = useMemo(() => {
    return findDirectory(directories, selectedDirectoryId);
  }, [directories, selectedDirectoryId]);

  const selectedForm = useMemo(() => {
    if (!selectedDirectory?.formId) {
      return null;
    }
    return forms.find((item) => item.id === selectedDirectory.formId) ?? null;
  }, [forms, selectedDirectory]);

  const loadPage = async () => {
    if (!token || !Number.isFinite(appId) || appId <= 0) {
      return;
    }

    try {
      const [appsResult, directoryResult, formResult] = await Promise.all([
        getAppsApi(token),
        getAppDirectoriesApi(token, appId),
        getAppFormsApi(token, appId),
      ]);
      setApp(appsResult.find((item) => item.id === appId) ?? null);
      setDirectories(directoryResult);
      setForms(formResult);
      if (!selectedDirectoryId && directoryResult[0]) {
        setSelectedDirectoryId(directoryResult[0].id);
      }
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载应用失败");
    }
  };

  useEffect(() => {
    void loadPage();
  }, [token, appId]);

  const openCreateDirectoryModal = (parentId: number | null = null) => {
    setCreateParentId(parentId);
    form.resetFields();
    setModalVisible(true);
  };

  const handleCreateDirectory = async (values: CreateDirectoryFormType) => {
    if (!token) {
      return;
    }

    setSubmitting(true);
    try {
      const directory = await createAppDirectoryApi(token, appId, {
        name: values.name,
        parentId: createParentId,
        formId: values.formId ?? null,
      });
      Message.success("提交成功");
      setModalVisible(false);
      setSelectedDirectoryId(directory.id);
      await loadPage();
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建目录失败");
    } finally {
      setSubmitting(false);
    }
  };

  const moveDirectory = async (directoryId: number, parentId: number | null) => {
    if (!token || directoryId === parentId) {
      return;
    }

    try {
      await moveAppDirectoryApi(token, directoryId, parentId);
      Message.success("移动成功");
      await loadPage();
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "移动目录失败");
    }
  };

  const getDraggedDirectoryId = (event: DragEvent) => {
    const value = event.dataTransfer.getData(directoryDragType);
    const directoryId = Number(value);
    return Number.isFinite(directoryId) && directoryId > 0 ? directoryId : null;
  };

  const renderDirectory = (directory: IAppDirectoryItemType, level = 0) => (
    <AppRuntimeDirectoryItemDiv
      key={directory.id}
      style={{ "--level": level } as DirectoryLevelStyleType}
    >
      <AppRuntimeDirectoryButton
        type="button"
        data-active={selectedDirectoryId === directory.id ? "true" : "false"}
        draggable
        onClick={() => setSelectedDirectoryId(directory.id)}
        onDragStart={(event) => {
          event.dataTransfer.setData(directoryDragType, String(directory.id));
          event.dataTransfer.effectAllowed = "move";
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        }}
        onDrop={(event) => {
          event.preventDefault();
          const directoryId = getDraggedDirectoryId(event);
          if (directoryId) {
            void moveDirectory(directoryId, directory.id);
          }
        }}
      >
        <IconDragDotVertical className="app-runtime-directory__drag" />
        <IconFolder />
        <span>{directory.name}</span>
        <button
          type="button"
          title="添加新目录"
          onClick={(event) => {
            event.stopPropagation();
            openCreateDirectoryModal(directory.id);
          }}
        >
          <IconPlus />
        </button>
        <button
          type="button"
          title="编辑目录"
          onClick={(event) => {
            event.stopPropagation();
            Message.info("编辑目录功能待实现");
          }}
        >
          <IconEdit />
        </button>
      </AppRuntimeDirectoryButton>
      {directory.children.map((child) => renderDirectory(child, level + 1))}
    </AppRuntimeDirectoryItemDiv>
  );

  return (
    <AppRuntimePageDiv>
      <AppRuntimeTopbarHeader>
        <div>
          <span>
            <IconApps />
          </span>
          <strong>{app?.name ?? "应用"}</strong>
        </div>
        <Button
          type="primary"
          icon={<IconSettings />}
          onClick={() => navigate(`/apps/${appId}/admin`)}
        >
          进入后台
        </Button>
      </AppRuntimeTopbarHeader>

      <div className="app-runtime-layout">
        <AppRuntimeDirectoryListAside>
          <div className="app-runtime-sidebar__header">
            <strong>目录</strong>
            <Button
              size="mini"
              type="primary"
              icon={<IconPlus />}
              onClick={() => openCreateDirectoryModal()}
            >
              创建目录
            </Button>
          </div>
          <AppRuntimeSidebarDropDiv
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }}
            onDrop={(event) => {
              event.preventDefault();
              const directoryId = getDraggedDirectoryId(event);
              if (directoryId) {
                void moveDirectory(directoryId, null);
              }
            }}
          >
            {directories.length === 0 ? (
              <span>暂无目录</span>
            ) : (
              directories.map((directory) => renderDirectory(directory))
            )}
          </AppRuntimeSidebarDropDiv>
        </AppRuntimeDirectoryListAside>

        <AppRuntimeContentMain>
          {selectedDirectory ? (
            <>
              <div className="app-runtime-content__title">
                <span>
                  <IconFolder />
                </span>
                <div>
                  <strong>{selectedDirectory.name}</strong>
                  <small>
                    {selectedForm ? `表单视图：${selectedForm.name}` : "未配置表单视图"}
                  </small>
                </div>
              </div>
              <section>
                <h2>目录视图配置</h2>
                <p>这里将渲染该目录配置对应的表单视图。</p>
              </section>
            </>
          ) : (
            <section className="app-runtime-content__empty">
              <IconFolder />
              <strong>请选择目录</strong>
              <span>选择左侧目录后，右侧会展示目录绑定的视图配置。</span>
            </section>
          )}
        </AppRuntimeContentMain>
      </div>

      <Modal
        title="添加目录"
        visible={modalVisible}
        confirmLoading={submitting}
        onCancel={() => setModalVisible(false)}
        onOk={() => {
          void form
            .validate()
            .then((values) => handleCreateDirectory(values))
            .catch(() => undefined);
        }}
      >
        <Form<CreateDirectoryFormType> form={form} layout="vertical">
          <Form.Item
            field="name"
            label="目录名称"
            rules={[{ required: true, message: "目录名称为必填项" }]}
          >
            <Input placeholder="例如：客户列表" />
          </Form.Item>
          <Form.Item field="formId" label="表单视图">
            <Select placeholder="暂可选择表单，视图配置后续接入" allowClear>
              {forms.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </AppRuntimePageDiv>
  );
};
