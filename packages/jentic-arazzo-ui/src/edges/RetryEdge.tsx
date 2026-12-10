import React, { useState } from 'react';
import { EdgeProps, getSmoothStepPath, EdgeLabelRenderer, Position } from 'reactflow';
import { RetryEdgeData } from '../types/index';
import { useArazzoViewer } from '../context/ArazzoViewerContext';
import { externalEntryPath, getLeftRoutedPath, labelSlot, rowExitY } from './routing';

export const RetryEdge: React.FC<EdgeProps<RetryEdgeData>> = ({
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
  const { nodes, edges } = useArazzoViewer();

  // Retry edges typically go backward (to retry a step), so use custom routing
  const isBackward = targetY < sourceY;
  const isLongJump = Math.abs(targetY - sourceY) > 100;
  // cards in the source row to its left would hide a horizontal exit at the handle's height
  const exitY =
    source === target ? undefined : rowExitY(nodes, source, sourceX, sourceY, 'left', isBackward);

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
  } else if (isLongJump || exitY !== undefined) {
    const routed = getLeftRoutedPath(sourceX, sourceY, targetX, targetY, isBackward, 120, {
      exitY,
      nodes,
      source,
      slot: labelSlot(edges, id, source, target),
    });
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

  const retryInfo = data?.retryLimit ? `retry: ${data.retryLimit}x` : 'retry';
  const delayInfo = data?.retryAfter ? ` @ ${data.retryAfter}s` : '';
  const label = `${retryInfo}${delayInfo}`;

  // Amber color for retry
  const baseColor = 'var(--arazzo-warning)';
  const strokeColor = selected
    ? 'var(--arazzo-ring)'
    : isHovered
      ? 'var(--arazzo-warning-hover)'
      : baseColor;
  const strokeWidth = selected ? 3 : isHovered ? 2.5 : 2;

  return (
    <g onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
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
          strokeDasharray: '5,5',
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
