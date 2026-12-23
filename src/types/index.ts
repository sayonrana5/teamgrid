export type TeamRole = 'owner' | 'admin' | 'team_leader' | 'member' | 'viewer';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type SectionType = 'board' | 'calendar' | 'files' | 'links' | 'notes';

/**
 * Extensible future section types prepared for upcoming workspace releases.
 */
export type FutureSectionType = 'gallery' | 'research' | 'ideas' | 'prompts' | 'custom_table';

export type TeamCategory =
  | 'Hackathon'
  | 'College Project'
  | 'Coding Competition'
  | 'Innovation'
  | 'Student Startup'
  | 'Research'
  | 'Open Source'
  | 'Club Activity';

export type EventCategory = 'milestone' | 'deadline' | 'meeting' | 'event';

export type LinkCategory = 'Documentation' | 'Design' | 'Repository' | 'Research' | 'Tool' | 'Slides' | 'Other';

export type FileCategory = 'document' | 'image' | 'spreadsheet' | 'archive' | 'code' | 'presentation' | 'other';

export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'cancelled';

export type NotificationType = 'assignment' | 'deadline' | 'invitation' | 'comment' | 'update';

export type AuthScreen = 'login' | 'signup' | 'forgot_password';

export type AppView =
  | { page: 'dashboard' }
  | { page: 'my_tasks' }
  | { page: 'calendar' }
  | { page: 'notifications' }
  | { page: 'create_team' }
  | { page: 'profile' }
  | {
      page: 'workspace';
      teamId: string;
      tab: 'overview' | 'activity' | 'members' | 'settings' | 'section';
      sectionId?: string;
    };

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  institution: string;
  bio: string;
  avatarColor: string;
  initials: string;
  timezone: string;
  emailNotifications: boolean;
  deadlineReminders: boolean;
}

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  avatarColor: string;
  initials: string;
}

export interface TeamMember {
  userId: string;
  name: string;
  email: string;
  roleTitle: string;
  avatarColor: string;
  initials: string;
  role: TeamRole;
  status: 'active' | 'invited';
  joinedAt: string;
}

export interface WorkspaceSection {
  id: string;
  teamId: string;
  name: string;
  type: SectionType;
  order: number;
  description?: string;
  deletedAt?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: TeamCategory;
  iconKey: string;
  accentColor: string;
  createdAt: string;
  ownerId: string;
  members: TeamMember[];
  sections: WorkspaceSection[];
  lastAccessedAt: string;
  goalStatement?: string;
  isPrivate: boolean;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  teamId: string;
  sectionId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeIds: string[];
  dueDate: string; // YYYY-MM-DD
  labels: string[];
  subtasks: Subtask[];
  comments: TaskComment[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  teamId: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: EventCategory;
  location?: string;
  createdBy: string;
}

export interface FileRecord {
  id: string;
  teamId: string;
  sectionId: string;
  name: string;
  mimeLabel: string;
  category: FileCategory;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  notes?: string;
  contentPreview?: string;
}

export interface LinkRecord {
  id: string;
  teamId: string;
  sectionId: string;
  title: string;
  url: string;
  description: string;
  category: LinkCategory;
  addedBy: string;
  addedAt: string;
}

export interface MeetingNoteFields {
  meetingTitle: string;
  meetingDate: string;
  participants: string;
  agenda: string;
  discussionPoints: string;
  decisions: string;
  actionItems: string;
}

export interface NoteRecord {
  id: string;
  teamId: string;
  sectionId: string;
  title: string;
  folder: string;
  isMeetingNote: boolean;
  content: string;
  meeting?: MeetingNoteFields;
  authorName: string;
  updatedAt: string;
  createdAt: string;
}

export interface Invitation {
  id: string;
  teamId: string;
  teamName: string;
  email: string;
  role: Exclude<TeamRole, 'owner'>;
  token: string;
  status: InvitationStatus;
  invitedBy: string;
  createdAt: string;
  expiresAt: string;
}

export interface ActivityItem {
  id: string;
  teamId: string;
  actorName: string;
  actorInitials: string;
  actorColor: string;
  action: string;
  target: string;
  category: 'task' | 'member' | 'file' | 'note' | 'link' | 'event' | 'section' | 'team';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  teamId?: string;
  invitationId?: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

export interface AppDataState {
  isAuthenticated: boolean;
  user: UserProfile;
  teams: Team[];
  tasks: Task[];
  events: CalendarEvent[];
  files: FileRecord[];
  links: LinkRecord[];
  notes: NoteRecord[];
  invitations: Invitation[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  recentTeamIds: string[];
}
