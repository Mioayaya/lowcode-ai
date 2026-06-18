import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Dropdown,
  Form,
  Input,
  Menu,
  Message,
  Modal,
  Switch,
} from "@arco-design/web-react";
import {
  IconApps,
  IconDown,
  IconDragDotVertical,
  IconFolder,
  IconMore,
  IconPlus,
} from "@arco-design/web-react/icon";
import { MioAdminPageHeader } from "../../components/admin-page-header";
import {
  MioSortableDropZone,
  MioSortableItem,
  MioSortableTree,
  type MioSortableDragItemType,
} from "../../components/sortable-tree";
import {
  createAppApi,
  createAppFolderApi,
  getAppWorkspaceApi,
  reorderAppFoldersApi,
  reorderAppsApi,
  updateAppApi,
  type IAppFolderItemType,
  type IAppItemType,
  type IAppWorkspaceType,
} from "../../shared/api/appForm";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import {
  AdminAppCardArticle,
  AdminAppFolderSection,
  AdminAppGridSection,
  AdminAppListSection,
  AdminEmptyStateDiv,
  AdminPageDiv,
} from "./style";

type CreateAppFormType = {
  name: string;
  icon?: string;
  isPublished?: boolean;
};

type CreateFolderFormType = {
  name: string;
};

type EditAppFormType = {
  name: string;
};

type CreateModeType = "app" | "folder";

const requiredNameRule = { required: true, message: "名称为必填项" };
const sortableAppType = "MIO_SORTABLE_APP";
const sortableFolderType = "MIO_SORTABLE_APP_FOLDER";

const stopActionEvent = (event: {
  stopPropagation?: () => void;
  preventDefault?: () => void;
}) => {
  event.stopPropagation?.();
};

const cloneWorkspace = (workspace: IAppWorkspaceType): IAppWorkspaceType => ({
  folders: workspace.folders.map((folder) => ({
    ...folder,
    apps: [...folder.apps],
  })),
  unfiledApps: [...workspace.unfiledApps],
});

const collectAppOrder = (workspace: IAppWorkspaceType) => {
  const items: Array<{ id: number; folderId?: number | null }> = [];

  workspace.unfiledApps.forEach((app) => {
    items.push({
      id: app.id,
      folderId: null,
    });
  });

  workspace.folders.forEach((folder) => {
    folder.apps.forEach((app) => {
      items.push({
        id: app.id,
        folderId: folder.id,
      });
    });
  });

  return items;
};

const removeAppFromWorkspace = (workspace: IAppWorkspaceType, appID: number) => {
  const next = cloneWorkspace(workspace);
  let movedApp: IAppItemType | null = null;

  const unfiledIndex = next.unfiledApps.findIndex((app) => app.id === appID);
  if (unfiledIndex >= 0) {
    movedApp = next.unfiledApps[unfiledIndex];
    next.unfiledApps.splice(unfiledIndex, 1);
    return { workspace: next, app: movedApp };
  }

  for (const folder of next.folders) {
    const appIndex = folder.apps.findIndex((app) => app.id === appID);
    if (appIndex >= 0) {
      movedApp = folder.apps[appIndex];
      folder.apps.splice(appIndex, 1);
      return { workspace: next, app: movedApp };
    }
  }

  return { workspace: next, app: movedApp };
};

const insertAppIntoWorkspace = (
  workspace: IAppWorkspaceType,
  app: IAppItemType,
  folderID: number | null,
  beforeAppID?: number,
  position: "before" | "after" = "before",
) => {
  const insertIntoList = (items: IAppItemType[], nextApp: IAppItemType) => {
    if (!beforeAppID) {
      items.push(nextApp);
      return;
    }

    const targetIndex = items.findIndex((item) => item.id === beforeAppID);
    if (targetIndex < 0) {
      items.push(nextApp);
      return;
    }
    items.splice(position === "after" ? targetIndex + 1 : targetIndex, 0, nextApp);
  };

  if (folderID === null) {
    insertIntoList(workspace.unfiledApps, {
      ...app,
      folderId: undefined,
    });
    return workspace;
  }

  const folder = workspace.folders.find((item) => item.id === folderID);
  if (!folder) {
    insertIntoList(workspace.unfiledApps, {
      ...app,
      folderId: undefined,
    });
    return workspace;
  }

  insertIntoList(folder.apps, {
    ...app,
    folderId: folderID,
  });
  return workspace;
};

const getFolderOrder = (workspace: IAppWorkspaceType) =>
  workspace.folders.map((folder) => folder.id);

const moveFolderInWorkspace = (
  workspace: IAppWorkspaceType,
  folderID: number,
  beforeFolderID?: number,
  position: "before" | "after" = "before",
) => {
  const next = cloneWorkspace(workspace);
  const sourceIndex = next.folders.findIndex((folder) => folder.id === folderID);
  if (sourceIndex < 0 || folderID === beforeFolderID) {
    return next;
  }

  const [folder] = next.folders.splice(sourceIndex, 1);
  if (!beforeFolderID) {
    next.folders.push(folder);
    return next;
  }

  const targetIndex = next.folders.findIndex((item) => item.id === beforeFolderID);
  if (targetIndex < 0) {
    next.folders.push(folder);
    return next;
  }
  next.folders.splice(position === "after" ? targetIndex + 1 : targetIndex, 0, folder);
  return next;
};

export const AdminPage = () => {
  const auth = useAppSelector(selectAuthState);
  const [workspace, setWorkspace] = useState<IAppWorkspaceType>({
    folders: [],
    unfiledApps: [],
  });
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState<CreateModeType>("app");
  const [modalVisible, setModalVisible] = useState(false);
  const [editAppVisible, setEditAppVisible] = useState(false);
  const [editingApp, setEditingApp] = useState<IAppItemType | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [folderNameInvalid, setFolderNameInvalid] = useState(false);
  const [selectedFolderID, setSelectedFolderID] = useState<number | null>(null);
  const [appForm] = Form.useForm<CreateAppFormType>();
  const [folderForm] = Form.useForm<CreateFolderFormType>();
  const [editAppForm] = Form.useForm<EditAppFormType>();

  const token = auth.accessToken;

  const totalApps = useMemo(() => {
    return (
      workspace.unfiledApps.length +
      workspace.folders.reduce((sum, folder) => sum + folder.apps.length, 0)
    );
  }, [workspace]);

  const loadWorkspace = async () => {
    if (!token) {
      return;
    }

    setLoading(true);
    try {
      const result = await getAppWorkspaceApi(token);
      setWorkspace(result);
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载应用失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [token]);

  const openCreateAppModal = (folderID: number | null = null) => {
    setSelectedFolderID(folderID);
    setModalMode("app");
    appForm.resetFields();
    appForm.setFieldsValue({
      isPublished: false,
    });
    setModalVisible(true);
  };

  const openCreateFolderModal = () => {
    setSelectedFolderID(null);
    setModalMode("folder");
    folderForm.resetFields();
    setFolderNameInvalid(false);
    setModalVisible(true);
  };

  const openEditAppModal = (app: IAppItemType) => {
    setEditingApp(app);
    editAppForm.setFieldsValue({
      name: app.name,
    });
    setEditAppVisible(true);
  };

  const handleCreateApp = async (values: CreateAppFormType) => {
    if (!token) {
      return;
    }

    setSubmitting(true);
    try {
      await createAppApi(token, {
        name: values.name,
        icon: values.icon,
        isPublished: values.isPublished ?? false,
        folderId: selectedFolderID,
      });
      Message.success("提交成功");
      setModalVisible(false);
      await loadWorkspace();
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建应用失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFolder = async (values: CreateFolderFormType) => {
    if (!token) {
      return;
    }

    setSubmitting(true);
    try {
      await createAppFolderApi(token, values.name);
      Message.success("提交成功");
      setFolderNameInvalid(false);
      setModalVisible(false);
      await loadWorkspace();
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建文件夹失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateApp = async (values: EditAppFormType) => {
    if (!token || !editingApp) {
      return;
    }

    setSubmitting(true);
    try {
      await updateAppApi(token, editingApp.id, {
        name: values.name,
      });
      Message.success("保存成功");
      setEditAppVisible(false);
      setEditingApp(null);
      await loadWorkspace();
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setSubmitting(false);
    }
  };

  const persistAppOrder = async (nextWorkspace: IAppWorkspaceType) => {
    if (!token) {
      return;
    }

    try {
      await reorderAppsApi(token, collectAppOrder(nextWorkspace));
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "排序保存失败");
      await loadWorkspace();
    }
  };

  const persistFolderOrder = async (nextWorkspace: IAppWorkspaceType) => {
    if (!token) {
      return;
    }

    try {
      await reorderAppFoldersApi(token, getFolderOrder(nextWorkspace));
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "文件夹排序保存失败");
      await loadWorkspace();
    }
  };

  const handleDropApp = (
    item: MioSortableDragItemType,
    folderID: number | null,
    beforeAppID?: number,
    position: "before" | "after" = "before",
  ) => {
    if (item.containerId === folderID && item.id === beforeAppID) {
      return;
    }

    setWorkspace((current) => {
      const removed = removeAppFromWorkspace(current, item.id);
      if (!removed.app) {
        return current;
      }
      const next = insertAppIntoWorkspace(
        removed.workspace,
        removed.app,
        folderID,
        beforeAppID,
        position,
      );
      void persistAppOrder(next);
      return next;
    });
  };

  const handleDropFolder = (
    item: MioSortableDragItemType,
    beforeFolderID?: number,
    position: "before" | "after" = "before",
  ) => {
    if (item.id === beforeFolderID) {
      return;
    }

    setWorkspace((current) => {
      const next = moveFolderInWorkspace(
        current,
        item.id,
        beforeFolderID,
        position,
      );
      void persistFolderOrder(next);
      return next;
    });
  };

  const handleMoveAppToFolder = (appID: number, folderID: number | null) => {
    setWorkspace((current) => {
      const removed = removeAppFromWorkspace(current, appID);
      if (!removed.app) {
        return current;
      }
      const next = insertAppIntoWorkspace(removed.workspace, removed.app, folderID);
      void persistAppOrder(next);
      return next;
    });
    Message.success("移动成功");
  };

  const openAppWindow = (appID: number) => {
    window.open(`/apps/${appID}`, "_blank", "noopener,noreferrer");
  };

  const renderAppCard = (app: IAppItemType, folderID: number | null) => (
    <div key={app.id}>
      <MioSortableItem
        id={app.id}
        containerId={folderID}
        itemType={sortableAppType}
        onDropBefore={(item, targetID, position) =>
          handleDropApp(item, folderID, targetID, position)
        }
      >
        <AdminAppCardArticle
          role="button"
          tabIndex={0}
          onClick={() => openAppWindow(app.id)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openAppWindow(app.id);
            }
          }}
        >
          <span className="admin-app-card__drag">
            <IconDragDotVertical />
          </span>
          <span className="admin-app-card__icon">
            <IconApps />
          </span>
          <span className="admin-app-card__body">
            <strong>{app.name}</strong>
            <small>{app.isPublished ? "已发布" : "未发布"}</small>
          </span>
          <Dropdown
            trigger="click"
            position="br"
            droplist={
              <Menu>
                <Menu.SubMenu key="move" title="移入文件夹" selectable={false}>
                  <Menu.Item
                    key="move-unfiled"
                    disabled={folderID === null}
                    onClick={(event) => {
                      stopActionEvent(event);
                      handleMoveAppToFolder(app.id, null);
                    }}
                  >
                    未分组应用
                  </Menu.Item>
                  {workspace.folders.map((folder) => (
                    <Menu.Item
                      key={`move-${folder.id}`}
                      disabled={folderID === folder.id}
                      onClick={(event) => {
                        stopActionEvent(event);
                        handleMoveAppToFolder(app.id, folder.id);
                      }}
                    >
                      {folder.name}
                    </Menu.Item>
                  ))}
                </Menu.SubMenu>
                <Menu.Item
                  key="edit"
                  onClick={(event) => {
                    stopActionEvent(event);
                    openEditAppModal(app);
                  }}
                >
                  编辑
                </Menu.Item>
              </Menu>
            }
          >
            <span
              className="admin-app-card__actions"
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => event.stopPropagation()}
            >
              <Button
                className="admin-app-card__more"
                size="mini"
                type="text"
                icon={<IconMore />}
              />
            </span>
          </Dropdown>
        </AdminAppCardArticle>
      </MioSortableItem>
    </div>
  );

  const renderFolder = (folder: IAppFolderItemType) => (
    <MioSortableItem
      key={folder.id}
      id={folder.id}
      containerId={null}
      itemType={sortableFolderType}
      onDropBefore={(item, targetID, position) =>
        handleDropFolder(item, targetID, position)
      }
    >
      <AdminAppFolderSection>
        <div className="admin-app-folder__header">
          <div>
            <span className="admin-app-folder__drag">
              <IconDragDotVertical />
            </span>
            <IconFolder />
            <strong>{folder.name}</strong>
            <span>{folder.apps.length}</span>
          </div>
          <Button
            size="mini"
            type="text"
            icon={<IconPlus />}
            onClick={() => openCreateAppModal(folder.id)}
          />
        </div>
        <MioSortableDropZone
          containerId={folder.id}
          itemType={sortableAppType}
          isEmpty={folder.apps.length === 0}
          onDropItem={handleDropApp}
        >
          {folder.apps.length === 0 ? (
            <span>拖入应用</span>
          ) : (
            <AdminAppGridSection>
              {folder.apps.map((app) => renderAppCard(app, folder.id))}
            </AdminAppGridSection>
          )}
        </MioSortableDropZone>
      </AdminAppFolderSection>
    </MioSortableItem>
  );

  return (
    <AdminPageDiv>
      <MioAdminPageHeader
        eyebrow="Application Builder"
        title="所有应用"
        actions={
          <Dropdown
            position="br"
            droplist={
              <Menu>
                <Menu.Item key="app" onClick={() => openCreateAppModal()}>
                  新增应用
                </Menu.Item>
                <Menu.Item key="folder" onClick={openCreateFolderModal}>
                  新增文件夹
                </Menu.Item>
              </Menu>
            }
          >
            <Button type="primary" icon={<IconPlus />}>
              新增
              <IconDown />
            </Button>
          </Dropdown>
        }
      />

      <AdminAppListSection aria-busy={loading}>
        <MioSortableTree>
          <AdminAppFolderSection>
            <div className="admin-app-folder__header">
              <div>
                <IconApps />
                <strong>未分组应用</strong>
                <span>{workspace.unfiledApps.length}</span>
              </div>
              <Button
                size="mini"
                type="text"
                icon={<IconPlus />}
                onClick={() => openCreateAppModal()}
              />
            </div>
            <MioSortableDropZone
              containerId={null}
              itemType={sortableAppType}
              isEmpty={workspace.unfiledApps.length === 0}
              onDropItem={handleDropApp}
            >
              {workspace.unfiledApps.length === 0 ? (
                <span>暂无未分组应用</span>
              ) : (
                <AdminAppGridSection>
                  {workspace.unfiledApps.map((app) => renderAppCard(app, null))}
                </AdminAppGridSection>
              )}
            </MioSortableDropZone>
          </AdminAppFolderSection>

          {workspace.folders.map(renderFolder)}
        </MioSortableTree>

        {!loading && totalApps === 0 && workspace.folders.length === 0 ? (
          <AdminEmptyStateDiv>
            <IconApps />
            <strong>还没有应用</strong>
            <span>从右上角新增应用或文件夹开始。</span>
          </AdminEmptyStateDiv>
        ) : null}
      </AdminAppListSection>

      <Modal
        title={modalMode === "app" ? "新增应用" : "新增文件夹"}
        visible={modalVisible}
        confirmLoading={submitting}
        onCancel={() => setModalVisible(false)}
        onOk={() => {
          if (modalMode === "app") {
            void appForm
              .validate()
              .then((values) => handleCreateApp(values))
              .catch(() => undefined);
            return;
          }
          setFolderNameInvalid(false);
          void folderForm
            .validate()
            .then((values) => handleCreateFolder(values))
            .catch(() => {
              setFolderNameInvalid(true);
              window.setTimeout(() => setFolderNameInvalid(false), 1200);
            });
        }}
      >
        {modalMode === "app" ? (
          <Form<CreateAppFormType>
            form={appForm}
            layout="vertical"
          >
            <Form.Item
              field="name"
              label="应用名称"
              rules={[requiredNameRule]}
            >
              <Input placeholder="例如：采购管理" />
            </Form.Item>
            <Form.Item field="icon" label="图标">
              <Input placeholder="例如：IconApps" />
            </Form.Item>
            <Form.Item
              field="isPublished"
              label="是否发布"
              triggerPropName="checked"
              initialValue={false}
            >
              <Switch />
            </Form.Item>
          </Form>
        ) : (
          <Form<CreateFolderFormType>
            form={folderForm}
            layout="vertical"
          >
            <Form.Item
              className={folderNameInvalid ? "admin-folder-name-field--invalid" : undefined}
              field="name"
              label="文件夹名称"
              validateStatus={folderNameInvalid ? "error" : undefined}
              help={folderNameInvalid ? "名称为必填项" : undefined}
              rules={[requiredNameRule]}
            >
              <Input placeholder="例如：业务应用" />
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Modal
        title="编辑应用"
        visible={editAppVisible}
        confirmLoading={submitting}
        onCancel={() => {
          setEditAppVisible(false);
          setEditingApp(null);
        }}
        onOk={() => {
          void editAppForm
            .validate()
            .then((values) => handleUpdateApp(values))
            .catch(() => undefined);
        }}
      >
        <Form<EditAppFormType> form={editAppForm} layout="vertical">
          <Form.Item
            field="name"
            label="应用名称"
            rules={[requiredNameRule]}
          >
            <Input placeholder="请输入应用名称" />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageDiv>
  );
};
