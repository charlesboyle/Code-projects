import { useEffect, useRef, useCallback } from 'react';
import type { Node, Edge } from '@xyflow/react';
import { computeLayout } from '../lib/layoutEngine';
import type { Person, Relationship, PersonId } from '../types';

export function useAutoLayout(
  persons: Record<PersonId, Person>,
  relationships: Relationship[],
  setNodes: (updater: (nodes: Node[]) => Node[]) => void,
  setEdges: (updater: (edges: Edge[]) => Edge[]) => void,
) {
  const layoutRunning = useRef(false);
  const prevKeyRef = useRef('');

  const runLayout = useCallback(async () => {
    if (layoutRunning.current) return;

    const personIds = Object.keys(persons);
    if (personIds.length === 0) return;

    // Build a structural key to avoid unnecessary re-layouts
    const relKey = relationships.map(r => `${r.type}:${r.sourcePersonId}-${r.targetPersonId}`).sort().join('|');
    const structKey = personIds.sort().join(',') + '||' + relKey;
    if (structKey === prevKeyRef.current) return;
    prevKeyRef.current = structKey;

    layoutRunning.current = true;
    try {
      const result = await computeLayout(persons, relationships);

      setNodes((nodes) =>
        nodes.map(node => {
          const person = persons[node.id];
          // If person has a manual position override, use that
          if (person?.position) {
            return { ...node, position: person.position };
          }
          const layoutPos = result.positions[node.id];
          if (layoutPos) {
            return { ...node, position: layoutPos };
          }
          return node;
        })
      );
    } catch (err) {
      console.error('Layout failed:', err);
    } finally {
      layoutRunning.current = false;
    }
  }, [persons, relationships, setNodes]);

  useEffect(() => {
    runLayout();
  }, [runLayout]);

  // Also derive edges from relationships
  useEffect(() => {
    const edges: Edge[] = relationships.map(r => ({
      id: r.id,
      source: r.sourcePersonId,
      target: r.targetPersonId,
      type: r.type === 'spouse' ? 'spouseEdge' : 'parentChildEdge',
      sourceHandle: r.type === 'spouse' ? 'spouse-right' : undefined,
      targetHandle: r.type === 'spouse' ? 'spouse-left' : undefined,
    }));
    setEdges(() => edges);
  }, [relationships, setEdges]);

  return { runLayout };
}
