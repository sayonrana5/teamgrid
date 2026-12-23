import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CalendarEvent } from '../types';
import { EventModal } from '../components/modals/EventModal';
import { formatShortDate, getTodayDateStr } from '../utils/helpers';
import { getPermissions } from '../utils/permissions';

interface CalendarPageProps {
  scopedTeamId?: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EVENT_COLOR: Record<CalendarEvent['category'], string> = {
  milestone: 'bg-[#EEF2FF] text-[#4F46E5]',
  deadline: 'bg-[#FEF2F2] text-[#DC2626]',
  meeting: 'bg-[#F1F5F9] text-[#334155]',
  event: 'bg-[#F5F3FF] text-[#7C3AED]',
};

export const CalendarPage: React.FC<CalendarPageProps> = ({ scopedTeamId }) => {
  const { state, getCurrentUserRole } = useApp();
  const todayStr = getTodayDateStr();
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CalendarEvent['category']>('all');

  const canAddEvent = scopedTeamId
    ? getPermissions(getCurrentUserRole(scopedTeamId)).canManageContent
    : state.teams.some((t) => {
        const role = t.members.find((m) => m.userId === state.user.id)?.role;
        return getPermissions(role).canManageContent;
      });

  const events = useMemo(() => {
    return state.events.filter((e) => {
      if (scopedTeamId && e.teamId !== scopedTeamId) return false;
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      return true;
    });
  }, [state.events, scopedTeamId, categoryFilter]);

  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const monthLabel = cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const days: Array<{ date: Date; inMonth: boolean }> = [];
    for (let i = -startOffset; i < 42 - startOffset; i++) {
      const d = new Date(year, month, 1 + i);
      days.push({ date: d, inMonth: d.getMonth() === month });
    }
    return days;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const stepPeriod = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (viewMode === 'month') next.setMonth(next.getMonth() + dir);
    else next.setDate(next.getDate() + dir * 7);
    setCursorDate(next);
  };

  const upcomingList = [...events]
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
    .slice(0, 6);

  const openNewEvent = (dateStr = todayStr) => {
    if (!canAddEvent) return;
    setSelectedEvent(null);
    setSelectedDateStr(dateStr);
    setEventModalOpen(true);
  };

  const getTeamName = (teamId: string) => state.teams.find((t) => t.id === teamId)?.name || 'Workspace';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={scopedTeamId ? 'text-xl font-bold text-[#172033]' : 'text-2xl font-bold tracking-tight text-[#172033]'}>
            {scopedTeamId ? 'Team Calendar & Milestones' : 'Calendar'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Deadlines, project events, meetings, and team milestones
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'month' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'week' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              Week
            </button>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | CalendarEvent['category'])}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:outline-none"
          >
            <option value="all">All types</option>
            <option value="milestone">Milestones</option>
            <option value="deadline">Deadlines</option>
            <option value="meeting">Meetings</option>
            <option value="event">Team events</option>
          </select>
          {canAddEvent && (
            <button
              type="button"
              onClick={() => openNewEvent(toDateStr(cursorDate))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add event
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E8F0]">
            <h2 className="text-base font-semibold text-[#172033]">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCursorDate(new Date())}
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => stepPeriod(-1)}
                aria-label="Previous period"
                className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepPeriod(1)}
                aria-label="Next period"
                className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {viewMode === 'month' ? (
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="px-2 py-2 text-center text-xs font-medium text-[#64748B]">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 divide-x divide-y divide-[#F1F5F9]">
                  {monthDays.map(({ date, inMonth }) => {
                    const ds = toDateStr(date);
                    const isToday = ds === todayStr;
                    const dayEvents = events.filter((e) => e.date === ds);
                    return (
                      <div
                        key={ds}
                        onClick={() => openNewEvent(ds)}
                        className={`min-h-[96px] p-1.5 transition-colors ${
                          canAddEvent ? 'cursor-pointer hover:bg-[#F8FAFC]' : ''
                        } ${inMonth ? 'bg-white' : 'bg-[#F8FAFC]/60 text-[#94A3B8]'}`}
                      >
                        <div className="flex items-center justify-between px-1 mb-1">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono tabular-nums ${
                              isToday ? 'bg-[#4F46E5] font-semibold text-white' : ''
                            }`}
                          >
                            {date.getDate()}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {dayEvents.slice(0, 2).map((evt) => (
                            <button
                              key={evt.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(evt);
                                setEventModalOpen(true);
                              }}
                              className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium ${EVENT_COLOR[evt.category]}`}
                            >
                              {evt.startTime} {evt.title}
                            </button>
                          ))}
                          {dayEvents.length > 2 && (
                            <p className="px-1 text-[10px] text-[#64748B]">
                              +{dayEvents.length - 2} more
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {weekDays.map((date) => {
                const ds = toDateStr(date);
                const isToday = ds === todayStr;
                const dayEvents = events.filter((e) => e.date === ds);
                return (
                  <div key={ds} className="flex flex-col sm:flex-row gap-3 px-5 py-4">
                    <div className="w-28 shrink-0">
                      <p className={`text-sm font-semibold ${isToday ? 'text-[#4F46E5]' : 'text-[#172033]'}`}>
                        {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      {isToday && <p className="text-[11px] text-[#4F46E5]">Today</p>}
                    </div>
                    <div className="flex-1 space-y-2">
                      {dayEvents.length === 0 ? (
                        canAddEvent ? (
                          <button
                            type="button"
                            onClick={() => openNewEvent(ds)}
                            className="text-xs text-[#94A3B8] hover:text-[#4F46E5]"
                          >
                            + Add event
                          </button>
                        ) : (
                          <p className="text-xs text-[#94A3B8]">No events</p>
                        )
                      ) : (
                        dayEvents.map((evt) => (
                          <button
                            key={evt.id}
                            type="button"
                            onClick={() => {
                              setSelectedEvent(evt);
                              setEventModalOpen(true);
                            }}
                            className="flex w-full flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-left hover:border-[#4F46E5]/50 transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#172033]">{evt.title}</p>
                              <p className="text-xs text-[#64748B]">
                                {getTeamName(evt.teamId)} · <span className="capitalize">{evt.category}</span>
                                {evt.location ? ` · ${evt.location}` : ''}
                              </p>
                            </div>
                            <span className="text-xs font-mono tabular-nums text-[#475569] shrink-0">
                              {evt.startTime} – {evt.endTime}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming sidebar */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-semibold text-[#172033]">Upcoming milestones</h2>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {upcomingList.length === 0 ? (
              <p className="px-5 py-8 text-sm text-[#64748B] text-center">No events scheduled.</p>
            ) : (
              upcomingList.map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => {
                    setSelectedEvent(evt);
                    setEventModalOpen(true);
                  }}
                  className="block w-full px-5 py-3.5 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="capitalize">{evt.category}</span>
                    <span className="font-mono tabular-nums">{formatShortDate(evt.date)}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#172033] truncate">{evt.title}</p>
                  {evt.location && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748B] truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {evt.location}
                    </p>
                  )}
                </button>
              ))
            )}
          </div>
        </aside>
      </div>

      <EventModal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        defaultTeamId={scopedTeamId}
        defaultDate={selectedDateStr}
        event={selectedEvent}
      />
    </div>
  );
};
