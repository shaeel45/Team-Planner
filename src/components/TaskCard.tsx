'use client';

import React from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { TASK_STATUSES, Task, TaskStatus } from '@/types/task';
import { formatCalendarDate, formatDueDate } from '@/lib/board';

interface TaskCardProps {
  task: Task;
  canEdit: boolean;
  canDelete: boolean;
  isBusy: boolean;
  isDragging: boolean;
  dropEdge: 'before' | 'after' | null;
  onDragStart: (event: React.DragEvent<HTMLElement>, task: Task) => void;
  onDragEnd: () => void;
  onMoveToColumn: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const DUE_TONE: Record<'overdue' | 'today' | 'normal', string> = {
  overdue: 'text-clay',
  today: 'text-ink',
  normal: 'text-ink-faint',
};

export function TaskCard({
  task,
  canEdit,
  canDelete,
  isBusy,
  isDragging,
  dropEdge,
  onDragStart,
  onDragEnd,
  onMoveToColumn,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const isDone = task.status === 'Done';
  const due = formatDueDate(task.dueDate);
  const dueLabel = isDone ? formatCalendarDate(task.dueDate) : due.label;
  const statusIndex = TASK_STATUSES.indexOf(task.status);
  const previousStatus = statusIndex > 0 ? TASK_STATUSES[statusIndex - 1] : null;
  const nextStatus = statusIndex < TASK_STATUSES.length - 1 ? TASK_STATUSES[statusIndex + 1] : null;

  return (
    <article
      data-task-card
      draggable={canEdit && !isBusy}
      onDragStart={(event) => onDragStart(event, task)}
      onDragEnd={onDragEnd}
      aria-label={`${task.title}. ${task.status} column.`}
      className={[
        'group relative rounded-card border border-line/90 bg-paper p-3.5',
        'transition-[transform,box-shadow,border-color,opacity] duration-150 ease-out',
        canEdit ? 'cursor-grab active:cursor-grabbing' : '',
        'hover:-translate-y-0.5 hover:border-line-strong',
        'hover:shadow-[0_10px_22px_-16px_rgba(27,26,21,0.55)]',
        isDragging ? 'shadow-none opacity-35' : '',
        isBusy ? 'opacity-70' : '',
        isDone ? 'bg-paper/70' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dropEdge === 'before' && <DropLine position="before" />}
      {dropEdge === 'after' && <DropLine position="after" />}

      <div className="flex items-start gap-2">
        <h3
          className={`min-w-0 flex-1 text-[13.5px] font-medium leading-[1.35] tracking-[-0.006em] ${
            isDone ? 'text-ink-faint' : 'text-ink'
          }`}
        >
          {task.title}
        </h3>

        <span
          aria-hidden
          className={`-mr-1 -mt-0.5 shrink-0 rounded p-0.5 text-line-strong transition-colors ${
            canEdit ? 'group-hover:text-ink-faint' : 'invisible'
          }`}
        >
          {isBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-ink-faint" />
          ) : (
            <GripVertical className="h-3.5 w-3.5" />
          )}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums ${
            isDone ? 'text-ink-faint/80' : DUE_TONE[due.tone]
          }`}
        >
          <CalendarDays className="h-3 w-3" aria-hidden />
          {dueLabel}
        </span>

        <div className="flex items-center gap-0.5">
          {canEdit && (
            <>
              <CardAction
                label={previousStatus ? `Move to ${previousStatus}` : 'Already in the first column'}
                disabled={!previousStatus || isBusy}
                onClick={() => previousStatus && onMoveToColumn(task, previousStatus)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </CardAction>

              <CardAction
                label={nextStatus ? `Move to ${nextStatus}` : 'Already in the last column'}
                disabled={!nextStatus || isBusy}
                onClick={() => nextStatus && onMoveToColumn(task, nextStatus)}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </CardAction>

              <span aria-hidden className="mx-1 h-3.5 w-px bg-line" />
            </>
          )}

          {canEdit && (
            <CardAction label="Edit task" disabled={isBusy} onClick={() => onEdit(task)}>
              <Pencil className="h-3.5 w-3.5" />
            </CardAction>
          )}

          {canDelete && (
            <CardAction
              label="Delete task"
              disabled={isBusy}
              danger
              onClick={() => onDelete(task)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </CardAction>
          )}
        </div>
      </div>
    </article>
  );
}

function DropLine({ position }: { position: 'before' | 'after' }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute -left-0.5 -right-0.5 flex items-center ${
        position === 'before' ? '-top-[7px]' : '-bottom-[7px]'
      }`}
    >
      <span className="h-[3px] w-[3px] rounded-full bg-ink" />
      <span className="h-px flex-1 bg-ink/70" />
    </span>
  );
}

interface CardActionProps {
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function CardAction({ label, disabled, danger, onClick, children }: CardActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-7 w-7 place-items-center rounded-md text-ink-faint transition-colors disabled:cursor-not-allowed disabled:opacity-25 sm:h-6 sm:w-6 ${
        danger ? 'hover:bg-clay-soft hover:text-clay' : 'hover:bg-ink/[0.06] hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
