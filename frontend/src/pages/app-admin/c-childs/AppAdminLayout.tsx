import type { Dispatch, SetStateAction } from "react";
import type { FormInstance, TableColumnProps } from "@arco-design/web-react";
import type {
  IAppItemType,
  IDIYTableItemType,
  IFormFieldItemType,
  IFormItemType,
  IFormLayoutItemType,
  FormLayoutType,
} from "../../../shared/api/appForm";
import { AppAdminPageDiv, AppAdminWorkspaceSection } from "../style";
import { AdminTopbar } from "./AdminTopbar";
import { AppAdminModals } from "./AppAdminModals";
import { ConfigPanel } from "./ConfigPanel";
import { FormList } from "./FormList";
import { GroupList } from "./GroupList";
import type {
  AdminModuleKeyType,
  BatchFieldRowType,
  CreateFieldValuesType,
  CreateFormValuesType,
  DetailTableValuesType,
  FieldPropertyValuesType,
  FormConfigTabKeyType,
  FormGroupViewType,
  FormInfoValuesType,
  GroupFormValuesType,
} from "./types";

type AppAdminLayoutProps = {
  activeConfigTab: FormConfigTabKeyType;
  activeDIYTableId: number | null;
  activeForm: IFormItemType | null;
  activeFormId: number | null;
  activeGroupId: string;
  activeModule: AdminModuleKeyType;
  app: IAppItemType | null;
  appId: number;
  batchColumns: TableColumnProps<BatchFieldRowType>[];
  batchModalVisible: boolean;
  batchRows: BatchFieldRowType[];
  batchSaving: boolean;
  createForm: FormInstance<CreateFormValuesType>;
  detailCreating: boolean;
  detailForm: FormInstance<DetailTableValuesType>;
  detailModalVisible: boolean;
  detailTables: IDIYTableItemType[];
  editingGroupId: string | null;
  fieldColumns: TableColumnProps<IFormFieldItemType>[];
  fieldCreating: boolean;
  fieldForm: FormInstance<CreateFieldValuesType>;
  fieldModalVisible: boolean;
  fieldPropertyForm: FormInstance<FieldPropertyValuesType>;
  fields: IFormFieldItemType[];
  formCreating: boolean;
  formModalVisible: boolean;
  formSaving: boolean;
  groupForm: FormInstance<GroupFormValuesType>;
  groupModalVisible: boolean;
  groupSaving: boolean;
  groups: FormGroupViewType[];
  infoForm: FormInstance<FormInfoValuesType>;
  layoutActionKey: string | null;
  layoutCreating: boolean;
  layouts: IFormLayoutItemType[];
  layoutsLoading: boolean;
  mainDIYTable: IDIYTableItemType | null;
  propertyModalVisible: boolean;
  propertySaving: boolean;
  selectedField: IFormFieldItemType | null;
  setActiveConfigTab: (tab: FormConfigTabKeyType) => void;
  setActiveDIYTableId: (tableId: number) => void;
  setActiveFormId: (formId: number | null) => void;
  setActiveGroupId: (groupId: string) => void;
  setActiveModule: (module: AdminModuleKeyType) => void;
  setBatchModalVisible: (visible: boolean) => void;
  setBatchRows: Dispatch<SetStateAction<BatchFieldRowType[]>>;
  setDetailModalVisible: (visible: boolean) => void;
  setEditingGroupId: (groupId: string | null) => void;
  setFieldModalVisible: (visible: boolean) => void;
  setPropertyModalVisible: (visible: boolean) => void;
  setFormModalVisible: (visible: boolean) => void;
  setGroupModalVisible: (visible: boolean) => void;
  visibleForms: IFormItemType[];
  navigateBack: () => void;
  onCreateDetailTable: (values: DetailTableValuesType) => void;
  onCreateField: (values: CreateFieldValuesType) => void;
  onCreateForm: (values: CreateFormValuesType) => void;
  onCreateLayout: () => void;
  onInitializeLayout: (layout: IFormLayoutItemType) => void;
  onOpenLayoutDesigner: (layout: IFormLayoutItemType) => void;
  onMoveForm: (formId: number, groupId: number | null) => void;
  onReorderGroups: (draggedGroupId: string, targetGroupId: string) => void;
  onReorderFields: (draggedFieldId: number, targetFieldId: number) => void;
  onSaveBatchFields: () => void;
  onSaveFieldProperties: (values: FieldPropertyValuesType) => void;
  onSaveFormInfo: (values: FormInfoValuesType) => void;
  onSaveGroup: (values: GroupFormValuesType) => void;
  onSetLayoutRole: (layout: IFormLayoutItemType, layoutType: FormLayoutType) => void;
  openBatchModal: () => void;
  openCreateFieldModal: () => void;
  openDetailModal: () => void;
};

export const AppAdminLayout = (props: AppAdminLayoutProps) => (
  <AppAdminPageDiv>
    <AdminTopbar
      app={props.app}
      activeModule={props.activeModule}
      onBack={props.navigateBack}
      onModuleChange={props.setActiveModule}
    />

    {props.activeModule === "forms" ? (
      <AppAdminWorkspaceSection>
        <GroupList
          activeGroupId={props.activeGroupId}
          groups={props.groups}
          onCreateGroup={() => {
            props.setEditingGroupId(null);
            props.groupForm.resetFields();
            props.setGroupModalVisible(true);
          }}
          onEditGroup={(group) => {
            if (group.backendId === null) return;
            props.setEditingGroupId(group.id);
            props.groupForm.setFieldsValue({ name: group.name });
            props.setGroupModalVisible(true);
          }}
          onMoveForm={props.onMoveForm}
          onReorderGroups={props.onReorderGroups}
          onSelectGroup={props.setActiveGroupId}
        />
        <FormList
          activeFormId={props.activeFormId}
          forms={props.visibleForms}
          groups={props.groups}
          onCreateForm={() => {
            props.createForm.resetFields();
            props.setFormModalVisible(true);
          }}
          onMoveForm={props.onMoveForm}
          onSelectForm={(formId) => {
            props.setActiveFormId(formId);
            props.setActiveConfigTab("info");
          }}
        />
        <ConfigPanel {...props} submitInfoForm={() => props.infoForm.submit()} />
      </AppAdminWorkspaceSection>
    ) : (
      <ConfigPanel {...props} submitInfoForm={() => props.infoForm.submit()} />
    )}

    <AppAdminModals
      batchColumns={props.batchColumns}
      batchModalVisible={props.batchModalVisible}
      batchRows={props.batchRows}
      batchSaving={props.batchSaving}
      createForm={props.createForm}
      detailCreating={props.detailCreating}
      detailForm={props.detailForm}
      detailModalVisible={props.detailModalVisible}
      editingGroupId={props.editingGroupId}
      fieldCreating={props.fieldCreating}
      fieldForm={props.fieldForm}
      fieldModalVisible={props.fieldModalVisible}
      fieldPropertyForm={props.fieldPropertyForm}
      formCreating={props.formCreating}
      formModalVisible={props.formModalVisible}
      groupForm={props.groupForm}
      groupModalVisible={props.groupModalVisible}
      groupSaving={props.groupSaving}
      propertyModalVisible={props.propertyModalVisible}
      propertySaving={props.propertySaving}
      selectedField={props.selectedField}
      setBatchModalVisible={props.setBatchModalVisible}
      setBatchRows={props.setBatchRows}
      setDetailModalVisible={props.setDetailModalVisible}
      setFieldModalVisible={props.setFieldModalVisible}
      setPropertyModalVisible={props.setPropertyModalVisible}
      setFormModalVisible={props.setFormModalVisible}
      setGroupModalVisible={props.setGroupModalVisible}
      onCreateDetailTable={props.onCreateDetailTable}
      onCreateField={props.onCreateField}
      onCreateForm={props.onCreateForm}
      onSaveBatchFields={props.onSaveBatchFields}
      onSaveFieldProperties={props.onSaveFieldProperties}
      onSaveGroup={props.onSaveGroup}
    />
  </AppAdminPageDiv>
);
