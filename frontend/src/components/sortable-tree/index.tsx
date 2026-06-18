import { useRef, type ReactNode } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  MioSortableDropZoneDiv,
  MioSortableItemDiv,
  MioSortableTreeDiv,
} from "./style";

const sortableItemType = "MIO_SORTABLE_ITEM";

export type MioSortableDragItemType = {
  id: number;
  containerId: number | null;
  itemType?: string;
};

export type MioSortableDropPositionType = "before" | "after";

interface IMioSortableTreeProps {
  children: ReactNode;
}

interface IMioSortableDropZoneProps {
  containerId: number | null;
  itemType?: string;
  isEmpty?: boolean;
  children: ReactNode;
  onDropItem: (item: MioSortableDragItemType, containerId: number | null) => void;
}

interface IMioSortableItemProps {
  id: number;
  containerId: number | null;
  itemType?: string;
  children: ReactNode;
  onDropBefore?: (
    item: MioSortableDragItemType,
    targetId: number,
    position: MioSortableDropPositionType,
  ) => void;
}

export const MioSortableTree = ({ children }: IMioSortableTreeProps) => {
  return (
    <DndProvider backend={HTML5Backend}>
      <MioSortableTreeDiv>{children}</MioSortableTreeDiv>
    </DndProvider>
  );
};

export const MioSortableDropZone = ({
  containerId,
  itemType = sortableItemType,
  isEmpty = false,
  children,
  onDropItem,
}: IMioSortableDropZoneProps) => {
  const [{ isOver }, dropRef] = useDrop<
    MioSortableDragItemType,
    void,
    { isOver: boolean }
  >({
    accept: itemType,
    drop: (item, monitor) => {
      if (monitor.didDrop()) {
        return;
      }
      onDropItem(item, containerId);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
    }),
  });

  return (
    <MioSortableDropZoneDiv
      ref={dropRef}
      data-empty={isEmpty ? "true" : "false"}
      data-over={isOver ? "true" : "false"}
    >
      {children}
    </MioSortableDropZoneDiv>
  );
};

export const MioSortableItem = ({
  id,
  containerId,
  itemType = sortableItemType,
  children,
  onDropBefore,
}: IMioSortableItemProps) => {
  const itemRef = useRef<HTMLDivElement | null>(null);
  const [{ isDragging }, dragRef] = useDrag<
    MioSortableDragItemType,
    void,
    { isDragging: boolean }
  >({
    type: itemType,
    item: {
      id,
      containerId,
      itemType,
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });
  const [{ isOver }, dropRef] = useDrop<
    MioSortableDragItemType,
    void,
    { isOver: boolean }
  >({
    accept: itemType,
    drop: (item, monitor) => {
      if (!onDropBefore || monitor.didDrop() || item.id === id) {
        return;
      }

      const clientOffset = monitor.getClientOffset();
      const element = itemRef.current;
      let position: MioSortableDropPositionType = "before";
      if (clientOffset && element) {
        const rect = element.getBoundingClientRect();
        position =
          clientOffset.y > rect.top + rect.height / 2 ? "after" : "before";
      }
      onDropBefore(item, id, position);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
    }),
  });

  const setRef = (node: HTMLDivElement | null) => {
    itemRef.current = node;
    dragRef(node);
    dropRef(node);
  };

  return (
    <MioSortableItemDiv
      ref={setRef}
      data-dragging={isDragging ? "true" : "false"}
      data-over={isOver ? "true" : "false"}
    >
      {children}
    </MioSortableItemDiv>
  );
};
