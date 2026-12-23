import React, { useEffect, useState } from 'react';
import { Calendar, FileText, Kanban, Link2, StickyNote } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import { SectionType, WorkspaceSection } from '../../types';
import { FUTURE_SECTION_BLUEPRINTS } from '../../utils/helpers';

const SECTION_TYPES: Array<{ type: SectionType; label: string; desc: string; icon: React.ReactNode }> = [
  { type: 'board', label: 'Board', desc: 'Kanban columns & task list', icon: <Kanban className="w-4 h-4" /> },
  { type: 'calendar', label: 'Calendar', desc: 'Events, deadlines & milestones', icon: <Calendar className="w-4 h-4" /> },
  { type: 'files', label: 'Files', desc: 'Documents & project uploads', icon: <FileText className="w-4 h-4" /> },
  { type: 'links', label: 'Links', desc: 'Curated URLs & resources', icon: <Link2 className="w-4 h-4" /> },
  { type: 'notes', label: 'Notes', desc: 'Docs & meeting templates', icon: <StickyNote className="w-4 h-4" /> },
];

interface SectionModalProps {
  open: boolean;
  onClose: () => void;
  teamId: string;
  section?: WorkspaceSection | null;
}

export const SectionModal: React.FC<SectionModalProps> = ({ open, onClose, teamId, section }) => {
  const { createSection, renameSection, openTeamWorkspace } = useApp();
  const [name, setName] = useState('');
  const [type, setType] = useState<SectionType>('board');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (section) {
      setName(section.name);
      setType(section.type);
      setDescription(section.description || '');
    } else {
      setName('');
      setType('board');
      setDescription('');
    }
  }, [open, section]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Section name must be at least 2 characters.');
      return;
    }
    if (section) {
      renameSection(teamId, section.id, name, description);
    } else {
      const created = createSection(teamId, name, type, description);
      openTeamWorkspace(teamId, 'section', created.id);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={section ? 'Edit section' : 'Add workspace section'}
      subtitle={section ? 'Update the name or description for this section.' : 'Choose a section template to organize team work.'}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="section-modal-form"
            className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-[#4338CA] transition-colors"
          >
            {section ? 'Save section' : 'Create section'}
          </button>
        </>
      }
    >
      <form id="section-modal-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-[#172033] mb-1.5">Section name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Demo Prep Board"
            className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#172033] mb-1.5">Description (optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of what lives here"
            className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
          />
        </div>

        {!section && (
          <>
            <div>
              <label className="block text-sm font-medium text-[#172033] mb-2">Section type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SECTION_TYPES.map((opt) => (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setType(opt.type)}
                    className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                      type === opt.type
                        ? 'border-[#4F46E5] bg-[#EEF2FF]'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className={`mt-0.5 ${type === opt.type ? 'text-[#4F46E5]' : 'text-[#64748B]'}`}>
                      {opt.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#172033]">{opt.label}</p>
                      <p className="text-xs text-[#64748B]">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0]">
              <p className="text-xs font-medium text-[#64748B] mb-2">Planned for future releases</p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {FUTURE_SECTION_BLUEPRINTS.map((b) => b.label).join(' · ')}
              </p>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
};
