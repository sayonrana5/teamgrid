import React, { useMemo, useState } from 'react';
import { Kanban, List, MessageSquare, Plus, Search, X } from 'lucide-react';
import { Task, TaskPriority, TaskStatus, Team, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { TaskDetailModal } from '../../components/modals/TaskDetailModal';
import {
  formatShortDate,
  isTaskOverdue,
  PRIORITY_LABELS,
  PRIORITY_RANK,
  PRIORITY_TEXT_COLORS,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
} from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface BoardSectionPageProps {
  team: Team;
  section: WorkspaceSection;
}

export const BoardSectionPage: React.FC<BoardSectionPageProps> = ({ team, section }) => {
  const { state, moveTaskStatus, getCurrentUserRole } = useApp();
  const perms = getPermissions(getCurrentUserRole(team.id));

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'due' | 'priority' | 'title'>('due');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialStatus, setModalInitialStatus] = useState<TaskStatus>('todo');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const hasFilters = Boolean(search.trim() || priorityFilter !== 'all' || assigneeFilter !== 'all');

  const canModifyTask = (task: Task): boolean => {
    const isAssigned = task.assigneeIds.includes(state.user.id);
    return perms.canEditAnyTask || (perms.canEditAssignedTask && isAssigned);
  };

  const tasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.tasks.filter((t) => {
      if (t.teamId !== team.id) return false;
      const primaryBoard = team.sections.find((s) => s.type === 'board' && !s.deletedAt)?.id;
      const matchesSection =
        t.sectionId === section.id ||
        (section.id === primaryBoard && !team.sections.some((s) => s.id === t.sectionId && !s.deletedAt));
      if (!matchesSection) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'all' && !t.assigneeIds.includes(assigneeFilter)) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });
  }, [state.tasks, team, section.id, search, priorityFilter, assigneeFilter, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setPriorityFilter('all');
    setAssigneeFilter('all');
  };

  const openCreate = (status: TaskStatus = 'todo') => {
    setSelectedTask(null);
    setModalInitialStatus(status);
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">{section.name}</h2>
          {section.description && <p className="text-xs text-[#64748B]">{section.description}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'kanban' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>
          {perms.canCreateTask && (
            <button
              type="button"
              onClick={() => openCreate('todo')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New task
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tasks..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-1.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
          >
            <option value="all">All assignees</option>
            {team.members.map((m) => (
              <option key={m.userId} value={m.userId}>{m.name}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'due' | 'priority' | 'title')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
          >
            <option value="due">Sort: Due date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] hover:bg-[#F1F5F9]"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Board / List */}
      {tasks.length === 0 && viewMode === 'list' ? (
        <EmptyState
          icon={<Kanban className="w-5 h-5" />}
          title={hasFilters ? 'No tasks match your filters' : 'No tasks on this board'}
          description={
            hasFilters
              ? 'Try clearing your search or filters to view all tasks on this board.'
              : 'Create your first task to start organizing work across Todo, In Progress, In Review, and Done.'
          }
          actionLabel={hasFilters ? 'Clear filters' : perms.canCreateTask ? 'Create task' : undefined}
          onAction={hasFilters ? clearFilters : perms.canCreateTask ? () => openCreate('todo') : undefined}
        />
      ) : viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-2 thin-scrollbar">
          <div className="grid grid-cols-4 gap-4 min-w-[960px]">
            {STATUS_ORDER.map((colStatus) => {
              const colTasks = tasks.filter((t) => t.status === colStatus);
              const isDropTarget = dragOverCol === colStatus;
              return (
                <div
                  key={colStatus}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCol(colStatus);
                  }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={() => {
                    if (draggedTaskId) {
                      const dragged = state.tasks.find((t) => t.id === draggedTaskId);
                      if (dragged && canModifyTask(dragged)) {
                        moveTaskStatus(draggedTaskId, colStatus);
                      } else if (dragged) {
                        moveTaskStatus(draggedTaskId, colStatus); // triggers permission toast
                      }
                    }
                    setDraggedTaskId(null);
                    setDragOverCol(null);
                  }}
                  className={`flex flex-col rounded-xl border p-3 min-h-[460px] transition-colors ${
                    isDropTarget
                      ? 'border-[#4F46E5] bg-[#EEF2FF]/60'
                      : 'border-[#E2E8F0] bg-[#F1F5F9]/75'
                  }`}
                >
                  <div className="flex items-center justify-between px-1 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[colStatus].bar}`} />
                      <span className="text-sm font-semibold text-[#172033]">
                        {STATUS_LABELS[colStatus]}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#64748B]">
                        {colTasks.length}
                      </span>
                    </div>
                    {perms.canCreateTask && (
                      <button
                        type="button"
                        onClick={() => openCreate(colStatus)}
                        aria-label={`Add task to ${STATUS_LABELS[colStatus]}`}
                        className="rounded p-1 text-[#64748B] hover:bg-white hover:text-[#172033]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {colTasks.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#CBD5E1] px-3 py-6 text-center text-xs text-[#94A3B8]">
                        {hasFilters ? 'No matches' : 'Drop tasks here'}
                      </div>
                    ) : (
                      colTasks.map((task) => {
                        const assignees = team.members.filter((m) => task.assigneeIds.includes(m.userId));
                        const doneSub = task.subtasks.filter((s) => s.completed).length;
                        const editable = canModifyTask(task);
                        const overdue = isTaskOverdue(task.dueDate, task.status);
                        return (
                          <div
                            key={task.id}
                            draggable={editable}
                            onDragStart={() => setDraggedTaskId(task.id)}
                            onDragEnd={() => {
                              setDraggedTaskId(null);
                              setDragOverCol(null);
                            }}
                            onClick={() => openEdit(task)}
                            className={`rounded-lg border border-[#E2E8F0] bg-white p-3.5 hover:border-[#4F46E5]/50 transition-colors cursor-pointer ${
                              editable ? 'active:cursor-grabbing' : ''
                            }`}
                          >
                            <p className="text-sm font-medium text-[#172033] leading-snug">
                              {task.title}
                            </p>

                            {task.labels.length > 0 && (
                              <p className="mt-1.5 text-[11px] text-[#64748B]">
                                {task.labels.join(' · ')}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                              <span className={`font-medium ${PRIORITY_TEXT_COLORS[task.priority]}`}>
                                {PRIORITY_LABELS[task.priority]}
                              </span>
                              <span className={`font-mono tabular-nums ${overdue ? 'text-[#DC2626] font-medium' : 'text-[#64748B]'}`}>
                                {overdue ? `Overdue · ${formatShortDate(task.dueDate)}` : formatShortDate(task.dueDate)}
                              </span>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                              <div className="flex -space-x-1.5">
                                {assignees.slice(0, 3).map((m) => (
                                  <Avatar key={m.userId} initials={m.initials} color={m.avatarColor} name={m.name} size="xs" />
                                ))}
                              </div>
                              <div className="flex items-center gap-2">
                                {task.subtasks.length > 0 && (
                                  <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                                    {doneSub}/{task.subtasks.length}
                                  </span>
                                )}
                                {task.comments.length > 0 && (
                                  <span className="inline-flex items-center gap-0.5 text-[11px] font-mono tabular-nums text-[#64748B]">
                                    <MessageSquare className="w-3 h-3" />
                                    {task.comments.length}
                                  </span>
                                )}
                                {editable && (
                                  <select
                                    aria-label={`Move ${task.title}`}
                                    value={task.status}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#475569] lg:hidden"
                                  >
                                    {STATUS_ORDER.map((s) => (
                                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3 hidden md:table-cell">Assignees</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Subtasks</th>
                  <th className="px-5 py-3 text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {tasks.map((task) => {
                  const assignees = team.members.filter((m) => task.assigneeIds.includes(m.userId));
                  const doneSub = task.subtasks.filter((s) => s.completed).length;
                  const editable = canModifyTask(task);
                  const overdue = isTaskOverdue(task.dueDate, task.status);
                  return (
                    <tr
                      key={task.id}
                      onClick={() => openEdit(task)}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5 max-w-[300px]">
                        <p className="font-medium text-[#172033] truncate">{task.title}</p>
                        {task.labels.length > 0 && (
                          <p className="text-xs text-[#64748B] truncate">{task.labels.join(' · ')}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          disabled={!editable}
                          value={task.status}
                          onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                          className={`rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-medium disabled:bg-[#F8FAFC] disabled:opacity-75 ${STATUS_STYLES[task.status].text}`}
                        >
                          {STATUS_ORDER.map((s) => (
                            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td className={`px-4 py-3.5 text-xs font-medium whitespace-nowrap ${PRIORITY_TEXT_COLORS[task.priority]}`}>
                        {PRIORITY_LABELS[task.priority]}
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell">
                        <div className="flex -space-x-1.5">
                          {assignees.slice(0, 3).map((m) => (
                            <Avatar key={m.userId} initials={m.initials} color={m.avatarColor} name={m.name} size="xs" />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-[#64748B] hidden sm:table-cell">
                        {task.subtasks.length > 0 ? `${doneSub}/${task.subtasks.length}` : '—'}
                      </td>
                      <td className={`px-5 py-3.5 text-right text-xs font-mono tabular-nums whitespace-nowrap ${overdue ? 'text-[#DC2626] font-medium' : 'text-[#475569]'}`}>
                        {overdue ? `Overdue · ${formatShortDate(task.dueDate)}` : formatShortDate(task.dueDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TaskDetailModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        teamId={team.id}
        sectionId={section.id}
        initialStatus={modalInitialStatus}
        task={selectedTask}
      />
    </div>
  );
};
