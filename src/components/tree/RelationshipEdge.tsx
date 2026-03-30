import { BaseEdge, getSmoothStepPath, type EdgeProps } from '@xyflow/react';

export function ParentChildEdge(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = props;
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 16,
  });

  return (
    <BaseEdge
      {...props}
      path={edgePath}
      style={{
        stroke: '#64748b',
        strokeWidth: 2,
      }}
    />
  );
}

export function SpouseEdge(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = props;
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 8,
  });

  return (
    <BaseEdge
      {...props}
      path={edgePath}
      style={{
        stroke: '#f59e0b',
        strokeWidth: 2,
        strokeDasharray: '6 4',
      }}
    />
  );
}
