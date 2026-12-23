import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import { Invitation, TeamRole } from '../../types';
import { copyTextToClipboard, isValidEmail } from '../../utils/helpers';
import { ROLE_META } from '../../utils/permissions';

interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
  teamId: string;
  actorRole: TeamRole;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  open,
  onClose,
  teamId,
  actorRole,
}) => {
  const { createInvitation, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Exclude<TeamRole, 'owner'>>('member');
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [error, setError] = useState('');
  const [createdInvite, setCreatedInvite] = useState<Invitation | null>(null);
  const [copied, setCopied] = useState(false);

  const allowedRoles: Array<Exclude<TeamRole, 'owner'>> =
    actorRole === 'owner'
      ? ['admin', 'team_leader', 'member', 'viewer']
      : ['team_leader', 'member', 'viewer'];

  const handleClose = () => {
    setEmail('');
    setError('');
    setCreatedInvite(null);
    setCopied(false);
    onClose();
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    const inv = createInvitation(teamId, email, role, expiresInDays);
    if (!inv) {
      setError('Could not create invitation. Check if that email is already a member or has a pending invite.');
      return;
    }
    setCreatedInvite(inv);
  };

  const inviteUrl = createdInvite
    ? `${window.location.origin}/?invite=${createdInvite.token}`
    : '';

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(inviteUrl);
    if (ok) {
      setCopied(true);
      showToast('Invitation link copied', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Invite team member"
      subtitle="Generate an email-bound invitation link for this workspace."
      size="md"
      footer={
        createdInvite ? (
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA]"
          >
            Done
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="invite-member-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA]"
            >
              Generate invite link
            </button>
          </>
        )
      }
    >
      {createdInvite ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
            Invitation link created for <span className="font-semibold">{createdInvite.email}</span> as <span className="font-semibold">{ROLE_META[createdInvite.role].label}</span>.
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Unique invitation link</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-mono text-[#172033]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] whitespace-nowrap"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Bound to <span className="text-[#172033] font-medium">{createdInvite.email}</span> · Expires {createdInvite.expiresAt}. Real email sending is simulated in this frontend prototype; share the link manually or preview acceptance from the Invitations tab.
          </p>
        </div>
      ) : (
        <form id="invite-member-form" onSubmit={handleGenerate} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Member email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@university.edu"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Exclude<TeamRole, 'owner'>)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              >
                {allowedRoles.map((r) => (
                  <option key={r} value={r}>{ROLE_META[r].label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Expiration</label>
              <select
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              >
                <option value={3}>In 3 days</option>
                <option value={7}>In 7 days</option>
                <option value={14}>In 14 days</option>
                <option value={30}>In 30 days</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {ROLE_META[role].summary}
          </p>
        </form>
      )}
    </Modal>
  );
};
