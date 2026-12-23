import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Link2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { LinkCategory, LinkRecord, Team, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { copyTextToClipboard, formatShortDate, getSafeExternalUrl, isValidUrl } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface LinksSectionPageProps {
  team: Team;
  section: WorkspaceSection;
}

const CATEGORIES: LinkCategory[] = ['Documentation', 'Design', 'Repository', 'Research', 'Tool', 'Slides', 'Other'];

export const LinksSectionPage: React.FC<LinksSectionPageProps> = ({ team, section }) => {
  const { state, createLink, updateLink, deleteLink, showToast, getCurrentUserRole } = useApp();
  const perms = getPermissions(getCurrentUserRole(team.id));

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | LinkCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LinkRecord | null>(null);
  const [linkToDelete, setLinkToDelete] = useState<LinkRecord | null>(null);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<LinkCategory>('Documentation');
  const [error, setError] = useState('');

  const links = useMemo(() => {
    const q = search.trim().toLowerCase();
    const primarySec = team.sections.find((s) => s.type === 'links' && !s.deletedAt)?.id;
    return state.links.filter((l) => {
      if (l.teamId !== team.id) return false;
      const matchesSection =
        l.sectionId === section.id ||
        (section.id === primarySec && !team.sections.some((s) => s.id === l.sectionId && !s.deletedAt));
      if (!matchesSection) return false;
      if (catFilter !== 'all' && l.category !== catFilter) return false;
      if (q && !l.title.toLowerCase().includes(q) && !l.url.toLowerCase().includes(q) && !l.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.links, team, section.id, search, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setUrl('');
    setDescription('');
    setCategory('Documentation');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (lnk: LinkRecord) => {
    setEditing(lnk);
    setTitle(lnk.title);
    setUrl(lnk.url);
    setDescription(lnk.description);
    setCategory(lnk.category);
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    const normalizedUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
    if (!isValidUrl(normalizedUrl)) {
      setError('Enter a valid URL (e.g. https://github.com/org/repo).');
      return;
    }
    if (editing) {
      updateLink(editing.id, { title: title.trim(), url: normalizedUrl, description: description.trim(), category });
    } else {
      createLink({ teamId: team.id, sectionId: section.id, title: title.trim(), url: normalizedUrl, description: description.trim(), category });
    }
    setModalOpen(false);
  };

  const handleCopy = async (lnk: LinkRecord) => {
    const ok = await copyTextToClipboard(lnk.url);
    if (ok) {
      setCopiedId(lnk.id);
      showToast('URL copied to clipboard', 'success');
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">{section.name}</h2>
          <p className="text-xs text-[#64748B]">Shared URLs, repositories, Figma frames, and references.</p>
        </div>
        {perms.canManageContent && (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add link
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search links..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-1.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | LinkCategory)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {links.length === 0 ? (
        <EmptyState
          icon={<Link2 className="w-5 h-5" />}
          title="No links saved yet"
          description="Keep repositories, docs, design files, and slide decks organized in one place."
          actionLabel={perms.canManageContent ? 'Add first link' : undefined}
          onAction={perms.canManageContent ? openAdd : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {links.map((lnk) => (
            <div
              key={lnk.id}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 hover:border-[#CBD5E1] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#64748B]">
                      {lnk.category} · Added by {lnk.addedBy} · <span className="tabular-nums">{formatShortDate(lnk.addedAt)}</span>
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-[#172033] truncate">{lnk.title}</h3>
                  </div>
                </div>
                {lnk.description && (
                  <p className="mt-1.5 text-sm text-[#475569] line-clamp-2 leading-relaxed">{lnk.description}</p>
                )}
                <p className="mt-2 text-xs font-mono text-[#64748B] truncate">{lnk.url}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <a
                    href={getSafeExternalUrl(lnk.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#EEF2FF] px-3 py-1.5 text-xs font-medium text-[#4F46E5] hover:bg-[#E0E7FF] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(lnk)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#172033] hover:bg-[#F8FAFC]"
                  >
                    {copiedId === lnk.id ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === lnk.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
                {perms.canManageContent && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(lnk)}
                      aria-label={`Edit ${lnk.title}`}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172033]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinkToDelete(lnk)}
                      aria-label={`Delete ${lnk.title}`}
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit link' : 'Save a link'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="link-modal-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA]"
            >
              {editing ? 'Save changes' : 'Save link'}
            </button>
          </>
        }
      >
        <form id="link-modal-form" onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Architecture Figma Board"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm font-mono text-[#172033] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LinkCategory)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief note on what this link contains..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] resize-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(linkToDelete)}
        onClose={() => setLinkToDelete(null)}
        onConfirm={() => {
          if (linkToDelete) deleteLink(linkToDelete.id);
        }}
        title="Delete link?"
        description={`Remove "${linkToDelete?.title || 'this link'}" from ${section.name}?`}
        confirmLabel="Delete link"
        destructive
      />
    </div>
  );
};
