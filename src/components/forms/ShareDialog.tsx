import { useState } from 'react';
import { useTreeStore } from '../../hooks/useTreeStore';
import * as repo from '../../lib/localStorageRepo';
import type { ShareRole } from '../../types';

export default function ShareDialog() {
  const showShareDialog = useTreeStore(s => s.showShareDialog);
  const setShowShareDialog = useTreeStore(s => s.setShowShareDialog);
  const tree = useTreeStore(s => s.tree);
  const loadTree = useTreeStore(s => s.loadTree);
  const [role, setRole] = useState<ShareRole>('viewer');
  const [label, setLabel] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  if (!showShareDialog || !tree) return null;

  const handleCreate = () => {
    const link = repo.createShareLink(tree.id, role, label.trim() || undefined);
    if (link) {
      // Reload tree to get updated share links
      loadTree(tree.id);
      setLabel('');
    }
  };

  const handleRevoke = (token: string) => {
    if (confirm('Revoke this share link? Anyone using it will lose access.')) {
      repo.revokeShareLink(tree.id, token);
      loadTree(tree.id);
    }
  };

  const getShareUrl = (token: string) => {
    const base = window.location.origin;
    return `${base}/shared/${tree.id}?token=${token}`;
  };

  const handleCopy = (token: string) => {
    navigator.clipboard.writeText(getShareUrl(token));
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowShareDialog(false)}>
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Share Tree</h2>
            <button
              onClick={() => setShowShareDialog(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Create new link */}
          <div className="space-y-3 mb-6">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Create Share Link</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="Label (e.g., Uncle Bob)"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={role}
                onChange={e => setRole(e.target.value as ShareRole)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Create
              </button>
            </div>
          </div>

          {/* Existing links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">Active Links</h3>
            {tree.shareLinks.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No share links yet</p>
            ) : (
              <div className="space-y-2">
                {tree.shareLinks.map(link => (
                  <div
                    key={link.token}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {link.label || 'Untitled'}
                        </span>
                        <span className={`
                          text-xs px-2 py-0.5 rounded-full font-medium
                          ${link.role === 'editor'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                          }
                        `}>
                          {link.role}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate font-mono">
                        {getShareUrl(link.token).substring(0, 60)}...
                      </div>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => handleCopy(link.token)}
                        className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30"
                        title="Copy link"
                      >
                        {copied === link.token ? (
                          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        )}
                      </button>
                      <button
                        onClick={() => handleRevoke(link.token)}
                        className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30"
                        title="Revoke"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Note about localStorage limitation */}
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-xs text-yellow-700 dark:text-yellow-300">
              Note: Share links currently work within the same browser since data is stored locally.
              For cross-device sharing, use JSON export/import.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
