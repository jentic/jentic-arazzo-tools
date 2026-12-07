import React, { useState } from 'react';
import { EdgeProps, getSmoothStepPath } from 'reactflow';
import { useArazzoViewer } from '../context/ArazzoViewerContext';
import { SequentialEdgeData } from '../types/index';

export const SequentialEdge: React.FC<EdgeProps<SequentialEdgeData>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
  source,
  target,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const { nodes } = useArazzoViewer();

  // cards between the source and target rows that a direct connector would cross
  const left = Math.min(sourceX, targetX) - 4;
  const right = Math.max(sourceX, targetX) + 4;
  const width = (node: (typeof nodes)[number]) => node.width ?? 420;
  const between = nodes.filter(
    (node) =>
      node.id !== source &&
      node.id !== target &&
      node.position.y < targetY &&
      node.position.y + (node.height ?? 0) > sourceY &&
      node.position.x < right &&
      node.position.x + width(node) > left,
  );

  let edgePath: string;
  const sourceNode = nodes.find((node) => node.id === source);
  if (between.length && sourceNode && targetY > sourceY) {
    // leave below the source row, travel beside the intervening cards, then enter above the target.
    const row = nodes.filter((node) => node.position.y === sourceNode.position.y);
    const exitY = Math.max(...row.map((node) => node.position.y + (node.height ?? 0))) + 8;
    const entryY = targetY - 12;
    const lanes = nodes.filter(
      (node) => node.position.y + (node.height ?? 0) > exitY && node.position.y < entryY,
    );
    let route = `M ${sourceX} ${sourceY} V ${exitY} H ${targetX} V ${targetY}`;
    if (lanes.length) {
      const leftX = Math.min(...lanes.map((node) => node.position.x)) - 20;
      const rightX = Math.max(...lanes.map((node) => node.position.x + width(node))) + 20;
      const routeX =
        Math.abs(leftX - sourceX) + Math.abs(leftX - targetX) <=
        Math.abs(rightX - sourceX) + Math.abs(rightX - targetX)
          ? leftX
          : rightX;
      route = `M ${sourceX} ${sourceY} V ${exitY} H ${routeX} V ${entryY} H ${targetX} V ${targetY}`;
    }
    edgePath = route;
  } else {
    [edgePath] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 8,
    });
  }

  // Edge color based on state
  const baseColor = 'var(--arazzo-fg-lighter)';
  const strokeColor = selected
    ? 'var(--arazzo-ring)'
    : isHovered
      ? 'var(--arazzo-muted-fg)'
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
    </g>
  );
};
