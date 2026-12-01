'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { Task, TaskStatus } from '@/types/task';
import { STATUS_DOT } from '@/lib/board';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
  movingTaskId: string | null;
  draggingTaskId: string | null;
  dropIndex: number | null;
  onDragOverIndex: (status: TaskStatus, index: number) => void;
  onDropColumn: (status: TaskStatus) => void;
  onDragStartTask: (event: React.DragEvent<HTMLElement>, task: Task) => void;
  onDragEndTask: () => void;
  onMoveToColumn: (task: Task, status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
}

export function KanbanColumn({
  status,
  tasks,
  canEdit,
  canDelete,
  canCreate,
  movingTaskId,
  draggingTaskId,
  dropIndex,
  onDragOverIndex,
  onDropColumn,
  onDragStartTask,
  onDragEndTask,
  onMoveToColumn,
  onEditTask,
  onDeleteTask,
  onQuickAdd,
}: KanbanColumnProps) {
  const isDragging = draggingTaskId !== null;
  const isDropActive = isDragging && dropIndex !== null;

  const handleZoneDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if ((event.target as HTMLElement).closest('[data-task-card]')) return;
    onDragOverIndex(status, tasks.length);
  };

  return (
    <section
      aria-label={`${status} — ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
      className="flex min-w-0 flex-col"
    >
      <header className="flex items-center justify-between gap-2 px-1 pb-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="h-[7px] w-[7px] shrink-0 rounded-full ring-2 ring-inset ring-black/5"
            style={{ backgroundColor: STATUS_DOT[status] }}
          />
          <h3 className="truncate text-[12.5px] font-semibold tracking-[0.01em] text-ink">
            {status}
          </h3>
          <span className="text-[11px] font-medium tabular-nums text-ink-faint">
            {tasks.length}
          </span>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => onQuickAdd(status)}
            aria-label={`Add a task to ${status}`}
            title={`Add a task to ${status}`}
            className="grid h-6 w-6 place-items-center rounded-md text-ink-faint transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        )}
      </header>

      <div
        onDragOver={handleZoneDragOver}
        onDrop={(event) => {
          if (!isDragging) return;
          event.preventDefault();
          onDropColumn(status);
        }}
        className={[
          'scroll-thin flex min-h-[170px] flex-1 flex-col gap-2.5 overflow-y-auto rounded-2xl border p-2 transition-colors duration-150',
          'md:h-[calc(100dvh-19rem)] md:min-h-[300px] md:flex-none',
          isDropActive
            ? 'border-ink/20 bg-ink/[0.055]'
            : 'border-line/70 bg-ink/[0.022] hover:border-line',
        ].join(' ')}
      >
        {tasks.map((task, index) => (
          <div
            key={task.id}
            onDragOver={
              canEdit
                ? (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    event.dataTransfer.dropEffect = 'move';
                    const rect = event.currentTarget.getBoundingClientRect();
                    const isTopHalf = event.clientY < rect.top + rect.height / 2;
                    onDragOverIndex(status, isTopHalf ? index : index + 1);
                  }
                : undefined
            }
          >
            <TaskCard
              task={task}
              canEdit={canEdit}
              canDelete={canDelete}
              isBusy={movingTaskId === task.id}
              isDragging={draggingTaskId === task.id}
              dropEdge={
                dropIndex === index
                  ? 'before'
                  : dropIndex === tasks.length && index === tasks.length - 1
                    ? 'after'
                    : null
              }
              onDragStart={onDragStartTask}
              onDragEnd={onDragEndTask}
              onMoveToColumn={onMoveToColumn}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          </div>
        ))}

        {tasks.length === 0 && (
          <div
            className={[
              'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-3 py-8 text-center transition-colors',
              isDropActive ? 'border-ink/25 text-ink-soft' : 'border-line-strong/70 text-ink-faint',
            ].join(' ')}
          >
            <p className="text-[12px] font-medium">{isDragging ? 'Drop here' : 'Nothing here yet'}</p>
            <p className="text-[11px] leading-snug text-ink-faint/90">
              {isDragging
                ? 'Release to move the card'
                : canCreate
                  ? 'Drag a card in, or add one'
                  : 'No tasks in this column'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
