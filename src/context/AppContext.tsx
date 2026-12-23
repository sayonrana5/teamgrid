import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityItem,
  AppDataState,
  AppView,
  AuthScreen,
  CalendarEvent,
  FileRecord,
  Invitation,
  LinkRecord,
  NoteRecord,
  SectionType,
  Task,
  TaskStatus,
  Team,
  TeamCategory,
  TeamRole,
  ToastMessage,
  UserProfile,
  WorkspaceSection,
} from '../types';
import { loadAppState, resetAppState, saveAppState } from '../services/storage';
import { generateId, getInitials, getTodayDateStr, slugify } from '../utils/helpers';
import { getPermissions } from '../utils/permissions';

interface CreateTeamInput {
  name: string;
  description: string;
  category: TeamCategory;
  iconKey: string;
  accentColor: string;
  goalStatement?: string;
  isPrivate?: boolean;
}

interface AppContextValue {
  state: AppDataState;
  view: AppView;
  authScreen: AuthScreen;
  toasts: ToastMessage[];
  searchOpen: boolean;
  createTeamModalOpen: boolean;

  setAuthScreen: (screen: AuthScreen) => void;
  setSearchOpen: (open: boolean) => void;
  setCreateTeamModalOpen: (open: boolean) => void;
  navigate: (next: AppView) => void;
  openTeamWorkspace: (teamId: string, tab?: 'overview' | 'activity' | 'members' | 'settings' | 'section', sectionId?: string) => void;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: string) => void;

  // Auth (simulated)
  signIn: (email: string, name?: string) => void;
  signUp: (name: string, email: string, institution?: string) => void;
  signOut: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  resetDemoData: () => void;

  // Teams
  createTeam: (input: CreateTeamInput) => Team;
  updateTeam: (teamId: string, updates: Partial<Pick<Team, 'name' | 'description' | 'category' | 'accentColor' | 'iconKey' | 'goalStatement' | 'isPrivate'>>) => void;
  deleteTeam: (teamId: string) => void;
  leaveTeam: (teamId: string) => boolean;
  joinTeamByCode: (tokenOrCode: string) => { ok: boolean; message: string; teamId?: string };

  // Members & Roles
  getCurrentUserRole: (teamId: string) => TeamRole | undefined;
  updateMemberRole: (teamId: string, userId: string, role: Exclude<TeamRole, 'owner'>) => void;
  removeMember: (teamId: string, userId: string) => void;
  transferOwnership: (teamId: string, newOwnerId: string) => void;

  // Invitations
  createInvitation: (teamId: string, email: string, role: Exclude<TeamRole, 'owner'>, expiresInDays: number) => Invitation | null;
  cancelInvitation: (invitationId: string) => void;
  acceptInvitation: (invitationId: string) => void;

  // Sections
  createSection: (teamId: string, name: string, type: SectionType, description?: string) => WorkspaceSection;
  renameSection: (teamId: string, sectionId: string, name: string, description?: string) => void;
  reorderSection: (teamId: string, sectionId: string, direction: 'up' | 'down') => void;
  deleteSection: (teamId: string, sectionId: string) => void;
  restoreSection: (teamId: string, sectionId: string) => void;

  // Tasks
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Task;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  moveTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  addTaskComment: (taskId: string, body: string) => void;

  // Events
  createEvent: (event: Omit<CalendarEvent, 'id' | 'createdBy'>) => CalendarEvent;
  updateEvent: (eventId: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (eventId: string) => void;

  // Files
  addFile: (file: Omit<FileRecord, 'id' | 'uploadedAt' | 'uploadedBy'>) => FileRecord;
  deleteFile: (fileId: string) => void;

  // Links
  createLink: (link: Omit<LinkRecord, 'id' | 'addedAt' | 'addedBy'>) => LinkRecord;
  updateLink: (linkId: string, updates: Partial<LinkRecord>) => void;
  deleteLink: (linkId: string) => void;

  // Notes
  createNote: (note: Omit<NoteRecord, 'id' | 'createdAt' | 'updatedAt' | 'authorName'>) => NoteRecord;
  updateNote: (noteId: string, updates: Partial<NoteRecord>) => void;
  deleteNote: (noteId: string) => void;

  // Notifications
  toggleNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  clearReadNotifications: () => void;
  deleteNotification: (notificationId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppDataState>(() => loadAppState());
  const [view, setView] = useState<AppView>({ page: 'dashboard' });
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [createTeamModalOpen, setCreateTeamModalOpen] = useState(false);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const buildActivity = useCallback(
    (
      user: UserProfile,
      teamId: string,
      action: string,
      target: string,
      category: ActivityItem['category']
    ): ActivityItem => ({
      id: generateId('act'),
      teamId,
      actorName: user.name,
      actorInitials: user.initials,
      actorColor: user.avatarColor,
      action,
      target,
      category,
      createdAt: new Date().toISOString(),
    }),
    []
  );

  const makeActivity = useCallback(
    (teamId: string, action: string, target: string, category: ActivityItem['category']): ActivityItem =>
      buildActivity(state.user, teamId, action, target, category),
    [buildActivity, state.user]
  );

  const navigate = useCallback((next: AppView) => {
    setView(next);
    if (next.page === 'workspace') {
      setState((prev) => ({
        ...prev,
        recentTeamIds: [next.teamId, ...prev.recentTeamIds.filter((id) => id !== next.teamId)].slice(0, 4),
        teams: prev.teams.map((t) =>
          t.id === next.teamId ? { ...t, lastAccessedAt: new Date().toISOString() } : t
        ),
      }));
    }
  }, []);

  const openTeamWorkspace = useCallback(
    (
      teamId: string,
      tab: 'overview' | 'activity' | 'members' | 'settings' | 'section' = 'overview',
      sectionId?: string
    ) => {
      navigate({ page: 'workspace', teamId, tab, sectionId });
    },
    [navigate]
  );

  const signIn = useCallback(
    (email: string, name?: string) => {
      setState((prev) => {
        const displayName = name?.trim() || prev.user.name;
        return {
          ...prev,
          isAuthenticated: true,
          user: {
            ...prev.user,
            email: email.trim() || prev.user.email,
            name: displayName,
            initials: getInitials(displayName),
          },
        };
      });
      setView({ page: 'dashboard' });
      showToast('Signed in to demo workspace', 'success');
    },
    [showToast]
  );

  const signUp = useCallback(
    (name: string, email: string, institution?: string) => {
      const cleanName = name.trim();
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        user: {
          ...prev.user,
          name: cleanName,
          email: email.trim(),
          institution: institution?.trim() || prev.user.institution,
          initials: getInitials(cleanName),
        },
      }));
      setView({ page: 'dashboard' });
      showToast('Account created (simulated prototype session)', 'success');
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setAuthScreen('login');
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setState((prev) => {
        const nextUser: UserProfile = {
          ...prev.user,
          ...updates,
          initials: updates.name ? getInitials(updates.name) : prev.user.initials,
        };
        const teams = prev.teams.map((t) => ({
          ...t,
          members: t.members.map((m) =>
            m.userId === prev.user.id
              ? { ...m, name: nextUser.name, email: nextUser.email, roleTitle: nextUser.roleTitle, initials: nextUser.initials }
              : m
          ),
        }));
        return { ...prev, user: nextUser, teams };
      });
      showToast('Profile settings saved', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetAppState();
    setState(fresh);
    setView({ page: 'dashboard' });
    showToast('Demo workspaces restored to defaults', 'info');
  }, [showToast]);

  const getCurrentUserRole = useCallback(
    (teamId: string): TeamRole | undefined => {
      const team = state.teams.find((t) => t.id === teamId);
      if (!team) return undefined;
      return team.members.find((m) => m.userId === state.user.id)?.role;
    },
    [state.teams, state.user.id]
  );

  const createTeam = useCallback(
    (input: CreateTeamInput): Team => {
      const teamId = generateId('team');
      const now = new Date().toISOString().slice(0, 10);
      const defaultSections: WorkspaceSection[] = [
        { id: generateId('sec'), teamId, name: 'Board', type: 'board', order: 0, description: 'Track team tasks and sprints', createdAt: now },
        { id: generateId('sec'), teamId, name: 'Calendar', type: 'calendar', order: 1, description: 'Deadlines, meetings, and milestones', createdAt: now },
        { id: generateId('sec'), teamId, name: 'Files', type: 'files', order: 2, description: 'Shared docs and deliverables', createdAt: now },
        { id: generateId('sec'), teamId, name: 'Links', type: 'links', order: 3, description: 'Important URLs and references', createdAt: now },
        { id: generateId('sec'), teamId, name: 'Notes', type: 'notes', order: 4, description: 'Meeting notes and planning docs', createdAt: now },
      ];
      const newTeam: Team = {
        id: teamId,
        name: input.name.trim(),
        slug: slugify(input.name),
        description: input.description.trim(),
        category: input.category,
        iconKey: input.iconKey || 'layers',
        accentColor: input.accentColor || '#4F46E5',
        createdAt: now,
        ownerId: state.user.id,
        lastAccessedAt: new Date().toISOString(),
        goalStatement: input.goalStatement?.trim() || '',
        isPrivate: input.isPrivate ?? true,
        members: [
          {
            userId: state.user.id,
            name: state.user.name,
            email: state.user.email,
            roleTitle: state.user.roleTitle,
            avatarColor: state.user.avatarColor,
            initials: state.user.initials,
            role: 'owner',
            status: 'active',
            joinedAt: now,
          },
        ],
        sections: defaultSections,
      };
      setState((prev) => ({
        ...prev,
        teams: [newTeam, ...prev.teams],
        recentTeamIds: [teamId, ...prev.recentTeamIds].slice(0, 4),
        activities: [makeActivity(teamId, 'created team', newTeam.name, 'team'), ...prev.activities],
      }));
      showToast(`Created team "${newTeam.name}"`, 'success');
      return newTeam;
    },
    [state.user, makeActivity, showToast]
  );

  const updateTeam = useCallback(
    (teamId: string, updates: Partial<Pick<Team, 'name' | 'description' | 'category' | 'accentColor' | 'iconKey' | 'goalStatement' | 'isPrivate'>>) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? { ...t, ...updates, slug: updates.name ? slugify(updates.name) : t.slug }
            : t
        ),
        activities: [
          makeActivity(teamId, 'updated team settings for', updates.name || prev.teams.find((t) => t.id === teamId)?.name || 'workspace', 'team'),
          ...prev.activities,
        ],
      }));
      showToast('Team settings updated', 'success');
    },
    [makeActivity, showToast]
  );

  const deleteTeam = useCallback(
    (teamId: string) => {
      const target = state.teams.find((t) => t.id === teamId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.filter((t) => t.id !== teamId),
        tasks: prev.tasks.filter((t) => t.teamId !== teamId),
        events: prev.events.filter((e) => e.teamId !== teamId),
        files: prev.files.filter((f) => f.teamId !== teamId),
        links: prev.links.filter((l) => l.teamId !== teamId),
        notes: prev.notes.filter((n) => n.teamId !== teamId),
        invitations: prev.invitations.filter((i) => i.teamId !== teamId),
        activities: prev.activities.filter((a) => a.teamId !== teamId),
        recentTeamIds: prev.recentTeamIds.filter((id) => id !== teamId),
      }));
      setView({ page: 'dashboard' });
      showToast(`Deleted "${target?.name || 'team'}"`, 'info');
    },
    [state.teams, showToast]
  );

  const leaveTeam = useCallback(
    (teamId: string): boolean => {
      const target = state.teams.find((t) => t.id === teamId);
      if (!target) return false;
      const myMember = target.members.find((m) => m.userId === state.user.id);
      if (myMember?.role === 'owner' && target.members.length > 1) {
        showToast('Transfer ownership to another member before leaving this team.', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        teams: prev.teams.filter((t) => t.id !== teamId),
        tasks: prev.tasks.filter((t) => t.teamId !== teamId),
        events: prev.events.filter((e) => e.teamId !== teamId),
        files: prev.files.filter((f) => f.teamId !== teamId),
        links: prev.links.filter((l) => l.teamId !== teamId),
        notes: prev.notes.filter((n) => n.teamId !== teamId),
        invitations: prev.invitations.filter((i) => i.teamId !== teamId),
        activities: prev.activities.filter((a) => a.teamId !== teamId),
        recentTeamIds: prev.recentTeamIds.filter((id) => id !== teamId),
      }));
      setView({ page: 'dashboard' });
      showToast(`Left "${target.name}"`, 'info');
      return true;
    },
    [state.teams, state.user.id, showToast]
  );

  const joinTeamByCode = useCallback(
    (tokenOrCode: string): { ok: boolean; message: string; teamId?: string } => {
      const raw = tokenOrCode.trim();
      const extracted = raw.includes('invite=') ? raw.split('invite=')[1].split('&')[0].trim() : raw;
      if (!extracted) {
        return { ok: false, message: 'Enter an invitation code or invite link.' };
      }
      const match = state.invitations.find(
        (inv) => inv.token.toLowerCase() === extracted.toLowerCase()
      );
      if (match) {
        if (match.status === 'expired') {
          return { ok: false, message: 'This invitation has expired.' };
        }
        if (match.status === 'cancelled') {
          return { ok: false, message: 'This invitation was cancelled.' };
        }
        const alreadyMember = state.teams
          .find((t) => t.id === match.teamId)
          ?.members.some((m) => m.userId === state.user.id);
        if (alreadyMember) {
          return { ok: true, message: `You are already a member of ${match.teamName}.`, teamId: match.teamId };
        }
        setState((prev) => ({
          ...prev,
          invitations: prev.invitations.map((i) =>
            i.id === match.id ? { ...i, status: 'accepted' } : i
          ),
          teams: prev.teams.map((t) =>
            t.id === match.teamId
              ? {
                  ...t,
                  members: [
                    ...t.members,
                    {
                      userId: prev.user.id,
                      name: prev.user.name,
                      email: prev.user.email,
                      roleTitle: prev.user.roleTitle,
                      avatarColor: prev.user.avatarColor,
                      initials: prev.user.initials,
                      role: match.role,
                      status: 'active',
                      joinedAt: new Date().toISOString().slice(0, 10),
                    },
                  ],
                }
              : t
          ),
          activities: [makeActivity(match.teamId, 'joined team via invite', match.teamName, 'member'), ...prev.activities],
        }));
        showToast(`Joined "${match.teamName}"`, 'success');
        return { ok: true, message: `Joined ${match.teamName}.`, teamId: match.teamId };
      }
      // Simulated demo code fallback
      if (extracted.toUpperCase() === 'DEMO-TEAM' || extracted.toUpperCase() === 'TEAMGRID2026') {
        const created = createTeam({
          name: 'Campus Innovation Lab',
          description: 'Joined via simulated demo invite code. Explore tasks, calendar, files, links, and notes.',
          category: 'Innovation',
          iconKey: 'rocket',
          accentColor: '#7C3AED',
          goalStatement: 'Prototype and pitch spring campus sustainability concepts.',
          isPrivate: true,
        });
        return { ok: true, message: `Joined "${created.name}".`, teamId: created.id };
      }
      return {
        ok: false,
        message: 'No active invitation matched that code. Try DEMO-TEAM to preview joining.',
      };
    },
    [state.invitations, state.teams, state.user, makeActivity, showToast, createTeam]
  );

  const updateMemberRole = useCallback(
    (teamId: string, userId: string, role: Exclude<TeamRole, 'owner'>) => {
      const team = state.teams.find((t) => t.id === teamId);
      const member = team?.members.find((m) => m.userId === userId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? { ...t, members: t.members.map((m) => (m.userId === userId ? { ...m, role } : m)) }
            : t
        ),
        activities: [
          makeActivity(teamId, `changed role for ${member?.name || 'member'} to`, role.replace('_', ' '), 'member'),
          ...prev.activities,
        ],
      }));
      showToast('Member role updated', 'success');
    },
    [state.teams, makeActivity, showToast]
  );

  const removeMember = useCallback(
    (teamId: string, userId: string) => {
      const team = state.teams.find((t) => t.id === teamId);
      const member = team?.members.find((m) => m.userId === userId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId ? { ...t, members: t.members.filter((m) => m.userId !== userId) } : t
        ),
        tasks: prev.tasks.map((task) =>
          task.teamId === teamId
            ? { ...task, assigneeIds: task.assigneeIds.filter((id) => id !== userId) }
            : task
        ),
        activities: [makeActivity(teamId, 'removed member', member?.name || 'member', 'member'), ...prev.activities],
      }));
      showToast(`Removed ${member?.name || 'member'}`, 'info');
    },
    [state.teams, makeActivity, showToast]
  );

  const transferOwnership = useCallback(
    (teamId: string, newOwnerId: string) => {
      const team = state.teams.find((t) => t.id === teamId);
      const nextOwner = team?.members.find((m) => m.userId === newOwnerId);
      if (!nextOwner) return;
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                ownerId: newOwnerId,
                members: t.members.map((m) => {
                  if (m.userId === newOwnerId) return { ...m, role: 'owner' };
                  if (m.userId === t.ownerId) return { ...m, role: 'admin' };
                  return m;
                }),
              }
            : t
        ),
        activities: [makeActivity(teamId, 'transferred ownership to', nextOwner.name, 'team'), ...prev.activities],
      }));
      showToast(`Ownership transferred to ${nextOwner.name}`, 'success');
    },
    [state.teams, makeActivity, showToast]
  );

  const createInvitation = useCallback(
    (teamId: string, email: string, role: Exclude<TeamRole, 'owner'>, expiresInDays: number): Invitation | null => {
      const team = state.teams.find((t) => t.id === teamId);
      const cleanEmail = email.trim().toLowerCase();
      if (!team) return null;
      if (team.members.some((m) => m.email.toLowerCase() === cleanEmail)) {
        showToast(`${cleanEmail} is already a member of this team.`, 'error');
        return null;
      }
      const existingPending = state.invitations.find(
        (i) => i.teamId === teamId && i.email.toLowerCase() === cleanEmail && i.status === 'pending'
      );
      if (existingPending) {
        showToast(`A pending invitation already exists for ${cleanEmail}.`, 'error');
        return null;
      }
      const now = new Date();
      const exp = new Date(now.getTime() + expiresInDays * 86400000);
      const inv: Invitation = {
        id: generateId('inv'),
        teamId,
        teamName: team.name,
        email: cleanEmail,
        role,
        token: `tg-${slugify(team.name).slice(0, 3)}-${Math.random().toString(36).slice(2, 8)}`,
        status: 'pending',
        invitedBy: state.user.name,
        createdAt: getTodayDateStr(),
        expiresAt: exp.toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        invitations: [inv, ...prev.invitations],
        activities: [buildActivity(prev.user, teamId, 'created invitation for', inv.email, 'member'), ...prev.activities],
        notifications: [
          {
            id: generateId('notif'),
            title: 'Invitation link generated',
            message: `Simulated invite for ${inv.email} in ${inv.teamName} (expires ${inv.expiresAt}).`,
            type: 'invitation',
            read: false,
            teamId,
            invitationId: inv.id,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      showToast(`Invitation created for ${inv.email}`, 'success');
      return inv;
    },
    [state.teams, state.invitations, state.user.name, buildActivity, showToast]
  );

  const cancelInvitation = useCallback(
    (invitationId: string) => {
      setState((prev) => ({
        ...prev,
        invitations: prev.invitations.map((i) =>
          i.id === invitationId ? { ...i, status: 'cancelled' } : i
        ),
      }));
      showToast('Invitation cancelled', 'info');
    },
    [showToast]
  );

  const acceptInvitation = useCallback(
    (invitationId: string) => {
      const inv = state.invitations.find((i) => i.id === invitationId);
      if (!inv) return;
      if (inv.status !== 'pending') {
        showToast('Only pending invitations can be accepted.', 'error');
        return;
      }
      const targetTeam = state.teams.find((t) => t.id === inv.teamId);
      if (targetTeam?.members.some((m) => m.email.toLowerCase() === inv.email.toLowerCase())) {
        setState((prev) => ({
          ...prev,
          invitations: prev.invitations.map((i) => (i.id === invitationId ? { ...i, status: 'accepted' } : i)),
        }));
        showToast(`${inv.email} is already in the team.`, 'info');
        return;
      }
      const nameGuess = inv.email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setState((prev) => ({
        ...prev,
        invitations: prev.invitations.map((i) =>
          i.id === invitationId ? { ...i, status: 'accepted' } : i
        ),
        teams: prev.teams.map((t) => {
          if (t.id !== inv.teamId) return t;
          return {
            ...t,
            members: [
              ...t.members,
              {
                userId: generateId('usr'),
                name: nameGuess,
                email: inv.email,
                roleTitle: 'Team Contributor',
                avatarColor: '#0F766E',
                initials: getInitials(nameGuess),
                role: inv.role,
                status: 'active',
                joinedAt: getTodayDateStr(),
              },
            ],
          };
        }),
        activities: [buildActivity(prev.user, inv.teamId, 'accepted invitation (simulated)', inv.email, 'member'), ...prev.activities],
      }));
      showToast(`${inv.email} added to team (simulated)`, 'success');
    },
    [state.invitations, state.teams, buildActivity, showToast]
  );

  const createSection = useCallback(
    (teamId: string, name: string, type: SectionType, description?: string): WorkspaceSection => {
      const team = state.teams.find((t) => t.id === teamId);
      const section: WorkspaceSection = {
        id: generateId('sec'),
        teamId,
        name: name.trim(),
        type,
        order: team ? team.sections.length : 0,
        description: description?.trim() || '',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId ? { ...t, sections: [...t.sections, section] } : t
        ),
        activities: [makeActivity(teamId, 'added workspace section', section.name, 'section'), ...prev.activities],
      }));
      showToast(`Added section "${section.name}"`, 'success');
      return section;
    },
    [state.teams, makeActivity, showToast]
  );

  const renameSection = useCallback(
    (teamId: string, sectionId: string, name: string, description?: string) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                sections: t.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, name: name.trim(), description: description !== undefined ? description.trim() : s.description }
                    : s
                ),
              }
            : t
        ),
      }));
      showToast('Section updated', 'success');
    },
    [showToast]
  );

  const reorderSection = useCallback((teamId: string, sectionId: string, direction: 'up' | 'down') => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => {
        if (t.id !== teamId) return t;
        const active = [...t.sections].filter((s) => !s.deletedAt).sort((a, b) => a.order - b.order);
        const archived = t.sections.filter((s) => s.deletedAt);
        const idx = active.findIndex((s) => s.id === sectionId);
        if (idx === -1) return t;
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= active.length) return t;
        const next = [...active];
        [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
        const normalized = next.map((s, i) => ({ ...s, order: i }));
        return { ...t, sections: [...normalized, ...archived] };
      }),
    }));
  }, []);

  const deleteSection = useCallback(
    (teamId: string, sectionId: string) => {
      const team = state.teams.find((t) => t.id === teamId);
      const sec = team?.sections.find((s) => s.id === sectionId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                sections: t.sections.map((s) =>
                  s.id === sectionId ? { ...s, deletedAt: new Date().toISOString().slice(0, 10) } : s
                ),
              }
            : t
        ),
        activities: [makeActivity(teamId, 'removed section', sec?.name || 'section', 'section'), ...prev.activities],
      }));
      setView((prevView) =>
        prevView.page === 'workspace' && prevView.sectionId === sectionId
          ? { page: 'workspace', teamId, tab: 'overview' }
          : prevView
      );
      showToast(`Moved "${sec?.name || 'section'}" to recently deleted`, 'info');
    },
    [state.teams, makeActivity, showToast]
  );

  const restoreSection = useCallback(
    (teamId: string, sectionId: string) => {
      const team = state.teams.find((t) => t.id === teamId);
      const sec = team?.sections.find((s) => s.id === sectionId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                sections: t.sections.map((s) =>
                  s.id === sectionId ? { ...s, deletedAt: undefined } : s
                ),
              }
            : t
        ),
        activities: [makeActivity(teamId, 'restored section', sec?.name || 'section', 'section'), ...prev.activities],
      }));
      showToast(`Restored "${sec?.name || 'section'}"`, 'success');
    },
    [state.teams, makeActivity, showToast]
  );

  const createTask = useCallback(
    (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>): Task => {
      const now = new Date().toISOString();
      const task: Task = {
        ...taskData,
        id: generateId('task'),
        createdBy: state.user.name,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
        activities: [makeActivity(task.teamId, 'created task', task.title, 'task'), ...prev.activities],
      }));
      showToast(`Created task "${task.title}"`, 'success');
      return task;
    },
    [state.user.name, makeActivity, showToast]
  );

  const updateTask = useCallback(
    (taskId: string, updates: Partial<Task>) => {
      const existing = state.tasks.find((t) => t.id === taskId);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        ),
        activities: existing
          ? [
              makeActivity(
                existing.teamId,
                updates.status === 'done' && existing.status !== 'done' ? 'completed task' : 'updated task',
                updates.title || existing.title,
                'task'
              ),
              ...prev.activities,
            ]
          : prev.activities,
      }));
      showToast('Task saved', 'success');
    },
    [state.tasks, makeActivity, showToast]
  );

  const moveTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const existing = state.tasks.find((t) => t.id === taskId);
      if (!existing || existing.status === status) return;
      const role = getCurrentUserRole(existing.teamId);
      const perms = getPermissions(role);
      const isAssigned = existing.assigneeIds.includes(state.user.id);
      if (!(perms.canEditAnyTask || (perms.canEditAssignedTask && isAssigned))) {
        showToast('You do not have permission to move this task.', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
        ),
        activities: [
          buildActivity(
            prev.user,
            existing.teamId,
            status === 'done' ? 'completed task' : `moved task to ${status.replace('_', ' ')}`,
            existing.title,
            'task'
          ),
          ...prev.activities,
        ],
      }));
    },
    [state.tasks, state.user.id, getCurrentUserRole, buildActivity, showToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const existing = state.tasks.find((t) => t.id === taskId);
      if (!existing) return;
      const perms = getPermissions(getCurrentUserRole(existing.teamId));
      if (!perms.canDeleteTask) {
        showToast('Only Owners, Admins, and Team Leaders can delete tasks.', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        activities: [buildActivity(prev.user, existing.teamId, 'deleted task', existing.title, 'task'), ...prev.activities],
      }));
      showToast('Task deleted', 'info');
    },
    [state.tasks, getCurrentUserRole, buildActivity, showToast]
  );

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  }, []);

  const addSubtask = useCallback((taskId: string, title: string) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [...t.subtasks, { id: generateId('sub'), title: title.trim(), completed: false }],
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  }, []);

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId), updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  }, []);

  const addTaskComment = useCallback(
    (taskId: string, body: string) => {
      if (!body.trim()) return;
      const existing = state.tasks.find((t) => t.id === taskId);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: generateId('cmt'),
                    authorId: prev.user.id,
                    authorName: prev.user.name,
                    authorInitials: prev.user.initials,
                    authorColor: prev.user.avatarColor,
                    body: body.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
        activities: existing
          ? [makeActivity(existing.teamId, 'commented on task', existing.title, 'task'), ...prev.activities]
          : prev.activities,
      }));
    },
    [state.tasks, makeActivity]
  );

  const createEvent = useCallback(
    (eventData: Omit<CalendarEvent, 'id' | 'createdBy'>): CalendarEvent => {
      const evt: CalendarEvent = {
        ...eventData,
        id: generateId('evt'),
        createdBy: state.user.name,
      };
      setState((prev) => ({
        ...prev,
        events: [...prev.events, evt],
        activities: [makeActivity(evt.teamId, 'scheduled event', evt.title, 'event'), ...prev.activities],
      }));
      showToast(`Scheduled "${evt.title}"`, 'success');
      return evt;
    },
    [state.user.name, makeActivity, showToast]
  );

  const updateEvent = useCallback(
    (eventId: string, updates: Partial<CalendarEvent>) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, ...updates } : e)),
      }));
      showToast('Event updated', 'success');
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      const existing = state.events.find((e) => e.id === eventId);
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
        activities: existing
          ? [makeActivity(existing.teamId, 'removed event', existing.title, 'event'), ...prev.activities]
          : prev.activities,
      }));
      showToast('Event deleted', 'info');
    },
    [state.events, makeActivity, showToast]
  );

  const addFile = useCallback(
    (fileData: Omit<FileRecord, 'id' | 'uploadedAt' | 'uploadedBy'>): FileRecord => {
      const file: FileRecord = {
        ...fileData,
        id: generateId('file'),
        uploadedBy: state.user.name,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        files: [file, ...prev.files],
        activities: [makeActivity(file.teamId, 'uploaded file', file.name, 'file'), ...prev.activities],
      }));
      showToast(`Added "${file.name}" (simulated upload)`, 'success');
      return file;
    },
    [state.user.name, makeActivity, showToast]
  );

  const deleteFile = useCallback(
    (fileId: string) => {
      const existing = state.files.find((f) => f.id === fileId);
      setState((prev) => ({
        ...prev,
        files: prev.files.filter((f) => f.id !== fileId),
        activities: existing
          ? [makeActivity(existing.teamId, 'deleted file', existing.name, 'file'), ...prev.activities]
          : prev.activities,
      }));
      showToast('File removed', 'info');
    },
    [state.files, makeActivity, showToast]
  );

  const createLink = useCallback(
    (linkData: Omit<LinkRecord, 'id' | 'addedAt' | 'addedBy'>): LinkRecord => {
      const link: LinkRecord = {
        ...linkData,
        id: generateId('lnk'),
        addedBy: state.user.name,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        links: [link, ...prev.links],
        activities: [makeActivity(link.teamId, 'saved link', link.title, 'link'), ...prev.activities],
      }));
      showToast(`Saved "${link.title}"`, 'success');
      return link;
    },
    [state.user.name, makeActivity, showToast]
  );

  const updateLink = useCallback(
    (linkId: string, updates: Partial<LinkRecord>) => {
      setState((prev) => ({
        ...prev,
        links: prev.links.map((l) => (l.id === linkId ? { ...l, ...updates } : l)),
      }));
      showToast('Link updated', 'success');
    },
    [showToast]
  );

  const deleteLink = useCallback(
    (linkId: string) => {
      const existing = state.links.find((l) => l.id === linkId);
      setState((prev) => ({
        ...prev,
        links: prev.links.filter((l) => l.id !== linkId),
        activities: existing
          ? [makeActivity(existing.teamId, 'removed link', existing.title, 'link'), ...prev.activities]
          : prev.activities,
      }));
      showToast('Link deleted', 'info');
    },
    [state.links, makeActivity, showToast]
  );

  const createNote = useCallback(
    (noteData: Omit<NoteRecord, 'id' | 'createdAt' | 'updatedAt' | 'authorName'>): NoteRecord => {
      const now = new Date().toISOString();
      const note: NoteRecord = {
        ...noteData,
        id: generateId('note'),
        authorName: state.user.name,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        notes: [note, ...prev.notes],
        activities: [
          makeActivity(note.teamId, note.isMeetingNote ? 'created meeting note' : 'created note', note.title, 'note'),
          ...prev.activities,
        ],
      }));
      showToast(`Created note "${note.title}"`, 'success');
      return note;
    },
    [state.user.name, makeActivity, showToast]
  );

  const updateNote = useCallback(
    (noteId: string, updates: Partial<NoteRecord>) => {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === noteId ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    []
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      const existing = state.notes.find((n) => n.id === noteId);
      setState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
        activities: existing
          ? [makeActivity(existing.teamId, 'deleted note', existing.title, 'note'), ...prev.activities]
          : prev.activities,
      }));
      showToast('Note deleted', 'info');
    },
    [state.notes, makeActivity, showToast]
  );

  const toggleNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: !n.read } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read', 'success');
  }, [showToast]);

  const clearReadNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => !n.read),
    }));
    showToast('Cleared read notifications', 'info');
  }, [showToast]);

  const deleteNotification = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== notificationId),
    }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      view,
      authScreen,
      toasts,
      searchOpen,
      createTeamModalOpen,
      setAuthScreen,
      setSearchOpen,
      setCreateTeamModalOpen,
      navigate,
      openTeamWorkspace,
      showToast,
      dismissToast,
      signIn,
      signUp,
      signOut,
      updateProfile,
      resetDemoData,
      createTeam,
      updateTeam,
      deleteTeam,
      leaveTeam,
      joinTeamByCode,
      getCurrentUserRole,
      updateMemberRole,
      removeMember,
      transferOwnership,
      createInvitation,
      cancelInvitation,
      acceptInvitation,
      createSection,
      renameSection,
      reorderSection,
      deleteSection,
      restoreSection,
      createTask,
      updateTask,
      moveTaskStatus,
      deleteTask,
      toggleSubtask,
      addSubtask,
      deleteSubtask,
      addTaskComment,
      createEvent,
      updateEvent,
      deleteEvent,
      addFile,
      deleteFile,
      createLink,
      updateLink,
      deleteLink,
      createNote,
      updateNote,
      deleteNote,
      toggleNotificationRead,
      markAllNotificationsRead,
      clearReadNotifications,
      deleteNotification,
    }),
    [
      state,
      view,
      authScreen,
      toasts,
      searchOpen,
      createTeamModalOpen,
      navigate,
      openTeamWorkspace,
      showToast,
      dismissToast,
      signIn,
      signUp,
      signOut,
      updateProfile,
      resetDemoData,
      createTeam,
      updateTeam,
      deleteTeam,
      leaveTeam,
      joinTeamByCode,
      getCurrentUserRole,
      updateMemberRole,
      removeMember,
      transferOwnership,
      createInvitation,
      cancelInvitation,
      acceptInvitation,
      createSection,
      renameSection,
      reorderSection,
      deleteSection,
      restoreSection,
      createTask,
      updateTask,
      moveTaskStatus,
      deleteTask,
      toggleSubtask,
      addSubtask,
      deleteSubtask,
      addTaskComment,
      createEvent,
      updateEvent,
      deleteEvent,
      addFile,
      deleteFile,
      createLink,
      updateLink,
      deleteLink,
      createNote,
      updateNote,
      deleteNote,
      toggleNotificationRead,
      markAllNotificationsRead,
      clearReadNotifications,
      deleteNotification,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
