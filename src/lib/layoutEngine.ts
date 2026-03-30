import ELK, { type ElkNode, type ElkExtendedEdge } from 'elkjs/lib/elk.bundled.js';
import type { Person, Relationship, PersonId } from '../types';

const elk = new ELK();

const NODE_WIDTH = 200;
const NODE_HEIGHT = 100;

interface LayoutResult {
  positions: Record<PersonId, { x: number; y: number }>;
}

export async function computeLayout(
  persons: Record<PersonId, Person>,
  relationships: Relationship[]
): Promise<LayoutResult> {
  const personIds = Object.keys(persons);
  if (personIds.length === 0) return { positions: {} };

  // Separate parent-child and spouse relationships
  const parentChildEdges = relationships.filter(r => r.type === 'parent-child');
  const spouseEdges = relationships.filter(r => r.type === 'spouse');

  // Group spouses together by creating compound nodes
  const spouseGroups = buildSpouseGroups(personIds, spouseEdges);

  const children: ElkNode[] = [];
  const processedPersons = new Set<string>();

  // Create compound nodes for spouse pairs
  for (const group of spouseGroups) {
    if (group.length > 1) {
      const groupChildren: ElkNode[] = group.map(pid => ({
        id: pid,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      }));
      children.push({
        id: `group_${group.join('_')}`,
        layoutOptions: {
          'elk.algorithm': 'layered',
          'elk.direction': 'RIGHT',
          'elk.spacing.nodeNode': '30',
          'elk.padding': '[top=10,left=10,bottom=10,right=10]',
        },
        children: groupChildren,
        width: NODE_WIDTH * group.length + 30 * (group.length - 1) + 20,
        height: NODE_HEIGHT + 20,
      });
      group.forEach(pid => processedPersons.add(pid));
    }
  }

  // Add remaining single persons
  for (const pid of personIds) {
    if (!processedPersons.has(pid)) {
      children.push({
        id: pid,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      });
    }
  }

  // Build edges (parent-child only for main layout)
  const edges: ElkExtendedEdge[] = parentChildEdges.map(r => {
    const sourceId = findNodeId(r.sourcePersonId, spouseGroups);
    const targetId = findNodeId(r.targetPersonId, spouseGroups);
    return {
      id: r.id,
      sources: [sourceId],
      targets: [targetId],
    };
  }).filter(e => e.sources[0] !== e.targets[0]);

  const graph: ElkNode = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': 'DOWN',
      'elk.spacing.nodeNode': '50',
      'elk.layered.spacing.nodeNodeBetweenLayers': '80',
      'elk.spacing.edgeNode': '30',
      'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
    },
    children,
    edges,
  };

  const layouted = await elk.layout(graph);

  const positions: Record<PersonId, { x: number; y: number }> = {};

  for (const child of layouted.children || []) {
    if (child.id.startsWith('group_')) {
      // Compound node: extract child positions
      for (const innerChild of child.children || []) {
        positions[innerChild.id] = {
          x: (child.x || 0) + (innerChild.x || 0),
          y: (child.y || 0) + (innerChild.y || 0),
        };
      }
    } else {
      positions[child.id] = {
        x: child.x || 0,
        y: child.y || 0,
      };
    }
  }

  return { positions };
}

function buildSpouseGroups(personIds: string[], spouseEdges: Relationship[]): string[][] {
  const visited = new Set<string>();
  const groups: string[][] = [];

  for (const pid of personIds) {
    if (visited.has(pid)) continue;
    const group = [pid];
    visited.add(pid);

    // Find all spouses transitively
    const queue = [pid];
    while (queue.length > 0) {
      const current = queue.pop()!;
      for (const edge of spouseEdges) {
        const spouse = edge.sourcePersonId === current
          ? edge.targetPersonId
          : edge.targetPersonId === current
            ? edge.sourcePersonId
            : null;
        if (spouse && !visited.has(spouse)) {
          visited.add(spouse);
          group.push(spouse);
          queue.push(spouse);
        }
      }
    }

    groups.push(group);
  }

  return groups;
}

function findNodeId(personId: string, spouseGroups: string[][]): string {
  for (const group of spouseGroups) {
    if (group.length > 1 && group.includes(personId)) {
      return `group_${group.join('_')}`;
    }
  }
  return personId;
}

export { NODE_WIDTH, NODE_HEIGHT };
