import {
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Table,
  Tabs,
} from "@arco-design/web-react";
import { IconPlus } from "@arco-design/web-react/icon";
import type { TableColumnProps } from "@arco-design/web-react";
import type { Dispatch, SetStateAction } from "react";
import { fieldTypes } from "./constants";
import type { IFormFieldItemType } from "../../../shared/api/appForm";
import { fieldLayoutTabs } from "./constants";
import type {
  BatchFieldRowType,
  CreateFieldValuesType,
  CreateFormValuesType,
  DetailTableValuesType,
  FieldPropertyValuesType,
  GroupFormValuesType,
} from "./types";

type AppAdminModalsProps = {
  batchColumns: TableColumnProps<BatchFieldRowType>[];
  batchModalVisible: boolean;
  batchRows: BatchFieldRowType[];
  batchSaving: boolean;
  createForm: ReturnType<typeof Form.useForm<CreateFormValuesType>>[0];
  detailCreating: boolean;
  detailForm: ReturnType<typeof Form.useForm<DetailTableValuesType>>[0];
  detailModalVisible: boolean;
  editingGroupId: string | null;
  fieldCreating: boolean;
  fieldForm: ReturnType<typeof Form.useForm<CreateFieldValuesType>>[0];
  fieldModalVisible: boolean;
  fieldPropertyForm: ReturnType<typeof Form.useForm<FieldPropertyValuesType>>[0];
  formCreating: boolean;
  formModalVisible: boolean;
  groupForm: ReturnType<typeof Form.useForm<GroupFormValuesType>>[0];
  groupModalVisible: boolean;
  groupSaving: boolean;
  propertyModalVisible: boolean;
  propertySaving: boolean;
  selectedField: IFormFieldItemType | null;
  setBatchModalVisible: (visible: boolean) => void;
  setBatchRows: Dispatch<SetStateAction<BatchFieldRowType[]>>;
  setDetailModalVisible: (visible: boolean) => void;
  setFieldModalVisible: (visible: boolean) => void;
  setPropertyModalVisible: (visible: boolean) => void;
  setFormModalVisible: (visible: boolean) => void;
  setGroupModalVisible: (visible: boolean) => void;
  onCreateDetailTable: (values: DetailTableValuesType) => void;
  onCreateField: (values: CreateFieldValuesType) => void;
  onCreateForm: (values: CreateFormValuesType) => void;
  onSaveBatchFields: () => void;
  onSaveFieldProperties: (values: FieldPropertyValuesType) => void;
  onSaveGroup: (values: GroupFormValuesType) => void;
};

export const AppAdminModals = ({
  batchColumns,
  batchModalVisible,
  batchRows,
  batchSaving,
  createForm,
  detailCreating,
  detailForm,
  detailModalVisible,
  editingGroupId,
  fieldCreating,
  fieldForm,
  fieldModalVisible,
  fieldPropertyForm,
  formCreating,
  formModalVisible,
  groupForm,
  groupModalVisible,
  groupSaving,
  propertyModalVisible,
  propertySaving,
  selectedField,
  setBatchModalVisible,
  setBatchRows,
  setDetailModalVisible,
  setFieldModalVisible,
  setPropertyModalVisible,
  setFormModalVisible,
  setGroupModalVisible,
  onCreateDetailTable,
  onCreateField,
  onCreateForm,
  onSaveBatchFields,
  onSaveFieldProperties,
  onSaveGroup,
}: AppAdminModalsProps) => (
  <>
    <Modal
      title={editingGroupId ? "编辑分组" : "新建分组"}
      visible={groupModalVisible}
      confirmLoading={groupSaving}
      onCancel={() => setGroupModalVisible(false)}
      onOk={() => {
        void groupForm
          .validate()
          .then((values) => onSaveGroup(values))
          .catch(() => undefined);
      }}
    >
      <Form form={groupForm} layout="vertical">
        <Form.Item
          field="name"
          label="分组名称"
          rules={[{ required: true, message: "请输入分组名称" }]}
        >
          <Input placeholder="例如：客户管理" />
        </Form.Item>
      </Form>
    </Modal>

    <Modal
      title={selectedField ? `编辑字段属性：${selectedField.name}` : "编辑字段属性"}
      visible={propertyModalVisible}
      confirmLoading={propertySaving}
      style={{ width: 720 }}
      onCancel={() => setPropertyModalVisible(false)}
      onOk={() => {
        void fieldPropertyForm
          .validate()
          .then((values) => onSaveFieldProperties(values))
          .catch(() => undefined);
      }}
    >
      <Form form={fieldPropertyForm} layout="vertical">
        <Form.Item
          field="name"
          label="字段名称"
          rules={[{ required: true, message: "请输入字段名称" }]}
        >
          <Input placeholder="字段名称" />
        </Form.Item>
        <Tabs>
          {fieldLayoutTabs.map((layout) => (
            <Tabs.TabPane key={layout.key} title={layout.label}>
              <div className="app-admin-field-props">
                <Form.Item
                  field={`layoutProps.${layout.key}.sortOrder`}
                  label="排序"
                  rules={[{ required: true, message: "请输入排序" }]}
                >
                  <InputNumber min={1} precision={0} />
                </Form.Item>
                <Form.Item
                  field={`layoutProps.${layout.key}.visible`}
                  triggerPropName="checked"
                >
                  <Checkbox>查看</Checkbox>
                </Form.Item>
                <Form.Item
                  field={`layoutProps.${layout.key}.editable`}
                  triggerPropName="checked"
                >
                  <Checkbox>编辑</Checkbox>
                </Form.Item>
                <Form.Item
                  field={`layoutProps.${layout.key}.required`}
                  triggerPropName="checked"
                >
                  <Checkbox>必填</Checkbox>
                </Form.Item>
              </div>
            </Tabs.TabPane>
          ))}
        </Tabs>
      </Form>
    </Modal>

    <Modal
      title="新建表单"
      visible={formModalVisible}
      confirmLoading={formCreating}
      onCancel={() => setFormModalVisible(false)}
      onOk={() => {
        void createForm
          .validate()
          .then((values) => onCreateForm(values))
          .catch(() => undefined);
      }}
    >
      <Form form={createForm} layout="vertical">
        <Form.Item
          field="name"
          label="表名称"
          rules={[{ required: true, message: "请输入表名称" }]}
        >
          <Input placeholder="例如：客户档案" />
        </Form.Item>
        <Form.Item
          field="key"
          label="Key"
          rules={[{ required: true, message: "请输入 Key" }]}
        >
          <Input addBefore="diy_" placeholder="customer_profile" />
        </Form.Item>
        <Form.Item field="description" label="描述">
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} />
        </Form.Item>
      </Form>
    </Modal>

    <Modal
      title="新增字段"
      visible={fieldModalVisible}
      confirmLoading={fieldCreating}
      onCancel={() => setFieldModalVisible(false)}
      onOk={() => {
        void fieldForm
          .validate()
          .then((values) => onCreateField(values))
          .catch(() => undefined);
      }}
    >
      <Form form={fieldForm} layout="vertical">
        <Form.Item
          field="name"
          label="字段名称"
          rules={[{ required: true, message: "请输入字段名称" }]}
        >
          <Input placeholder="例如：客户名称" />
        </Form.Item>
        <Form.Item
          field="key"
          label="Key / 数据库 Key"
          rules={[{ required: true, message: "请输入字段 Key" }]}
        >
          <Input placeholder="customer_name" />
        </Form.Item>
        <Form.Item
          field="type"
          label="类型"
          rules={[{ required: true, message: "请选择字段类型" }]}
        >
          <Select options={fieldTypes} />
        </Form.Item>
        <Form.Item field="isRequired" triggerPropName="checked">
          <Checkbox>必填</Checkbox>
        </Form.Item>
      </Form>
    </Modal>

    <Modal
      title="新建明细表"
      visible={detailModalVisible}
      confirmLoading={detailCreating}
      onCancel={() => setDetailModalVisible(false)}
      onOk={() => {
        void detailForm
          .validate()
          .then((values) => onCreateDetailTable(values))
          .catch(() => undefined);
      }}
    >
      <Form form={detailForm} layout="vertical">
        <Form.Item
          field="name"
          label="明细表名称"
          rules={[{ required: true, message: "请输入明细表名称" }]}
        >
          <Input placeholder="例如：明细表 1" />
        </Form.Item>
        <Form.Item
          field="key"
          label="Key"
          rules={[{ required: true, message: "请输入明细表 Key" }]}
        >
          <Input addBefore="diy_" placeholder="detail_1" />
        </Form.Item>
      </Form>
    </Modal>

    <Modal
      title="批量新增/编辑字段"
      visible={batchModalVisible}
      confirmLoading={batchSaving}
      style={{ width: 820 }}
      onCancel={() => setBatchModalVisible(false)}
      onOk={onSaveBatchFields}
    >
      <div className="app-admin-batch-modal">
        <div className="app-admin-batch-modal__toolbar">
          <span>已存在字段仅可编辑名称；新增字段需要填写名称、Key 和类型。</span>
          <Button
            size="small"
            icon={<IconPlus />}
            onClick={() =>
              setBatchRows((currentRows) => [
                ...currentRows,
                {
                  rowKey: `new-${Date.now()}-${currentRows.length}`,
                  name: "",
                  key: "",
                  type: "text",
                  isRequired: false,
                },
              ])
            }
          >
            新增行
          </Button>
        </div>
        <Table
          rowKey="rowKey"
          columns={batchColumns}
          data={batchRows}
          pagination={false}
          tableLayoutFixed
          scroll={{ x: 610 }}
        />
      </div>
    </Modal>
  </>
);
