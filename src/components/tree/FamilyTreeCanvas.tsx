import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type OnConnect,
  BackgroundVariant,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import PersonNodeComponent from './PersonNode';
import { ParentChildEdge, SpouseEdge } from './RelationshipEdge';
import { useTreeStore } from '../../hooks/useTreeStore';
import { useAutoLayout } from '../../hooks/useAutoLayout';
import { NODE_WIDTH, NODE_HEIGHT } from '../../lib/layoutEngine';

const nodeTypes: NodeTypes = {
  personNode: PersonNodeComponent,
};

const edgeTypes: EdgeTypes = {
  parentChildEdge: ParentChildEdge,
  spouseEdge: SpouseEdge,
};

export default function FamilyTreeCanvas() {
  const tree = useTreeStore(s => s.tree);
  const permission = useTreeStore(s => s.permission);
  const selectPerson = useTreeStore(s => s.selectPerson);
  const addRelationship = useTreeStore(s => s.addRelationship);
  const updatePersonPosition = useTreeStore(s => s.updatePersonPosition);
  const darkMode = useTreeStore(s => s.darkMode);

  const canEdit = permission === 'owner' || permission === 'editor';

  // Build initial nodes from persons
  const initialNodes: Node[] = useMemo(() => {
    if (!tree) return [];
    return Object.values(tree.persons).map((person) => ({
      id: person.id,
      type: 'personNode',
      position: person.position || { x: 0, y: 0 },
      data: { ...person },
      draggable: canEdit,
    }));
  }, [tree?.persons, canEdit]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Keep nodes in sync with store
  useMemo(() => {
    if (!tree) return;
    setNodes(
      Object.values(tree.persons).map((person) => ({
        id: person.id,
        type: 'personNode',
        position: person.position || { x: 0, y: 0 },
        data: { ...person },
        draggable: canEdit,
      }))
    );
  }, [tree?.persons, tree?.updatedAt, canEdit, setNodes]);

  // Auto-layout
  useAutoLayout(
    tree?.persons || {},
    tree?.relationships || [],
    setNodes,
    setEdges,
  );

  const onConnect: OnConnect = useCallback(
    (connection) => {
      if (!canEdit || !connection.source || !connection.target) return;
      // Determine relationship type based on handles
      const isSpouse = connection.sourceHandle?.includes('spouse') || connection.targetHandle?.includes('spouse');
      addRelationship(
        isSpouse ? 'spouse' : 'parent-child',
        connection.source,
        connection.target
      );
    },
    [canEdit, addRelationship]
  );

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (!canEdit) return;
      updatePersonPosition(node.id, node.position);
    },
    [canEdit, updatePersonPosition]
  );

  const onPaneClick = useCallback(() => {
    selectPerson(null);
  }, [selectPerson]);

  if (!tree) return null;

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={canEdit ? onNodesChange : undefined}
        onEdgesChange={canEdit ? onEdgesChange : undefined}
        onConnect={canEdit ? onConnect : undefined}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{ animated: false }}
        proOptions={{ hideAttribution: true }}
        className={darkMode ? 'dark' : ''}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color={darkMode ? '#334155' : '#e2e8f0'}
        />
        <Controls className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !shadow-lg" />
        <MiniMap
          nodeColor={(node) => {
            const gender = (node.data as any)?.gender;
            if (gender === 'male') return '#3b82f6';
            if (gender === 'female') return '#ec4899';
            if (gender === 'other') return '#8b5cf6';
            return '#6b7280';
          }}
          className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700"
          maskColor={darkMode ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.1)'}
          nodeStrokeWidth={3}
          style={{ width: 150, height: 100 }}
        />
      </ReactFlow>
    </div>
  );
}
