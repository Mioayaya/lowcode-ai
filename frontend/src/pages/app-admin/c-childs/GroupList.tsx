import type { DragEvent } from "react";
import { Button } from "@arco-design/web-react";
import { IconDragDotVertical, IconEdit, IconPlus } from "@arco-design/web-react/icon";
import {
  AppAdminGroupListAside,
  AppAdminPanelHeaderDiv,
} from "../style";
import { formDragType, groupDragType } from "./constants";
import type { FormGroupViewType } from "./types";

type GroupListProps = {
  activeGroupId: string;
  groups: FormGroupViewType[];
  onCreateGroup: () => void;
  onEditGroup: (group: FormGroupViewType) => void;
  onMoveForm: (formId: number, groupId: number | null) => void;
  onReorderGroups: (draggedGroupId: string, targetGroupId: string) => void;
  onSelectGroup: (groupId: string) => void;
};

const getDraggedGroupId = (event: DragEvent) =>
  event.dataTransfer.getData(groupDragType);

const getDraggedFormId = (event: DragEvent) =>
  Number(event.dataTransfer.getData(formDragType));

export const GroupList = ({
  activeGroupId,
  groups,
  onCreateGroup,
  onEditGroup,
  onMoveForm,
  onReorderGroups,
  onSelectGroup,
}: GroupListProps) => (
  <AppAdminGroupListAside>
    <AppAdminPanelHeaderDiv>
      <strong>分组</strong>
      <Button size="mini" type="primary" icon={<IconPlus />} onClick={onCreateGroup} />
    </AppAdminPanelHeaderDiv>

    <div className="app-admin-group-list">
      {groups.map((group) => (
        <button
          key={group.id}
          type="button"
          data-active={activeGroupId === group.id ? "true" : "false"}
          draggable={group.backendId !== null}
          onClick={() => onSelectGroup(group.id)}
          onDragStart={(event) => {
            event.dataTransfer.setData(groupDragType, group.id);
            event.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
          }}
          onDrop={(event) => {
            event.preventDefault();
            const draggedFormId = getDraggedFormId(event);
            if (draggedFormId) {
              onMoveForm(draggedFormId, group.backendId);
              return;
            }
            onReorderGroups(getDraggedGroupId(event), group.id);
          }}
        >
          <IconDragDotVertical />
          <span>{group.name}</span>
          {group.backendId !== null ? (
            <span
              className="app-admin-group-list__edit"
              title="编辑分组"
              onClick={(event) => {
                event.stopPropagation();
                onEditGroup(group);
              }}
            >
              <IconEdit />
            </span>
          ) : (
            <span />
          )}
        </button>
      ))}
    </div>
  </AppAdminGroupListAside>
);
