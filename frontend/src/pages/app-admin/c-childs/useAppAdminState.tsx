import { useEffect, useMemo, useState } from "react";
import { Form, Message } from "@arco-design/web-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createDetailTableApi,
  createDIYTableFieldApi,
  createFormApi,
  createFormFieldApi,
  createFormGroupApi,
  createFormLayoutApi,
  getAppFormsApi,
  getAppsApi,
  getDIYTableFieldsApi,
  getDIYTablesApi,
  getFormLayoutsApi,
  initializeFormLayoutApi,
  getFormGroupsApi,
  moveFormApi,
  reorderDIYTableFieldsApi,
  reorderFormGroupsApi,
  setFormLayoutRoleApi,
  updateFormFieldApi,
  updateFormGroupApi,
  updateFormInfoApi,
  type FormLayoutType,
  type IAppItemType,
  type IDIYTableItemType,
  type IFormFieldItemType,
  type IFormItemType,
  type IFormLayoutItemType,
} from "../../../shared/api/appForm";
import { useAppSelector } from "../../../store/hooks";
import { selectAuthState } from "../../../store/slices/authSlice";
import { AppAdminLayout } from "./AppAdminLayout";
import {
  keyPattern,
  ungroupedGroup,
  ungroupedGroupId,
} from "./constants";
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
import {
  moveItem,
  normalizeDIYKey,
  toGroupView,
} from "./utils";
import { createBatchColumns, createFieldColumns } from "./columns";

export const AppAdminContent = () => {
  const navigate = useNavigate();
  const params = useParams<{ appId: string }>();
  const auth = useAppSelector(selectAuthState);
  const [app, setApp] = useState<IAppItemType | null>(null);
  const [activeModule, setActiveModule] = useState<AdminModuleKeyType>("forms");
  const [groups, setGroups] = useState<FormGroupViewType[]>([ungroupedGroup]);
  const [forms, setForms] = useState<IFormItemType[]>([]);
  const [diyTables, setDIYTables] = useState<IDIYTableItemType[]>([]);
  const [fields, setFields] = useState<IFormFieldItemType[]>([]);
  const [layouts, setLayouts] = useState<IFormLayoutItemType[]>([]);
  const [activeGroupId, setActiveGroupId] = useState(ungroupedGroupId);
  const [activeFormId, setActiveFormId] = useState<number | null>(null);
  const [activeConfigTab, setActiveConfigTab] =
    useState<FormConfigTabKeyType>("info");
  const [activeDIYTableId, setActiveDIYTableId] = useState<number | null>(null);
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [fieldModalVisible, setFieldModalVisible] = useState(false);
  const [batchModalVisible, setBatchModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [propertyModalVisible, setPropertyModalVisible] = useState(false);
  const [selectedField, setSelectedField] = useState<IFormFieldItemType | null>(null);
  const [batchRows, setBatchRows] = useState<BatchFieldRowType[]>([]);
  const [formSaving, setFormSaving] = useState(false);
  const [layoutsLoading, setLayoutsLoading] = useState(false);
  const [layoutCreating, setLayoutCreating] = useState(false);
  const [layoutActionKey, setLayoutActionKey] = useState<string | null>(null);
  const [formCreating, setFormCreating] = useState(false);
  const [fieldCreating, setFieldCreating] = useState(false);
  const [batchSaving, setBatchSaving] = useState(false);
  const [detailCreating, setDetailCreating] = useState(false);
  const [propertySaving, setPropertySaving] = useState(false);
  const [groupSaving, setGroupSaving] = useState(false);
  const [groupForm] = Form.useForm<GroupFormValuesType>();
  const [createForm] = Form.useForm<CreateFormValuesType>();
  const [infoForm] = Form.useForm<FormInfoValuesType>();
  const [fieldForm] = Form.useForm<CreateFieldValuesType>();
  const [fieldPropertyForm] = Form.useForm<FieldPropertyValuesType>();
  const [detailForm] = Form.useForm<DetailTableValuesType>();

  const appId = Number(params.appId);
  const activeGroup =
    groups.find((item) => item.id === activeGroupId) ?? ungroupedGroup;
  const visibleForms = useMemo(() => {
    if (activeGroup.backendId === null) {
      return forms.filter((item) => !item.groupId);
    }
    return forms.filter((item) => item.groupId === activeGroup.backendId);
  }, [activeGroup.backendId, forms]);
  const activeForm = forms.find((item) => item.id === activeFormId) ?? null;
  const activeDIYTable =
    diyTables.find((item) => item.id === activeDIYTableId) ?? null;
  const mainDIYTable = diyTables.find((item) => item.tableType === "main") ?? null;
  const detailTables = diyTables.filter((item) => item.tableType === "detail");

  const loadGroups = async () => {
    if (!auth.accessToken || !Number.isFinite(appId) || appId <= 0) return;
    try {
      const result = await getFormGroupsApi(auth.accessToken, appId);
      setGroups([ungroupedGroup, ...result.map(toGroupView)]);
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载分组失败");
    }
  };

  const loadForms = async () => {
    if (!auth.accessToken || !Number.isFinite(appId) || appId <= 0) return;
    try {
      const result = await getAppFormsApi(auth.accessToken, appId);
      setForms(result);
      setActiveFormId((currentID) =>
        currentID && result.some((item) => item.id === currentID)
          ? currentID
          : result[0]?.id ?? null,
      );
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载表单失败");
    }
  };

  const loadDIYTables = async (formId: number) => {
    if (!auth.accessToken) return;
    try {
      const result = await getDIYTablesApi(auth.accessToken, formId);
      setDIYTables(result);
      setActiveDIYTableId((currentID) =>
        currentID && result.some((item) => item.id === currentID)
          ? currentID
          : result.find((item) => item.tableType === "main")?.id ?? result[0]?.id ?? null,
      );
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载表结构失败");
    }
  };

  const loadFields = async (tableId: number) => {
    if (!auth.accessToken) return;
    try {
      setFields(await getDIYTableFieldsApi(auth.accessToken, tableId));
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载字段失败");
    }
  };

  const loadLayouts = async (formId: number) => {
    if (!auth.accessToken) return;
    setLayoutsLoading(true);
    try {
      setLayouts(await getFormLayoutsApi(auth.accessToken, formId));
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "加载布局失败");
    } finally {
      setLayoutsLoading(false);
    }
  };

  useEffect(() => {
    const loadApp = async () => {
      if (!auth.accessToken || !Number.isFinite(appId) || appId <= 0) return;
      try {
        const apps = await getAppsApi(auth.accessToken);
        setApp(apps.find((item) => item.id === appId) ?? null);
      } catch (error) {
        Message.error(error instanceof Error ? error.message : "加载应用失败");
      }
    };

    void loadApp();
    void loadGroups();
    void loadForms();
  }, [auth.accessToken, appId]);

  useEffect(() => {
    if (!groups.some((item) => item.id === activeGroupId)) {
      setActiveGroupId(ungroupedGroupId);
    }
  }, [activeGroupId, groups]);

  useEffect(() => {
    if (!activeFormId || !visibleForms.some((item) => item.id === activeFormId)) {
      setActiveFormId(visibleForms[0]?.id ?? null);
      setActiveConfigTab("info");
    }
  }, [activeFormId, visibleForms]);

  useEffect(() => {
    if (!activeForm) {
      infoForm.resetFields();
      setFields([]);
      setDIYTables([]);
      setLayouts([]);
      setActiveDIYTableId(null);
      return;
    }
    infoForm.setFieldsValue({
      name: activeForm.name,
      description: activeForm.description,
    });
    void loadDIYTables(activeForm.id);
    void loadLayouts(activeForm.id);
  }, [activeForm?.id]);

  useEffect(() => {
    if (!activeDIYTableId) {
      setFields([]);
      return;
    }
    void loadFields(activeDIYTableId);
  }, [activeDIYTableId]);

  const handleSaveGroup = async (values: GroupFormValuesType) => {
    if (!auth.accessToken) return;
    const name = values.name.trim();
    if (!name) return;

    setGroupSaving(true);
    try {
      if (editingGroupId) {
        const editingGroup = groups.find((item) => item.id === editingGroupId);
        if (!editingGroup?.backendId) return;
        const nextGroup = await updateFormGroupApi(
          auth.accessToken,
          editingGroup.backendId,
          name,
        );
        setGroups((currentGroups) =>
          currentGroups.map((group) =>
            group.backendId === nextGroup.id ? toGroupView(nextGroup) : group,
          ),
        );
        Message.success("分组已更新");
      } else {
        const nextGroup = await createFormGroupApi(auth.accessToken, appId, name);
        const nextGroupView = toGroupView(nextGroup);
        setGroups((currentGroups) => [...currentGroups, nextGroupView]);
        setActiveGroupId(nextGroupView.id);
        Message.success("分组已创建");
      }
      setGroupModalVisible(false);
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存分组失败");
    } finally {
      setGroupSaving(false);
    }
  };

  const handleCreateForm = async (values: CreateFormValuesType) => {
    if (!auth.accessToken) return;
    const formKey = normalizeDIYKey(values.key);
    if (!keyPattern.test(formKey)) {
      Message.error("Key 只能包含英文字母、数字和下划线，并且必须以字母开头");
      return;
    }

    setFormCreating(true);
    try {
      const nextForm = await createFormApi(auth.accessToken, appId, {
        name: values.name.trim(),
        formKey,
        description: values.description?.trim(),
        groupId: activeGroup.backendId,
      });
      setForms((currentForms) => [nextForm, ...currentForms]);
      setActiveFormId(nextForm.id);
      setActiveConfigTab("info");
      setFormModalVisible(false);
      Message.success("表单已创建");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建表单失败");
    } finally {
      setFormCreating(false);
    }
  };

  const handleMoveForm = async (formId: number, groupId: number | null) => {
    if (!auth.accessToken) return;
    try {
      const nextForm = await moveFormApi(auth.accessToken, formId, groupId);
      setForms((currentForms) =>
        currentForms.map((item) => (item.id === nextForm.id ? nextForm : item)),
      );
      Message.success("表单已移动");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "移动表单失败");
    }
  };

  const handleSaveFormInfo = async (values: FormInfoValuesType) => {
    if (!auth.accessToken || !activeForm) return;
    setFormSaving(true);
    try {
      const nextForm = await updateFormInfoApi(auth.accessToken, activeForm.id, {
        name: values.name.trim(),
        description: values.description?.trim(),
      });
      setForms((currentForms) =>
        currentForms.map((item) => (item.id === nextForm.id ? nextForm : item)),
      );
      Message.success("表单信息已保存");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setFormSaving(false);
    }
  };

  const createFieldForActiveTable = async (values: CreateFieldValuesType) => {
    if (!auth.accessToken || !activeForm || !activeDIYTable) return;
    const fieldKey = values.key.trim();
    if (!keyPattern.test(fieldKey)) {
      Message.error("字段 Key 只能包含英文字母、数字和下划线，并且必须以字母开头");
      return;
    }

    const payload = {
      name: values.name.trim(),
      fieldKey,
      type: values.type,
      isRequired: Boolean(values.isRequired),
      diyTableId: activeDIYTable.id,
    };

    setFieldCreating(true);
    try {
      const nextField =
        activeDIYTable.tableType === "main"
          ? await createFormFieldApi(auth.accessToken, activeForm.id, payload)
          : await createDIYTableFieldApi(auth.accessToken, activeDIYTable.id, payload);
      setFields((currentFields) => [...currentFields, nextField]);
      setFieldModalVisible(false);
      Message.success("字段已创建");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建字段失败");
    } finally {
      setFieldCreating(false);
    }
  };

  const handleSaveBatchFields = async () => {
    if (!auth.accessToken || !activeForm || !activeDIYTable) return;
    const existingRows = batchRows.filter((row) => row.id && row.name.trim());
    const newRows = batchRows.filter(
      (row) => !row.id && (row.name.trim() || row.key.trim()),
    );
    for (const row of newRows) {
      if (!row.name.trim() || !row.key.trim() || !row.type) {
        Message.error("新增字段需要填写名称、Key 和类型");
        return;
      }
      if (!keyPattern.test(row.key.trim())) {
        Message.error(`字段 ${row.name || row.key} 的 Key 格式不正确`);
        return;
      }
    }

    setBatchSaving(true);
    try {
      for (const row of existingRows) {
        const currentField = fields.find((field) => field.id === row.id);
        await updateFormFieldApi(auth.accessToken, row.id as number, {
          name: row.name.trim(),
          type: currentField?.type ?? row.type,
          sortOrder: currentField?.sortOrder ?? 1,
        });
      }
      for (const row of newRows) {
        const payload = {
          name: row.name.trim(),
          fieldKey: row.key.trim(),
          type: row.type,
          isRequired: row.isRequired,
          diyTableId: activeDIYTable.id,
        };
        if (activeDIYTable.tableType === "main") {
          await createFormFieldApi(auth.accessToken, activeForm.id, payload);
        } else {
          await createDIYTableFieldApi(auth.accessToken, activeDIYTable.id, payload);
        }
      }
      await loadFields(activeDIYTable.id);
      setBatchModalVisible(false);
      Message.success("字段已批量保存");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "批量保存失败");
    } finally {
      setBatchSaving(false);
    }
  };

  const openFieldPropertyModal = (field: IFormFieldItemType) => {
    setSelectedField(field);
    fieldPropertyForm.resetFields();
    fieldPropertyForm.setFieldsValue({
      name: field.name,
      type: field.type,
      sortOrder: field.sortOrder || 1,
    });
    setPropertyModalVisible(true);
  };

  const handleSaveFieldProperties = async (values: FieldPropertyValuesType) => {
    if (!auth.accessToken || !selectedField || !activeDIYTable) return;
    const name = values.name.trim();
    if (!name || !values.type || !values.sortOrder) return;

    setPropertySaving(true);
    try {
      const nextField = await updateFormFieldApi(auth.accessToken, selectedField.id, {
        name,
        type: values.type,
        sortOrder: Number(values.sortOrder),
      });
      setFields((currentFields) =>
        currentFields
          .map((field) => (field.id === nextField.id ? nextField : field))
          .sort((left, right) => left.sortOrder - right.sortOrder || left.id - right.id),
      );
      setPropertyModalVisible(false);
      setSelectedField(null);
      Message.success("字段属性已保存");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存字段属性失败");
    } finally {
      setPropertySaving(false);
    }
  };

  const handleReorderFields = async (draggedFieldId: number, targetFieldId: number) => {
    if (!auth.accessToken || !activeDIYTable || draggedFieldId === targetFieldId) return;
    const draggedIndex = fields.findIndex((field) => field.id === draggedFieldId);
    const targetIndex = fields.findIndex((field) => field.id === targetFieldId);
    if (draggedIndex < 0 || targetIndex < 0) return;

    const previousFields = fields;
    const nextFields = moveItem(fields, draggedIndex, targetIndex).map((field, index) => ({
      ...field,
      sortOrder: index + 1,
    }));
    setFields(nextFields);
    try {
      const savedFields = await reorderDIYTableFieldsApi(
        auth.accessToken,
        activeDIYTable.id,
        nextFields.map((field) => field.id),
      );
      setFields(savedFields);
      Message.success("字段排序已保存");
    } catch (error) {
      setFields(previousFields);
      Message.error(error instanceof Error ? error.message : "保存字段排序失败");
    }
  };

  const handleCreateDetailTable = async (values: DetailTableValuesType) => {
    if (!auth.accessToken || !activeForm) return;
    const tableKey = normalizeDIYKey(values.key);
    if (!keyPattern.test(tableKey)) {
      Message.error("明细表 Key 只能包含英文字母、数字和下划线，并且必须以字母开头");
      return;
    }

    setDetailCreating(true);
    try {
      const nextTable = await createDetailTableApi(auth.accessToken, activeForm.id, {
        name: values.name.trim(),
        tableKey,
      });
      setDIYTables(await getDIYTablesApi(auth.accessToken, activeForm.id));
      setActiveDIYTableId(nextTable.id);
      setDetailModalVisible(false);
      Message.success("明细表已创建");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建明细表失败");
    } finally {
      setDetailCreating(false);
    }
  };

  const handleInitializeLayout = async (layout: IFormLayoutItemType) => {
    if (!auth.accessToken || !activeForm) return;
    setLayoutActionKey(`initialize-${layout.id}`);
    try {
      await initializeFormLayoutApi(auth.accessToken, layout.id);
      await loadLayouts(activeForm.id);
      Message.success("布局已初始化");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "初始化布局失败");
    } finally {
      setLayoutActionKey(null);
    }
  };

  const handleCreateLayout = async () => {
    if (!auth.accessToken || !activeForm) return;
    setLayoutCreating(true);
    try {
      await createFormLayoutApi(auth.accessToken, activeForm.id, {
        name: `布局 ${layouts.length + 1}`,
      });
      await loadLayouts(activeForm.id);
      Message.success("布局已创建");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "创建布局失败");
    } finally {
      setLayoutCreating(false);
    }
  };

  const handleSetLayoutRole = async (
    layout: IFormLayoutItemType,
    layoutType: FormLayoutType,
  ) => {
    if (!auth.accessToken || !activeForm) return;
    setLayoutActionKey(`${layoutType}-${layout.id}`);
    try {
      await setFormLayoutRoleApi(auth.accessToken, layout.id, layoutType);
      await loadLayouts(activeForm.id);
      Message.success("布局角色已更新");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "设置布局角色失败");
    } finally {
      setLayoutActionKey(null);
    }
  };

  const openLayoutDesigner = (layout: IFormLayoutItemType) => {
    if (!activeForm) return;
    const target = `/forms/${activeForm.id}/layouts/${layout.id}/designer`;
    window.open(target, "_blank", "noopener,noreferrer");
  };

  const reorderGroups = (draggedGroupId: string, targetGroupId: string) => {
    if (draggedGroupId === ungroupedGroupId || targetGroupId === ungroupedGroupId) {
      return;
    }

    setGroups((currentGroups) => {
      const fixedUngrouped = currentGroups.find((item) => item.id === ungroupedGroupId);
      const backendGroups = currentGroups.filter((item) => item.id !== ungroupedGroupId);
      const nextBackendGroups = moveItem(
        backendGroups,
        backendGroups.findIndex((item) => item.id === draggedGroupId),
        backendGroups.findIndex((item) => item.id === targetGroupId),
      );
      const backendIds = nextBackendGroups
        .map((item) => item.backendId)
        .filter((id): id is number => id !== null);
      if (auth.accessToken) {
        void reorderFormGroupsApi(auth.accessToken, appId, backendIds).catch((error) => {
          Message.error(error instanceof Error ? error.message : "保存分组排序失败");
          void loadGroups();
        });
      }
      return fixedUngrouped ? [fixedUngrouped, ...nextBackendGroups] : nextBackendGroups;
    });
  };

  const openBatchModal = () => {
    if (!activeDIYTable) {
      Message.warning("请先选择表");
      return;
    }
    setBatchRows([
      ...fields.map((field) => ({
        rowKey: `field-${field.id}`,
        id: field.id,
        name: field.name,
        key: field.fieldKey,
        type: field.type,
        isRequired: field.isRequired,
      })),
      { rowKey: `new-${Date.now()}`, name: "", key: "", type: "text", isRequired: false },
    ]);
    setBatchModalVisible(true);
  };

  const openCreateFieldModal = () => {
    if (!activeDIYTable) {
      Message.warning("请先选择表");
      return;
    }
    fieldForm.resetFields();
    fieldForm.setFieldsValue({ type: "text", isRequired: false });
    setFieldModalVisible(true);
  };

  const openDetailModal = () => {
    const index = detailTables.length + 1;
    detailForm.resetFields();
    detailForm.setFieldsValue({ name: `明细表 ${index}`, key: `detail_${index}` });
    setDetailModalVisible(true);
  };

  const fieldColumns = useMemo(
    () => createFieldColumns(openFieldPropertyModal),
    [fields],
  );
  const batchColumns = useMemo(() => createBatchColumns(setBatchRows), []);

  return (
    <AppAdminLayout
      activeConfigTab={activeConfigTab}
      activeDIYTableId={activeDIYTableId}
      activeForm={activeForm}
      activeFormId={activeFormId}
      activeGroupId={activeGroupId}
      activeModule={activeModule}
      app={app}
      appId={appId}
      batchColumns={batchColumns}
      batchModalVisible={batchModalVisible}
      batchRows={batchRows}
      batchSaving={batchSaving}
      createForm={createForm}
      detailCreating={detailCreating}
      detailForm={detailForm}
      detailModalVisible={detailModalVisible}
      detailTables={detailTables}
      editingGroupId={editingGroupId}
      fieldColumns={fieldColumns}
      fieldCreating={fieldCreating}
      fieldForm={fieldForm}
      fieldModalVisible={fieldModalVisible}
      fieldPropertyForm={fieldPropertyForm}
      fields={fields}
      formCreating={formCreating}
      formModalVisible={formModalVisible}
      formSaving={formSaving}
      groupForm={groupForm}
      groupModalVisible={groupModalVisible}
      groupSaving={groupSaving}
      groups={groups}
      infoForm={infoForm}
      layoutActionKey={layoutActionKey}
      layoutCreating={layoutCreating}
      layouts={layouts}
      layoutsLoading={layoutsLoading}
      mainDIYTable={mainDIYTable}
      propertyModalVisible={propertyModalVisible}
      propertySaving={propertySaving}
      selectedField={selectedField}
      setActiveConfigTab={setActiveConfigTab}
      setActiveDIYTableId={setActiveDIYTableId}
      setActiveFormId={setActiveFormId}
      setActiveGroupId={setActiveGroupId}
      setActiveModule={setActiveModule}
      setBatchModalVisible={setBatchModalVisible}
      setBatchRows={setBatchRows}
      setDetailModalVisible={setDetailModalVisible}
      setEditingGroupId={setEditingGroupId}
      setFieldModalVisible={setFieldModalVisible}
      setPropertyModalVisible={setPropertyModalVisible}
      setFormModalVisible={setFormModalVisible}
      setGroupModalVisible={setGroupModalVisible}
      visibleForms={visibleForms}
      navigateBack={() => navigate(`/apps/${appId}`)}
      onCreateDetailTable={handleCreateDetailTable}
      onCreateField={createFieldForActiveTable}
      onCreateForm={handleCreateForm}
      onCreateLayout={() => void handleCreateLayout()}
      onMoveForm={(formId, groupId) => void handleMoveForm(formId, groupId)}
      onReorderFields={(draggedFieldId, targetFieldId) =>
        void handleReorderFields(draggedFieldId, targetFieldId)
      }
      onReorderGroups={reorderGroups}
      onSaveBatchFields={handleSaveBatchFields}
      onSaveFieldProperties={handleSaveFieldProperties}
      onSaveFormInfo={handleSaveFormInfo}
      onSaveGroup={handleSaveGroup}
      openBatchModal={openBatchModal}
      openCreateFieldModal={openCreateFieldModal}
      openDetailModal={openDetailModal}
      onInitializeLayout={(layout) => void handleInitializeLayout(layout)}
      onOpenLayoutDesigner={openLayoutDesigner}
      onSetLayoutRole={(layout, layoutType) =>
        void handleSetLayoutRole(layout, layoutType)
      }
    />
  );
};
