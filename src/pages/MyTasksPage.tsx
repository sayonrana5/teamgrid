import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Kanban,
  List,
  MessageSquare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskPriority, TaskStatus } from '../types';
import {
  formatShortDate,
  isTaskOverdue,
  PRIORITY_LABELS,
  PRIORITY_RANK,
  PRIORITY_TEXT_COLORS,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
} from '../utils/helpers';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { TaskDetailModal } from '../components/modals/TaskDetailModal';

export const MyTasksPage: React.FC = () => {
  const { state, moveTaskStatus } = useApp();
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [sortBy, setSortBy] = useState<'due' | 'priority' | 'title'>('due');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.tasks.filter((task) => {
      if (!task.assigneeIds.includes(state.user.id)) return false;
      if (teamFilter !== 'all' && task.teamId !== teamFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (q && !task.title.toLowerCase().includes(q) && !task.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return list.sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });
  }, [state.tasks, state.user.id, search, teamFilter, priorityFilter, statusFilter, sortBy]);

  const hasFilters = Boolean(
    search.trim() || teamFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all'
  );

  const clearFilters = () => {
    setSearch('');
    setTeamFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  const getTeam = (teamId: string) => state.teams.find((t) => t.id === teamId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">My Tasks</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {filteredTasks.length} tasks assigned to you across your workspaces
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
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
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'kanban' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Board
            </button>
          </div>
          {state.teams[0] && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New task
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your tasks..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          >
            <option value="all">All teams</option>
            {state.teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          >
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'due' | 'priority' | 'title')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          >
            <option value="due">Sort: Due date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#64748B] hover:text-[#172033] hover:bg-[#F1F5F9]"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="w-5 h-5" />}
          title={hasFilters ? 'No matching tasks' : 'No tasks assigned yet'}
          description={
            hasFilters
              ? 'Try clearing your filters or create a new task assigned to you.'
              : 'Tasks assigned to you across all teams will appear here.'
          }
          actionLabel={hasFilters ? 'Clear filters' : state.teams.length > 0 ? 'Create task' : undefined}
          onAction={hasFilters ? clearFilters : state.teams.length > 0 ? () => setCreateOpen(true) : undefined}
        />
      ) : viewMode === 'list' ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3 hidden md:table-cell">Subtasks</th>
                  <th className="px-5 py-3 text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {filteredTasks.map((task) => {
                  const team = getTeam(task.teamId);
                  const doneSub = task.subtasks.filter((s) => s.completed).length;
                  return (
                    <tr
                      key={task.id}
                      onClick={() => setActiveTask(task)}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5 max-w-[320px]">
                        <p className="font-medium text-[#172033] truncate">{task.title}</p>
                        {task.comments.length > 0 && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#94A3B8]">
                            <MessageSquare className="w-3 h-3" />
                            {task.comments.length}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                        {team?.name}
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={task.status}
                          onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                          className={`rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-medium ${STATUS_STYLES[task.status].text}`}
                        >
                          {STATUS_ORDER.map((s) => (
                            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td className={`px-4 py-3.5 text-xs font-medium whitespace-nowrap ${PRIORITY_TEXT_COLORS[task.priority]}`}>
                        {PRIORITY_LABELS[task.priority]}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-[#64748B] hidden md:table-cell">
                        {task.subtasks.length > 0 ? `${doneSub}/${task.subtasks.length}` : '—'}
                      </td>
                      <td className={`px-5 py-3.5 text-right text-xs font-mono tabular-nums whitespace-nowrap ${isTaskOverdue(task.dueDate, task.status) ? 'text-[#DC2626] font-medium' : 'text-[#475569]'}`}>
                        {isTaskOverdue(task.dueDate, task.status)
                          ? `Overdue · ${formatShortDate(task.dueDate)}`
                          : formatShortDate(task.dueDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2 thin-scrollbar">
          <div className="grid grid-cols-4 gap-4 min-w-[920px]">
            {STATUS_ORDER.map((colStatus) => {
              const colTasks = filteredTasks.filter((t) => t.status === colStatus);
              return (
                <div
                  key={colStatus}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedTaskId) {
                      moveTaskStatus(draggedTaskId, colStatus);
                      setDraggedTaskId(null);
                    }
                  }}
                  className="flex flex-col rounded-xl bg-[#F1F5F9]/75 border border-[#E2E8F0] p-3 min-h-[400px]"
                >
                  <div className="flex items-center justify-between px-1 pb-3">
                    <span className="text-sm font-semibold text-[#172033]">
                      {STATUS_LABELS[colStatus]}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#64748B]">
                      {colTasks.length}
                    </span>
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {colTasks.map((task) => {
                      const team = getTeam(task.teamId);
                      const doneSub = task.subtasks.filter((s) => s.completed).length;
                      const members = team?.members.filter((m) => task.assigneeIds.includes(m.userId)) || [];
                      return (
                        <button
                          key={task.id}
                          type="button"
                          draggable
                          onDragStart={() => setDraggedTaskId(task.id)}
                          onClick={() => setActiveTask(task)}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-left hover:border-[#4F46E5]/50 transition-colors cursor-grab active:cursor-grabbing"
                        >
                          <p className="text-xs text-[#64748B] truncate">{team?.name}</p>
                          <p className="mt-1 text-sm font-medium text-[#172033] leading-snug">
                            {task.title}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                            <span className={`font-medium ${PRIORITY_TEXT_COLORS[task.priority]}`}>
                              {PRIORITY_LABELS[task.priority]}
                            </span>
                            <span className="font-mono tabular-nums text-[#64748B]">
                              {formatShortDate(task.dueDate)}
                            </span>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between">
                            <div className="flex -space-x-1.5">
                              {members.slice(0, 3).map((m) => (
                                <Avatar key={m.userId} initials={m.initials} color={m.avatarColor} name={m.name} size="xs" />
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                                {task.subtasks.length > 0 ? `${doneSub}/${task.subtasks.length}` : ''}
                              </span>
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
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTask && (
        <TaskDetailModal
          open={Boolean(activeTask)}
          onClose={() => setActiveTask(null)}
          teamId={activeTask.teamId}
          task={activeTask}
        />
      )}

      {createOpen && state.teams[0] && (
        <TaskDetailModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          teamId={teamFilter !== 'all' ? teamFilter : state.teams[0].id}
          allowTeamSelect
        />
      )}
    </div>
  );
};
