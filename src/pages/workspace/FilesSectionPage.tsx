import React, { useMemo, useRef, useState } from 'react';
import { Download, FileText, Search, Trash2, Upload } from 'lucide-react';
import { FileCategory, FileRecord, Team, WorkspaceSection } from '../../types';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatFileSize, formatShortDate, triggerSimulatedDownload } from '../../utils/helpers';
import { getPermissions } from '../../utils/permissions';

interface FilesSectionPageProps {
  team: Team;
  section: WorkspaceSection;
}

function guessCategory(name: string): { category: FileCategory; mimeLabel: string } {
  const lower = name.toLowerCase();
  if (lower.endsWith('.pdf')) return { category: 'document', mimeLabel: 'PDF Document' };
  if (lower.endsWith('.csv') || lower.endsWith('.xlsx')) return { category: 'spreadsheet', mimeLabel: 'Spreadsheet' };
  if (lower.endsWith('.ppt') || lower.endsWith('.pptx')) return { category: 'presentation', mimeLabel: 'Presentation' };
  if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.svg')) {
    return { category: 'image', mimeLabel: 'Image' };
  }
  if (lower.endsWith('.zip') || lower.endsWith('.tar') || lower.endsWith('.gz')) {
    return { category: 'archive', mimeLabel: 'Archive' };
  }
  if (lower.endsWith('.md') || lower.endsWith('.ts') || lower.endsWith('.tsx') || lower.endsWith('.js') || lower.endsWith('.json')) {
    return { category: 'code', mimeLabel: 'Code / Text' };
  }
  return { category: 'other', mimeLabel: 'Document' };
}

export const FilesSectionPage: React.FC<FilesSectionPageProps> = ({ team, section }) => {
  const { state, addFile, deleteFile, showToast, getCurrentUserRole } = useApp();
  const perms = getPermissions(getCurrentUserRole(team.id));
  const inputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FileCategory>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date');
  const [isDragging, setIsDragging] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileRecord | null>(null);

  const files = useMemo(() => {
    const q = search.trim().toLowerCase();
    const primarySec = team.sections.find((s) => s.type === 'files' && !s.deletedAt)?.id;
    const list = state.files.filter((f) => {
      if (f.teamId !== team.id) return false;
      const matchesSection =
        f.sectionId === section.id ||
        (section.id === primarySec && !team.sections.some((s) => s.id === f.sectionId && !s.deletedAt));
      if (!matchesSection) return false;
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.uploadedBy.toLowerCase().includes(q)) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
      return b.uploadedAt.localeCompare(a.uploadedAt);
    });
  }, [state.files, team, section.id, search, categoryFilter, sortBy]);

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || !perms.canManageContent) return;
    Array.from(fileList).forEach((f) => {
      const guessed = guessCategory(f.name);
      addFile({
        teamId: team.id,
        sectionId: section.id,
        name: f.name,
        mimeLabel: guessed.mimeLabel,
        category: guessed.category,
        sizeBytes: f.size || 24500,
        notes: 'Added in simulated frontend upload.',
        contentPreview: `Simulated file record for ${f.name}\nSize: ${formatFileSize(f.size || 24500)}\nWorkspace: ${team.name}\nSection: ${section.name}`,
      });
    });
  };

  const handleAddSampleFile = () => {
    addFile({
      teamId: team.id,
      sectionId: section.id,
      name: `Project_Brief_${new Date().toISOString().slice(5, 10)}.pdf`,
      mimeLabel: 'PDF Document',
      category: 'document',
      sizeBytes: 382400,
      notes: 'Simulated sample file uploaded to test file management.',
      contentPreview: `TeamGrid Prototype Export\nTeam: ${team.name}\nSection: ${section.name}\nNote: Real cloud storage is not connected in this prototype.`,
    });
  };

  const handleDownload = (file: FileRecord) => {
    const content =
      file.contentPreview ||
      `TeamGrid Prototype File Record\nName: ${file.name}\nType: ${file.mimeLabel}\nUploaded by: ${file.uploadedBy}\nDate: ${file.uploadedAt}\nSize: ${formatFileSize(file.sizeBytes)}\n\nNote: Real file storage is simulated in this version.`;
    triggerSimulatedDownload(`${file.name}.txt`, content);
    showToast(`Downloaded preview for "${file.name}"`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#172033]">{section.name}</h2>
          <p className="text-xs text-[#64748B]">
            Simulated file library — real cloud file storage is not connected in this version.
          </p>
        </div>
        {perms.canManageContent && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={handleAddSampleFile}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              Add sample file
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
          </div>
        )}
      </div>

      {/* Dropzone */}
      {perms.canManageContent && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-7 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-[#4F46E5] bg-[#EEF2FF]/60'
              : 'border-[#CBD5E1] bg-white hover:border-[#4F46E5]/50'
          }`}
        >
          <Upload className="w-5 h-5 text-[#4F46E5] mb-2" />
          <p className="text-sm font-medium text-[#172033]">
            Drop files here or click to simulate upload
          </p>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Metadata is saved locally in your browser session.
          </p>
        </div>
      )}

      {/* Search, filter & sort */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-1.5 text-sm text-[#172033] focus:border-[#4F46E5] focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | FileCategory)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
        >
          <option value="all">All types</option>
          <option value="document">Documents</option>
          <option value="presentation">Presentations</option>
          <option value="spreadsheet">Spreadsheets</option>
          <option value="code">Code & Markdown</option>
          <option value="image">Images</option>
          <option value="archive">Archives</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'size')}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#172033]"
        >
          <option value="date">Sort: Newest</option>
          <option value="name">Sort: Name</option>
          <option value="size">Sort: Size</option>
        </select>
      </div>

      {files.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No files yet"
          description="Upload documents, pitch decks, or spreadsheets to share them with this team."
          actionLabel={perms.canManageContent ? 'Add sample file' : undefined}
          onAction={perms.canManageContent ? handleAddSampleFile : undefined}
        />
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-3">File name</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Type</th>
                  <th className="px-4 py-3 hidden md:table-cell">Uploaded by</th>
                  <th className="px-4 py-3 text-right">Size</th>
                  <th className="px-4 py-3 text-right">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-5 py-3.5 max-w-[260px]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#4F46E5] shrink-0" />
                        <span className="font-medium text-[#172033] truncate">{file.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B] hidden sm:table-cell whitespace-nowrap">
                      {file.mimeLabel}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#475569] hidden md:table-cell whitespace-nowrap">
                      {file.uploadedBy}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                      {formatFileSize(file.sizeBytes)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap">
                      {formatShortDate(file.uploadedAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDownload(file)}
                          title="Download preview"
                          aria-label={`Download ${file.name}`}
                          className="rounded-lg p-1.5 text-[#475569] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {perms.canManageContent && (
                          <button
                            type="button"
                            onClick={() => setFileToDelete(file)}
                            title="Delete file"
                            aria-label={`Delete ${file.name}`}
                            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(fileToDelete)}
        onClose={() => setFileToDelete(null)}
        onConfirm={() => {
          if (fileToDelete) deleteFile(fileToDelete.id);
        }}
        title="Delete file?"
        description={`Remove "${fileToDelete?.name || 'this file'}" from ${section.name}?`}
        confirmLabel="Delete file"
        destructive
      />
    </div>
  );
};
