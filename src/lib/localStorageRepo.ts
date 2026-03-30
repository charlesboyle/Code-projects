import type { FamilyTreeDocument, TreeMeta, ShareLink, ShareRole, Permission } from '../types';
import { newShareToken } from './idGenerator';

const TREE_PREFIX = 'familytree:';

export function listTrees(): TreeMeta[] {
  const metas: TreeMeta[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(TREE_PREFIX)) {
      try {
        const doc: FamilyTreeDocument = JSON.parse(localStorage.getItem(key)!);
        metas.push({
          id: doc.id,
          name: doc.name,
          personCount: Object.keys(doc.persons).length,
          updatedAt: doc.updatedAt,
        });
      } catch {
        // skip corrupted entries
      }
    }
  }
  return metas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getTree(treeId: string): FamilyTreeDocument | null {
  const raw = localStorage.getItem(TREE_PREFIX + treeId);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveTree(tree: FamilyTreeDocument): void {
  tree.updatedAt = new Date().toISOString();
  localStorage.setItem(TREE_PREFIX + tree.id, JSON.stringify(tree));
}

export function deleteTree(treeId: string): void {
  localStorage.removeItem(TREE_PREFIX + treeId);
}

export function getSharePermission(treeId: string, token: string): Permission | null {
  const tree = getTree(treeId);
  if (!tree) return null;
  const link = tree.shareLinks.find(s => s.token === token);
  return link ? link.role : null;
}

export function createShareLink(treeId: string, role: ShareRole, label?: string): ShareLink | null {
  const tree = getTree(treeId);
  if (!tree) return null;
  const link: ShareLink = {
    token: newShareToken(),
    role,
    createdAt: new Date().toISOString(),
    label,
  };
  tree.shareLinks.push(link);
  saveTree(tree);
  return link;
}

export function revokeShareLink(treeId: string, token: string): void {
  const tree = getTree(treeId);
  if (!tree) return;
  tree.shareLinks = tree.shareLinks.filter(s => s.token !== token);
  saveTree(tree);
}
