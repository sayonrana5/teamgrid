import {
  ActivityItem,
  AppDataState,
  CalendarEvent,
  FileRecord,
  Invitation,
  LinkRecord,
  NoteRecord,
  Task,
  Team,
  UserProfile,
} from '../types';
import { createInitialMockState } from '../data/mockData';

const STORAGE_KEY = 'teamgrid_workspace_state_v1';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeTeam(raw: unknown): Team | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  const members = Array.isArray(raw.members)
    ? raw.members.filter((m): m is Team['members'][number] => isObject(m) && typeof m.userId === 'string' && typeof m.name === 'string')
    : [];
  const sections = Array.isArray(raw.sections)
    ? raw.sections.filter((s): s is Team['sections'][number] => isObject(s) && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.type === 'string')
    : [];
  return {
    ...(raw as unknown as Team),
    description: typeof raw.description === 'string' ? raw.description : '',
    accentColor: typeof raw.accentColor === 'string' ? raw.accentColor : '#4F46E5',
    iconKey: typeof raw.iconKey === 'string' ? raw.iconKey : 'layers',
    isPrivate: typeof raw.isPrivate === 'boolean' ? raw.isPrivate : true,
    members,
    sections,
  };
}

function sanitizeTask(raw: unknown): Task | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.teamId !== 'string' || typeof raw.title !== 'string') {
    return null;
  }
  const validStatuses = ['todo', 'in_progress', 'in_review', 'done'];
  const validPriorities = ['low', 'medium', 'high', 'urgent'];
  return {
    ...(raw as unknown as Task),
    description: typeof raw.description === 'string' ? raw.description : '',
    status: validStatuses.includes(String(raw.status)) ? (raw.status as Task['status']) : 'todo',
    priority: validPriorities.includes(String(raw.priority)) ? (raw.priority as Task['priority']) : 'medium',
    dueDate: typeof raw.dueDate === 'string' ? raw.dueDate : '',
    assigneeIds: Array.isArray(raw.assigneeIds) ? raw.assigneeIds.filter((id): id is string => typeof id === 'string') : [],
    labels: Array.isArray(raw.labels) ? raw.labels.filter((l): l is string => typeof l === 'string') : [],
    subtasks: Array.isArray(raw.subtasks)
      ? raw.subtasks.filter((s): s is Task['subtasks'][number] => isObject(s) && typeof s.id === 'string' && typeof s.title === 'string')
      : [],
    comments: Array.isArray(raw.comments)
      ? raw.comments.filter((c): c is Task['comments'][number] => isObject(c) && typeof c.id === 'string' && typeof c.body === 'string')
      : [],
  };
}

function sanitizeUser(raw: unknown, fallback: UserProfile): UserProfile {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return fallback;
  return {
    ...fallback,
    ...(raw as Partial<UserProfile>),
    email: typeof raw.email === 'string' ? raw.email : fallback.email,
    initials: typeof raw.initials === 'string' && raw.initials.trim() ? raw.initials : fallback.initials,
    avatarColor: typeof raw.avatarColor === 'string' ? raw.avatarColor : fallback.avatarColor,
    emailNotifications: typeof raw.emailNotifications === 'boolean' ? raw.emailNotifications : fallback.emailNotifications,
    deadlineReminders: typeof raw.deadlineReminders === 'boolean' ? raw.deadlineReminders : fallback.deadlineReminders,
  };
}

function sanitizeArray<T>(raw: unknown, idCheck: (item: unknown) => item is T, fallback: T[]): T[] {
  if (!Array.isArray(raw)) return fallback;
  return raw.filter(idCheck);
}

/**
 * Storage abstraction layer.
 * Preserves existing user-created records and repairs malformed fields safely.
 * Only seeds initial demo data when no valid saved workspace exists.
 */
export function loadAppState(): AppDataState {
  if (typeof window === 'undefined') {
    return createInitialMockState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialMockState();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || !Array.isArray(parsed.teams) || !isObject(parsed.user)) {
      return createInitialMockState();
    }

    const fallback = createInitialMockState();
    const teams = parsed.teams.map(sanitizeTeam).filter((t): t is Team => t !== null);
    const validTeamIds = new Set(teams.map((t) => t.id));

    // Only fall back to demo teams if stored array had items and ALL were corrupt.
    // An intentionally empty teams array (user deleted/left all teams) is preserved.
    if (parsed.teams.length > 0 && teams.length === 0) {
      return fallback;
    }

    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks.map(sanitizeTask).filter((t): t is Task => t !== null && validTeamIds.has(t.teamId))
      : fallback.tasks.filter((t) => validTeamIds.has(t.teamId));

    const events = sanitizeArray<CalendarEvent>(
      parsed.events,
      (e): e is CalendarEvent => isObject(e) && typeof e.id === 'string' && typeof e.teamId === 'string' && typeof e.title === 'string',
      []
    ).filter((e) => validTeamIds.has(e.teamId));

    const files = sanitizeArray<FileRecord>(
      parsed.files,
      (f): f is FileRecord => isObject(f) && typeof f.id === 'string' && typeof f.teamId === 'string' && typeof f.name === 'string',
      []
    ).filter((f) => validTeamIds.has(f.teamId));

    const links = sanitizeArray<LinkRecord>(
      parsed.links,
      (l): l is LinkRecord => isObject(l) && typeof l.id === 'string' && typeof l.teamId === 'string' && typeof l.url === 'string',
      []
    ).filter((l) => validTeamIds.has(l.teamId));

    const notes = sanitizeArray<NoteRecord>(
      parsed.notes,
      (n): n is NoteRecord => isObject(n) && typeof n.id === 'string' && typeof n.teamId === 'string' && typeof n.title === 'string',
      []
    ).filter((n) => validTeamIds.has(n.teamId));

    const invitations = sanitizeArray<Invitation>(
      parsed.invitations,
      (i): i is Invitation => isObject(i) && typeof i.id === 'string' && typeof i.teamId === 'string' && typeof i.token === 'string',
      []
    ).filter((i) => validTeamIds.has(i.teamId));

    const activities = sanitizeArray<ActivityItem>(
      parsed.activities,
      (a): a is ActivityItem => isObject(a) && typeof a.id === 'string' && typeof a.teamId === 'string' && typeof a.target === 'string',
      []
    ).filter((a) => validTeamIds.has(a.teamId));

    const notifications = sanitizeArray<AppDataState['notifications'][number]>(
      parsed.notifications,
      (n): n is AppDataState['notifications'][number] => isObject(n) && typeof n.id === 'string' && typeof n.title === 'string',
      []
    );

    const recentTeamIds = Array.isArray(parsed.recentTeamIds)
      ? parsed.recentTeamIds.filter((id): id is string => typeof id === 'string' && validTeamIds.has(id))
      : teams.slice(0, 3).map((t) => t.id);

    return {
      isAuthenticated: typeof parsed.isAuthenticated === 'boolean' ? parsed.isAuthenticated : true,
      user: sanitizeUser(parsed.user, fallback.user),
      teams,
      tasks,
      events,
      files,
      links,
      notes,
      invitations,
      activities,
      notifications,
      recentTeamIds,
    };
  } catch {
    return createInitialMockState();
  }
}

export function saveAppState(state: AppDataState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetAppState(): AppDataState {
  const fresh = createInitialMockState();
  saveAppState(fresh);
  return fresh;
}
