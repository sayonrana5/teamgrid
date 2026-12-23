import { TaskPriority, TaskStatus } from '../types';

export function generateId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'team';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isTaskOverdue(dueDate: string, status: TaskStatus): boolean {
  if (!dueDate || status === 'done') return false;
  return dueDate < getTodayDateStr();
}

export function formatRelativeTime(isoString: string): string {
  const target = new Date(isoString).getTime();
  if (Number.isNaN(target)) return '';
  const now = Date.now();
  const diffMs = now - target;
  if (diffMs < 0) return 'Just now';
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatShortDate(isoString);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSafeExternalUrl(value: string): string {
  return isValidUrl(value) ? value.trim() : '#';
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
};

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export const STATUS_STYLES: Record<TaskStatus, { text: string; bar: string; surface: string }> = {
  todo: { text: 'text-[#475569]', bar: 'bg-[#94A3B8]', surface: 'bg-[#F1F5F9]' },
  in_progress: { text: 'text-[#4F46E5]', bar: 'bg-[#4F46E5]', surface: 'bg-[#EEF2FF]' },
  in_review: { text: 'text-[#7C3AED]', bar: 'bg-[#7C3AED]', surface: 'bg-[#F5F3FF]' },
  done: { text: 'text-[#15803D]', bar: 'bg-[#16A34A]', surface: 'bg-[#F0FDF4]' },
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_TEXT_COLORS: Record<TaskPriority, string> = {
  low: 'text-[#64748B]',
  medium: 'text-[#475569]',
  high: 'text-[#B45309]',
  urgent: 'text-[#DC2626]',
};

export const TEAM_ACCENT_OPTIONS = [
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Violet', value: '#7C3AED' },
  { label: 'Slate', value: '#334155' },
  { label: 'Teal', value: '#0F766E' },
  { label: 'Blue', value: '#2563EB' },
  { label: 'Rose', value: '#BE123C' },
];

export const FUTURE_SECTION_BLUEPRINTS: Array<{
  type: string;
  label: string;
  description: string;
}> = [
  { type: 'gallery', label: 'Gallery', description: 'Visual moodboards, prototypes, and demo captures' },
  { type: 'research', label: 'Research', description: 'Citations, papers, interviews, and literature logs' },
  { type: 'ideas', label: 'Ideas', description: 'Structured brainstorming and feature voting boards' },
  { type: 'prompts', label: 'Prompts', description: 'Reusable writing, design, and engineering templates' },
  { type: 'custom_table', label: 'Custom Tables', description: 'Flexible spreadsheets for budgets, specs, and tracking' },
];

export function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

export function triggerSimulatedDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
