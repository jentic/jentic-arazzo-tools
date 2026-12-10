import React, { useState } from 'react';
import { EdgeProps, getSmoothStepPath, EdgeLabelRenderer, Position, useReactFlow } from 'reactflow';
import { FailureEdgeData } from '../types/index';
import { useArazzoViewer } from '../context/ArazzoViewerContext';
import { externalEntryPath, getLeftRoutedPath, rowExitY } from './routing';

export const FailureEdge: React.FC<EdgeProps<FailureEdgeData>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
  selected,
  source,
  target,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const reactFlow = useReactFlow();
  const { nodes, setSelectedNode } = useArazzoViewer();

  // Determine if this is a non-sequential jump
  const isBackward = targetY < sourceY;
  const isLongJump = Math.abs(targetY - sourceY) > 100;
  const isGotoOrRetry = data?.action.type === 'goto' || data?.action.type === 'retry';

  // cards in the source row to its left would hide a horizontal exit at the handle's height
  const exitY = rowExitY(nodes, source, target, sourceX, sourceY, 'left', isBackward);

  // Use custom routing for goto/retry edges that jump multiple nodes
  let edgePath: string;
  let labelX: number;
  let labelY: number;

  if (targetPosition === Position.Bottom) {
    // external workflows beside the lanes are entered from below, clear of sibling cards
    ({
      path: edgePath,
      labelX,
      labelY,
    } = externalEntryPath(nodes, source, target, sourceX, sourceY, 'left', targetX, targetY));
  } else if ((isLongJump || exitY !== undefined) && isGotoOrRetry) {
    const routed = getLeftRoutedPath(
      sourceX,
      sourceY,
      targetX,
      targetY,
      isBackward,
      120,
      exitY,
      nodes,
      source,
    );
    edgePath = routed.path;
    labelX = routed.labelX;
    labelY = routed.labelY;
  } else if (isLongJump && data?.action.type === 'end') {
    // End edges use a smaller offset since they don't need to avoid nodes
    const routed = getLeftRoutedPath(
      sourceX,
      sourceY,
      targetX,
      targetY,
      isBackward,
      40,
      undefined,
      nodes,
      source,
    );
    edgePath = routed.path;
    labelX = routed.labelX;
    labelY = routed.labelY;
  } else {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 8,
    });
  }

  // Use action name as the label (the conditional name from source step)
  const label =
    data?.action.name ||
    (data?.action.type === 'end' ? 'end' : data?.action.type === 'retry' ? 'retry' : '');

  // Match edge color to action type: amber for retry, red for end/goto
  const isRetry = data?.action.type === 'retry';
  const isEnd = data?.action.type === 'end';
  const baseColor = isRetry ? 'var(--arazzo-warning)' : 'var(--arazzo-danger)';
  const strokeColor = selected
    ? 'var(--arazzo-ring)'
    : isHovered
      ? isRetry
        ? 'var(--arazzo-warning-hover)'
        : 'var(--arazzo-danger-hover)'
      : baseColor;
  const strokeWidth = selected ? 3 : isHovered ? 2.5 : 2;

  // Navigate to target node when clicked (not for end or retry actions)
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEnd && !isRetry && target) {
      const targetNode = nodes.find((n) => n.id === target);
      if (targetNode && targetNode.position) {
        setSelectedNode(target);
        reactFlow.setCenter(targetNode.position.x + 150, targetNode.position.y + 100, {
          zoom: reactFlow.getZoom(),
          duration: 300,
        });
      }
    }
  };

  return (
    <g
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Invisible wider path for better hit detection */}
      <path
        d={edgePath}
        fill="none"
        strokeWidth={20}
        stroke="transparent"
        style={{ cursor: 'pointer' }}
      />
      {/* Visible edge */}
      <path
        id={id}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth,
          transition: 'stroke 0.15s ease, stroke-width 0.15s ease',
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {/* Selection glow effect */}
      {selected && (
        <path
          d={edgePath}
          fill="none"
          strokeWidth={8}
          strokeOpacity={0.2}
          style={{ stroke: 'var(--arazzo-ring)', pointerEvents: 'none' }}
        />
      )}
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 10,
            fontWeight: 600,
            background: selected ? 'var(--arazzo-ring)' : baseColor,
            color: 'var(--arazzo-on-accent)',
            padding: '2px 6px',
            borderRadius: 4,
            pointerEvents: 'all',
            cursor: 'pointer',
            boxShadow: isHovered || selected ? 'var(--arazzo-shadow-label)' : 'none',
            transition: 'background 0.15s ease, box-shadow 0.15s ease',
          }}
          className="nodrag nopan"
        >
          {label}
        </div>
      </EdgeLabelRenderer>
    </g>
  );
};
