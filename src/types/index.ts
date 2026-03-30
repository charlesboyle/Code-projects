export type PersonId = string;
export type TreeId = string;
export type ShareToken = string;

export interface Person {
  id: PersonId;
  firstName: string;
  lastName: string;
  birthDate?: string;
  deathDate?: string;
  gender?: 'male' | 'female' | 'other';
  photoUrl?: string;
  notes?: string;
  position?: { x: number; y: number } | null;
}

export type RelationshipType = 'parent-child' | 'spouse';

export interface Relationship {
  id: string;
  type: RelationshipType;
  sourcePersonId: PersonId;
  targetPersonId: PersonId;
}

export type ShareRole = 'editor' | 'viewer';

export interface ShareLink {
  token: ShareToken;
  role: ShareRole;
  createdAt: string;
  label?: string;
}

export interface FamilyTreeDocument {
  id: TreeId;
  name: string;
  ownerId: string;
  persons: Record<PersonId, Person>;
  relationships: Relationship[];
  shareLinks: ShareLink[];
  createdAt: string;
  updatedAt: string;
}

export interface TreeMeta {
  id: TreeId;
  name: string;
  personCount: number;
  updatedAt: string;
}

export type Permission = 'owner' | 'editor' | 'viewer';

export interface GedcomIndividual {
  id: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  deathDate?: string;
  gender?: 'male' | 'female' | 'other';
}

export interface GedcomFamily {
  id: string;
  husbandId?: string;
  wifeId?: string;
  childIds: string[];
}
