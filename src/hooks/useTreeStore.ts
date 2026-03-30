import { create } from 'zustand';
import { temporal } from 'zundo';
import type { FamilyTreeDocument, Person, Relationship, PersonId, Permission, RelationshipType } from '../types';
import { newPersonId, newRelationshipId, newTreeId, getOrCreateUserId } from '../lib/idGenerator';
import * as repo from '../lib/localStorageRepo';

interface TreeState {
  // Current tree
  tree: FamilyTreeDocument | null;
  // UI state
  selectedPersonId: PersonId | null;
  editingPersonId: PersonId | null;
  showShareDialog: boolean;
  showPersonForm: boolean;
  searchQuery: string;
  permission: Permission;
  darkMode: boolean;

  // Actions - Tree management
  createTree: (name: string) => string;
  loadTree: (treeId: string, token?: string) => boolean;
  deleteCurrentTree: () => void;
  renameTree: (name: string) => void;
  importTree: (doc: FamilyTreeDocument) => void;

  // Actions - Person management
  addPerson: (person: Partial<Person>, parentId?: PersonId) => PersonId;
  updatePerson: (personId: PersonId, updates: Partial<Person>) => void;
  removePerson: (personId: PersonId) => void;

  // Actions - Relationship management
  addRelationship: (type: RelationshipType, sourceId: PersonId, targetId: PersonId) => void;
  removeRelationship: (relationshipId: string) => void;

  // Actions - UI
  selectPerson: (personId: PersonId | null) => void;
  startEditPerson: (personId: PersonId | null) => void;
  setShowPersonForm: (show: boolean) => void;
  setShowShareDialog: (show: boolean) => void;
  setSearchQuery: (query: string) => void;
  toggleDarkMode: () => void;
  updatePersonPosition: (personId: PersonId, position: { x: number; y: number }) => void;
}

function createEmptyTree(name: string, ownerId: string): FamilyTreeDocument {
  return {
    id: newTreeId(),
    name,
    ownerId,
    persons: {},
    relationships: [],
    shareLinks: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function persist(tree: FamilyTreeDocument) {
  repo.saveTree(tree);
}

export const useTreeStore = create<TreeState>()(
  temporal(
    (set, get) => ({
      tree: null,
      selectedPersonId: null,
      editingPersonId: null,
      showShareDialog: false,
      showPersonForm: false,
      searchQuery: '',
      permission: 'owner',
      darkMode: localStorage.getItem('familytree_darkmode') === 'true',

      createTree: (name: string) => {
        const userId = getOrCreateUserId();
        const tree = createEmptyTree(name, userId);
        persist(tree);
        set({ tree, permission: 'owner', selectedPersonId: null });
        return tree.id;
      },

      loadTree: (treeId: string, token?: string) => {
        const tree = repo.getTree(treeId);
        if (!tree) return false;

        const userId = getOrCreateUserId();
        let permission: Permission = 'viewer';

        if (tree.ownerId === userId) {
          permission = 'owner';
        } else if (token) {
          const sharePermission = repo.getSharePermission(treeId, token);
          if (sharePermission) {
            permission = sharePermission;
          }
        }

        set({ tree, permission, selectedPersonId: null });
        return true;
      },

      deleteCurrentTree: () => {
        const { tree } = get();
        if (tree) {
          repo.deleteTree(tree.id);
          set({ tree: null, selectedPersonId: null });
        }
      },

      renameTree: (name: string) => {
        const { tree } = get();
        if (!tree) return;
        const updated = { ...tree, name };
        persist(updated);
        set({ tree: updated });
      },

      importTree: (doc: FamilyTreeDocument) => {
        const userId = getOrCreateUserId();
        doc.ownerId = userId;
        persist(doc);
        set({ tree: doc, permission: 'owner', selectedPersonId: null });
      },

      addPerson: (person: Partial<Person>, parentId?: PersonId) => {
        const { tree } = get();
        if (!tree) return '';

        const id = newPersonId();
        const newPerson: Person = {
          id,
          firstName: person.firstName || '',
          lastName: person.lastName || '',
          birthDate: person.birthDate,
          deathDate: person.deathDate,
          gender: person.gender,
          photoUrl: person.photoUrl,
          notes: person.notes,
        };

        const updatedPersons = { ...tree.persons, [id]: newPerson };
        let updatedRelationships = [...tree.relationships];

        if (parentId) {
          updatedRelationships.push({
            id: newRelationshipId(),
            type: 'parent-child',
            sourcePersonId: parentId,
            targetPersonId: id,
          });
        }

        const updated = {
          ...tree,
          persons: updatedPersons,
          relationships: updatedRelationships,
        };
        persist(updated);
        set({ tree: updated });
        return id;
      },

      updatePerson: (personId: PersonId, updates: Partial<Person>) => {
        const { tree } = get();
        if (!tree || !tree.persons[personId]) return;

        const updatedPersons = {
          ...tree.persons,
          [personId]: { ...tree.persons[personId], ...updates, id: personId },
        };
        const updated = { ...tree, persons: updatedPersons };
        persist(updated);
        set({ tree: updated });
      },

      removePerson: (personId: PersonId) => {
        const { tree } = get();
        if (!tree) return;

        const { [personId]: _, ...remainingPersons } = tree.persons;
        const remainingRelationships = tree.relationships.filter(
          r => r.sourcePersonId !== personId && r.targetPersonId !== personId
        );
        const updated = {
          ...tree,
          persons: remainingPersons,
          relationships: remainingRelationships,
        };
        persist(updated);
        set({
          tree: updated,
          selectedPersonId: get().selectedPersonId === personId ? null : get().selectedPersonId,
          editingPersonId: get().editingPersonId === personId ? null : get().editingPersonId,
        });
      },

      addRelationship: (type: RelationshipType, sourceId: PersonId, targetId: PersonId) => {
        const { tree } = get();
        if (!tree) return;

        // Check for duplicate
        const exists = tree.relationships.some(
          r => r.type === type &&
            ((r.sourcePersonId === sourceId && r.targetPersonId === targetId) ||
             (r.type === 'spouse' && r.sourcePersonId === targetId && r.targetPersonId === sourceId))
        );
        if (exists) return;

        const rel: Relationship = {
          id: newRelationshipId(),
          type,
          sourcePersonId: sourceId,
          targetPersonId: targetId,
        };
        const updated = {
          ...tree,
          relationships: [...tree.relationships, rel],
        };
        persist(updated);
        set({ tree: updated });
      },

      removeRelationship: (relationshipId: string) => {
        const { tree } = get();
        if (!tree) return;
        const updated = {
          ...tree,
          relationships: tree.relationships.filter(r => r.id !== relationshipId),
        };
        persist(updated);
        set({ tree: updated });
      },

      selectPerson: (personId) => set({ selectedPersonId: personId }),

      startEditPerson: (personId) => set({
        editingPersonId: personId,
        showPersonForm: true,
      }),

      setShowPersonForm: (show) => set({
        showPersonForm: show,
        editingPersonId: show ? get().editingPersonId : null,
      }),

      setShowShareDialog: (show) => set({ showShareDialog: show }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      toggleDarkMode: () => {
        const newMode = !get().darkMode;
        localStorage.setItem('familytree_darkmode', String(newMode));
        set({ darkMode: newMode });
      },

      updatePersonPosition: (personId, position) => {
        const { tree } = get();
        if (!tree || !tree.persons[personId]) return;
        const updatedPersons = {
          ...tree.persons,
          [personId]: { ...tree.persons[personId], position },
        };
        const updated = { ...tree, persons: updatedPersons };
        persist(updated);
        set({ tree: updated });
      },
    }),
    {
      limit: 50,
      partialize: (state) => {
        const { tree } = state;
        return { tree } as TreeState;
      },
    }
  )
);
