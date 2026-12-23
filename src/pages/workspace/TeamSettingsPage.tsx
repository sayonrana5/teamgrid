import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Team, TeamCategory, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SectionModal } from '../../components/modals/SectionModal';
import { FUTURE_SECTION_BLUEPRINTS, TEAM_ACCENT_OPTIONS } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface TeamSettingsPageProps {
  team: Team;
}

const CATEGORIES: TeamCategory[] = [
  'Hackathon',
  'College Project',
  'Coding Competition',
  'Innovation',
  'Student Startup',
  'Research',
  'Open Source',
  'Club Activity',
];

export const TeamSettingsPage: React.FC<TeamSettingsPageProps> = ({ team }) => {
  const {
    updateTeam,
    deleteTeam,
    leaveTeam,
    reorderSection,
    deleteSection,
    restoreSection,
    getCurrentUserRole,
    showToast,
  } = useApp();

  const myRole = getCurrentUserRole(team.id);
  const perms = getPermissions(myRole);

  const [name, setName] = useState(team.name);
  const [description, setDescription] = useState(team.description);
  const [category, setCategory] = useState<TeamCategory>(team.category);
  const [accentColor, setAccentColor] = useState(team.accentColor);
  const [goalStatement, setGoalStatement] = useState(team.goalStatement || '');
  const [isPrivate, setIsPrivate] = useState(team.isPrivate);

  useEffect(() => {
    setName(team.name);
    setDescription(team.description);
    setCategory(team.category);
    setAccentColor(team.accentColor);
    setGoalStatement(team.goalStatement || '');
    setIsPrivate(team.isPrivate);
  }, [team.id, team.name, team.description, team.category, team.accentColor, team.goalStatement, team.isPrivate]);

  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<WorkspaceSection | null>(null);
  const [confirmDeleteTeam, setConfirmDeleteTeam] = useState(false);
  const [confirmLeaveTeam, setConfirmLeaveTeam] = useState(false);

  const activeSections = [...team.sections]
    .filter((s) => !s.deletedAt)
    .sort((a, b) => a.order - b.order);
  const deletedSections = team.sections.filter((s) => Boolean(s.deletedAt));

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.canManageSettings) return;
    if (name.trim().length < 2) {
      showToast('Team name must be at least 2 characters.', 'error');
      return;
    }
    updateTeam(team.id, {
      name: name.trim(),
      description: description.trim(),
      category,
      accentColor,
      goalStatement: goalStatement.trim(),
      isPrivate,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* General Settings */}
      <form onSubmit={handleSaveTeam} className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0]">
          <h2 className="text-base font-semibold text-[#172033]">General details</h2>
          <p className="text-xs text-[#64748B]">
            {perms.canManageSettings
              ? 'Edit workspace identity, visibility, and goals.'
              : 'Only Owners and Admins can modify team settings.'}
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Team name</label>
              <input
                type="text"
                disabled={!perms.canManageSettings}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Category</label>
              <select
                disabled={!perms.canManageSettings}
                value={category}
                onChange={(e) => setCategory(e.target.value as TeamCategory)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Description</label>
            <textarea
              rows={2}
              disabled={!perms.canManageSettings}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Goal statement</label>
            <input
              type="text"
              disabled={!perms.canManageSettings}
              value={goalStatement}
              onChange={(e) => setGoalStatement(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Accent color</label>
              <div className="flex flex-wrap gap-2">
                {TEAM_ACCENT_OPTIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    disabled={!perms.canManageSettings}
                    onClick={() => setAccentColor(c.value)}
                    title={c.label}
                    className={`h-8 w-8 rounded-lg border-2 transition-colors ${
                      accentColor === c.value ? 'border-[#172033]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Privacy</label>
              <select
                disabled={!perms.canManageSettings}
                value={isPrivate ? 'private' : 'club'}
                onChange={(e) => setIsPrivate(e.target.value === 'private')}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC]"
              >
                <option value="private">Private (invite only)</option>
                <option value="club">Discoverable to club</option>
              </select>
            </div>
          </div>
        </div>
        {perms.canManageSettings && (
          <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA]"
            >
              Save settings
            </button>
          </div>
        )}
      </form>

      {/* Custom Section Manager */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-base font-semibold text-[#172033]">Workspace sections</h2>
            <p className="text-xs text-[#64748B]">Create, rename, reorder, delete, or restore custom sections.</p>
          </div>
          {perms.canManageSections && (
            <button
              type="button"
              onClick={() => {
                setEditingSection(null);
                setSectionModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add section
            </button>
          )}
        </div>

        <div className="divide-y divide-[#F1F5F9]">
          {activeSections.map((sec, idx) => (
            <div key={sec.id} className="flex items-center justify-between gap-3 px-6 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#172033] truncate">{sec.name}</p>
                <p className="text-xs text-[#64748B] capitalize">
                  {sec.type} {sec.description ? `· ${sec.description}` : ''}
                </p>
              </div>
              {perms.canManageSections && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => reorderSection(team.id, sec.id, 'up')}
                    aria-label={`Move ${sec.name} up`}
                    className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === activeSections.length - 1}
                    onClick={() => reorderSection(team.id, sec.id, 'down')}
                    aria-label={`Move ${sec.name} down`}
                    className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSection(sec);
                      setSectionModalOpen(true);
                    }}
                    aria-label={`Rename ${sec.name}`}
                    className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172033]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSection(team.id, sec.id)}
                    aria-label={`Delete ${sec.name}`}
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Recently deleted sections */}
        {deletedSections.length > 0 && (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
            <h3 className="text-xs font-semibold text-[#64748B] mb-2">Recently deleted sections</h3>
            <div className="space-y-2">
              {deletedSections.map((sec) => (
                <div key={sec.id} className="flex items-center justify-between gap-3 rounded-lg bg-white border border-[#E2E8F0] px-4 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-[#475569]">{sec.name}</p>
                    <p className="text-xs text-[#94A3B8] capitalize">
                      {sec.type} · Deleted {sec.deletedAt}
                    </p>
                  </div>
                  {perms.canManageSections && (
                    <button
                      type="button"
                      onClick={() => restoreSection(team.id, sec.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#4F46E5] hover:bg-[#EEF2FF]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-[#E2E8F0] px-6 py-4">
          <p className="text-xs text-[#64748B]">
            Architecture prepared for upcoming section types:{' '}
            <span className="text-[#172033]">
              {FUTURE_SECTION_BLUEPRINTS.map((b) => b.label).join(', ')}
            </span>
          </p>
        </div>
      </section>

      {/* Danger zone */}
      <section className="rounded-xl border border-[#FECACA] bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#DC2626]">Leave or delete team</h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#172033]">Leave this team</p>
            <p className="text-xs text-[#64748B]">
              {myRole === 'owner' && team.members.length > 1
                ? 'Transfer ownership in Members before leaving this team.'
                : 'Remove this workspace from your account list.'}
            </p>
          </div>
          <button
            type="button"
            disabled={myRole === 'owner' && team.members.length > 1}
            onClick={() => setConfirmLeaveTeam(true)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50 disabled:cursor-not-allowed self-start sm:self-auto"
          >
            Leave team
          </button>
        </div>
        {perms.canDeleteTeam && (
          <div className="pt-4 border-t border-[#FEE2E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#172033]">Delete workspace</p>
              <p className="text-xs text-[#64748B]">Permanently removes this team, its tasks, events, files, links, and notes.</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmDeleteTeam(true)}
              className="rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white hover:bg-[#B91C1C] self-start sm:self-auto"
            >
              Delete team
            </button>
          </div>
        )}
      </section>

      <SectionModal
        open={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        teamId={team.id}
        section={editingSection}
      />

      <ConfirmDialog
        open={confirmLeaveTeam}
        onClose={() => setConfirmLeaveTeam(false)}
        onConfirm={() => leaveTeam(team.id)}
        title={`Leave "${team.name}"?`}
        description="This workspace will be removed from your sidebar. In a real backend you would need a new invitation to rejoin."
        confirmLabel="Leave team"
        destructive
      />

      <ConfirmDialog
        open={confirmDeleteTeam}
        onClose={() => setConfirmDeleteTeam(false)}
        onConfirm={() => deleteTeam(team.id)}
        title={`Delete "${team.name}"?`}
        description="This permanently deletes all tasks, files, links, notes, events, and invitations for this team."
        confirmLabel="Delete permanently"
        destructive
      />
    </div>
  );
};
