import React, { useState } from 'react';
import {
  Activity,
  Calendar,
  FileText,
  Kanban,
  LayoutGrid,
  Link2,
  Plus,
  Settings,
  StickyNote,
  Users,
} from 'lucide-react';
import { Team, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { TeamBadgeIcon } from '../../components/ui/TeamIcon';
import { Avatar } from '../../components/ui/Avatar';
import { SectionModal } from '../../components/modals/SectionModal';
import { getPermissions, ROLE_META } from '../../utils/permissions';

interface WorkspaceHeaderProps {
  team: Team;
  activeTab: 'overview' | 'activity' | 'members' | 'settings' | 'section';
  activeSectionId?: string;
}

function getSectionIcon(type: WorkspaceSection['type']) {
  switch (type) {
    case 'board':
      return <Kanban className="w-3.5 h-3.5" />;
    case 'calendar':
      return <Calendar className="w-3.5 h-3.5" />;
    case 'files':
      return <FileText className="w-3.5 h-3.5" />;
    case 'links':
      return <Link2 className="w-3.5 h-3.5" />;
    case 'notes':
    default:
      return <StickyNote className="w-3.5 h-3.5" />;
  }
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  team,
  activeTab,
  activeSectionId,
}) => {
  const { openTeamWorkspace, getCurrentUserRole } = useApp();
  const [sectionModalOpen, setSectionModalOpen] = useState(false);

  const myRole = getCurrentUserRole(team.id);
  const perms = getPermissions(myRole);

  const activeSections = [...team.sections]
    .filter((s) => !s.deletedAt)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mb-6">
      {/* Identity Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <TeamBadgeIcon iconKey={team.iconKey} color={team.accentColor} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#172033] truncate">
                {team.name}
              </h1>
            </div>
            <p className="mt-0.5 text-sm text-[#64748B] truncate">
              {team.category} · {team.isPrivate ? 'Private workspace' : 'Open club workspace'}
              {myRole && (
                <>
                  {' '}· Your role: <span className="text-[#172033] font-medium">{ROLE_META[myRole].label}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex -space-x-1.5">
            {team.members.slice(0, 4).map((m) => (
              <Avatar key={m.userId} initials={m.initials} color={m.avatarColor} name={m.name} size="sm" />
            ))}
            {team.members.length > 4 && (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F1F5F9] text-[10px] font-semibold text-[#475569] ring-2 ring-white tabular-nums">
                +{team.members.length - 4}
              </span>
            )}
          </div>
          {perms.canManageSections && (
            <button
              type="button"
              onClick={() => setSectionModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add section
            </button>
          )}
        </div>
      </div>

      {/* Fixed + Custom Section Navigation Bar */}
      <div className="border-b border-[#E2E8F0] overflow-x-auto thin-scrollbar">
        <nav className="flex items-center gap-1 min-w-max" aria-label="Workspace navigation">
          {/* Fixed items */}
          {[
            { id: 'overview' as const, label: 'Overview', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
            { id: 'activity' as const, label: 'Activity', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'members' as const, label: 'Members', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'settings' as const, label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openTeamWorkspace(team.id, tab.id)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#4F46E5] text-[#4F46E5]'
                    : 'border-transparent text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}

          {activeSections.length > 0 && (
            <span className="mx-2 h-4 w-px bg-[#E2E8F0] shrink-0" aria-hidden="true" />
          )}

          {/* Custom dynamic sections */}
          {activeSections.map((sec) => {
            const isActive = activeTab === 'section' && activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => openTeamWorkspace(team.id, 'section', sec.id)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#4F46E5] text-[#4F46E5]'
                    : 'border-transparent text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {getSectionIcon(sec.type)}
                {sec.name}
              </button>
            );
          })}
        </nav>
      </div>

      <SectionModal
        open={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        teamId={team.id}
      />
    </div>
  );
};
