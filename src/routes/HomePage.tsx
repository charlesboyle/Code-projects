import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTreeStore } from '../hooks/useTreeStore';
import * as repo from '../lib/localStorageRepo';
import type { TreeMeta, FamilyTreeDocument } from '../types';
import { parseGedcom } from '../lib/gedcomParser';
import { newTreeId, getOrCreateUserId } from '../lib/idGenerator';

export default function HomePage() {
  const navigate = useNavigate();
  const createTree = useTreeStore(s => s.createTree);
  const importTree = useTreeStore(s => s.importTree);
  const darkMode = useTreeStore(s => s.darkMode);
  const toggleDarkMode = useTreeStore(s => s.toggleDarkMode);

  const [trees, setTrees] = useState<TreeMeta[]>([]);
  const [newTreeName, setNewTreeName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const jsonImportRef = useRef<HTMLInputElement>(null);
  const gedcomImportRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTrees(repo.listTrees());
  }, []);

  const handleCreate = () => {
    const name = newTreeName.trim() || 'My Family Tree';
    const treeId = createTree(name);
    navigate(`/tree/${treeId}`);
  };

  const handleDelete = (treeId: string, name: string) => {
    if (confirm(`Delete "${name}"? This cannot be undone.`)) {
      repo.deleteTree(treeId);
      setTrees(repo.listTrees());
    }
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
        doc.id = newTreeId();
        doc.ownerId = getOrCreateUserId();
        importTree(doc);
        navigate(`/tree/${doc.id}`);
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
          ownerId: getOrCreateUserId(),
          persons: result.persons,
          relationships: result.relationships,
          shareLinks: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        importTree(doc);
        navigate(`/tree/${doc.id}`);
      } catch {
        alert('Failed to parse GEDCOM file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        {/* Header */}
        <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Family Tree Editor</h1>
            </div>
            <button
              onClick={toggleDarkMode}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {darkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-4xl mx-auto px-6 py-12">
          {/* Hero */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Build Your Family Tree
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Create a beautiful, interactive family tree. Add people, connect relationships,
              and share with your family members.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Tree
            </button>
            <button
              onClick={() => jsonImportRef.current?.click()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Import JSON
            </button>
            <button
              onClick={() => gedcomImportRef.current?.click()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Import GEDCOM
            </button>
            <input ref={jsonImportRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
            <input ref={gedcomImportRef} type="file" accept=".ged,.gedcom" onChange={handleImportGedcom} className="hidden" />
          </div>

          {/* Create dialog */}
          {showCreate && (
            <div className="max-w-md mx-auto mb-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Create New Tree</h3>
              <form onSubmit={(e) => { e.preventDefault(); handleCreate(); }} className="flex gap-3">
                <input
                  type="text"
                  value={newTreeName}
                  onChange={e => setNewTreeName(e.target.value)}
                  placeholder="Tree name (e.g., Smith Family)"
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 text-sm"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-sm"
                >
                  Cancel
                </button>
              </form>
            </div>
          )}

          {/* Tree list */}
          {trees.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Your Trees
              </h3>
              <div className="grid gap-3">
                {trees.map(tree => (
                  <div
                    key={tree.id}
                    className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all cursor-pointer group"
                    onClick={() => navigate(`/tree/${tree.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-100 to-pink-100 dark:from-blue-900/50 dark:to-pink-900/50 flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{tree.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {tree.personCount} {tree.personCount === 1 ? 'person' : 'people'} &middot; Updated {new Date(tree.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(tree.id, tree.name); }}
                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                        title="Delete tree"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-gray-500 dark:text-gray-400 text-lg">No family trees yet</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Create one or import from JSON/GEDCOM</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
