import { Button, Form, Input, Table, Tabs } from "@arco-design/web-react";
import { IconApps, IconFile, IconPlus } from "@arco-design/web-react/icon";
import type { DragEvent } from "react";
import { AppAdminConfigMain } from "../style";
import { adminModules, configTabs } from "./constants";
import type { AdminModuleKeyType, FormConfigPanelProps } from "./types";

type ConfigPanelProps = FormConfigPanelProps & {
  activeModule: AdminModuleKeyType;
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
  mainDIYTable,
  setActiveConfigTab,
  setActiveDIYTableId,
  submitInfoForm,
  openBatchModal,
  openCreateFieldModal,
  openDetailModal,
  onReorderFields,
  onSaveFormInfo,
}: ConfigPanelProps) => {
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
          <span>在左侧表列表中新建表单后，这里会展示信息、字段、布局和视图配置。</span>
        </section>
      )}
    </AppAdminConfigMain>
  );
};
