import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckSquare,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { TeamBadgeIcon } from '../ui/TeamIcon';
import { formatRelativeTime } from '../../utils/helpers';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    state,
    view,
    navigate,
    openTeamWorkspace,
    setSearchOpen,
    setCreateTeamModalOpen,
    signOut,
    toggleNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const currentTeam =
    view.page === 'workspace' ? state.teams.find((t) => t.id === view.teamId) : undefined;
  const currentSection =
    view.page === 'workspace' && view.tab === 'section'
      ? currentTeam?.sections.find((s) => s.id === view.sectionId)
      : undefined;

  const breadcrumbs: Array<{ label: string; onClick?: () => void }> = (() => {
    switch (view.page) {
      case 'dashboard':
        return [{ label: 'Personal Dashboard' }];
      case 'my_tasks':
        return [{ label: 'Dashboard', onClick: () => navigate({ page: 'dashboard' }) }, { label: 'My Tasks' }];
      case 'calendar':
        return [{ label: 'Dashboard', onClick: () => navigate({ page: 'dashboard' }) }, { label: 'Calendar' }];
      case 'notifications':
        return [{ label: 'Dashboard', onClick: () => navigate({ page: 'dashboard' }) }, { label: 'Notifications' }];
      case 'create_team':
        return [{ label: 'Teams', onClick: () => navigate({ page: 'dashboard' }) }, { label: 'Create or Join Team' }];
      case 'profile':
        return [{ label: 'Account', onClick: () => navigate({ page: 'dashboard' }) }, { label: 'Profile Settings' }];
      case 'workspace': {
        const list: Array<{ label: string; onClick?: () => void }> = [
          { label: 'Teams', onClick: () => navigate({ page: 'dashboard' }) },
          {
            label: currentTeam?.name || 'Workspace',
            onClick: currentTeam ? () => openTeamWorkspace(currentTeam.id, 'overview') : undefined,
          },
        ];
        if (view.tab === 'overview') list.push({ label: 'Overview' });
        if (view.tab === 'activity') list.push({ label: 'Activity' });
        if (view.tab === 'members') list.push({ label: 'Members' });
        if (view.tab === 'settings') list.push({ label: 'Settings' });
        if (view.tab === 'section') list.push({ label: currentSection?.name || 'Section' });
        return list;
      }
    }
  })();

  const navItems: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
    count?: number;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      active: view.page === 'dashboard',
      onClick: () => {
        navigate({ page: 'dashboard' });
        setMobileOpen(false);
      },
    },
    {
      id: 'my_tasks',
      label: 'My Tasks',
      icon: <CheckSquare className="w-4 h-4 shrink-0" />,
      active: view.page === 'my_tasks',
      onClick: () => {
        navigate({ page: 'my_tasks' });
        setMobileOpen(false);
      },
      count: state.tasks.filter((t) => t.assigneeIds.includes(state.user.id) && t.status !== 'done').length,
    },
    {
      id: 'calendar',
      label: 'Calendar',
      icon: <Calendar className="w-4 h-4 shrink-0" />,
      active: view.page === 'calendar',
      onClick: () => {
        navigate({ page: 'calendar' });
        setMobileOpen(false);
      },
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4 shrink-0" />,
      active: view.page === 'notifications',
      onClick: () => {
        navigate({ page: 'notifications' });
        setMobileOpen(false);
      },
      count: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const renderSidebarContent = (isMobile = false) => {
    const isNarrow = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand */}
        <div className={`flex h-15 items-center border-b border-[#E2E8F0] px-4 ${isNarrow ? 'justify-center' : 'justify-between'}`}>
          <button
            type="button"
            onClick={() => {
              navigate({ page: 'dashboard' });
              setMobileOpen(false);
            }}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
                <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
                <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.65" />
                <rect x="9" y="9" width="5" height="5" rx="1.2" fill="currentColor" />
              </svg>
            </span>
            {!isNarrow && (
              <span className="font-[Plus_Jakarta_Sans] text-[16px] font-bold tracking-tight text-[#172033] whitespace-nowrap">
                TeamGrid
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isNarrow && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033] transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation body */}
        <div className="flex-1 overflow-y-auto px-3 py-4 thin-scrollbar">
          {isNarrow && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="mb-3 flex w-full items-center justify-center rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                title={isNarrow ? item.label : undefined}
                onClick={item.onClick}
                className={`flex w-full items-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isNarrow ? 'justify-center' : 'justify-between'
                } ${
                  item.active
                    ? 'bg-[#EEF2FF] text-[#4F46E5]'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172033]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  {!isNarrow && <span className="truncate">{item.label}</span>}
                </span>
                {!isNarrow && item.count !== undefined && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      item.active ? 'text-[#4F46E5]' : 'text-[#64748B]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Teams section */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            {!isNarrow && (
              <div className="mb-2 flex items-center justify-between px-2.5">
                <span className="text-xs font-semibold text-[#64748B]">Teams</span>
                <button
                  type="button"
                  onClick={() => {
                    setCreateTeamModalOpen(true);
                    setMobileOpen(false);
                  }}
                  title="Create or join team"
                  aria-label="Create or join team"
                  className="rounded p-0.5 text-[#64748B] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="space-y-1">
              {state.teams.map((team) => {
                const isActive = view.page === 'workspace' && view.teamId === team.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    title={isNarrow ? team.name : undefined}
                    onClick={() => {
                      openTeamWorkspace(team.id, 'overview');
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      isNarrow ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-[#EEF2FF] font-medium text-[#172033]'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172033]'
                    }`}
                  >
                    <TeamBadgeIcon iconKey={team.iconKey} color={team.accentColor} size="sm" />
                    {!isNarrow && (
                      <span className="truncate flex-1">{team.name}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {!isNarrow && (
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'create_team' });
                  setMobileOpen(false);
                }}
                className="mt-3 flex w-full items-center gap-2 rounded-lg border border-dashed border-[#CBD5E1] px-2.5 py-2 text-sm font-medium text-[#475569] hover:border-[#4F46E5] hover:text-[#4F46E5] hover:bg-[#EEF2FF]/40 transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span className="truncate">Create Team</span>
              </button>
            )}
          </div>
        </div>

        {/* Profile footer */}
        <div className="border-t border-[#E2E8F0] p-3">
          <button
            type="button"
            onClick={() => {
              navigate({ page: 'profile' });
              setMobileOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[#F8FAFC] ${
              isNarrow ? 'justify-center' : ''
            } ${view.page === 'profile' ? 'bg-[#EEF2FF]' : ''}`}
          >
            <Avatar
              initials={state.user.initials}
              color={state.user.avatarColor}
              name={state.user.name}
              size="sm"
              className="ring-0"
            />
            {!isNarrow && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#172033]">{state.user.name}</p>
                <p className="truncate text-xs text-[#64748B]">{state.user.email}</p>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#172033]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-[#E2E8F0] bg-white sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[256px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-out Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#172033]/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full border-r border-[#E2E8F0] shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#172033] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />}
                    {isLast || !crumb.onClick ? (
                      <span
                        className={`truncate ${
                          isLast ? 'font-semibold text-[#172033]' : 'text-[#64748B]'
                        }`}
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={crumb.onClick}
                        className="text-[#64748B] hover:text-[#172033] transition-colors truncate whitespace-nowrap shrink-0 hidden sm:inline"
                      >
                        {crumb.label}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#64748B] hover:border-[#CBD5E1] hover:text-[#172033] transition-colors"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">Search workspaces</span>
              <span className="hidden lg:inline ml-2 text-[11px] font-mono text-[#94A3B8]">⌘K</span>
            </button>

            {/* Notifications popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172033] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[10px] font-semibold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed left-4 right-4 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 rounded-xl border border-[#E2E8F0] bg-white shadow-xl overflow-hidden z-40">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0]">
                    <span className="text-sm font-semibold text-[#172033]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F5F9] thin-scrollbar">
                    {state.notifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (!n.read) toggleNotificationRead(n.id);
                          if (n.teamId) {
                            openTeamWorkspace(n.teamId, n.type === 'invitation' ? 'members' : 'overview');
                          }
                          setNotifOpen(false);
                        }}
                        className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC] ${
                          !n.read ? 'bg-[#EEF2FF]/45' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm truncate ${!n.read ? 'font-semibold text-[#172033]' : 'font-medium text-[#475569]'}`}>
                            {n.title}
                          </span>
                          <span className="text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                            {formatRelativeTime(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] line-clamp-2">{n.message}</p>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        navigate({ page: 'notifications' });
                        setNotifOpen(false);
                      }}
                      className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-lg p-1 hover:bg-[#F8FAFC] transition-colors"
              >
                <Avatar
                  initials={state.user.initials}
                  color={state.user.avatarColor}
                  name={state.user.name}
                  size="sm"
                  className="ring-0"
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2E8F0] bg-white shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#E2E8F0]">
                    <p className="text-sm font-semibold text-[#172033] truncate">{state.user.name}</p>
                    <p className="text-xs text-[#64748B] truncate">{state.user.email}</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigate({ page: 'profile' });
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#334155] hover:bg-[#F8FAFC] hover:text-[#172033]"
                    >
                      <User className="w-4 h-4 text-[#64748B]" />
                      Profile settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigate({ page: 'create_team' });
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#334155] hover:bg-[#F8FAFC] hover:text-[#172033]"
                    >
                      <Settings className="w-4 h-4 text-[#64748B]" />
                      Manage teams
                    </button>
                  </div>
                  <div className="border-t border-[#E2E8F0] p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        signOut();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
};
