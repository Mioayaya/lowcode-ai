import { useEffect, useMemo, useState } from "react";
import { Button, Checkbox, Input, Message, Space, Spin, Tag } from "@arco-design/web-react";
import {
  IconArrowLeft,
  IconDelete,
  IconDown,
  IconLayout,
  IconPlus,
  IconSave,
  IconUp,
} from "@arco-design/web-react/icon";
import { useNavigate, useParams } from "react-router-dom";
import {
  getFormFieldsApi,
  getFormLayoutsApi,
  updateFormLayoutSchemaApi,
  type IFormFieldItemType,
  type IFormLayoutItemType,
} from "../../shared/api/appForm";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import { formatTime } from "../app-admin/c-childs/utils";
import { LayoutDesignerPageDiv } from "./style";

type LayoutWidgetType = {
  id: string;
  type: "field";
  fieldId: number;
  formFieldId: number;
  fieldKey: string;
  label: string;
  component: string;
  visible: boolean;
  editable: boolean;
  required: boolean;
};

type LayoutSchemaType = {
  version: 1;
  widgets: LayoutWidgetType[];
};

const emptySchema: LayoutSchemaType = {
  version: 1,
  widgets: [],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const normalizeWidget = (value: unknown, index: number): LayoutWidgetType | null => {
  if (!isRecord(value) || value.type !== "field") {
    return null;
  }

  const fieldId = Number(value.fieldId);
  const formFieldId = Number(value.formFieldId);
  if (!Number.isFinite(fieldId) || fieldId <= 0) {
    return null;
  }

  const fieldKey = typeof value.fieldKey === "string" ? value.fieldKey : "";
  const label = typeof value.label === "string" ? value.label : fieldKey;
  const component = typeof value.component === "string" ? value.component : "text";

  return {
    id: typeof value.id === "string" && value.id ? value.id : `widget-${fieldId}-${index}`,
    type: "field",
    fieldId,
    formFieldId: Number.isFinite(formFieldId) && formFieldId > 0 ? formFieldId : fieldId,
    fieldKey,
    label,
    component,
    visible: typeof value.visible === "boolean" ? value.visible : true,
    editable: typeof value.editable === "boolean" ? value.editable : true,
    required: typeof value.required === "boolean" ? value.required : false,
  };
};

const parseLayoutSchema = (schema: unknown): LayoutSchemaType => {
  if (!isRecord(schema) || !Array.isArray(schema.widgets)) {
    return emptySchema;
  }

  return {
    version: 1,
    widgets: schema.widgets
      .map((widget, index) => normalizeWidget(widget, index))
      .filter((widget): widget is LayoutWidgetType => Boolean(widget)),
  };
};

const createFieldWidget = (field: IFormFieldItemType): LayoutWidgetType => ({
  id: `field-${field.id}-${Date.now()}`,
  type: "field",
  fieldId: field.id,
  formFieldId: field.formFieldId,
  fieldKey: field.fieldKey,
  label: field.name,
  component: field.type,
  visible: true,
  editable: true,
  required: field.isRequired,
});

const getLayoutRoleLabels = (layout: IFormLayoutItemType) => {
  const roles = [
    layout.isDefault ? "默认" : null,
    layout.isView ? "查看" : null,
    layout.isCreate ? "新建" : null,
    layout.isEdit ? "编辑" : null,
  ].filter((item): item is string => Boolean(item));

  return roles.length > 0 ? roles : ["普通"];
};

const moveWidget = (
  widgets: LayoutWidgetType[],
  widgetId: string,
  direction: "up" | "down",
) => {
  const index = widgets.findIndex((widget) => widget.id === widgetId);
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= widgets.length) {
    return widgets;
  }

  const nextWidgets = [...widgets];
  const [widget] = nextWidgets.splice(index, 1);
  nextWidgets.splice(targetIndex, 0, widget);
  return nextWidgets;
};

export const LayoutDesignerPage = () => {
  const navigate = useNavigate();
  const params = useParams<{ formId: string; layoutId: string }>();
  const auth = useAppSelector(selectAuthState);
  const [layout, setLayout] = useState<IFormLayoutItemType | null>(null);
  const [fields, setFields] = useState<IFormFieldItemType[]>([]);
  const [schema, setSchema] = useState<LayoutSchemaType>(emptySchema);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const formId = Number(params.formId);
  const layoutId = Number(params.layoutId);
  const selectedWidget = useMemo(
    () => schema.widgets.find((widget) => widget.id === selectedWidgetId) ?? null,
    [schema.widgets, selectedWidgetId],
  );
  const usedFieldIds = useMemo(
    () => new Set(schema.widgets.map((widget) => widget.fieldId)),
    [schema.widgets],
  );

  useEffect(() => {
    const loadDesignerData = async () => {
      if (!auth.accessToken || !Number.isFinite(formId) || formId <= 0) {
        return;
      }
      setLoading(true);
      try {
        const [nextLayouts, nextFields] = await Promise.all([
          getFormLayoutsApi(auth.accessToken, formId),
          getFormFieldsApi(auth.accessToken, formId),
        ]);
        const nextLayout = nextLayouts.find((item) => item.id === layoutId) ?? null;
        setLayout(nextLayout);
        setFields(nextFields);
        const nextSchema = parseLayoutSchema(nextLayout?.schema);
        setSchema(nextSchema);
        setSelectedWidgetId(nextSchema.widgets[0]?.id ?? null);
      } catch (error) {
        Message.error(error instanceof Error ? error.message : "加载布局失败");
      } finally {
        setLoading(false);
      }
    };

    void loadDesignerData();
  }, [auth.accessToken, formId, layoutId]);

  const addFieldToLayout = (field: IFormFieldItemType) => {
    const widget = createFieldWidget(field);
    setSchema((currentSchema) => ({
      ...currentSchema,
      widgets: [...currentSchema.widgets, widget],
    }));
    setSelectedWidgetId(widget.id);
  };

  const updateSelectedWidget = (patch: Partial<LayoutWidgetType>) => {
    if (!selectedWidgetId) {
      return;
    }
    setSchema((currentSchema) => ({
      ...currentSchema,
      widgets: currentSchema.widgets.map((widget) =>
        widget.id === selectedWidgetId ? { ...widget, ...patch } : widget,
      ),
    }));
  };

  const removeWidget = (widgetId: string) => {
    setSchema((currentSchema) => {
      const nextWidgets = currentSchema.widgets.filter((widget) => widget.id !== widgetId);
      if (selectedWidgetId === widgetId) {
        setSelectedWidgetId(nextWidgets[0]?.id ?? null);
      }
      return {
        ...currentSchema,
        widgets: nextWidgets,
      };
    });
  };

  const handleSave = async () => {
    if (!auth.accessToken || !layout) {
      return;
    }
    setSaving(true);
    try {
      const nextLayout = await updateFormLayoutSchemaApi(auth.accessToken, layout.id, schema);
      setLayout(nextLayout);
      setSchema(parseLayoutSchema(nextLayout.schema));
      Message.success("布局已保存");
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "保存布局失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutDesignerPageDiv>
      <header>
        <div className="layout-designer__title">
          <strong>{layout?.name ?? "布局设计"}</strong>
          <span>
            Form #{Number.isFinite(formId) ? formId : "-"} / Layout #
            {Number.isFinite(layoutId) ? layoutId : "-"}
          </span>
        </div>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={() => navigate(-1)}>
            返回
          </Button>
          <Button
            type="primary"
            icon={<IconSave />}
            loading={saving}
            disabled={!layout}
            onClick={handleSave}
          >
            保存
          </Button>
        </Space>
      </header>

      <Spin loading={loading} block>
        <main>
          <aside>
            <div className="layout-designer__panel">
              <strong>字段</strong>
              <div className="layout-designer__field-list">
                {fields.map((field) => (
                  <button
                    key={field.id}
                    type="button"
                    disabled={usedFieldIds.has(field.id)}
                    onClick={() => addFieldToLayout(field)}
                  >
                    <span>{field.name}</span>
                    <small>{field.fieldKey}</small>
                    <IconPlus />
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section className="layout-designer__canvas">
            <div className="layout-designer__surface">
              {schema.widgets.length === 0 ? (
                <div className="layout-designer__empty">
                  <IconLayout />
                  <strong>还没有布局项</strong>
                  <span>从左侧字段列表添加字段，保存后再次打开会按 schema 回显。</span>
                </div>
              ) : (
                schema.widgets.map((widget, index) => (
                  <article
                    key={widget.id}
                    className="layout-designer__widget"
                    data-active={selectedWidgetId === widget.id ? "true" : "false"}
                    onClick={() => setSelectedWidgetId(widget.id)}
                  >
                    <div>
                      <strong>{widget.label}</strong>
                      <span>{widget.fieldKey}</span>
                    </div>
                    <Space size={6}>
                      <Button
                        size="mini"
                        icon={<IconUp />}
                        disabled={index === 0}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSchema((currentSchema) => ({
                            ...currentSchema,
                            widgets: moveWidget(currentSchema.widgets, widget.id, "up"),
                          }));
                        }}
                      />
                      <Button
                        size="mini"
                        icon={<IconDown />}
                        disabled={index === schema.widgets.length - 1}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSchema((currentSchema) => ({
                            ...currentSchema,
                            widgets: moveWidget(currentSchema.widgets, widget.id, "down"),
                          }));
                        }}
                      />
                      <Button
                        size="mini"
                        status="danger"
                        icon={<IconDelete />}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeWidget(widget.id);
                        }}
                      />
                    </Space>
                  </article>
                ))
              )}
            </div>
          </section>

          <aside>
            <div className="layout-designer__panel">
              <strong>布局信息</strong>
              {layout ? (
                <>
                  <span>更新时间：{formatTime(layout.updatedAt)}</span>
                  <span>初始化：{layout.isInitialized ? "已初始化" : "未初始化"}</span>
                  <div>
                    {getLayoutRoleLabels(layout).map((role) => (
                      <Tag key={role} color={role === "普通" ? "gray" : "arcoblue"}>
                        {role}
                      </Tag>
                    ))}
                  </div>
                </>
              ) : (
                <span>未找到布局记录</span>
              )}
            </div>

            <div className="layout-designer__panel">
              <strong>属性</strong>
              {selectedWidget ? (
                <>
                  <label>
                    <span>显示名称</span>
                    <Input
                      value={selectedWidget.label}
                      onChange={(label) => updateSelectedWidget({ label })}
                    />
                  </label>
                  <Checkbox
                    checked={selectedWidget.visible}
                    onChange={(visible) =>
                      updateSelectedWidget({ visible: Boolean(visible) })
                    }
                  >
                    可见
                  </Checkbox>
                  <Checkbox
                    checked={selectedWidget.editable}
                    onChange={(editable) =>
                      updateSelectedWidget({ editable: Boolean(editable) })
                    }
                  >
                    可编辑
                  </Checkbox>
                  <Checkbox
                    checked={selectedWidget.required}
                    onChange={(required) =>
                      updateSelectedWidget({ required: Boolean(required) })
                    }
                  >
                    必填
                  </Checkbox>
                </>
              ) : (
                <span>选择一个布局项后编辑属性。</span>
              )}
            </div>

            <div className="layout-designer__panel">
              <strong>Schema</strong>
              <pre>{JSON.stringify(schema, null, 2)}</pre>
            </div>
          </aside>
        </main>
      </Spin>
    </LayoutDesignerPageDiv>
  );
};
