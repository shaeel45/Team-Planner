'use client';

import React, { useMemo, useState } from 'react';
import { TASK_STATUSES, Task, TaskStatus } from '@/types/task';
import { groupTasks } from '@/lib/board';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  tasks: Task[];
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
  movingTaskId: string | null;
  onMoveTask: (task: Task, status: TaskStatus, index: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
}

type DropTarget = { status: TaskStatus; index: number } | null;

export function KanbanBoard({
  tasks,
  canEdit,
  canDelete,
  canCreate,
  movingTaskId,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
}: KanbanBoardProps) {
  const columns = useMemo(() => groupTasks(tasks), [tasks]);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget>(null);
  const [announcement, setAnnouncement] = useState('');

  const resetDrag = () => {
    setDraggingTaskId(null);
    setDropTarget(null);
  };

  const handleDragStart = (event: React.DragEvent<HTMLElement>, task: Task) => {
    if (!canEdit) return;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', task.id);
    setDraggingTaskId(task.id);
  };

  const handleDragOverIndex = (status: TaskStatus, index: number) => {
    if (!draggingTaskId) return;
    setDropTarget((current) =>
      current && current.status === status && current.index === index ? current : { status, index },
    );
  };

  const handleDropColumn = (status: TaskStatus) => {
    const taskId = draggingTaskId;
    const target =
      dropTarget && dropTarget.status === status
        ? dropTarget
        : { status, index: columns[status].length };

    resetDrag();
    if (!taskId) return;

    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;

    const fromIndex = columns[task.status].findIndex((item) => item.id === taskId);
    const isNoop =
      task.status === target.status &&
      (target.index === fromIndex || target.index === fromIndex + 1);
    if (isNoop) return;

    setAnnouncement(`Moved "${task.title}" to ${target.status}.`);
    onMoveTask(task, target.status, target.index);
  };

  const handleMoveToColumn = (task: Task, status: TaskStatus) => {
    setAnnouncement(`Moved "${task.title}" to ${status}.`);
    onMoveTask(task, status, columns[status].length);
  };

  return (
    <div
      className={[
        'grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-3',
        draggingTaskId ? 'select-none' : '',
      ].join(' ')}
    >
      {TASK_STATUSES.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={columns[status]}
          canEdit={canEdit}
          canDelete={canDelete}
          canCreate={canCreate}
          movingTaskId={movingTaskId}
          draggingTaskId={draggingTaskId}
          dropIndex={dropTarget?.status === status ? dropTarget.index : null}
          onDragOverIndex={handleDragOverIndex}
          onDropColumn={handleDropColumn}
          onDragStartTask={handleDragStart}
          onDragEndTask={resetDrag}
          onMoveToColumn={handleMoveToColumn}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onQuickAdd={onQuickAdd}
        />
      ))}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
