import React, { useState } from 'react';
import { Check, Copy, Mail, Shield, Trash2, UserPlus } from 'lucide-react';
import { Invitation, Team, TeamRole } from '../../types';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { InviteMemberModal } from '../../components/modals/InviteMemberModal';
import {
  canAssignRole,
  canRemoveMember,
  getPermissions,
  PERMISSION_MATRIX,
  ROLE_META,
} from '../../utils/permissions';
import { copyTextToClipboard, formatShortDate } from '../../utils/helpers';

interface TeamMembersPageProps {
  team: Team;
}

export const TeamMembersPage: React.FC<TeamMembersPageProps> = ({ team }) => {
  const {
    state,
    getCurrentUserRole,
    updateMemberRole,
    removeMember,
    transferOwnership,
    cancelInvitation,
    acceptInvitation,
    showToast,
  } = useApp();

  const myRole: TeamRole = getCurrentUserRole(team.id) || 'viewer';
  const perms = getPermissions(myRole);

  const [tab, setTab] = useState<'members' | 'invitations' | 'roles'>('members');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ userId: string; name: string } | null>(null);
  const [transferTarget, setTransferTarget] = useState<{ userId: string; name: string } | null>(null);

  const teamInvitations = state.invitations.filter((i) => i.teamId === team.id);
  const pendingCount = teamInvitations.filter((i) => i.status === 'pending').length;

  const handleCopyInvite = async (inv: Invitation) => {
    const url = `${window.location.origin}/?invite=${inv.token}`;
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedId(inv.id);
      showToast('Invitation link copied', 'success');
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">Members & Roles</h2>
          <p className="text-xs text-[#64748B]">
            Manage team access, email-bound invitations, and role permissions.
          </p>
        </div>
        {perms.canInviteMembers && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            Invite member
          </button>
        )}
      </div>

      {/* Interactive segmented tabs */}
      <div className="overflow-x-auto thin-scrollbar pb-1">
        <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1 w-max">
          <button
            type="button"
            onClick={() => setTab('members')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'members' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Members ({team.members.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('invitations')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'invitations' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Invitations ({pendingCount} pending)
          </button>
          <button
            type="button"
            onClick={() => setTab('roles')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'roles' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Permission matrix
          </button>
        </div>
      </div>

      {tab === 'members' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-4 py-3 hidden md:table-cell">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Status</th>
                  <th className="px-4 py-3 hidden lg:table-cell">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {team.members.map((m) => {
                  const isMe = m.userId === state.user.id;
                  const editableRole = !isMe && perms.canManageMembers && canAssignRole(myRole, m.role);
                  const removable = !isMe && canRemoveMember(myRole, m.role);
                  const canTransfer = perms.canTransferOwnership && !isMe && m.role !== 'owner';
                  const allowedNextRoles: Array<Exclude<TeamRole, 'owner'>> =
                    myRole === 'owner'
                      ? ['admin', 'team_leader', 'member', 'viewer']
                      : ['team_leader', 'member', 'viewer'];

                  return (
                    <tr key={m.userId} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar initials={m.initials} color={m.avatarColor} name={m.name} size="sm" className="ring-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-[#172033] truncate">
                              {m.name} {isMe && <span className="text-xs font-normal text-[#64748B]">(You)</span>}
                            </p>
                            <p className="text-xs text-[#64748B] truncate">{m.roleTitle}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#475569] hidden md:table-cell">{m.email}</td>
                      <td className="px-4 py-3.5">
                        {editableRole ? (
                          <select
                            value={m.role}
                            onChange={(e) =>
                              updateMemberRole(team.id, m.userId, e.target.value as Exclude<TeamRole, 'owner'>)
                            }
                            className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#172033]"
                          >
                            {allowedNextRoles.map((r) => (
                              <option key={r} value={r}>{ROLE_META[r].label}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs font-medium text-[#172033]">{ROLE_META[m.role].label}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#15803D] capitalize hidden sm:table-cell">
                        {m.status}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-[#64748B] hidden lg:table-cell">
                        {formatShortDate(m.joinedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {canTransfer && (
                            <button
                              type="button"
                              onClick={() => setTransferTarget({ userId: m.userId, name: m.name })}
                              className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#172033] hover:bg-white"
                            >
                              Make owner
                            </button>
                          )}
                          {removable && (
                            <button
                              type="button"
                              onClick={() => setRemoveTarget({ userId: m.userId, name: m.name })}
                              aria-label={`Remove ${m.name}`}
                              className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'invitations' && (
        <div className="space-y-3">
          <p className="text-xs text-[#64748B]">
            Prototype note: real email invitations are not sent in this version. Copy generated invite links or click &ldquo;Simulate accept&rdquo; to preview onboarding.
          </p>
          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            {teamInvitations.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <Mail className="w-5 h-5 text-[#94A3B8] mb-2" />
                <p className="text-sm font-medium text-[#172033]">No invitations yet</p>
                <p className="mt-1 text-xs text-[#64748B]">Generate an email-bound invite link to add teammates.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                      <th className="px-5 py-3">Invited email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 hidden sm:table-cell">Expires</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-sm">
                    {teamInvitations.map((inv) => (
                      <tr key={inv.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#172033]">{inv.email}</p>
                          <p className="text-[11px] font-mono text-[#64748B]">Token: {inv.token}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#475569]">{ROLE_META[inv.role].label}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`text-xs font-medium capitalize ${
                              inv.status === 'pending'
                                ? 'text-[#B45309]'
                                : inv.status === 'accepted'
                                  ? 'text-[#15803D]'
                                  : 'text-[#64748B]'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-[#64748B] hidden sm:table-cell">
                          {formatShortDate(inv.expiresAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          {inv.status === 'pending' && (
                            perms.canInviteMembers ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleCopyInvite(inv)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#172033]"
                                >
                                  {copiedId === inv.id ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                                  {copiedId === inv.id ? 'Copied' : 'Copy link'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => acceptInvitation(inv.id)}
                                  className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 text-xs font-medium text-[#4F46E5] hover:bg-[#E0E7FF]"
                                >
                                  Simulate accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => cancelInvitation(inv.id)}
                                  className="rounded-lg px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-[#94A3B8]">Admin only</span>
                            )
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#4F46E5]" />
            <h3 className="text-sm font-semibold text-[#172033]">Role Permission Matrix</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-3">Capability</th>
                  <th className="px-3 py-3 text-center">Owner</th>
                  <th className="px-3 py-3 text-center">Admin</th>
                  <th className="px-3 py-3 text-center">Team Leader</th>
                  <th className="px-3 py-3 text-center">Member</th>
                  <th className="px-3 py-3 text-center">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.capability}>
                    <td className="px-5 py-3 text-[#172033]">{row.capability}</td>
                    {(['owner', 'admin', 'team_leader', 'member', 'viewer'] as const).map((r) => (
                      <td key={r} className="px-3 py-3 text-center">
                        {row[r] ? (
                          <Check className="w-4 h-4 text-[#16A34A] inline-block" />
                        ) : (
                          <span className="text-[#CBD5E1]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        teamId={team.id}
        actorRole={myRole}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) removeMember(team.id, removeTarget.userId);
        }}
        title="Remove member?"
        description={`Remove ${removeTarget?.name || 'this member'} from ${team.name}? They will be unassigned from tasks in this workspace.`}
        confirmLabel="Remove"
        destructive
      />

      <ConfirmDialog
        open={Boolean(transferTarget)}
        onClose={() => setTransferTarget(null)}
        onConfirm={() => {
          if (transferTarget) transferOwnership(team.id, transferTarget.userId);
        }}
        title="Transfer team ownership?"
        description={`Make ${transferTarget?.name || 'this member'} the Owner of ${team.name}? Your role will become Admin.`}
        confirmLabel="Transfer ownership"
      />
    </div>
  );
};
