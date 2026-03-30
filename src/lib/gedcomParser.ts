import type { GedcomIndividual, GedcomFamily, Person, Relationship } from '../types';
import { newPersonId, newRelationshipId } from './idGenerator';

interface GedcomResult {
  persons: Record<string, Person>;
  relationships: Relationship[];
}

export function parseGedcom(text: string): GedcomResult {
  const lines = text.split(/\r?\n/);
  const individuals: GedcomIndividual[] = [];
  const families: GedcomFamily[] = [];

  let currentIndividual: Partial<GedcomIndividual> | null = null;
  let currentFamily: Partial<GedcomFamily> & { childIds: string[] } | null = null;
  let currentTag = '';

  for (const line of lines) {
    const match = line.match(/^(\d+)\s+(@\S+@\s+)?(\S+)\s*(.*)?$/);
    if (!match) continue;

    const level = parseInt(match[1]);
    const tag = match[3].toUpperCase();
    const value = (match[4] || '').trim();
    const xref = match[2]?.trim();

    if (level === 0) {
      // Save previous record
      if (currentIndividual?.id) {
        individuals.push(currentIndividual as GedcomIndividual);
      }
      if (currentFamily?.id) {
        families.push(currentFamily as GedcomFamily);
      }
      currentIndividual = null;
      currentFamily = null;

      if (tag === 'INDI') {
        currentIndividual = { id: xref || '', firstName: '', lastName: '' };
      } else if (tag === 'FAM') {
        currentFamily = { id: xref || '', childIds: [] };
      }
      continue;
    }

    if (currentIndividual) {
      if (tag === 'NAME') {
        const nameParts = value.replace(/\//g, '').trim().split(/\s+/);
        // GEDCOM NAME format: FirstName /LastName/
        const slashMatch = value.match(/(.+?)\s*\/(.+?)\//);
        if (slashMatch) {
          currentIndividual.firstName = slashMatch[1].trim();
          currentIndividual.lastName = slashMatch[2].trim();
        } else {
          currentIndividual.firstName = nameParts[0] || '';
          currentIndividual.lastName = nameParts.slice(1).join(' ');
        }
      } else if (tag === 'SEX') {
        currentIndividual.gender = value === 'M' ? 'male' : value === 'F' ? 'female' : 'other';
      } else if (tag === 'BIRT') {
        currentTag = 'BIRT';
      } else if (tag === 'DEAT') {
        currentTag = 'DEAT';
      } else if (tag === 'DATE') {
        const dateStr = parseGedcomDate(value);
        if (currentTag === 'BIRT') currentIndividual.birthDate = dateStr;
        if (currentTag === 'DEAT') currentIndividual.deathDate = dateStr;
      }
    }

    if (currentFamily) {
      if (tag === 'HUSB') {
        currentFamily.husbandId = value;
      } else if (tag === 'WIFE') {
        currentFamily.wifeId = value;
      } else if (tag === 'CHIL') {
        currentFamily.childIds.push(value);
      }
    }
  }

  // Save last record
  if (currentIndividual?.id) individuals.push(currentIndividual as GedcomIndividual);
  if (currentFamily?.id) families.push(currentFamily as GedcomFamily);

  // Convert to our data model
  const gedcomIdToPersonId: Record<string, string> = {};
  const persons: Record<string, Person> = {};

  for (const indi of individuals) {
    const pid = newPersonId();
    gedcomIdToPersonId[indi.id] = pid;
    persons[pid] = {
      id: pid,
      firstName: indi.firstName,
      lastName: indi.lastName,
      birthDate: indi.birthDate,
      deathDate: indi.deathDate,
      gender: indi.gender,
    };
  }

  const relationships: Relationship[] = [];

  for (const fam of families) {
    // Spouse relationship
    if (fam.husbandId && fam.wifeId) {
      const hId = gedcomIdToPersonId[fam.husbandId];
      const wId = gedcomIdToPersonId[fam.wifeId];
      if (hId && wId) {
        relationships.push({
          id: newRelationshipId(),
          type: 'spouse',
          sourcePersonId: hId,
          targetPersonId: wId,
        });
      }
    }

    // Parent-child relationships
    for (const childGedId of fam.childIds) {
      const childId = gedcomIdToPersonId[childGedId];
      if (!childId) continue;

      for (const parentGedId of [fam.husbandId, fam.wifeId]) {
        if (!parentGedId) continue;
        const parentId = gedcomIdToPersonId[parentGedId];
        if (parentId) {
          relationships.push({
            id: newRelationshipId(),
            type: 'parent-child',
            sourcePersonId: parentId,
            targetPersonId: childId,
          });
        }
      }
    }
  }

  return { persons, relationships };
}

function parseGedcomDate(value: string): string {
  // Handle common GEDCOM date formats
  const cleaned = value.replace(/^(ABT|EST|CAL|BEF|AFT|BET)\s+/i, '');
  // Try to parse as a date
  const months: Record<string, string> = {
    JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06',
    JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12',
  };

  // "1 JAN 2000" or "JAN 2000" or "2000"
  const fullMatch = cleaned.match(/(\d{1,2})\s+(\w{3})\s+(\d{4})/);
  if (fullMatch) {
    const m = months[fullMatch[2].toUpperCase()];
    if (m) return `${fullMatch[3]}-${m}-${fullMatch[1].padStart(2, '0')}`;
  }

  const monthYear = cleaned.match(/(\w{3})\s+(\d{4})/);
  if (monthYear) {
    const m = months[monthYear[1].toUpperCase()];
    if (m) return `${monthYear[2]}-${m}`;
  }

  const yearOnly = cleaned.match(/(\d{4})/);
  if (yearOnly) return yearOnly[1];

  return value;
}
