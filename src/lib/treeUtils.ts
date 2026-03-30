import type { Person, Relationship, PersonId } from '../types';

export function getChildren(personId: PersonId, relationships: Relationship[]): PersonId[] {
  return relationships
    .filter(r => r.type === 'parent-child' && r.sourcePersonId === personId)
    .map(r => r.targetPersonId);
}

export function getParents(personId: PersonId, relationships: Relationship[]): PersonId[] {
  return relationships
    .filter(r => r.type === 'parent-child' && r.targetPersonId === personId)
    .map(r => r.sourcePersonId);
}

export function getSpouses(personId: PersonId, relationships: Relationship[]): PersonId[] {
  return relationships
    .filter(r => r.type === 'spouse' && (r.sourcePersonId === personId || r.targetPersonId === personId))
    .map(r => r.sourcePersonId === personId ? r.targetPersonId : r.sourcePersonId);
}

export function getPersonRelationships(personId: PersonId, relationships: Relationship[]): Relationship[] {
  return relationships.filter(
    r => r.sourcePersonId === personId || r.targetPersonId === personId
  );
}

export function formatPersonName(person: Person): string {
  return `${person.firstName} ${person.lastName}`.trim() || 'Unknown';
}

export function formatDateRange(person: Person): string {
  const birth = person.birthDate ? formatYear(person.birthDate) : '?';
  const death = person.deathDate ? formatYear(person.deathDate) : '';
  if (!person.birthDate && !person.deathDate) return '';
  if (death) return `${birth} - ${death}`;
  return `b. ${birth}`;
}

function formatYear(dateStr: string): string {
  if (/^\d{4}$/.test(dateStr)) return dateStr;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.getFullYear().toString();
}

export function getInitials(person: Person): string {
  const f = person.firstName?.[0] || '';
  const l = person.lastName?.[0] || '';
  return (f + l).toUpperCase() || '?';
}

export function searchPersons(
  persons: Record<PersonId, Person>,
  query: string
): Person[] {
  const q = query.toLowerCase().trim();
  if (!q) return Object.values(persons);
  return Object.values(persons).filter(p => {
    const full = `${p.firstName} ${p.lastName}`.toLowerCase();
    return full.includes(q) || p.notes?.toLowerCase().includes(q);
  });
}
