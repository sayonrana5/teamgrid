import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import { TeamCategory } from '../../types';
import { TEAM_ACCENT_OPTIONS } from '../../utils/helpers';
import { TEAM_ICON_OPTIONS, renderTeamIcon } from '../ui/TeamIcon';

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

export const CreateTeamModal: React.FC = () => {
  const { createTeamModalOpen, setCreateTeamModalOpen, createTeam, joinTeamByCode, openTeamWorkspace } = useApp();
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TeamCategory>('Hackathon');
  const [iconKey, setIconKey] = useState('zap');
  const [accentColor, setAccentColor] = useState('#4F46E5');
  const [goalStatement, setGoalStatement] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleClose = () => {
    setError('');
    setCreateTeamModalOpen(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Team name must be at least 2 characters.');
      return;
    }
    if (!description.trim()) {
      setError('Please add a brief description of what this team is building.');
      return;
    }
    const created = createTeam({ name, description, category, iconKey, accentColor, goalStatement, isPrivate });
    setName('');
    setDescription('');
    setGoalStatement('');
    setError('');
    setCreateTeamModalOpen(false);
    openTeamWorkspace(created.id, 'overview');
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = joinTeamByCode(inviteCode);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setInviteCode('');
    setError('');
    setCreateTeamModalOpen(false);
    if (res.teamId) {
      openTeamWorkspace(res.teamId, 'overview');
    }
  };

  return (
    <Modal
      open={createTeamModalOpen}
      onClose={handleClose}
      title={mode === 'create' ? 'Create a team' : 'Join a team'}
      subtitle={mode === 'create' ? 'Start a separate workspace with default sections.' : 'Enter an invite link or code to join a workspace.'}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form={mode === 'create' ? 'create-team-form' : 'join-team-form'}
            className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
          >
            {mode === 'create' ? 'Create workspace' : 'Join team'}
          </button>
        </>
      }
    >
      <div className="mb-5 flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('create');
            setError('');
          }}
          className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'create' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          New Team
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('join');
            setError('');
          }}
          className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'join' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          Join with Invite
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {mode === 'create' ? (
        <form id="create-team-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Team name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. FinTech Challenge Squad"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TeamCategory)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Visibility</label>
              <select
                value={isPrivate ? 'private' : 'campus'}
                onChange={(e) => setIsPrivate(e.target.value === 'private')}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                <option value="private">Private (invite only)</option>
                <option value="campus">Discoverable within club</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize your project scope, competition, or club goals..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Primary goal (optional)</label>
            <input
              type="text"
              value={goalStatement}
              onChange={(e) => setGoalStatement(e.target.value)}
              placeholder="e.g. Deliver MVP and slide deck before Friday review"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Icon</label>
              <div className="grid grid-cols-4 gap-1.5">
                {TEAM_ICON_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    title={opt.label}
                    onClick={() => setIconKey(opt.key)}
                    className={`flex h-9 items-center justify-center rounded-lg border transition-colors ${
                      iconKey === opt.key
                        ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {renderTeamIcon(opt.key, 'w-4 h-4')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Color</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TEAM_ACCENT_OPTIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setAccentColor(c.value)}
                    className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      accentColor === c.value
                        ? 'border-[#172033] bg-[#F8FAFC] text-[#172033]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B]'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.value }} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>
      ) : (
        <form id="join-team-form" onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Invitation link or code</label>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="e.g. tg-sc-94k2m8 or DEMO-TEAM"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] font-mono placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              autoFocus
            />
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Prototype note: real email delivery is not connected in this version. Use any pending invitation token from a team&apos;s Members page, or enter <span className="font-mono text-[#172033]">DEMO-TEAM</span> to preview joining a workspace.
          </p>
        </form>
      )}
    </Modal>
  );
};
