import { TeamRole } from '../types';

export interface RoleMeta {
  label: string;
  summary: string;
  rank: number;
}

export const ROLE_META: Record<TeamRole, RoleMeta> = {
  owner: {
    label: 'Owner',
    summary: 'Full team control, role management, ownership transfer, and deletion.',
    rank: 5,
  },
  admin: {
    label: 'Admin',
    summary: 'Manage settings, sections, permitted members, and team content.',
    rank: 4,
  },
  team_leader: {
    label: 'Team Leader',
    summary: 'Manage tasks, milestones, boards, and team content.',
    rank: 3,
  },
  member: {
    label: 'Member',
    summary: 'Create and update permitted tasks, files, links, notes, and comments.',
    rank: 2,
  },
  viewer: {
    label: 'Viewer',
    summary: 'Read-only access to permitted workspace content.',
    rank: 1,
  },
};

export interface PermissionSet {
  canView: boolean;
  canComment: boolean;
  canCreateTask: boolean;
  canEditAnyTask: boolean;
  canEditAssignedTask: boolean;
  canDeleteTask: boolean;
  canManageContent: boolean; // files, links, notes, events
  canManageMilestones: boolean;
  canManageSections: boolean;
  canManageSettings: boolean;
  canInviteMembers: boolean;
  canManageMembers: boolean;
  canManageAdmins: boolean;
  canTransferOwnership: boolean;
  canDeleteTeam: boolean;
}

export function getPermissions(role: TeamRole | undefined): PermissionSet {
  switch (role) {
    case 'owner':
      return {
        canView: true,
        canComment: true,
        canCreateTask: true,
        canEditAnyTask: true,
        canEditAssignedTask: true,
        canDeleteTask: true,
        canManageContent: true,
        canManageMilestones: true,
        canManageSections: true,
        canManageSettings: true,
        canInviteMembers: true,
        canManageMembers: true,
        canManageAdmins: true,
        canTransferOwnership: true,
        canDeleteTeam: true,
      };
    case 'admin':
      return {
        canView: true,
        canComment: true,
        canCreateTask: true,
        canEditAnyTask: true,
        canEditAssignedTask: true,
        canDeleteTask: true,
        canManageContent: true,
        canManageMilestones: true,
        canManageSections: true,
        canManageSettings: true,
        canInviteMembers: true,
        canManageMembers: true,
        canManageAdmins: false,
        canTransferOwnership: false,
        canDeleteTeam: false,
      };
    case 'team_leader':
      return {
        canView: true,
        canComment: true,
        canCreateTask: true,
        canEditAnyTask: true,
        canEditAssignedTask: true,
        canDeleteTask: true,
        canManageContent: true,
        canManageMilestones: true,
        canManageSections: false,
        canManageSettings: false,
        canInviteMembers: false,
        canManageMembers: false,
        canManageAdmins: false,
        canTransferOwnership: false,
        canDeleteTeam: false,
      };
    case 'member':
      return {
        canView: true,
        canComment: true,
        canCreateTask: true,
        canEditAnyTask: false,
        canEditAssignedTask: true,
        canDeleteTask: false,
        canManageContent: true,
        canManageMilestones: false,
        canManageSections: false,
        canManageSettings: false,
        canInviteMembers: false,
        canManageMembers: false,
        canManageAdmins: false,
        canTransferOwnership: false,
        canDeleteTeam: false,
      };
    case 'viewer':
    default:
      return {
        canView: true,
        canComment: false,
        canCreateTask: false,
        canEditAnyTask: false,
        canEditAssignedTask: false,
        canDeleteTask: false,
        canManageContent: false,
        canManageMilestones: false,
        canManageSections: false,
        canManageSettings: false,
        canInviteMembers: false,
        canManageMembers: false,
        canManageAdmins: false,
        canTransferOwnership: false,
        canDeleteTeam: false,
      };
  }
}

export function canAssignRole(actorRole: TeamRole, targetRole: TeamRole): boolean {
  if (actorRole === 'owner') return targetRole !== 'owner';
  if (actorRole === 'admin') {
    return targetRole === 'team_leader' || targetRole === 'member' || targetRole === 'viewer';
  }
  return false;
}

export function canRemoveMember(actorRole: TeamRole, targetRole: TeamRole): boolean {
  if (targetRole === 'owner') return false;
  if (actorRole === 'owner') return true;
  if (actorRole === 'admin') return targetRole !== 'admin';
  return false;
}

export const PERMISSION_MATRIX: Array<{
  capability: string;
  owner: boolean;
  admin: boolean;
  team_leader: boolean;
  member: boolean;
  viewer: boolean;
}> = [
  { capability: 'View workspace content', owner: true, admin: true, team_leader: true, member: true, viewer: true },
  { capability: 'Comment & update assigned tasks', owner: true, admin: true, team_leader: true, member: true, viewer: false },
  { capability: 'Create tasks, files, links & notes', owner: true, admin: true, team_leader: true, member: true, viewer: false },
  { capability: 'Manage all tasks & milestones', owner: true, admin: true, team_leader: true, member: false, viewer: false },
  { capability: 'Manage workspace sections & settings', owner: true, admin: true, team_leader: false, member: false, viewer: false },
  { capability: 'Invite & remove permitted members', owner: true, admin: true, team_leader: false, member: false, viewer: false },
  { capability: 'Appoint or remove Admins', owner: true, admin: false, team_leader: false, member: false, viewer: false },
  { capability: 'Transfer ownership or delete team', owner: true, admin: false, team_leader: false, member: false, viewer: false },
];
