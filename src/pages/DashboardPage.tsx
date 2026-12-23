import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TeamBadgeIcon } from '../components/ui/TeamIcon';
import { Avatar } from '../components/ui/Avatar';
import { TaskDetailModal } from '../components/modals/TaskDetailModal';
import { EventModal } from '../components/modals/EventModal';
import { Task } from '../types';
import {
  formatRelativeTime,
  formatShortDate,
  isTaskOverdue,
  PRIORITY_LABELS,
  PRIORITY_TEXT_COLORS,
  STATUS_LABELS,
} from '../utils/helpers';

export const DashboardPage: React.FC = () => {
  const {
    state,
    navigate,
    openTeamWorkspace,
    setCreateTeamModalOpen,
    moveTaskStatus,
  } = useApp();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [quickEventOpen, setQuickEventOpen] = useState(false);

  const myTasks = state.tasks.filter((t) => t.assigneeIds.includes(state.user.id));
  const pendingTasks = myTasks.filter((t) => t.status !== 'done');
  const completedTasks = myTasks.filter((t) => t.status === 'done');

  const upcomingDeadlines = [...myTasks]
    .filter((t) => t.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const upcomingEvents = [...state.events]
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
    .slice(0, 4);

  const recentWorkspaces = state.recentTeamIds
    .map((id) => state.teams.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const firstName = state.user.name.split(' ')[0] || 'there';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Overview across {state.teams.length} active team {state.teams.length === 1 ? 'workspace' : 'workspaces'} · {todayLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.teams.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setQuickEventOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 text-[#64748B]" />
                New event
              </button>
              <button
                type="button"
                onClick={() => setQuickTaskOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#64748B]" />
                New task
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setCreateTeamModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Create team
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigate({ page: 'create_team' })}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 text-left hover:border-[#CBD5E1] transition-colors"
        >
          <p className="text-xs font-medium text-[#64748B]">Total teams</p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#172033]">
            {state.teams.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Active workspaces</p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ page: 'my_tasks' })}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 text-left hover:border-[#CBD5E1] transition-colors"
        >
          <p className="text-xs font-medium text-[#64748B]">Assigned to me</p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#172033]">
            {myTasks.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Across all teams</p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ page: 'my_tasks' })}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 text-left hover:border-[#CBD5E1] transition-colors"
        >
          <p className="text-xs font-medium text-[#64748B]">Pending tasks</p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#4F46E5]">
            {pendingTasks.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Todo, active, or review</p>
        </button>

        <button
          type="button"
          onClick={() => navigate({ page: 'my_tasks' })}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 text-left hover:border-[#CBD5E1] transition-colors"
        >
          <p className="text-xs font-medium text-[#64748B]">Completed tasks</p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#16A34A]">
            {completedTasks.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {myTasks.length > 0 ? Math.round((completedTasks.length / myTasks.length) * 100) : 0}% completion rate
          </p>
        </button>
      </div>

      {/* Recently Accessed Workspaces */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#172033]">Recently accessed workspaces</h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'create_team' })}
            className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
          >
            View all teams
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentWorkspaces.length === 0 ? (
            <div className="md:col-span-3 rounded-xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#172033]">No teams yet</p>
              <p className="mt-1 text-sm text-[#64748B]">
                Create your first workspace or join an existing team with an invitation code.
              </p>
              <button
                type="button"
                onClick={() => setCreateTeamModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
              >
                <Plus className="w-4 h-4" />
                Create or join team
              </button>
            </div>
          ) : (
            recentWorkspaces.slice(0, 3).map((team) => {
            const teamTasks = state.tasks.filter((t) => t.teamId === team.id);
            const doneCount = teamTasks.filter((t) => t.status === 'done').length;
            const pct = teamTasks.length ? Math.round((doneCount / teamTasks.length) * 100) : 0;
            return (
              <button
                key={team.id}
                type="button"
                onClick={() => openTeamWorkspace(team.id, 'overview')}
                className="group rounded-xl border border-[#E2E8F0] bg-white p-5 text-left hover:border-[#4F46E5]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <TeamBadgeIcon iconKey={team.iconKey} color={team.accentColor} size="md" />
                    <span className="text-xs text-[#64748B]">{team.category}</span>
                  </div>
                  <h3 className="mt-3.5 text-base font-semibold text-[#172033] group-hover:text-[#4F46E5] transition-colors">
                    {team.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#64748B] line-clamp-2 leading-relaxed">
                    {team.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{team.members.length} members</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#172033]">
                      {doneCount}/{teamTasks.length} tasks ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: team.accentColor }}
                    />
                  </div>
                </div>
              </button>
            );
          }))}
        </div>
      </section>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 columns: Upcoming deadlines + Team Progress Overview */}
        <div className="xl:col-span-2 space-y-6">
          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-sm font-semibold text-[#172033]">Upcoming deadlines</h2>
                <p className="text-xs text-[#64748B]">Prioritized tasks assigned to you</p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'my_tasks' })}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                All tasks
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {upcomingDeadlines.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-[#64748B]">
                  All assigned tasks are completed.
                </div>
              ) : (
                upcomingDeadlines.map((task) => {
                  const team = state.teams.find((t) => t.id === task.teamId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => moveTaskStatus(task.id, 'done')}
                          aria-label={`Mark ${task.title} complete`}
                          className="shrink-0 text-[#CBD5E1] hover:text-[#16A34A] transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedTask(task)}
                          className="min-w-0 text-left flex-1"
                        >
                          <p className="text-sm font-medium text-[#172033] truncate hover:text-[#4F46E5]">
                            {task.title}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                            <span>{team?.name}</span>
                            <span aria-hidden="true">·</span>
                            <span>{STATUS_LABELS[task.status]}</span>
                            <span aria-hidden="true">·</span>
                            <span className={PRIORITY_TEXT_COLORS[task.priority]}>
                              {PRIORITY_LABELS[task.priority]}
                            </span>
                          </div>
                        </button>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-xs font-mono tabular-nums ${
                          isTaskOverdue(task.dueDate, task.status)
                            ? 'text-[#DC2626] font-medium'
                            : 'text-[#475569]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {isTaskOverdue(task.dueDate, task.status)
                          ? `Overdue · ${formatShortDate(task.dueDate)}`
                          : formatShortDate(task.dueDate)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Team progress table */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-sm font-semibold text-[#172033]">Team progress overview</h2>
                <p className="text-xs text-[#64748B]">Completion status across all workspaces</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                    <th className="px-5 py-3">Team</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Category</th>
                    <th className="px-4 py-3 text-right">Members</th>
                    <th className="px-4 py-3 text-right">Tasks</th>
                    <th className="px-5 py-3 w-40">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-sm">
                  {state.teams.map((team) => {
                    const teamTasks = state.tasks.filter((t) => t.teamId === team.id);
                    const done = teamTasks.filter((t) => t.status === 'done').length;
                    const pct = teamTasks.length ? Math.round((done / teamTasks.length) * 100) : 0;
                    return (
                      <tr
                        key={team.id}
                        onClick={() => openTeamWorkspace(team.id, 'overview')}
                        className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3 font-medium text-[#172033]">
                          <div className="flex items-center gap-2.5">
                            <TeamBadgeIcon iconKey={team.iconKey} color={team.accentColor} size="sm" />
                            <span className="truncate">{team.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#64748B] hidden sm:table-cell">
                          {team.category}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#475569]">
                          {team.members.length}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#475569]">
                          {done}/{teamTasks.length}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 rounded-full bg-[#F1F5F9] overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${pct}%`, backgroundColor: team.accentColor }}
                              />
                            </div>
                            <span className="w-8 text-right font-mono text-xs tabular-nums text-[#475569]">
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right column: Upcoming events & Recent activity */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-semibold text-[#172033]">Upcoming events</h2>
              <button
                type="button"
                onClick={() => navigate({ page: 'calendar' })}
                className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Calendar
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {upcomingEvents.map((evt) => {
                const team = state.teams.find((t) => t.id === evt.teamId);
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => navigate({ page: 'calendar' })}
                    className="flex w-full items-start gap-3 px-5 py-3.5 text-left hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="shrink-0 w-11 rounded-lg bg-[#EEF2FF] py-1.5 text-center">
                      <p className="text-[10px] font-medium text-[#4F46E5] leading-none">
                        {new Date(`${evt.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' })}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-[#172033] leading-none">
                        {evt.date.slice(8, 10)}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#172033] truncate">{evt.title}</p>
                      <p className="mt-0.5 text-xs text-[#64748B] truncate">
                        {team?.name} · <span className="tabular-nums">{evt.startTime}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-semibold text-[#172033]">Recent activity</h2>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {state.activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-3 px-5 py-3">
                  <Avatar
                    initials={act.actorInitials}
                    color={act.actorColor}
                    size="xs"
                    className="ring-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#334155] leading-relaxed">
                      <span className="font-semibold text-[#172033]">{act.actorName}</span>{' '}
                      {act.action}{' '}
                      <span className="font-medium text-[#172033]">{act.target}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8] tabular-nums">
                      {formatRelativeTime(act.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      {selectedTask && (
        <TaskDetailModal
          open={Boolean(selectedTask)}
          onClose={() => setSelectedTask(null)}
          teamId={selectedTask.teamId}
          task={selectedTask}
        />
      )}

      {quickTaskOpen && state.teams[0] && (
        <TaskDetailModal
          open={quickTaskOpen}
          onClose={() => setQuickTaskOpen(false)}
          teamId={state.teams[0].id}
          allowTeamSelect
        />
      )}

      <EventModal
        open={quickEventOpen}
        onClose={() => setQuickEventOpen(false)}
      />
    </div>
  );
};
