import { useMemo } from 'react';
import { internalsSymbol, Position, useStore } from 'reactflow';

import type { ArazzoNode } from '../types/viewer';

export interface BundleSource {
  id: string;
  // the source handle
  x: number;
  y: number;
  // where the stub turns beside the card, then crosses its row above the cards
  gutterX: number;
  gutterY: number;
}

/**
 * Locate the handles a bundled edge leaves from. Each stub steps out beside its card and climbs
 * into the gap above the row before running to the bundle line, so in a branched layout it
 * doesn't cross sibling cards.
 */
export function useBundleSources(
  sources: Array<{ nodeId: string; handleId: string }> | undefined,
  side: 'left' | 'right',
  fallbackOffset: (node: ArazzoNode) => number,
): BundleSource[] {
  const nodeInternals = useStore((state) => state.nodeInternals);
  return useMemo(
    () =>
      (sources ?? []).flatMap((source) => {
        const node = nodeInternals.get(source.nodeId);
        if (!node) return [];
        const handle = node[internalsSymbol]?.handleBounds?.source?.find(
          (h) => h.id === source.handleId,
        );
        const left = node.position.x;
        const right = node.position.x + (node.width ?? 420);
        const edge = side === 'left' ? left : right;
        return [
          {
            id: source.nodeId,
            x: handle
              ? node.position.x + handle.x + (handle.position === Position.Left ? 0 : handle.width)
              : edge,
            y:
              node.position.y +
              (handle ? handle.y + handle.height / 2 : fallbackOffset(node as ArazzoNode)),
            gutterX: edge + (side === 'left' ? -12 : 12),
            gutterY: node.position.y - 10,
          },
        ];
      }),
    [sources, side, fallbackOffset, nodeInternals],
  );
}

/**
 * The height at which a bundle approaches its target: above a card entered from the top, below
 * an external workflow card entered from the bottom.
 */
export function bundleApproachY(targetY: number, targetPosition: Position) {
  return targetPosition === Position.Bottom ? targetY + 20 : targetY - 20;
}
