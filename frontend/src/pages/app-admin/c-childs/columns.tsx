import { Button, Checkbox, Input, Select, Space, Tag } from "@arco-design/web-react";
import type { TableColumnProps } from "@arco-design/web-react";
import type { Dispatch, SetStateAction } from "react";
import type { IFormFieldItemType } from "../../../shared/api/appForm";
import { fieldTypes } from "./constants";
import type { BatchFieldRowType } from "./types";
import { formatTime, getFieldTypeLabel } from "./utils";

const getLayoutProp = (row: IFormFieldItemType, layoutType: string) =>
  row.layoutProps?.find((item) => item.layoutType === layoutType);

export const createFieldColumns = (
  onEditProperties: (field: IFormFieldItemType) => void,
): TableColumnProps<IFormFieldItemType>[] => [
  { title: "排序", dataIndex: "sortOrder", width: 80 },
  { title: "form_field_id", dataIndex: "formFieldId", width: 130 },
  { title: "字段名称", dataIndex: "name", width: 180 },
  { title: "Key", dataIndex: "fieldKey", width: 160 },
  { title: "数据库 Key", dataIndex: "dbKey", width: 160 },
  {
    title: "类型",
    dataIndex: "type",
    width: 120,
    render: (value) => getFieldTypeLabel(String(value)),
  },
  {
    title: "布局属性",
    dataIndex: "layoutProps",
    width: 230,
    render: (_, row) => (
      <Space size={4} wrap>
        {(["new", "edit", "view"] as const).map((layoutType) => {
          const prop = getLayoutProp(row, layoutType);
          const label =
            layoutType === "new" ? "新建" : layoutType === "edit" ? "编辑" : "查看";
          return (
            <Tag key={layoutType} color={prop?.visible ? "arcoblue" : "gray"}>
              {label}
              {prop?.required ? " 必填" : ""}
              {prop?.editable ? " 可编" : ""}
            </Tag>
          );
        })}
      </Space>
    ),
  },
  {
    title: "创建时间",
    dataIndex: "createdAt",
    width: 190,
    render: (value) => formatTime(String(value)),
  },
  {
    title: "操作",
    dataIndex: "actions",
    width: 110,
    fixed: "right",
    render: (_, row) => (
      <Button size="mini" onClick={() => onEditProperties(row)}>
        编辑属性
      </Button>
    ),
  },
];

export const createBatchColumns = (
  setBatchRows: Dispatch<SetStateAction<BatchFieldRowType[]>>,
): TableColumnProps<BatchFieldRowType>[] => [
  {
    title: "字段名称",
    dataIndex: "name",
    width: 180,
    render: (_, row) => (
      <Input
        value={row.name}
        placeholder="字段名称"
        onChange={(value) =>
          setBatchRows((rows) =>
            rows.map((item) =>
              item.rowKey === row.rowKey ? { ...item, name: value } : item,
            ),
          )
        }
      />
    ),
  },
  {
    title: "Key / 数据库 Key",
    dataIndex: "key",
    width: 180,
    render: (_, row) => (
      <Input
        value={row.key}
        placeholder="field_key"
        disabled={Boolean(row.id)}
        onChange={(value) =>
          setBatchRows((rows) =>
            rows.map((item) =>
              item.rowKey === row.rowKey ? { ...item, key: value } : item,
            ),
          )
        }
      />
    ),
  },
  {
    title: "类型",
    dataIndex: "type",
    width: 160,
    render: (_, row) => (
      <Select
        value={row.type}
        options={fieldTypes}
        disabled={Boolean(row.id)}
        onChange={(value) =>
          setBatchRows((rows) =>
            rows.map((item) =>
              item.rowKey === row.rowKey ? { ...item, type: String(value) } : item,
            ),
          )
        }
      />
    ),
  },
  {
    title: "必填",
    dataIndex: "isRequired",
    width: 90,
    render: (_, row) => (
      <Checkbox
        checked={row.isRequired}
        disabled={Boolean(row.id)}
        onChange={(checked) =>
          setBatchRows((rows) =>
            rows.map((item) =>
              item.rowKey === row.rowKey
                ? { ...item, isRequired: Boolean(checked) }
                : item,
            ),
          )
        }
      />
    ),
  },
];
