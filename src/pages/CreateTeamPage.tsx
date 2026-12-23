import React, { useState } from 'react';
import { ArrowRight, Plus, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TeamBadgeIcon } from '../components/ui/TeamIcon';
import { ROLE_META } from '../utils/permissions';

export const CreateTeamPage: React.FC = () => {
  const { state, setCreateTeamModalOpen, joinTeamByCode, openTeamWorkspace } = useApp();
  const [inviteInput, setInviteInput] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = joinTeamByCode(inviteInput);
    setJoinFeedback({ ok: res.ok, text: res.message });
    if (res.ok && res.teamId) {
      setInviteInput('');
      openTeamWorkspace(res.teamId, 'overview');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">Teams & Workspaces</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Switch between separate private workspaces, start a new team, or join using an invite code.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateTeamModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create new team
        </button>
      </div>

      {/* Join via Invitation panel */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#172033]">Join an existing team</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Paste an invitation link or code shared by a team Owner or Admin. Try <span className="font-mono text-[#172033]">DEMO-TEAM</span> to preview joining a workspace.
        </p>
        <form onSubmit={handleJoin} className="mt-4 flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <input
            type="text"
            value={inviteInput}
            onChange={(e) => setInviteInput(e.target.value)}
            placeholder="Paste invitation link or code..."
            className="flex-1 rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm font-mono placeholder:font-sans text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#172033] rounded-lg hover:bg-[#0F172A] transition-colors whitespace-nowrap"
          >
            Join team
          </button>
        </form>
        {joinFeedback && (
          <p className={`mt-2.5 text-sm ${joinFeedback.ok ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
            {joinFeedback.text}
          </p>
        )}
      </section>

      {/* All teams grid */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#172033]">
          Your teams ({state.teams.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.teams.map((team) => {
            const myRole = team.members.find((m) => m.userId === state.user.id)?.role || 'member';
            const teamTasks = state.tasks.filter((t) => t.teamId === team.id);
            const activeSections = team.sections.filter((s) => !s.deletedAt);
            return (
              <div
                key={team.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 hover:border-[#CBD5E1] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <TeamBadgeIcon iconKey={team.iconKey} color={team.accentColor} size="md" />
                    <span className="text-xs text-[#64748B]">{ROLE_META[myRole].label}</span>
                  </div>
                  <h3 className="mt-3.5 text-base font-semibold text-[#172033]">{team.name}</h3>
                  <p className="mt-0.5 text-xs text-[#64748B]">{team.category} · {team.isPrivate ? 'Private' : 'Open to club'}</p>
                  <p className="mt-2 text-sm text-[#475569] line-clamp-2 leading-relaxed">
                    {team.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      {team.members.length}
                    </span>
                    <span className="tabular-nums">{teamTasks.length} tasks</span>
                    <span className="tabular-nums">{activeSections.length} sections</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTeamWorkspace(team.id, 'overview')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
                  >
                    Open
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
