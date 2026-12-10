import { expect } from 'chai';
import type { Node } from 'reactflow';
import { getLeftRoutedPath, labelSlot, rowExitY } from '../src/edges/routing.ts';

const card = (id: string, x: number, y: number, height: number): Node => ({
  id,
  position: { x, y },
  width: 420,
  height,
  data: {},
});

// the corners of a path made of M, H and V commands
function points(path: string) {
  const tokens = path.trim().split(/\s+/);
  const result: [number, number][] = [];
  let [x, y] = [0, 0];
  for (let i = 0; i < tokens.length;) {
    const command = tokens[i++];
    if (command === 'M' || command === 'L') [x, y] = [+tokens[i++], +tokens[i++]];
    else if (command === 'H') x = +tokens[i++];
    else if (command === 'V') y = +tokens[i++];
    else throw new Error(`unexpected command ${command}`);
    result.push([x, y]);
  }
  return result;
}

// whether any segment of the path runs through the inside of the card
function crosses(path: string, node: Node) {
  const corners = points(path);
  return corners.slice(1).some(([x2, y2], i) => {
    const [x1, y1] = corners[i];
    return (
      Math.min(x1, x2) < node.position.x + node.width! - 2 &&
      Math.max(x1, x2) > node.position.x + 2 &&
      Math.min(y1, y2) < node.position.y + node.height! - 2 &&
      Math.max(y1, y2) > node.position.y + 2
    );
  });
}

describe('left-routed edges', function () {
  // a tall left branch A beside a shorter right branch B, whose failure handle is level with A
  const A = card('A', -225, 596, 437);
  const B = card('B', 225, 596, 261);
  const nodes = [A, B];
  const [sourceX, sourceY] = [232, 760];
  const [targetX, targetY] = [-15, 594];

  it('leaves above the row when the target is a sibling beside the source', function () {
    expect(rowExitY(nodes, 'B', sourceX, sourceY, 'left', true)).to.equal(588);
  });

  it('reaches a sibling in the same row without crossing it', function () {
    const exitY = rowExitY(nodes, 'B', sourceX, sourceY, 'left', true);
    const { path } = getLeftRoutedPath(sourceX, sourceY, targetX, targetY, true, 120, {
      exitY,
      nodes,
      source: 'B',
    });
    expect(crosses(path, A)).to.equal(false);
    const corners = points(path);
    expect(corners[corners.length - 1]).to.deep.equal([targetX, targetY]);
  });

  it('spreads the labels of edges that share a source and target', function () {
    const edges = [
      { id: 'goto', source: 'B', target: 'A', type: 'failure' },
      { id: 'retry', source: 'B', target: 'A', type: 'retry' },
      { id: 'other', source: 'B', target: 'C', type: 'failure' },
    ];
    expect(labelSlot(edges, 'goto', 'B', 'A')).to.deep.equal([0, 2]);
    expect(labelSlot(edges, 'retry', 'B', 'A')).to.deep.equal([1, 2]);
    const exitY = rowExitY(nodes, 'B', sourceX, sourceY, 'left', true);
    const [first, second] = ['goto', 'retry'].map(
      (id) =>
        getLeftRoutedPath(sourceX, sourceY, targetX, targetY, true, 120, {
          exitY,
          nodes,
          source: 'B',
          slot: labelSlot(edges, id, 'B', 'A'),
        }).labelX,
    );
    expect(Math.abs(first - second)).to.be.greaterThan(60);
  });
});
