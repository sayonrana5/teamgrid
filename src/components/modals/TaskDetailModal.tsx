import React, { useEffect, useMemo, useState } from 'react';
import { Check, MessageSquare, Plus, Trash2, X } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Avatar } from '../ui/Avatar';
import { useApp } from '../../context/AppContext';
import { Subtask, Task, TaskPriority, TaskStatus } from '../../types';
import { formatRelativeTime, getTodayDateStr, PRIORITY_LABELS, STATUS_LABELS } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface TaskDetailModalProps {
  open: boolean;
  onClose: () => void;
  teamId: string;
  sectionId?: string;
  initialStatus?: TaskStatus;
  task?: Task | null;
  allowTeamSelect?: boolean;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  open,
  onClose,
  teamId,
  sectionId,
  initialStatus = 'todo',
  task,
  allowTeamSelect = false,
}) => {
  const {
    state,
    createTask,
    updateTask,
    deleteTask,
    toggleSubtask,
    addSubtask,
    deleteSubtask,
    addTaskComment,
    getCurrentUserRole,
  } = useApp();

  const isEditing = Boolean(task);
  const liveTask = task ? state.tasks.find((t) => t.id === task.id) || task : null;

  const eligibleTeams = useMemo(
    () =>
      state.teams.filter((t) => {
        const r = t.members.find((m) => m.userId === state.user.id)?.role;
        return getPermissions(r).canCreateTask;
      }),
    [state.teams, state.user.id]
  );

  const [selectedTeamId, setSelectedTeamId] = useState(teamId);
  const activeTeamId = isEditing ? liveTask?.teamId || teamId : selectedTeamId;
  const team = state.teams.find((t) => t.id === activeTeamId);
  const role = getCurrentUserRole(activeTeamId);
  const perms = getPermissions(role);

  const isAssignedToMe = liveTask?.assigneeIds.includes(state.user.id) ?? false;
  const canEdit = isEditing
    ? perms.canEditAnyTask || (perms.canEditAssignedTask && isAssignedToMe)
    : perms.canCreateTask;
  const canDelete = isEditing && perms.canDeleteTask;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(getTodayDateStr());
  const [assigneeIds, setAssigneeIds] = useState<string[]>([state.user.id]);
  const [labelInput, setLabelInput] = useState('');
  const [labels, setLabels] = useState<string[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [draftSubtasks, setDraftSubtasks] = useState<Subtask[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setNewSubtask('');
    setCommentBody('');
    setLabelInput('');
    setConfirmDelete(false);
    if (liveTask) {
      setSelectedTeamId(liveTask.teamId);
      setTitle(liveTask.title);
      setDescription(liveTask.description);
      setStatus(liveTask.status);
      setPriority(liveTask.priority);
      setDueDate(liveTask.dueDate);
      setAssigneeIds(liveTask.assigneeIds);
      setLabels(liveTask.labels);
      setDraftSubtasks([]);
    } else {
      const initialTeam =
        allowTeamSelect && !eligibleTeams.some((t) => t.id === teamId)
          ? eligibleTeams[0]?.id || teamId
          : teamId;
      setSelectedTeamId(initialTeam);
      setTitle('');
      setDescription('');
      setStatus(initialStatus);
      setPriority('medium');
      setDueDate(getTodayDateStr());
      setAssigneeIds([state.user.id]);
      setLabels([]);
      setDraftSubtasks([]);
    }
  }, [open, task?.id, initialStatus, teamId, allowTeamSelect]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTeamChange = (nextTeamId: string) => {
    setSelectedTeamId(nextTeamId);
    const nextTeam = state.teams.find((t) => t.id === nextTeamId);
    if (nextTeam) {
      setAssigneeIds((prev) => {
        const valid = prev.filter((id) => nextTeam.members.some((m) => m.userId === id));
        return valid.length > 0 ? valid : [state.user.id];
      });
    }
  };

  const resolvedSectionId =
    (activeTeamId === teamId && sectionId) ||
    liveTask?.sectionId ||
    team?.sections.find((s) => s.type === 'board' && !s.deletedAt)?.id ||
    team?.sections.find((s) => !s.deletedAt)?.id ||
    'default';

  const handleToggleAssignee = (uid: string) => {
    if (!canEdit) return;
    setAssigneeIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleAddLabel = () => {
    const clean = labelInput.trim();
    if (!clean) return;
    if (labels.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      setLabelInput('');
      return;
    }
    setLabels((prev) => [...prev, clean]);
    setLabelInput('');
  };

  const handleAddSubtaskClick = () => {
    const clean = newSubtask.trim();
    if (!clean) return;
    if (liveTask) {
      addSubtask(liveTask.id, clean);
    } else {
      setDraftSubtasks((prev) => [
        ...prev,
        { id: `draft_${Date.now()}_${prev.length}`, title: clean, completed: false },
      ]);
    }
    setNewSubtask('');
  };

  const handleToggleSubtask = (stId: string) => {
    if (!canEdit) return;
    if (liveTask) {
      toggleSubtask(liveTask.id, stId);
    } else {
      setDraftSubtasks((prev) =>
        prev.map((s) => (s.id === stId ? { ...s, completed: !s.completed } : s))
      );
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }
    if (!activeTeamId || !team) {
      setError('Please select a valid team workspace.');
      return;
    }
    if (liveTask) {
      updateTask(liveTask.id, {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate,
        assigneeIds,
        labels,
      });
    } else {
      createTask({
        teamId: activeTeamId,
        sectionId: resolvedSectionId,
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate,
        assigneeIds,
        labels,
        subtasks: draftSubtasks,
        comments: [],
      });
    }
    onClose();
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTask || !commentBody.trim() || !perms.canComment) return;
    addTaskComment(liveTask.id, commentBody);
    setCommentBody('');
  };

  const subtasksList = liveTask ? liveTask.subtasks : draftSubtasks;
  const completedCount = subtasksList.filter((s) => s.completed).length;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={isEditing ? 'Task details' : 'Create task'}
        subtitle={team ? `${team.name}${!canEdit ? ' · Read-only view' : ''}` : undefined}
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <div>
              {canDelete && liveTask && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#DC2626] rounded-lg hover:bg-[#FEF2F2] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] transition-colors"
              >
                {canEdit ? 'Cancel' : 'Close'}
              </button>
              {canEdit && (
                <button
                  type="submit"
                  form="task-detail-form"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
                >
                  {isEditing ? 'Save changes' : 'Create task'}
                </button>
              )}
            </div>
          </div>
        }
      >
        <form id="task-detail-form" onSubmit={handleSave} className="space-y-5">
          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          {!isEditing && allowTeamSelect && (
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Team workspace</label>
              <select
                value={selectedTeamId}
                onChange={(e) => handleTeamChange(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {eligibleTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Title</label>
            <input
              type="text"
              disabled={!canEdit}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finalize API response error states"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Status</label>
              <select
                disabled={!canEdit}
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Priority</label>
              <select
                disabled={!canEdit}
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              >
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-1.5">Due date</label>
              <input
                type="date"
                disabled={!canEdit}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] tabular-nums disabled:bg-[#F8FAFC] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Description</label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, acceptance criteria, or links..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] disabled:bg-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 resize-none"
            />
          </div>

          {/* Assignees */}
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-2">Assignees</label>
            <div className="flex flex-wrap gap-2">
              {team?.members.map((m) => {
                const selected = assigneeIds.includes(m.userId);
                return (
                  <button
                    key={m.userId}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => handleToggleAssignee(m.userId)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-75 ${
                      selected
                        ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    <Avatar initials={m.initials} color={m.avatarColor} size="xs" className="ring-0" />
                    <span>{m.name}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Labels */}
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Labels</label>
            {labels.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {labels.map((lbl, idx) => (
                  <span key={lbl} className="inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
                    <span>{lbl}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setLabels((prev) => prev.filter((x) => x !== lbl))}
                        className="text-[#94A3B8] hover:text-[#172033]"
                        aria-label={`Remove ${lbl}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    {idx < labels.length - 1 && (
                      <span className="text-[#CBD5E1] ml-1" aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}
            {canEdit && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddLabel();
                    }
                  }}
                  placeholder="Add label (press Enter)"
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddLabel}
                  className="px-3 py-1.5 text-sm font-medium text-[#4F46E5] border border-[#E2E8F0] rounded-lg hover:bg-[#EEF2FF] transition-colors"
                >
                  Add
                </button>
              </div>
            )}
          </div>

          {/* Subtasks */}
          <div className="pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-[#172033]">Subtasks</label>
              <span className="text-xs font-mono tabular-nums text-[#64748B]">
                {completedCount}/{subtasksList.length} completed
              </span>
            </div>
            <div className="space-y-1.5 mb-2.5">
              {subtasksList.length === 0 && (
                <p className="text-xs text-[#94A3B8]">No subtasks yet.</p>
              )}
              {subtasksList.map((st) => (
                <div key={st.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-[#F8FAFC]">
                  <label className="flex items-center gap-2.5 flex-1 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      disabled={!canEdit}
                      onChange={() => handleToggleSubtask(st.id)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-[#4F46E5]"
                    />
                    <span className={`text-sm truncate ${st.completed ? 'line-through text-[#94A3B8]' : 'text-[#172033]'}`}>
                      {st.title}
                    </span>
                  </label>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        if (liveTask) {
                          deleteSubtask(liveTask.id, st.id);
                        } else {
                          setDraftSubtasks((prev) => prev.filter((item) => item.id !== st.id));
                        }
                      }}
                      className="text-[#94A3B8] hover:text-[#DC2626] p-1"
                      aria-label="Delete subtask"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {canEdit && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtaskClick();
                    }
                  }}
                  placeholder="Add a subtask..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSubtaskClick}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-[#172033] border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Comments thread for existing tasks */}
        {liveTask && (
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-[#64748B]" />
              <h3 className="text-sm font-semibold text-[#172033]">
                Comments ({liveTask.comments.length})
              </h3>
            </div>
            <div className="space-y-3 mb-4">
              {liveTask.comments.length === 0 && (
                <p className="text-xs text-[#94A3B8]">No comments yet. Share updates or questions with teammates.</p>
              )}
              {liveTask.comments.map((cmt) => (
                <div key={cmt.id} className="flex items-start gap-2.5">
                  <Avatar initials={cmt.authorInitials} color={cmt.authorColor} size="sm" className="ring-0 mt-0.5" />
                  <div className="min-w-0 flex-1 border-b border-[#F1F5F9] pb-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#172033]">{cmt.authorName}</span>
                      <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                      <span className="text-[#64748B] tabular-nums">{formatRelativeTime(cmt.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#334155] leading-relaxed">{cmt.body}</p>
                  </div>
                </div>
              ))}
            </div>
            {perms.canComment && (
              <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
                <button
                  type="submit"
                  disabled={!commentBody.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] disabled:opacity-50 transition-colors"
                >
                  Post
                </button>
              </form>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (liveTask) {
            deleteTask(liveTask.id);
            onClose();
          }
        }}
        title="Delete task?"
        description={`Permanently delete "${liveTask?.title || 'this task'}" along with its subtasks and comments?`}
        confirmLabel="Delete task"
        destructive
      />
    </>
  );
};
