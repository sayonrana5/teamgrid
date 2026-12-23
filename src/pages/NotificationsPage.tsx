import React, { useState } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationType } from '../types';
import { formatRelativeTime } from '../utils/helpers';
import { EmptyState } from '../components/ui/EmptyState';

export const NotificationsPage: React.FC = () => {
  const {
    state,
    toggleNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    deleteNotification,
    openTeamWorkspace,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread' | NotificationType>('all');

  const filtered = state.notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const readCount = state.notifications.length - unreadCount;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">Notifications</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            <span className="font-mono tabular-nums">{unreadCount}</span> unread updates across your teams
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {readCount > 0 && (
            <button
              type="button"
              onClick={clearReadNotifications}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              Clear read
            </button>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              <CheckCheck className="w-4 h-4 text-[#4F46E5]" />
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Interactive segmented filter */}
      <div className="overflow-x-auto thin-scrollbar pb-1">
        <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1 w-max">
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
            { key: 'assignment', label: 'Assignments' },
            { key: 'deadline', label: 'Deadlines' },
            { key: 'invitation', label: 'Invitations' },
            { key: 'comment', label: 'Comments' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.key
                  ? 'bg-white text-[#172033] shadow-sm'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" />}
          title="No notifications here"
          description="You are caught up on updates for this filter."
        />
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#F1F5F9] overflow-hidden">
          {filtered.map((n) => {
            const team = n.teamId ? state.teams.find((t) => t.id === n.teamId) : undefined;
            return (
              <div
                key={n.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-colors ${
                  !n.read ? 'bg-[#EEF2FF]/40' : 'bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!n.read) toggleNotificationRead(n.id);
                    if (n.teamId) {
                      if (team) {
                        openTeamWorkspace(n.teamId, n.type === 'invitation' ? 'members' : 'overview');
                      } else {
                        showToast('That team workspace is no longer available.', 'info');
                      }
                    }
                  }}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="capitalize font-medium text-[#4F46E5]">{n.type}</span>
                    {team && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{team.name}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatRelativeTime(n.createdAt)}</span>
                  </div>
                  <p className={`mt-1 text-sm ${!n.read ? 'font-semibold text-[#172033]' : 'font-medium text-[#334155]'}`}>
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-sm text-[#64748B]">{n.message}</p>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNotificationRead(n.id)}
                    title={n.read ? 'Mark as unread' : 'Mark as read'}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#172033] hover:bg-[#F8FAFC]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {n.read ? 'Unread' : 'Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotification(n.id)}
                    aria-label="Delete notification"
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
