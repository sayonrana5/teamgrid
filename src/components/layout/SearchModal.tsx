import React, { useEffect, useMemo, useState } from 'react';
import { CheckSquare, FileText, Link2, Search, StickyNote, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SearchModal: React.FC = () => {
  const { state, searchOpen, setSearchOpen, openTeamWorkspace } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!searchOpen) {
      setQuery('');
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const teamMatches = state.teams.filter(
      (t) => !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    ).slice(0, 4);

    const taskMatches = state.tasks.filter(
      (t) => !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    ).slice(0, 5);

    const noteMatches = state.notes.filter(
      (n) => q && (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
    ).slice(0, 3);

    const fileMatches = state.files.filter(
      (f) => q && f.name.toLowerCase().includes(q)
    ).slice(0, 3);

    const linkMatches = state.links.filter(
      (l) => q && (l.title.toLowerCase().includes(q) || l.url.toLowerCase().includes(q))
    ).slice(0, 3);

    return { teamMatches, taskMatches, noteMatches, fileMatches, linkMatches };
  }, [query, state]);

  if (!searchOpen) return null;

  const getTeamName = (teamId: string) => state.teams.find((t) => t.id === teamId)?.name || 'Workspace';
  const getSectionId = (teamId: string, type: string) =>
    state.teams.find((t) => t.id === teamId)?.sections.find((s) => s.type === type && !s.deletedAt)?.id;

  const noResults =
    results.teamMatches.length === 0 &&
    results.taskMatches.length === 0 &&
    results.noteMatches.length === 0 &&
    results.fileMatches.length === 0 &&
    results.linkMatches.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4" role="dialog" aria-modal="true" aria-label="Search workspaces">
      <div className="fixed inset-0 bg-[#172033]/35 backdrop-blur-[2px]" onClick={() => setSearchOpen(false)} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-4 py-3">
          <Search className="w-4 h-4 text-[#64748B] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams, tasks, notes, files, or links..."
            className="w-full bg-transparent text-sm text-[#172033] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-xs font-medium text-[#64748B] hover:text-[#172033] px-1.5 py-0.5 border border-[#E2E8F0] rounded"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 thin-scrollbar">
          {noResults && (
            <div className="px-4 py-10 text-center text-sm text-[#64748B]">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {results.teamMatches.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-xs font-medium text-[#64748B]">Teams</p>
              {results.teamMatches.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => {
                    openTeamWorkspace(team.id, 'overview');
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Users className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span className="text-sm font-medium text-[#172033] truncate">{team.name}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{team.category}</span>
                </button>
              ))}
            </div>
          )}

          {results.taskMatches.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-xs font-medium text-[#64748B]">Tasks</p>
              {results.taskMatches.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    const secId = getSectionId(task.teamId, 'board');
                    openTeamWorkspace(task.teamId, secId ? 'section' : 'overview', secId);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckSquare className="w-4 h-4 text-[#4F46E5] shrink-0" />
                    <span className="text-sm text-[#172033] truncate">{task.title}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{getTeamName(task.teamId)}</span>
                </button>
              ))}
            </div>
          )}

          {results.noteMatches.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-xs font-medium text-[#64748B]">Notes</p>
              {results.noteMatches.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    const secId = getSectionId(n.teamId, 'notes');
                    openTeamWorkspace(n.teamId, secId ? 'section' : 'overview', secId);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <StickyNote className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span className="text-sm text-[#172033] truncate">{n.title}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{getTeamName(n.teamId)}</span>
                </button>
              ))}
            </div>
          )}

          {results.fileMatches.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-xs font-medium text-[#64748B]">Files</p>
              {results.fileMatches.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    const secId = getSectionId(f.teamId, 'files');
                    openTeamWorkspace(f.teamId, secId ? 'section' : 'overview', secId);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span className="text-sm text-[#172033] truncate">{f.name}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{getTeamName(f.teamId)}</span>
                </button>
              ))}
            </div>
          )}

          {results.linkMatches.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-xs font-medium text-[#64748B]">Links</p>
              {results.linkMatches.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    const secId = getSectionId(l.teamId, 'links');
                    openTeamWorkspace(l.teamId, secId ? 'section' : 'overview', secId);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Link2 className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span className="text-sm text-[#172033] truncate">{l.title}</span>
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">{getTeamName(l.teamId)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
