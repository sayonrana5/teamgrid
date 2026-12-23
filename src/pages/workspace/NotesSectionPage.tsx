import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Plus, Search, StickyNote, Trash2 } from 'lucide-react';
import { MeetingNoteFields, NoteRecord, Team, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatRelativeTime, getTodayDateStr } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface NotesSectionPageProps {
  team: Team;
  section: WorkspaceSection;
}

const getEmptyMeeting = (): MeetingNoteFields => ({
  meetingTitle: '',
  meetingDate: getTodayDateStr(),
  participants: '',
  agenda: '',
  discussionPoints: '',
  decisions: '',
  actionItems: '',
});

export const NotesSectionPage: React.FC<NotesSectionPageProps> = ({ team, section }) => {
  const { state, createNote, updateNote, deleteNote, showToast, getCurrentUserRole } = useApp();
  const perms = getPermissions(getCurrentUserRole(team.id));

  const teamNotes = useMemo(() => {
    const primarySec = team.sections.find((s) => s.type === 'notes' && !s.deletedAt)?.id;
    return state.notes
      .filter((n) => {
        if (n.teamId !== team.id) return false;
        return (
          n.sectionId === section.id ||
          (section.id === primarySec && !team.sections.some((s) => s.id === n.sectionId && !s.deletedAt))
        );
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [state.notes, team, section.id]);

  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(teamNotes[0]?.id || null);
  const [noteToDelete, setNoteToDelete] = useState<NoteRecord | null>(null);

  useEffect(() => {
    setSearch('');
    setFolderFilter('all');
    setActiveNoteId(teamNotes[0]?.id || null);
  }, [team.id, section.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const folders = useMemo(
    () => Array.from(new Set(teamNotes.map((n) => n.folder).filter(Boolean))),
    [teamNotes]
  );

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamNotes.filter((n) => {
      if (folderFilter !== 'all' && n.folder !== folderFilter) return false;
      if (q && !n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [teamNotes, search, folderFilter]);

  const activeNote: NoteRecord | undefined =
    teamNotes.find((n) => n.id === activeNoteId) || filteredNotes[0];

  const handleCreateNote = (isMeetingNote: boolean) => {
    const created = createNote({
      teamId: team.id,
      sectionId: section.id,
      title: isMeetingNote ? 'New Meeting Notes' : 'Untitled Note',
      folder: isMeetingNote ? 'Meetings' : 'General',
      isMeetingNote,
      content: '',
      meeting: isMeetingNote
        ? {
            ...getEmptyMeeting(),
            meetingTitle: 'Team Sync',
            participants: team.members.map((m) => m.name).join(', '),
          }
        : undefined,
    });
    setActiveNoteId(created.id);
  };

  const patchMeeting = (field: keyof MeetingNoteFields, value: string) => {
    if (!activeNote) return;
    const base = activeNote.meeting || getEmptyMeeting();
    updateNote(activeNote.id, { meeting: { ...base, [field]: value } });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">{section.name}</h2>
          <p className="text-xs text-[#64748B]">Shared docs, research logs, and structured meeting templates.</p>
        </div>
        {perms.canManageContent && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCreateNote(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#4F46E5]" />
              New meeting note
            </button>
            <button
              type="button"
              onClick={() => handleCreateNote(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New note
            </button>
          </div>
        )}
      </div>

      {teamNotes.length === 0 ? (
        <EmptyState
          icon={<StickyNote className="w-5 h-5" />}
          title="No notes yet"
          description="Draft project plans or use the structured meeting-note template to record decisions and action items."
          actionLabel={perms.canManageContent ? 'Create meeting note' : undefined}
          onAction={perms.canManageContent ? () => handleCreateNote(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left note list */}
          <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="p-3 border-b border-[#E2E8F0] space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notes..."
                  className="w-full rounded-lg border border-[#E2E8F0] pl-8 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#4F46E5] focus:outline-none"
                />
              </div>
              {folders.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setFolderFilter('all')}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                      folderFilter === 'all' ? 'bg-[#EEF2FF] text-[#4F46E5]' : 'text-[#64748B] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    All
                  </button>
                  {folders.map((folder) => (
                    <button
                      key={folder}
                      type="button"
                      onClick={() => setFolderFilter(folder)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                        folderFilter === folder ? 'bg-[#EEF2FF] text-[#4F46E5]' : 'text-[#64748B] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {folder}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="divide-y divide-[#F1F5F9] max-h-[540px] overflow-y-auto thin-scrollbar">
              {filteredNotes.map((n) => {
                const selected = activeNote?.id === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveNoteId(n.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors ${
                      selected ? 'bg-[#EEF2FF]/65' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span>{n.isMeetingNote ? 'Meeting Note' : n.folder}</span>
                      <span className="tabular-nums">{formatRelativeTime(n.updatedAt)}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#172033] truncate">{n.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B] truncate">
                      {n.isMeetingNote ? n.meeting?.agenda || n.content : n.content || 'Empty note'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right editor */}
          {activeNote && (
            <div className="lg:col-span-8 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    disabled={!perms.canManageContent}
                    value={activeNote.title}
                    onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                    className="w-full text-xl font-bold text-[#172033] bg-transparent focus:outline-none disabled:opacity-90"
                    placeholder="Note title"
                  />
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span>Author: {activeNote.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <label className="inline-flex items-center gap-1.5">
                      <span>Folder:</span>
                      <input
                        type="text"
                        disabled={!perms.canManageContent}
                        value={activeNote.folder}
                        onChange={(e) => updateNote(activeNote.id, { folder: e.target.value })}
                        className="w-28 rounded border border-[#E2E8F0] px-2 py-0.5 text-xs text-[#172033] focus:border-[#4F46E5] focus:outline-none"
                      />
                    </label>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Updated {formatRelativeTime(activeNote.updatedAt)}</span>
                  </div>
                </div>
                {perms.canManageContent && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => showToast('Note saved locally', 'success')}
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoteToDelete(activeNote)}
                      aria-label="Delete note"
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {activeNote.isMeetingNote ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#64748B] mb-1">Meeting title</label>
                      <input
                        type="text"
                        disabled={!perms.canManageContent}
                        value={activeNote.meeting?.meetingTitle || ''}
                        onChange={(e) => patchMeeting('meetingTitle', e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#64748B] mb-1">Date</label>
                      <input
                        type="date"
                        disabled={!perms.canManageContent}
                        value={activeNote.meeting?.meetingDate || ''}
                        onChange={(e) => patchMeeting('meetingDate', e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-mono tabular-nums text-[#172033] focus:border-[#4F46E5] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">Participants</label>
                    <input
                      type="text"
                      disabled={!perms.canManageContent}
                      value={activeNote.meeting?.participants || ''}
                      onChange={(e) => patchMeeting('participants', e.target.value)}
                      placeholder="List attendee names..."
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">Agenda</label>
                    <textarea
                      rows={3}
                      disabled={!perms.canManageContent}
                      value={activeNote.meeting?.agenda || ''}
                      onChange={(e) => patchMeeting('agenda', e.target.value)}
                      placeholder="Topics to cover..."
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] leading-relaxed focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">Discussion points</label>
                    <textarea
                      rows={4}
                      disabled={!perms.canManageContent}
                      value={activeNote.meeting?.discussionPoints || ''}
                      onChange={(e) => patchMeeting('discussionPoints', e.target.value)}
                      placeholder="Capture notes and feedback..."
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] leading-relaxed focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#64748B] mb-1">Decisions</label>
                      <textarea
                        rows={3}
                        disabled={!perms.canManageContent}
                        value={activeNote.meeting?.decisions || ''}
                        onChange={(e) => patchMeeting('decisions', e.target.value)}
                        placeholder="Agreed outcomes..."
                        className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] leading-relaxed focus:border-[#4F46E5] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#64748B] mb-1">Action items</label>
                      <textarea
                        rows={3}
                        disabled={!perms.canManageContent}
                        value={activeNote.meeting?.actionItems || ''}
                        onChange={(e) => patchMeeting('actionItems', e.target.value)}
                        placeholder="Owner + next step..."
                        className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] leading-relaxed focus:border-[#4F46E5] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <textarea
                  rows={14}
                  disabled={!perms.canManageContent}
                  value={activeNote.content}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Write project notes, specs, or brainstorm ideas..."
                  className="w-full rounded-lg border border-[#E2E8F0] px-4 py-3 text-sm text-[#172033] leading-relaxed focus:border-[#4F46E5] focus:outline-none resize-y"
                />
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setActiveNoteId(null);
          }
        }}
        title="Delete note?"
        description={`Permanently delete "${noteToDelete?.title || 'this note'}" from ${section.name}?`}
        confirmLabel="Delete note"
        destructive
      />
    </div>
  );
};
