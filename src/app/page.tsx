'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckSquare, Eye, GripVertical, Plus, RefreshCw } from 'lucide-react';
import { SpaceType, TASK_STATUSES, Task, TaskFormData, TaskStatus, TeamRole } from '@/types/task';
import { fakeApi, LimitReachedError } from '@/lib/fakeApi';
import { applyMove, daysUntil, todayISO } from '@/lib/board';
import { SpaceSwitcher } from '@/components/SpaceSwitcher';
import { RoleSelector } from '@/components/RoleSelector';
import { UpgradeBanner } from '@/components/UpgradeBanner';
import { KanbanBoard } from '@/components/KanbanBoard';
import { TaskFormModal } from '@/components/TaskFormModal';

const MAX_TASKS = 5;

export default function TeamPlannerPage() {
  const [activeSpace, setActiveSpace] = useState<SpaceType>('personal');
  const [teamRole, setTeamRole] = useState<TeamRole>('Owner');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
  const [isSubmittingModal, setIsSubmittingModal] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<{
    message: string;
    retryAction: () => Promise<void>;
  } | null>(null);

  const [showUpgradePrompt, setShowUpgradePrompt] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [createStatus, setCreateStatus] = useState<TaskStatus>('To do');
  const [createDueDate, setCreateDueDate] = useState('');
  const [modalSession, setModalSession] = useState(0);

  const canCreate = activeSpace === 'personal' || teamRole === 'Owner' || teamRole === 'Member';
  const canEdit = activeSpace === 'personal' || teamRole === 'Owner' || teamRole === 'Member';
  const canDelete = activeSpace === 'personal' || teamRole === 'Owner';

  const reload = useCallback(() => {
    setIsLoading(true);
    setFetchError(null);
    setMutationError(null);
    setShowUpgradePrompt(false);
    setRequestId((id) => id + 1);
  }, []);

  useEffect(() => {
    let isCurrent = true;

    fakeApi.fetchTasks(activeSpace).then(
      (data) => {
        if (!isCurrent) return;
        setTasks(data);
        setIsLoading(false);
      },
      (err: unknown) => {
        if (!isCurrent) return;
        setFetchError(err instanceof Error ? err.message : 'Failed to load tasks.');
        setIsLoading(false);
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [activeSpace, requestId]);

  const handleSpaceSwitch = (newSpace: SpaceType) => {
    if (newSpace === activeSpace) return;
    setActiveSpace(newSpace);
    reload();
  };

  const handleOpenCreateModal = (status: TaskStatus = 'To do') => {
    if (!canCreate) return;
    if (tasks.length >= MAX_TASKS) {
      setShowUpgradePrompt(true);
      return;
    }
    setCreateStatus(status);
    setCreateDueDate(todayISO());
    setEditingTask(null);
    setModalSession((session) => session + 1);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    if (!canEdit) return;
    setEditingTask(task);
    setModalSession((session) => session + 1);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (formData: TaskFormData) => {
    const targetSpace = activeSpace;
    setIsSubmittingModal(true);
    setMutationError(null);

    try {
      const next = editingTask
        ? await fakeApi.updateTask(targetSpace, editingTask.id, formData)
        : await fakeApi.createTask(targetSpace, formData);

      setTasks(next);
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      if (err instanceof LimitReachedError) {
        setIsModalOpen(false);
        setShowUpgradePrompt(true);
      } else {
        setIsModalOpen(false);
        setMutationError({
          message: err instanceof Error ? err.message : 'Action failed.',
          retryAction: () => handleSaveTask(formData),
        });
      }
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleMoveTask = async (task: Task, newStatus: TaskStatus, index: number) => {
    if (!canEdit) return;

    const previous = tasks;
    setTasks((current) => applyMove(current, task.id, newStatus, index));
    setMovingTaskId(task.id);
    setMutationError(null);

    try {
      const next = await fakeApi.moveTask(activeSpace, task.id, newStatus, index);
      setTasks(next);
    } catch (err) {
      setTasks(previous);
      setMutationError({
        message: err instanceof Error ? err.message : 'Could not move the task.',
        retryAction: () => handleMoveTask(task, newStatus, index),
      });
    } finally {
      setMovingTaskId(null);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    if (!canDelete) return;
    const targetSpace = activeSpace;
    setMovingTaskId(task.id);
    setMutationError(null);

    try {
      const next = await fakeApi.deleteTask(targetSpace, task.id);
      setTasks(next);
      setShowUpgradePrompt(false);
    } catch (err) {
      setMutationError({
        message: err instanceof Error ? err.message : 'Could not delete the task.',
        retryAction: () => handleDeleteTask(task),
      });
    } finally {
      setMovingTaskId(null);
    }
  };

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.status === 'Done').length;
    const overdue = tasks.filter(
      (task) => task.status !== 'Done' && (daysUntil(task.dueDate) ?? 0) < 0,
    ).length;
    return { done, overdue };
  }, [tasks]);

  const spaceLabel = activeSpace === 'personal' ? 'Personal board' : 'Team board';

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-ink text-canvas">
              <CheckSquare className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <div className="leading-none">
              <p className="font-serif text-[17px] tracking-[-0.01em] text-ink">Team Planner</p>
              <p className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.22em] text-ink-faint sm:block">
                Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SpaceSwitcher
              activeSpace={activeSpace}
              onSwitch={handleSpaceSwitch}
              disabled={isLoading}
            />
            {canCreate && (
              <button
                type="button"
                aria-label="New task"
                disabled={isLoading || !!fetchError}
                onClick={() => handleOpenCreateModal()}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[12.5px] font-medium text-canvas transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New task</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] px-4 pb-20 pt-7 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
              {activeSpace} workspace
            </p>
            <h1 className="mt-1.5 font-serif text-[32px] leading-none tracking-[-0.02em] text-ink sm:text-[36px]">
              {spaceLabel}
            </h1>
            <p className="mt-2.5 text-[12.5px] text-ink-soft">
              {tasks.length === 0 ? (
                'No tasks yet'
              ) : (
                <>
                  {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                  {stats.done > 0 && ` · ${stats.done} done`}
                  {stats.overdue > 0 && (
                    <span className="text-clay"> · {stats.overdue} overdue</span>
                  )}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canEdit && (
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-paper/70 px-3 py-1.5 text-[11px] text-ink-faint lg:inline-flex">
                <GripVertical className="h-3 w-3" aria-hidden />
                Drag cards to reorder
              </span>
            )}
            {activeSpace === 'team' && (
              <RoleSelector role={teamRole} onChange={(role) => setTeamRole(role)} />
            )}
            <QuotaMeter used={tasks.length} max={MAX_TASKS} />

          </div>
        </div>

        <div className="mt-5 space-y-3">
          {(showUpgradePrompt || (!isLoading && !fetchError && tasks.length >= MAX_TASKS)) && (
            <UpgradeBanner
              space={activeSpace}
              onDismiss={showUpgradePrompt ? () => setShowUpgradePrompt(false) : undefined}
            />
          )}

          {activeSpace === 'team' && !canEdit && !isLoading && !fetchError && (
            <div className="flex items-center gap-2 rounded-card border border-line bg-paper/70 px-3.5 py-2.5 text-[12px] text-ink-soft">
              <Eye className="h-3.5 w-3.5 shrink-0 text-clay" aria-hidden />
              <span>
                Viewing as <strong className="font-medium text-ink">Guest</strong> — the board is
                read-only.
              </span>
            </div>
          )}

          {mutationError && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-card border border-clay/25 bg-clay-soft px-3.5 py-3 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2 text-[12.5px] font-medium text-clay">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                <span>{mutationError.message}</span>
              </div>
              <button
                type="button"
                onClick={() => mutationError.retryAction()}
                className="inline-flex items-center justify-center gap-1.5 self-start rounded-full bg-clay px-3 py-1.5 text-[11.5px] font-medium text-paper transition-colors hover:bg-clay/90 sm:self-center"
              >
                <RefreshCw className="h-3 w-3" aria-hidden />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-7">
          {isLoading && <BoardSkeleton />}

          {!isLoading && fetchError && (
            <div
              role="alert"
              className="mx-auto mt-6 flex max-w-md flex-col items-center rounded-card border border-line bg-paper px-6 py-12 text-center"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-clay-soft text-clay">
                <AlertCircle className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-3 font-serif text-[20px] text-ink">Couldn&apos;t load the board</h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{fetchError}</p>
              <button
                type="button"
                onClick={reload}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[12.5px] font-medium text-canvas transition-colors hover:bg-ink/85"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                <span>Try again</span>
              </button>
            </div>
          )}

          {!isLoading && !fetchError && (
            <KanbanBoard
              tasks={tasks}
              canEdit={canEdit}
              canDelete={canDelete}
              canCreate={canCreate}
              movingTaskId={movingTaskId}
              onMoveTask={handleMoveTask}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onQuickAdd={handleOpenCreateModal}
            />
          )}
        </div>
      </main>

      <TaskFormModal
        key={modalSession}
        isOpen={isModalOpen}
        editingTask={editingTask}
        initialStatus={createStatus}
        initialDueDate={createDueDate}
        isSubmitting={isSubmittingModal}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />
    </div>
  );
}

function QuotaMeter({ used, max }: { used: number; max: number }) {
  const isFull = used >= max;
  const percent = Math.min(100, Math.round((used / max) * 100));

  return (
    <div
      title={`${used} of ${max} free tasks used`}
      className="inline-flex items-center gap-2.5 rounded-full border border-line bg-paper/70 py-1.5 pl-3 pr-3.5"
    >
      <span
        className={`text-[11.5px] font-semibold tabular-nums ${isFull ? 'text-clay' : 'text-ink'}`}
      >
        {used}
        <span className="font-medium text-ink-faint">/{max}</span>
      </span>
      <span className="h-1 w-14 overflow-hidden rounded-full bg-line">
        <span
          className={`block h-full rounded-full transition-[width] duration-300 ${
            isFull ? 'bg-clay' : 'bg-olive'
          }`}
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="text-[11px] text-ink-faint">free tasks</span>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Loading tasks…</p>
      <div className="grid gap-x-4 gap-y-6 md:grid-cols-3" aria-hidden>
        {TASK_STATUSES.map((status, columnIndex) => (
          <div key={status}>
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className="h-[7px] w-[7px] rounded-full bg-line-strong" />
              <span
                className="h-2.5 w-16 animate-pulse rounded-full bg-line"
                style={{ animationDelay: `${columnIndex * 90}ms` }}
              />
            </div>
            <div className="space-y-2.5 rounded-2xl border border-line/70 bg-ink/[0.022] p-2">
              {[0, 1, 2].slice(0, columnIndex === 1 ? 1 : 2).map((row) => (
                <div
                  key={row}
                  className="h-[76px] animate-pulse rounded-card border border-line/50 bg-paper/60"
                  style={{ animationDelay: `${(columnIndex * 2 + row) * 100}ms` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
