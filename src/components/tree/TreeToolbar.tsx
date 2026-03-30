import { useRef } from 'react';
import { useTreeStore } from '../../hooks/useTreeStore';
import { toPng } from 'html-to-image';
import { saveAs } from 'file-saver';
import { parseGedcom } from '../../lib/gedcomParser';
import type { FamilyTreeDocument } from '../../types';
import { newTreeId } from '../../lib/idGenerator';

export default function TreeToolbar() {
  const tree = useTreeStore(s => s.tree);
  const permission = useTreeStore(s => s.permission);
  const setShowPersonForm = useTreeStore(s => s.setShowPersonForm);
  const startEditPerson = useTreeStore(s => s.startEditPerson);
  const setShowShareDialog = useTreeStore(s => s.setShowShareDialog);
  const selectedPersonId = useTreeStore(s => s.selectedPersonId);
  const addRelationship = useTreeStore(s => s.addRelationship);
  const importTree = useTreeStore(s => s.importTree);
  const darkMode = useTreeStore(s => s.darkMode);
  const toggleDarkMode = useTreeStore(s => s.toggleDarkMode);

  const jsonImportRef = useRef<HTMLInputElement>(null);
  const gedcomImportRef = useRef<HTMLInputElement>(null);

  const canEdit = permission === 'owner' || permission === 'editor';
  const isOwner = permission === 'owner';

  const handleAddPerson = () => {
    startEditPerson(null);
  };

  const handleAddSpouse = () => {
    if (!selectedPersonId || !tree) return;
    // Open form to add a new person, then we'll create the spouse relationship
    startEditPerson(null);
  };

  const handleExportJson = () => {
    if (!tree) return;
    const blob = new Blob([JSON.stringify(tree, null, 2)], { type: 'application/json' });
    saveAs(blob, `${tree.name.replace(/\s+/g, '_')}_family_tree.json`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const doc = JSON.parse(reader.result as string) as FamilyTreeDocument;
        if (!doc.persons || !doc.relationships) {
          alert('Invalid family tree file');
          return;
        }
        // Assign new ID so it doesn't overwrite existing trees
        doc.id = newTreeId();
        importTree(doc);
      } catch {
        alert('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportGedcom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = parseGedcom(reader.result as string);
        const doc: FamilyTreeDocument = {
          id: newTreeId(),
          name: file.name.replace(/\.(ged|gedcom)$/i, '') || 'Imported Tree',
          ownerId: tree?.ownerId || '',
          persons: result.persons,
          relationships: result.relationships,
          shareLinks: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        importTree(doc);
      } catch {
        alert('Failed to parse GEDCOM file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportImage = async () => {
    const el = document.querySelector('.react-flow') as HTMLElement;
    if (!el) return;
    try {
      const dataUrl = await toPng(el, {
        backgroundColor: darkMode ? '#0f172a' : '#f8fafc',
        quality: 1,
      });
      saveAs(dataUrl, `${tree?.name.replace(/\s+/g, '_') || 'family_tree'}.png`);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export image. Try zooming to fit first.');
    }
  };

  const handleUndo = () => {
    useTreeStore.temporal.getState().undo();
  };

  const handleRedo = () => {
    useTreeStore.temporal.getState().redo();
  };

  return (
    <div className="flex items-center gap-1 p-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 flex-wrap">
      {/* Tree name */}
      <div className="font-semibold text-gray-900 dark:text-white mr-3 text-sm truncate max-w-[150px]">
        {tree?.name || 'Family Tree'}
      </div>

      <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

      {/* Edit actions */}
      {canEdit && (
        <>
          <ToolbarButton onClick={handleAddPerson} title="Add Person (click a person first to add as their child)">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            <span>Add Person</span>
          </ToolbarButton>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

          <ToolbarButton onClick={handleUndo} title="Undo">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </ToolbarButton>

          <ToolbarButton onClick={handleRedo} title="Redo">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
            </svg>
          </ToolbarButton>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />
        </>
      )}

      {/* Export/Import */}
      <ToolbarButton onClick={handleExportJson} title="Export as JSON">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span>Export</span>
      </ToolbarButton>

      <ToolbarButton onClick={handleExportImage} title="Export as PNG">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>PNG</span>
      </ToolbarButton>

      {canEdit && (
        <>
          <ToolbarButton onClick={() => jsonImportRef.current?.click()} title="Import JSON">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span>Import</span>
          </ToolbarButton>
          <input ref={jsonImportRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />

          <ToolbarButton onClick={() => gedcomImportRef.current?.click()} title="Import GEDCOM file">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>GEDCOM</span>
          </ToolbarButton>
          <input ref={gedcomImportRef} type="file" accept=".ged,.gedcom" onChange={handleImportGedcom} className="hidden" />
        </>
      )}

      <div className="flex-1" />

      {/* Right side actions */}
      {isOwner && (
        <ToolbarButton onClick={() => setShowShareDialog(true)} title="Share tree">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span>Share</span>
        </ToolbarButton>
      )}

      <ToolbarButton onClick={toggleDarkMode} title={darkMode ? 'Light mode' : 'Dark mode'}>
        {darkMode ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </ToolbarButton>

      {/* Permission badge */}
      <div className={`
        text-xs px-2 py-1 rounded-full font-medium ml-2
        ${permission === 'owner' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
          permission === 'editor' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' :
          'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'}
      `}>
        {permission}
      </div>
    </div>
  );
}

function ToolbarButton({ onClick, title, children }: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
    >
      {children}
    </button>
  );
}
