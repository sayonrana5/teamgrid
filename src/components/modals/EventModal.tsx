import React, { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { CalendarEvent, EventCategory } from '../../types';
import { getTodayDateStr } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface EventModalProps {
  open: boolean;
  onClose: () => void;
  defaultTeamId?: string;
  defaultDate?: string;
  event?: CalendarEvent | null;
}

export const EventModal: React.FC<EventModalProps> = ({
  open,
  onClose,
  defaultTeamId,
  defaultDate,
  event,
}) => {
  const { state, createEvent, updateEvent, deleteEvent, getCurrentUserRole } = useApp();
  const isEditing = Boolean(event);

  const writableTeams = useMemo(
    () =>
      state.teams.filter((t) => {
        const r = t.members.find((m) => m.userId === state.user.id)?.role;
        return getPermissions(r).canManageContent;
      }),
    [state.teams, state.user.id]
  );

  const fallbackDate = defaultDate || getTodayDateStr();
  const [teamId, setTeamId] = useState(defaultTeamId || writableTeams[0]?.id || state.teams[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(fallbackDate);
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('15:00');
  const [category, setCategory] = useState<EventCategory>('meeting');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeTeamId = isEditing ? event?.teamId || teamId : teamId;
  const activePerms = getPermissions(getCurrentUserRole(activeTeamId));
  const canEdit = isEditing
    ? activePerms.canManageContent || activePerms.canManageMilestones
    : writableTeams.length > 0 && activePerms.canManageContent;

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmDelete(false);
    if (event) {
      setTeamId(event.teamId);
      setTitle(event.title);
      setDescription(event.description);
      setDate(event.date);
      setStartTime(event.startTime);
      setEndTime(event.endTime);
      setCategory(event.category);
      setLocation(event.location || '');
    } else {
      const initialTeam =
        defaultTeamId || writableTeams[0]?.id || state.teams[0]?.id || '';
      setTeamId(initialTeam);
      setTitle('');
      setDescription('');
      setDate(defaultDate || getTodayDateStr());
      setStartTime('14:00');
      setEndTime('15:00');
      setCategory('meeting');
      setLocation('');
    }
  }, [open, event, defaultTeamId, defaultDate, state.teams, writableTeams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (title.trim().length < 2) {
      setError('Event title must be at least 2 characters.');
      return;
    }
    if (!teamId) {
      setError('Select a team workspace.');
      return;
    }
    if (!date) {
      setError('Select a valid event date.');
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    if (event) {
      updateEvent(event.id, {
        title: title.trim(),
        description: description.trim(),
        teamId,
        date,
        startTime,
        endTime,
        category,
        location: location.trim(),
      });
    } else {
      createEvent({
        title: title.trim(),
        description: description.trim(),
        teamId,
        date,
        startTime,
        endTime,
        category,
        location: location.trim(),
      });
    }
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={isEditing ? (canEdit ? 'Edit event' : 'Event details') : 'New calendar event'}
        subtitle={
          canEdit
            ? 'Schedule a meeting, milestone, deadline, or team activity.'
            : 'Read-only view — Viewers cannot modify calendar events.'
        }
        size="md"
        footer={
          <div className="flex w-full items-center justify-between">
            <div>
              {isEditing && event && canEdit && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#DC2626] rounded-lg hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC]"
              >
                {canEdit ? 'Cancel' : 'Close'}
              </button>
              {canEdit && (
                <button
                  type="submit"
                  form="event-modal-form"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA]"
                >
                  {isEditing ? 'Save event' : 'Add event'}
                </button>
              )}
            </div>
          </div>
        }
      >
        <form id="event-modal-form" onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Title</label>
            <input
              type="text"
              disabled={!canEdit}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint demo rehearsal"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              autoFocus={canEdit}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Team</label>
              <select
                value={teamId}
                disabled={Boolean(defaultTeamId && !isEditing) || isEditing || !canEdit}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              >
                {(isEditing ? state.teams : writableTeams).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Type</label>
              <select
                disabled={!canEdit}
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="meeting">Meeting</option>
                <option value="milestone">Milestone</option>
                <option value="deadline">Deadline</option>
                <option value="event">Team Event</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Date</label>
              <input
                type="date"
                disabled={!canEdit}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] tabular-nums disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Start</label>
              <input
                type="time"
                disabled={!canEdit}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] tabular-nums disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">End</label>
              <input
                type="time"
                disabled={!canEdit}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] tabular-nums disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Location or link (optional)</label>
            <input
              type="text"
              disabled={!canEdit}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Library Room 302 or Online Call"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Notes</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda or milestone requirements..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none resize-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (event) {
            deleteEvent(event.id);
            onClose();
          }
        }}
        title="Delete event?"
        description={`Remove "${event?.title || 'this event'}" from the team calendar?`}
        confirmLabel="Delete event"
        destructive
      />
    </>
  );
};
