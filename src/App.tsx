import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { SearchModal } from './components/layout/SearchModal';
import { CreateTeamModal } from './components/modals/CreateTeamModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { AuthPages } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { CreateTeamPage } from './pages/CreateTeamPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { WorkspaceHeader } from './pages/workspace/WorkspaceHeader';
import { TeamOverviewPage } from './pages/workspace/TeamOverviewPage';
import { TeamActivityPage } from './pages/workspace/TeamActivityPage';
import { TeamMembersPage } from './pages/workspace/TeamMembersPage';
import { TeamSettingsPage } from './pages/workspace/TeamSettingsPage';
import { BoardSectionPage } from './pages/workspace/BoardSectionPage';
import { FilesSectionPage } from './pages/workspace/FilesSectionPage';
import { LinksSectionPage } from './pages/workspace/LinksSectionPage';
import { NotesSectionPage } from './pages/workspace/NotesSectionPage';

const AppRouter: React.FC = () => {
  const { state, view, navigate } = useApp();

  if (!state.isAuthenticated) {
    return (
      <>
        <AuthPages />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (view.page) {
      case 'dashboard':
        return <DashboardPage />;
      case 'my_tasks':
        return <MyTasksPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'create_team':
        return <CreateTeamPage />;
      case 'profile':
        return <ProfileSettingsPage />;
      case 'workspace': {
        const team = state.teams.find((t) => t.id === view.teamId);
        if (!team) {
          return (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
              <h2 className="text-base font-semibold text-[#172033]">Workspace not found</h2>
              <p className="mt-1 text-sm text-[#64748B]">This team may have been deleted or you left it.</p>
              <button
                type="button"
                onClick={() => navigate({ page: 'dashboard' })}
                className="mt-4 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
              >
                Return to dashboard
              </button>
            </div>
          );
        }

        const section =
          view.tab === 'section'
            ? team.sections.find((s) => s.id === view.sectionId && !s.deletedAt)
            : undefined;

        return (
          <div>
            <WorkspaceHeader team={team} activeTab={view.tab} activeSectionId={section?.id} />
            {view.tab === 'overview' && <TeamOverviewPage team={team} />}
            {view.tab === 'activity' && <TeamActivityPage team={team} />}
            {view.tab === 'members' && <TeamMembersPage team={team} />}
            {view.tab === 'settings' && <TeamSettingsPage team={team} />}
            {view.tab === 'section' && section && (
              <>
                {section.type === 'board' && <BoardSectionPage team={team} section={section} />}
                {section.type === 'calendar' && <CalendarPage scopedTeamId={team.id} />}
                {section.type === 'files' && <FilesSectionPage team={team} section={section} />}
                {section.type === 'links' && <LinksSectionPage team={team} section={section} />}
                {section.type === 'notes' && <NotesSectionPage team={team} section={section} />}
              </>
            )}
            {view.tab === 'section' && !section && <TeamOverviewPage team={team} />}
          </div>
        );
      }
    }
  };

  return (
    <AppShell>
      {renderPage()}
      <SearchModal />
      <CreateTeamModal />
      <ToastContainer />
    </AppShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
