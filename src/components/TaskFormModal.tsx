'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { TASK_STATUSES, Task, TaskFormData, TaskStatus } from '@/types/task';
import { STATUS_DOT } from '@/lib/board';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  initialStatus?: TaskStatus;
  initialDueDate?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  initialStatus = 'To do',
  initialDueDate = '',
  isSubmitting,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? initialDueDate);
  const [status, setStatus] = useState<TaskStatus>(editingTask?.status ?? initialStatus);
  const [validationError, setValidationError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => titleRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim()) {
      setValidationError('Give the task a title.');
      titleRef.current?.focus();
      return;
    }
    if (!dueDate) {
      setValidationError('Pick a due date.');
      return;
    }

    setValidationError('');
    await onSubmit({ title, dueDate, status });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/25 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-[440px] rounded-t-2xl border border-line bg-paper p-5 shadow-[0_30px_90px_-30px_rgba(27,26,21,0.55)] sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
              {editingTask ? 'Edit task' : 'New task'}
            </p>
            <h2
              id="task-modal-title"
              className="mt-1 font-serif text-[22px] leading-tight tracking-[-0.01em] text-ink"
            >
              {editingTask ? 'Update the details' : 'What needs doing?'}
            </h2>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 place-items-center rounded-full text-ink-faint transition-colors hover:bg-ink/[0.07] hover:text-ink disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          {validationError && (
            <div className="flex items-center gap-2 rounded-lg bg-clay-soft px-3 py-2 text-[12px] font-medium text-clay">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="task-title"
              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint"
            >
              Title
            </label>
            <input
              ref={titleRef}
              id="task-title"
              type="text"
              placeholder="e.g. Review the Q4 roadmap"
              value={title}
              disabled={isSubmitting}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas/60 px-3 py-2.5 text-[13.5px] text-ink transition-colors placeholder:text-ink-faint/70 focus:border-ink/40 focus:bg-paper focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="task-due-date"
              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint"
            >
              Due date
            </label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              disabled={isSubmitting}
              onChange={(event) => setDueDate(event.target.value)}
              className="mt-1.5 w-full rounded-[10px] border border-line bg-canvas/60 px-3 py-2.5 text-[13.5px] text-ink transition-colors focus:border-ink/40 focus:bg-paper focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Column
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[10px] border border-line bg-canvas/60 p-1">
              {TASK_STATUSES.map((option) => {
                const isActive = status === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    disabled={isSubmitting}
                    onClick={() => setStatus(option)}
                    className={[
                      'inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] font-medium transition-colors disabled:opacity-60',
                      isActive
                        ? 'bg-paper text-ink shadow-[0_1px_2px_rgba(27,26,21,0.12)]'
                        : 'text-ink-faint hover:text-ink',
                    ].join(' ')}
                  >
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: STATUS_DOT[option] }}
                    />
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-full px-3.5 py-2 text-[12.5px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[12.5px] font-medium text-canvas transition-colors hover:bg-ink/85 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingTask ? 'Save changes' : 'Create task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
