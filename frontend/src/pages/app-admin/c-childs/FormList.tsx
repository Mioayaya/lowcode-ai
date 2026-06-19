import { Button, Dropdown, Menu } from "@arco-design/web-react";
import { IconFile, IconMore, IconPlus } from "@arco-design/web-react/icon";
import type { IFormItemType } from "../../../shared/api/appForm";
import {
  AppAdminFormListAside,
  AppAdminPanelHeaderDiv,
} from "../style";
import { formDragType } from "./constants";
import type { FormGroupViewType } from "./types";
import { stopActionEvent } from "./utils";

type FormListProps = {
  activeFormId: number | null;
  forms: IFormItemType[];
  groups: FormGroupViewType[];
  onCreateForm: () => void;
  onMoveForm: (formId: number, groupId: number | null) => void;
  onSelectForm: (formId: number) => void;
};

export const FormList = ({
  activeFormId,
  forms,
  groups,
  onCreateForm,
  onMoveForm,
  onSelectForm,
}: FormListProps) => (
  <AppAdminFormListAside>
    <AppAdminPanelHeaderDiv>
      <strong>表</strong>
      <Button size="mini" type="primary" icon={<IconPlus />} onClick={onCreateForm} />
    </AppAdminPanelHeaderDiv>

    <div className="app-admin-form-list">
      {forms.length === 0 ? (
        <button type="button" data-empty="true" onClick={onCreateForm}>
          <IconPlus />
          <span>新建表单</span>
        </button>
      ) : (
        forms.map((item) => (
          <button
            key={item.id}
            type="button"
            data-active={activeFormId === item.id ? "true" : "false"}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData(formDragType, String(item.id));
              event.dataTransfer.effectAllowed = "move";
            }}
            onClick={() => onSelectForm(item.id)}
          >
            <IconFile />
            <span>{item.name}</span>
            <small>{item.formKey}</small>
            <Dropdown
              trigger="click"
              position="br"
              droplist={
                <Menu>
                  <Menu.SubMenu key="move" title="移动到分组" selectable={false}>
                    {groups.map((group) => (
                      <Menu.Item
                        key={group.id}
                        disabled={(item.groupId ?? null) === group.backendId}
                        onClick={(event) => {
                          stopActionEvent(event);
                          onMoveForm(item.id, group.backendId);
                        }}
                      >
                        {group.name}
                      </Menu.Item>
                    ))}
                  </Menu.SubMenu>
                </Menu>
              }
            >
              <span
                className="app-admin-form-list__actions"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => event.stopPropagation()}
              >
                <IconMore />
              </span>
            </Dropdown>
          </button>
        ))
      )}
    </div>
  </AppAdminFormListAside>
);
