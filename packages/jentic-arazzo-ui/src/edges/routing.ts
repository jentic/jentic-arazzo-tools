import type { Node } from 'reactflow';

interface RoutedPath {
  path: string;
  labelX: number;
  labelY: number;
}

const width = (node: Node) => node.width ?? 420;
const height = (node: Node) => node.height ?? 0;

// the edge below the lowest card in a node's row, or the edge above the row when heading up
function rowEdge(nodes: Node[], node: Node, upward: boolean) {
  if (upward) return node.position.y - 8;
  const row = nodes.filter((other) => other.position.y === node.position.y);
  return Math.max(...row.map((other) => other.position.y + height(other))) + 8;
}

/**
 * The height at which an edge leaving `source` sideways should cross other lanes, or undefined
 * when no card in the source row lies on that side and a horizontal exit is clear. The target
 * counts too: a horizontal exit toward a sibling in the same row would pass through it.
 */
export function rowExitY(
  nodes: Node[],
  source: string,
  sourceX: number,
  sourceY: number,
  side: 'left' | 'right',
  upward: boolean,
): number | undefined {
  const blocked = nodes.some(
    (node) =>
      node.id !== source &&
      node.position.y < sourceY + 4 &&
      node.position.y + height(node) > sourceY - 4 &&
      (side === 'left'
        ? node.position.x + width(node) <= sourceX + 4
        : node.position.x >= sourceX - 4),
  );
  const sourceNode = nodes.find((node) => node.id === source);
  return blocked && sourceNode ? rowEdge(nodes, sourceNode, upward) : undefined;
}

// move a vertical run left until it passes beside every card in its span
function clearLeftX(nodes: Node[], ignore: string[], x: number, top: number, bottom: number) {
  for (;;) {
    const hit = nodes.find(
      (node) =>
        !ignore.includes(node.id) &&
        node.position.x - 4 < x &&
        node.position.x + width(node) + 4 > x &&
        node.position.y < bottom &&
        node.position.y + height(node) > top,
    );
    if (!hit) return x;
    x = hit.position.x - 24;
  }
}

interface LeftRouteOptions {
  // the height at which to cross other lanes, from `rowExitY`
  exitY?: number;
  // with nodes, the run beside the lanes moves left until it passes every card
  nodes?: Node[];
  source?: string;
  // this edge's position among the edges sharing its source and target, and their count
  slot?: [number, number];
}

/**
 * The position of an edge among the failure and retry edges that share its source and target,
 * so their labels can be spread apart.
 */
export function labelSlot(
  edges: Array<{ id: string; source: string; target: string; type?: string }>,
  id: string,
  source: string,
  target: string,
): [number, number] {
  const shared = edges.filter(
    (edge) =>
      edge.source === source &&
      edge.target === target &&
      (edge.type === 'failure' || edge.type === 'retry'),
  );
  return [
    Math.max(
      0,
      shared.findIndex((edge) => edge.id === id),
    ),
    Math.max(1, shared.length),
  ];
}

/**
 * Generate a path that routes to the left side, with offset based on distance jumped, and drops
 * into the target's top handle from above. With `exitY`, the path first steps clear of the
 * source row; a target in that row is then reached directly across the gap above it.
 */
export function getLeftRoutedPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  isBackward: boolean,
  baseOffset: number = 120,
  { exitY, nodes, source, slot = [0, 1] }: LeftRouteOptions = {},
): RoutedPath {
  const verticalDistance = Math.abs(targetY - sourceY);
  // increase offset based on how far we're jumping (more nodes = further left)
  const dynamicOffset = baseOffset + Math.min(verticalDistance * 0.15, 150);
  // cards in a row share their top edge, so approach in the gap above it
  const approachY = targetY - 10;
  const startY = exitY ?? sourceY;
  const radius = 8;

  if (exitY !== undefined) {
    // step clear of the source row before crossing other lanes
    const stepX = sourceX - 12;
    if (Math.abs(exitY - approachY) <= 12) {
      // the target shares the source row: cross the gap above it, spreading shared labels out
      const [index, count] = slot;
      const path = `M ${sourceX} ${sourceY} H ${stepX} V ${approachY} H ${targetX} V ${targetY}`;
      const labelX = targetX + ((stepX - targetX) * (index + 1)) / (count + 1);
      return { path, labelX, labelY: approachY };
    }
  }

  let leftX = Math.min(sourceX, targetX) - dynamicOffset;
  if (nodes) {
    const [top, bottom] = [Math.min(startY, approachY), Math.max(startY, approachY)];
    leftX = clearLeftX(nodes, source ? [source] : [], leftX, top, bottom);
  }

  if (exitY !== undefined) {
    const stepX = sourceX - 12;
    const path = `M ${sourceX} ${sourceY} H ${stepX} V ${exitY} H ${leftX} V ${approachY} H ${targetX} V ${targetY}`;
    return { path, labelX: leftX, labelY: (exitY + approachY) / 2 };
  }

  const turn = isBackward ? -radius : radius;
  const path = `M ${sourceX} ${sourceY}
    L ${leftX + radius} ${sourceY}
    Q ${leftX} ${sourceY} ${leftX} ${sourceY + turn}
    L ${leftX} ${approachY - turn}
    Q ${leftX} ${approachY} ${leftX + radius} ${approachY}
    L ${targetX} ${approachY}
    L ${targetX} ${targetY}`;
  return { path, labelX: leftX, labelY: (sourceY + approachY) / 2 };
}

type Point = [number, number];

// whether any card other than the endpoints overlaps a polyline of axis-aligned segments
function obstructed(nodes: Node[], ignore: string[], points: Point[]) {
  return points.slice(1).some(([x2, y2], i) => {
    const [x1, y1] = points[i];
    const [left, right] = [Math.min(x1, x2), Math.max(x1, x2)];
    const [top, bottom] = [Math.min(y1, y2), Math.max(y1, y2)];
    return nodes.some(
      (node) =>
        !ignore.includes(node.id) &&
        node.position.x + 2 < right &&
        node.position.x + width(node) - 2 > left &&
        node.position.y + 2 < bottom &&
        node.position.y + height(node) - 2 > top,
    );
  });
}

const toPath = (points: Point[]) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');

/**
 * Route an edge into an external workflow card, which is entered through the handle on its
 * bottom edge. External workflow cards sit beside the main lanes, so a direct line from a step
 * in another lane would cross the cards in between. The first route that crosses no card is
 * used: a straight line, an L-shape from below, a detour below (or above) the source row, or a
 * corridor beside the external workflow column.
 */
export function externalEntryPath(
  nodes: Node[],
  source: string,
  target: string,
  sourceX: number,
  sourceY: number,
  sourceSide: 'left' | 'right',
  targetX: number,
  targetY: number,
): RoutedPath {
  const ignore = [source, target];
  const sourceNode = nodes.find((node) => node.id === source);
  const targetNode = nodes.find((node) => node.id === target);

  const straight: Point[] = [
    [sourceX, sourceY],
    [targetX, targetY],
  ];
  if (Math.abs(targetY - sourceY) < 50 && !obstructed(nodes, ignore, straight)) {
    return {
      path: toPath(straight),
      labelX: (sourceX + targetX) / 2,
      labelY: sourceY - 10,
    };
  }

  // the handle is approached from below, so routes below the card's bottom edge are candidates
  const below = targetY + 16;
  const lShape: Point[] = [
    [sourceX, sourceY],
    [targetX, sourceY],
    [targetX, targetY],
  ];
  if (sourceY >= below && !obstructed(nodes, ignore, lShape)) {
    return { path: toPath(lShape), labelX: (sourceX + targetX) / 2, labelY: sourceY - 10 };
  }

  const stubX = sourceX + (sourceSide === 'left' ? -12 : 12);
  const exitY = sourceNode
    ? rowEdge(nodes, sourceNode, targetY < sourceNode.position.y - 16)
    : Math.max(sourceY, below);
  if (exitY >= below) {
    const detour: Point[] = [
      [sourceX, sourceY],
      [stubX, sourceY],
      [stubX, exitY],
      [targetX, exitY],
      [targetX, targetY],
    ];
    if (!obstructed(nodes, ignore, detour)) {
      return { path: toPath(detour), labelX: (stubX + targetX) / 2, labelY: exitY };
    }
  }

  // drop or climb beside the external workflow column, then come in under the card
  const targetLeft = targetNode?.position.x ?? targetX - 210;
  const corridorX =
    targetX < sourceX ? targetLeft + (targetNode ? width(targetNode) : 420) + 20 : targetLeft - 20;
  const exitRow = sourceNode ? rowEdge(nodes, sourceNode, below < sourceNode.position.y) : exitY;
  const corridor: Point[] = [
    [sourceX, sourceY],
    [stubX, sourceY],
    [stubX, exitRow],
    [corridorX, exitRow],
    [corridorX, below],
    [targetX, below],
    [targetX, targetY],
  ];
  return { path: toPath(corridor), labelX: (stubX + corridorX) / 2, labelY: exitRow };
}
