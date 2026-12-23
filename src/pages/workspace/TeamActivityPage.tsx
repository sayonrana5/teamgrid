import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { ActivityItem, Team } from '../../types';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatRelativeTime } from '../../utils/helpers';

interface TeamActivityPageProps {
  team: Team;
}

export const TeamActivityPage: React.FC<TeamActivityPageProps> = ({ team }) => {
  const { state } = useApp();
  const [category, setCategory] = useState<'all' | ActivityItem['category']>('all');

  const items = state.activities.filter(
    (a) => a.teamId === team.id && (category === 'all' || a.category === category)
  );

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">Team Activity</h2>
          <p className="text-sm text-[#64748B]">Chronological record of actions in {team.name}</p>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:outline-none self-start sm:self-auto"
        >
          <option value="all">All activity</option>
          <option value="task">Tasks</option>
          <option value="member">Members</option>
          <option value="file">Files</option>
          <option value="note">Notes</option>
          <option value="link">Links</option>
          <option value="event">Events</option>
          <option value="section">Sections</option>
        </select>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Activity className="w-5 h-5" />}
          title="No activity recorded yet"
          description="Updates will appear here when teammates create tasks, upload files, write notes, or complete milestones."
        />
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#F1F5F9]">
          {items.map((act) => (
            <div key={act.id} className="flex items-start gap-3.5 px-5 py-4">
              <Avatar initials={act.actorInitials} color={act.actorColor} name={act.actorName} size="sm" className="ring-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#334155]">
                  <span className="font-semibold text-[#172033]">{act.actorName}</span>{' '}
                  {act.action}{' '}
                  <span className="font-medium text-[#172033]">{act.target}</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] capitalize">
                  {act.category} · <span className="tabular-nums normal-case">{formatRelativeTime(act.createdAt)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
