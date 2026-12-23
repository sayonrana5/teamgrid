import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/ui/Avatar';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { isValidEmail } from '../utils/helpers';

export const ProfileSettingsPage: React.FC = () => {
  const { state, updateProfile, resetDemoData, showToast } = useApp();
  const [name, setName] = useState(state.user.name);
  const [email, setEmail] = useState(state.user.email);
  const [roleTitle, setRoleTitle] = useState(state.user.roleTitle);
  const [institution, setInstitution] = useState(state.user.institution);
  const [bio, setBio] = useState(state.user.bio);
  const [timezone, setTimezone] = useState(state.user.timezone);
  const [emailNotifications, setEmailNotifications] = useState(state.user.emailNotifications);
  const [deadlineReminders, setDeadlineReminders] = useState(state.user.deadlineReminders);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      roleTitle: roleTitle.trim(),
      institution: institution.trim(),
      bio: bio.trim(),
      timezone,
      emailNotifications,
      deadlineReminders,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172033]">Profile Settings</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage your student profile and notification preferences across all teams.
        </p>
      </div>

      <form onSubmit={handleSave} className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
        <div className="p-6 flex items-center gap-4">
          <Avatar initials={state.user.initials} color={state.user.avatarColor} name={state.user.name} size="lg" className="ring-0" />
          <div>
            <p className="text-base font-semibold text-[#172033]">{state.user.name}</p>
            <p className="text-sm text-[#64748B]">{state.user.roleTitle} · {state.user.institution}</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Role / Major</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">University</label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
            >
              <option value="UTC-08:00 (Pacific)">UTC-08:00 (Pacific)</option>
              <option value="UTC-05:00 (Eastern)">UTC-05:00 (Eastern)</option>
              <option value="UTC+00:00 (London)">UTC+00:00 (London)</option>
              <option value="UTC+05:30 (India)">UTC+05:30 (India)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Short bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="p-6 space-y-3">
          <h2 className="text-sm font-semibold text-[#172033]">Notification preferences</h2>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#172033]">Team updates</p>
              <p className="text-xs text-[#64748B]">Simulated alert preference for mentions and task comments.</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#172033]">Deadline reminders</p>
              <p className="text-xs text-[#64748B]">Highlight tasks due within 48 hours inside your inbox.</p>
            </div>
            <input
              type="checkbox"
              checked={deadlineReminders}
              onChange={(e) => setDeadlineReminders(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5]"
            />
          </label>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] flex items-center justify-between gap-3 rounded-b-xl">
          <p className="text-xs text-[#64748B]">Changes save locally in this browser prototype.</p>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
          >
            Save changes
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#172033]">Reset prototype data</h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Restore sample teams, tasks, notes, files, links, and invitations to their initial defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset demo data
        </button>
      </section>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset all demo data?"
        description="This clears any local teams, tasks, notes, and settings you created in this browser and restores the initial sample workspaces."
        confirmLabel="Reset data"
        destructive
      />
    </div>
  );
};
