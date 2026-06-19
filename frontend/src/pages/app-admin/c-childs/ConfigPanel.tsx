import {
  Button,
  Form,
  Input,
  Space,
  Table,
  Tabs,
  Tag,
  Tooltip,
} from "@arco-design/web-react";
import {
  IconApps,
  IconEdit,
  IconEye,
  IconFile,
  IconLayout,
  IconPlus,
  IconRefresh,
  IconShareExternal,
} from "@arco-design/web-react/icon";
import type { TableColumnProps } from "@arco-design/web-react";
import type { DragEvent, ReactNode } from "react";
import type {
  FormLayoutType,
  IFormLayoutItemType,
} from "../../../shared/api/appForm";
import { AppAdminConfigMain } from "../style";
import { adminModules, configTabs } from "./constants";
import type { AdminModuleKeyType, FormConfigPanelProps } from "./types";
import { formatTime } from "./utils";

type ConfigPanelProps = FormConfigPanelProps & {
  activeModule: AdminModuleKeyType;
};

type LayoutRoleOptionType = {
  type: FormLayoutType;
  label: string;
  icon: ReactNode;
};

const layoutRoleOptions: LayoutRoleOptionType[] = [
  { type: "default", label: "默认", icon: <IconLayout /> },
  { type: "view", label: "查看", icon: <IconEye /> },
  { type: "new", label: "新建", icon: <IconPlus /> },
  { type: "edit", label: "编辑", icon: <IconEdit /> },
];

const getLayoutRoleTags = (layout: IFormLayoutItemType) => {
  const roles = [
    layout.isDefault ? "默认" : null,
    layout.isView ? "查看" : null,
    layout.isCreate ? "新建" : null,
    layout.isEdit ? "编辑" : null,
  ].filter((role): role is string => Boolean(role));

  return roles.length > 0 ? roles : ["普通"];
};

const hasLayoutRole = (layout: IFormLayoutItemType, role: FormLayoutType) => {
  switch (role) {
    case "default":
      return layout.isDefault;
    case "view":
      return layout.isView;
    case "new":
      return layout.isCreate;
    case "edit":
      return layout.isEdit;
    default:
      return false;
  }
};

export const ConfigPanel = ({
  activeConfigTab,
  activeDIYTableId,
  activeForm,
  activeModule,
  detailTables,
  fieldColumns,
  fields,
  formSaving,
  infoForm,
  layoutActionKey,
  layoutCreating,
  layouts,
  layoutsLoading,
  mainDIYTable,
  setActiveConfigTab,
  setActiveDIYTableId,
  submitInfoForm,
  openBatchModal,
  openCreateFieldModal,
  openDetailModal,
  onCreateLayout,
  onInitializeLayout,
  onOpenLayoutDesigner,
  onReorderFields,
  onSaveFormInfo,
  onSetLayoutRole,
}: ConfigPanelProps) => {
  const layoutColumns: TableColumnProps<IFormLayoutItemType>[] = [
    {
      title: "布局名称",
      dataIndex: "name",
      width: 220,
      render: (_, layout) => (
        <Button
          type="text"
          size="small"
          icon={<IconShareExternal />}
          onClick={() => onOpenLayoutDesigner(layout)}
        >
          {layout.name}
        </Button>
      ),
    },
    {
      title: "角色",
      dataIndex: "roles",
      width: 220,
      render: (_, layout) => (
        <Space size={6} wrap>
          {getLayoutRoleTags(layout).map((role) => (
            <Tag key={role} color={role === "普通" ? "gray" : "arcoblue"}>
              {role}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "初始化",
      dataIndex: "isInitialized",
      width: 120,
      render: (_, layout) => (
        <Tag color={layout.isInitialized ? "green" : "orangered"}>
          {layout.isInitialized ? "已初始化" : "未初始化"}
        </Tag>
      ),
    },
    {
      title: "更新时间",
      dataIndex: "updatedAt",
      width: 190,
      render: (value) => formatTime(String(value)),
    },
    {
      title: "操作",
      dataIndex: "actions",
      width: 420,
      fixed: "right",
      render: (_, layout) => (
        <Space size={8} wrap>
          <Button
            size="mini"
            icon={<IconRefresh />}
            loading={layoutActionKey === `initialize-${layout.id}`}
            disabled={layout.isInitialized}
            onClick={() => onInitializeLayout(layout)}
          >
            初始化
          </Button>
          {layoutRoleOptions.map((role) => (
            <Tooltip key={role.type} content={`设为${role.label}布局`}>
              <Button
                size="mini"
                icon={role.icon}
                type={hasLayoutRole(layout, role.type) ? "primary" : "secondary"}
                loading={layoutActionKey === `${role.type}-${layout.id}`}
                onClick={() => onSetLayoutRole(layout, role.type)}
              >
                {role.label}
              </Button>
            </Tooltip>
          ))}
        </Space>
      ),
    },
  ];

  if (activeModule !== "forms") {
    return (
      <AppAdminConfigMain data-mode="single">
        <section className="app-admin-config__empty">
          <IconApps />
          <strong>{adminModules.find((item) => item.key === activeModule)?.label}</strong>
          <span>该模块的管理页面后续接入。</span>
        </section>
      </AppAdminConfigMain>
    );
  }

  return (
    <AppAdminConfigMain>
      <Tabs
        activeTab={activeConfigTab}
        onChange={(key) => setActiveConfigTab(key as typeof activeConfigTab)}
      >
        {configTabs.map((item) => (
          <Tabs.TabPane key={item.key} title={item.label} />
        ))}
      </Tabs>

      {activeForm ? (
        <section>
          <div className="app-admin-config__title">
            <div>
              <strong>{activeForm.name}</strong>
              <span>{activeForm.formKey}</span>
            </div>
            {activeConfigTab === "info" ? (
              <Button type="primary" loading={formSaving} onClick={submitInfoForm}>
                保存
              </Button>
            ) : activeConfigTab === "fields" ? (
              <div className="app-admin-config__actions">
                <Button onClick={openBatchModal}>批量新增/编辑</Button>
                <Button icon={<IconPlus />} onClick={openDetailModal}>
                  新增明细表
                </Button>
                <Button type="primary" icon={<IconPlus />} onClick={openCreateFieldModal}>
                  新增字段
                </Button>
              </div>
            ) : activeConfigTab === "layout" ? (
              <Button
                type="primary"
                icon={<IconPlus />}
                loading={layoutCreating}
                onClick={onCreateLayout}
              >
                新建布局
              </Button>
            ) : null}
          </div>

          {activeConfigTab === "info" ? (
            <Form
              className="app-admin-info-form"
              form={infoForm}
              layout="vertical"
              onSubmit={onSaveFormInfo}
            >
              <Form.Item
                field="name"
                label="表名称"
                rules={[{ required: true, message: "请输入表名称" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item field="description" label="描述">
                <Input.TextArea autoSize={{ minRows: 3, maxRows: 6 }} />
              </Form.Item>
              <Form.Item label="Key">
                <Input value={activeForm.formKey} disabled />
              </Form.Item>
              <Form.Item label="数据库 Key">
                <Input value={activeForm.dbKey} disabled />
              </Form.Item>
            </Form>
          ) : activeConfigTab === "fields" ? (
            <div className="app-admin-fields">
              <div className="app-admin-fields__tabs">
                {mainDIYTable ? (
                  <button
                    type="button"
                    data-active={activeDIYTableId === mainDIYTable.id ? "true" : "false"}
                    onClick={() => setActiveDIYTableId(mainDIYTable.id)}
                  >
                    主表
                  </button>
                ) : null}
                {detailTables.map((table) => (
                  <button
                    key={table.id}
                    type="button"
                    data-active={activeDIYTableId === table.id ? "true" : "false"}
                    onClick={() => setActiveDIYTableId(table.id)}
                  >
                    {table.name}
                  </button>
                ))}
              </div>

              <div className="app-admin-field-table">
                <Table
                  rowKey="id"
                  columns={fieldColumns}
                  data={fields}
                  pagination={{
                    sizeCanChange: true,
                    showTotal: true,
                    pageSize: 10,
                  }}
                  onRow={(record) => ({
                    draggable: true,
                    onDragStart: (event: DragEvent<HTMLElement>) => {
                      event.dataTransfer.setData("text/plain", String(record.id));
                      event.dataTransfer.effectAllowed = "move";
                    },
                    onDragOver: (event: DragEvent<HTMLElement>) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    },
                    onDrop: (event: DragEvent<HTMLElement>) => {
                      event.preventDefault();
                      const draggedFieldId = Number(
                        event.dataTransfer.getData("text/plain"),
                      );
                      if (Number.isFinite(draggedFieldId) && draggedFieldId > 0) {
                        onReorderFields(draggedFieldId, record.id);
                      }
                    },
                  })}
                  tableLayoutFixed
                  scroll={{ x: 1220 }}
                />
              </div>
            </div>
          ) : activeConfigTab === "layout" ? (
            <div className="app-admin-layouts">
              <div className="app-admin-layouts__toolbar">
                <span>{layouts.length} 个布局</span>
              </div>
              <div className="app-admin-field-table">
                <Table
                  rowKey="id"
                  columns={layoutColumns}
                  data={layouts}
                  loading={layoutsLoading}
                  pagination={false}
                  tableLayoutFixed
                  scroll={{ x: 1180 }}
                />
              </div>
            </div>
          ) : (
            <div className="app-admin-config__empty">
              <IconFile />
              <strong>{configTabs.find((item) => item.key === activeConfigTab)?.label}</strong>
              <span>当前先完成页面骨架，后续接入具体配置能力。</span>
            </div>
          )}
        </section>
      ) : (
        <section className="app-admin-config__empty">
          <IconFile />
          <strong>暂无表单</strong>
          <span>在左侧表单列表中新建表单后，这里会展示信息、字段、布局和视图配置。</span>
        </section>
      )}
    </AppAdminConfigMain>
  );
};
