import React, { useState } from 'react';
import { ArrowRight, Calendar, FileText, Kanban, Link2, Plus, StickyNote } from 'lucide-react';
import { Task, Team } from '../../types';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { TaskDetailModal } from '../../components/modals/TaskDetailModal';
import {
  formatRelativeTime,
  formatShortDate,
  isTaskOverdue,
  PRIORITY_LABELS,
  PRIORITY_TEXT_COLORS,
  STATUS_LABELS,
} from '../../utils/helpers';
import { getPermissions, ROLE_META } from '../../utils/permissions';

interface TeamOverviewPageProps {
  team: Team;
}

export const TeamOverviewPage: React.FC<TeamOverviewPageProps> = ({ team }) => {
  const { state, openTeamWorkspace, getCurrentUserRole } = useApp();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newTaskOpen, setNewTaskOpen] = useState(false);

  const perms = getPermissions(getCurrentUserRole(team.id));
  const teamTasks = state.tasks.filter((t) => t.teamId === team.id);
  const doneTasks = teamTasks.filter((t) => t.status === 'done');
  const activeTasks = teamTasks.filter((t) => t.status === 'in_progress' || t.status === 'in_review');
  const completionPct = teamTasks.length ? Math.round((doneTasks.length / teamTasks.length) * 100) : 0;

  const teamEvents = state.events
    .filter((e) => e.teamId === team.id)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const teamActivities = state.activities
    .filter((a) => a.teamId === team.id)
    .slice(0, 5);

  const teamFilesCount = state.files.filter((f) => f.teamId === team.id).length;
  const teamLinksCount = state.links.filter((l) => l.teamId === team.id).length;
  const teamNotesCount = state.notes.filter((n) => n.teamId === team.id).length;

  const activeSections = [...team.sections]
    .filter((s) => !s.deletedAt)
    .sort((a, b) => a.order - b.order);

  const sectionIcon = (type: string) => {
    if (type === 'board') return <Kanban className="w-4 h-4 text-[#4F46E5]" />;
    if (type === 'calendar') return <Calendar className="w-4 h-4 text-[#4F46E5]" />;
    if (type === 'files') return <FileText className="w-4 h-4 text-[#4F46E5]" />;
    if (type === 'links') return <Link2 className="w-4 h-4 text-[#4F46E5]" />;
    return <StickyNote className="w-4 h-4 text-[#4F46E5]" />;
  };

  return (
    <div className="space-y-6">
      {/* Summary & Goal */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-[#172033]">About this workspace</h2>
          <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">{team.description}</p>
          {team.goalStatement && (
            <p className="mt-3 text-sm text-[#172033]">
              <span className="font-medium text-[#64748B]">Current goal: </span>
              {team.goalStatement}
            </p>
          )}
        </div>
        <div className="shrink-0 w-full lg:w-64 rounded-lg bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
            <span>Overall progress</span>
            <span className="font-mono font-semibold tabular-nums text-[#172033]">{completionPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${completionPct}%`, backgroundColor: team.accentColor }}
            />
          </div>
          <p className="mt-2 text-xs font-mono tabular-nums text-[#64748B]">
            {doneTasks.length} of {teamTasks.length} tasks completed
          </p>
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">Active tasks</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">{activeTasks.length}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">Files shared</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">{teamFilesCount}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">Saved links</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">{teamLinksCount}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">Notes & logs</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">{teamNotesCount}</p>
        </div>
      </div>

      {/* Workspace sections jump grid */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-[#172033]">Workspace sections</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => openTeamWorkspace(team.id, 'section', sec.id)}
              className="group flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 text-left hover:border-[#4F46E5]/50 transition-colors"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF]">
                {sectionIcon(sec.type)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#172033] group-hover:text-[#4F46E5] transition-colors truncate">
                  {sec.name}
                </p>
                <p className="mt-0.5 text-xs text-[#64748B] truncate">
                  {sec.description || `${sec.type} section`}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#CBD5E1] group-hover:text-[#4F46E5] shrink-0 mt-1" />
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Tasks snapshot */}
        <section className="xl:col-span-2 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-sm font-semibold text-[#172033]">Recent tasks</h3>
            {perms.canCreateTask && (
              <button
                type="button"
                onClick={() => setNewTaskOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add task
              </button>
            )}
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {teamTasks.length === 0 ? (
              <p className="px-5 py-8 text-sm text-[#64748B] text-center">No tasks created yet.</p>
            ) : (
              teamTasks.slice(0, 6).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedTask(task)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#172033] truncate">{task.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {STATUS_LABELS[task.status]} ·{' '}
                      <span className={PRIORITY_TEXT_COLORS[task.priority]}>
                        {PRIORITY_LABELS[task.priority]}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      isTaskOverdue(task.dueDate, task.status)
                        ? 'text-[#DC2626] font-medium'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {isTaskOverdue(task.dueDate, task.status)
                      ? `Overdue · ${formatShortDate(task.dueDate)}`
                      : formatShortDate(task.dueDate)}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Right rail: Events + Members + Activity */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <h3 className="text-sm font-semibold text-[#172033]">Team members</h3>
              <button
                type="button"
                onClick={() => openTeamWorkspace(team.id, 'members')}
                className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Manage
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {team.members.slice(0, 5).map((m) => (
                <div key={m.userId} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar initials={m.initials} color={m.avatarColor} name={m.name} size="xs" className="ring-0" />
                    <span className="text-sm text-[#172033] truncate">{m.name}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{ROLE_META[m.role].label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <h3 className="text-sm font-semibold text-[#172033]">Upcoming milestones</h3>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {teamEvents.length === 0 ? (
                <p className="px-5 py-6 text-xs text-[#64748B] text-center">No milestones scheduled.</p>
              ) : (
                teamEvents.map((evt) => (
                  <div key={evt.id} className="px-5 py-3">
                    <p className="text-sm font-medium text-[#172033] truncate">{evt.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                      {formatShortDate(evt.date)} · {evt.startTime}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {teamActivities.length > 0 && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold text-[#172033]">Latest activity</h3>
                <button
                  type="button"
                  onClick={() => openTeamWorkspace(team.id, 'activity')}
                  className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-[#F1F5F9]">
                {teamActivities.slice(0, 3).map((act) => (
                  <div key={act.id} className="px-5 py-3 text-xs text-[#334155]">
                    <span className="font-semibold text-[#172033]">{act.actorName}</span> {act.action}{' '}
                    <span className="font-medium text-[#172033]">{act.target}</span>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8] tabular-nums">{formatRelativeTime(act.createdAt)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {selectedTask && (
        <TaskDetailModal
          open={Boolean(selectedTask)}
          onClose={() => setSelectedTask(null)}
          teamId={team.id}
          task={selectedTask}
        />
      )}

      <TaskDetailModal
        open={newTaskOpen}
        onClose={() => setNewTaskOpen(false)}
        teamId={team.id}
      />
    </div>
  );
};
