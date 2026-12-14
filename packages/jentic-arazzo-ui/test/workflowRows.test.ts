import { expect } from 'chai';
import type { ArazzoEdge, ArazzoNode } from '../src/types/viewer';
import { workflowRows } from '../src/utils/workflowRows.ts';

function layout(ids: string[], paths: [string, string, string?][]) {
  const nodes: ArazzoNode[] = ids.map((id) => ({
    id,
    type: id === 'end' ? 'end' : 'step',
    position: { x: 0, y: 0 },
    data: { type: 'step', step: { stepId: id }, isValid: true, workflowId: 'test' },
  }));
  const edges: ArazzoEdge[] = paths.map(([source, target, type = 'success'], i) => ({
    id: String(i),
    source,
    target,
    type,
  }));
  return Object.fromEntries(
    workflowRows(nodes, edges).flatMap((row, rank) =>
      row.map(({ node, lane, recovery }) => [node.id, { rank, lane, recovery }] as const),
    ),
  );
}

describe('workflow branch layout', function () {
  it('keeps continuation lanes and places an earlier-declared join below both branches', function () {
    const p = layout(
      ['fork', 'join', 'A', 'B', 'B2', 'A2'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'A2'],
        ['B', 'B2'],
        ['B2', 'join'],
        ['A2', 'join'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.A.lane).to.be.lessThan(p.B.lane);
    expect(p.A2.lane).to.equal(p.A.lane);
    expect(p.B2.lane).to.equal(p.B.lane);
    expect(p.join.rank).to.be.greaterThan(p.B2.rank);
  });

  it('keeps children of a nested fork together when an adjacent branch continues', function () {
    const p = layout(
      ['fork', 'A', 'B', 'A1', 'A2', 'B1', 'A3'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'A1'],
        ['A', 'A2'],
        ['A', 'A3'],
        ['B', 'B1'],
      ],
    );
    expect(p.A3.rank).to.equal(p.B1.rank);
    expect(p.A1.lane).to.be.lessThan(p.A2.lane);
    expect(p.A2.lane).to.be.lessThan(p.A3.lane);
    expect(p.A3.lane).to.be.lessThan(p.B1.lane);
  });

  it('keeps a recovery path separate, allows retry loops, and ranks the shared join last', function () {
    const p = layout(
      ['fork', 'A', 'recover', 'B', 'join'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'recover', 'failure'],
        ['recover', 'A', 'retry'],
        ['recover', 'join'],
        ['A', 'join'],
        ['B', 'join'],
      ],
    );
    expect(p.recover.recovery).to.equal(true);
    expect(p.recover.rank).to.be.greaterThan(p.A.rank);
    expect(p.join.recovery).to.equal(false);
    expect(p.join.rank).to.be.greaterThan(p.recover.rank);
  });

  it('keeps a conditional skip above the shared destination even with a success loop', function () {
    const p = layout(
      ['fork', 'optional', 'join'],
      [
        ['fork', 'join'],
        ['fork', 'optional', 'sequential'],
        ['optional', 'join'],
        ['optional', 'fork'],
      ],
    );
    expect(p.optional.rank).to.equal(1);
    expect(p.join.rank).to.equal(2);
  });
});

describe('loop-back selection', function () {
  it('drops the loop-back goto instead of a forward sequential edge', function () {
    const p = layout(
      ['A', 'B', 'C', 'D'],
      [
        ['A', 'B'],
        ['A', 'C'],
        ['B', 'D', 'sequential'],
        ['C', 'D', 'sequential'],
        ['D', 'C'],
      ],
    );
    expect(p.B.rank).to.equal(p.C.rank);
    expect(p.B.lane).to.be.lessThan(p.C.lane);
    expect(p.D.rank).to.be.greaterThan(p.C.rank);
  });
});

describe('loop-back from the entry', function () {
  it('keeps the join below its branches when it is declared before them', function () {
    const p = layout(
      ['fork', 'join', 'A', 'B'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['join', 'fork'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.join.rank).to.be.greaterThan(p.A.rank);
    expect(p.fork.rank).to.be.lessThan(p.A.rank);
  });
});

describe('loop-back by ancestry', function () {
  it('keeps a join reached by a skip and a branch below the branch', function () {
    const p = layout(
      ['start', 'fork', 'A', 'B', 'join'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A', 'sequential'],
        ['A', 'B', 'sequential'],
        ['fork', 'join'],
        ['B', 'join'],
        ['join', 'B'],
      ],
    );
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });

  it('keeps a join below unequal branches when it returns into the longer one', function () {
    const p = layout(
      ['start', 'fork', 'A1', 'A2', 'A3', 'B', 'join'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A1', 'sequential'],
        ['A1', 'A2', 'sequential'],
        ['A2', 'A3', 'sequential'],
        ['fork', 'B'],
        ['B', 'join'],
        ['A3', 'join'],
        ['join', 'A2'],
      ],
    );
    expect(p.join.rank).to.be.greaterThan(p.A3.rank);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });
});

describe('loop-back with explicit gotos on both branches', function () {
  it('keeps branch-to-join edges when the join loops back into the later branch', function () {
    const p = layout(
      ['start', 'fork', 'A', 'B', 'join', 'end'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['join', 'B'],
        ['join', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });

  it('does the same with unequal branch lengths', function () {
    const p = layout(
      ['start', 'fork', 'A1', 'A2', 'B', 'join', 'end'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A1'],
        ['fork', 'B'],
        ['A1', 'A2', 'sequential'],
        ['A2', 'join'],
        ['B', 'join'],
        ['join', 'B'],
        ['join', 'end', 'sequential'],
      ],
    );
    expect(p.join.rank).to.be.greaterThan(p.A2.rank);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });
});

describe('loop-back with exit shortcuts', function () {
  it('keeps both branches below the fork when the join loops to it and a branch skips ahead', function () {
    const p = layout(
      ['start', 'fork', 'A', 'B', 'last', 'join', 'tail', 'end'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A'],
        ['fork', 'B'],
        ['fork', 'last'],
        ['A', 'join'],
        ['B', 'join'],
        ['join', 'fork'],
        ['join', 'tail', 'sequential'],
        ['tail', 'last', 'sequential'],
        ['last', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.be.greaterThan(p.fork.rank);
    expect(p.B.rank).to.be.greaterThan(p.fork.rank);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });

  it('keeps the join below its branches when a branch can exit early', function () {
    const p = layout(
      ['start', 'fork', 'A', 'B', 'join', 'mid', 'mid2', 'end'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['B', 'end'],
        ['join', 'B'],
        ['join', 'mid', 'sequential'],
        ['mid', 'mid2', 'sequential'],
        ['mid2', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });

  it('keeps a sequential branch-to-join edge when a branch also reaches a later step', function () {
    const p = layout(
      ['fork', 'A', 'B', 'join', 'last', 'end'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join', 'sequential'],
        ['B', 'join'],
        ['B', 'last'],
        ['join', 'B'],
        ['last', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.A.lane).to.be.lessThan(p.B.lane);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });

  it('keeps branch-to-join edges when the fork also targets the join and a tail follows', function () {
    const p = layout(
      ['fork', 'A', 'B', 'join', 'tail', 'end'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['fork', 'join'],
        ['A', 'join'],
        ['B', 'join'],
        ['B', 'end'],
        ['join', 'B'],
        ['join', 'tail', 'sequential'],
        ['tail', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.A.lane).to.be.lessThan(p.B.lane);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });
});

describe('loop-back in mixed sequential and goto layouts', function () {
  it('keeps a goto branch beside the sequential branch when the join loops back into it', function () {
    const p = layout(
      ['start', 'fork', 'A', 'join', 'exit', 'B', 'end'],
      [
        ['start', 'fork', 'sequential'],
        ['fork', 'A', 'sequential'],
        ['A', 'join', 'sequential'],
        ['join', 'exit', 'sequential'],
        ['exit', 'end', 'sequential'],
        ['fork', 'B'],
        ['B', 'join'],
        ['join', 'B'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
    expect(p.A.lane).to.be.lessThan(p.B.lane);
    expect(p.join.rank).to.be.greaterThan(p.B.rank);
  });
});

describe('recovery paths that rejoin the main flow', function () {
  it('ranks the join below a failure path that reaches it with a failure goto', function () {
    const p = layout(
      ['fork', 'A', 'B', 'join', 'recover1', 'recover2', 'end'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['join', 'end', 'sequential'],
        ['A', 'recover1', 'failure'],
        ['recover1', 'recover2', 'sequential'],
        ['recover2', 'join', 'failure'],
      ],
    );
    expect(p.recover2.recovery).to.equal(true);
    expect(p.recover2.rank).to.be.greaterThan(p.recover1.rank);
    expect(p.join.rank).to.be.greaterThan(p.recover2.rank);
    expect(p.A.rank).to.equal(p.B.rank);
  });

  it('keeps a recovery step below the step it retries even when declared first', function () {
    const p = layout(
      ['fork', 'recover', 'A', 'B', 'join', 'end'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['join', 'end', 'sequential'],
        ['A', 'recover', 'failure'],
        ['recover', 'A', 'retry'],
      ],
    );
    expect(p.recover.rank).to.be.greaterThan(p.A.rank);
    expect(p.A.rank).to.equal(p.B.rank);
  });

  it('does not let a failure goto between branches pull them out of line', function () {
    const p = layout(
      ['fork', 'A', 'B', 'join', 'end'],
      [
        ['fork', 'A'],
        ['fork', 'B'],
        ['A', 'join'],
        ['B', 'join'],
        ['A', 'B', 'failure'],
        ['join', 'end', 'sequential'],
      ],
    );
    expect(p.A.rank).to.equal(p.B.rank);
  });
});

describe('layout invariants on generated workflows', function () {
  // small deterministic generator so failures reproduce
  function random(seed: number) {
    return () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
  }

  for (let seed = 1; seed <= 300; seed++) {
    it(`places workflow ${seed} without overlaps or dropped forward edges`, function () {
      const rand = random(seed);
      const count = 3 + Math.floor(rand() * 8);
      const ids = [...Array.from({ length: count }, (_, i) => `s${i}`), 'end'];
      const paths: [string, string, string?][] = [];
      const next = (i: number) => ids[i + 1];
      for (let i = 0; i < count; i++) {
        const gotos = Math.floor(rand() * 3);
        for (let g = 0; g < gotos; g++) {
          const target = Math.floor(rand() * (count + 1));
          if (target !== i) paths.push([ids[i], ids[target]]);
        }
        // a goto without criteria replaces the sequential edge
        if (!gotos || rand() < 0.6) paths.push([ids[i], next(i), 'sequential']);
        if (rand() < 0.15) {
          const target = Math.floor(rand() * count);
          if (target !== i) paths.push([ids[i], ids[target], rand() < 0.5 ? 'failure' : 'retry']);
        }
      }
      const p = layout(ids, paths);

      expect(Object.keys(p)).to.have.members(ids);
      const rows = new Map<string, number[]>();
      for (const { rank, lane, recovery } of Object.values(p)) {
        const key = `${rank}:${recovery}`;
        rows.set(key, [...(rows.get(key) ?? []), lane]);
      }
      for (const lanes of rows.values()) {
        lanes.sort((a, b) => a - b);
        for (let i = 1; i < lanes.length; i++) {
          expect(lanes[i] - lanes[i - 1]).to.be.greaterThan(0.999);
        }
      }

      const branched = ids.some(
        (id) =>
          new Set(
            paths
              .filter(([s, , t]) => s === id && t !== 'failure' && t !== 'retry')
              .map(([, t]) => t),
          ).size > 1,
      );
      if (!branched) return;
      const flow = paths.filter(
        ([s, t, type]) => s !== t && type !== 'failure' && type !== 'retry',
      );
      // an edge may only point up or sideways when it closes a cycle of downward edges.
      const down = (from: string, to: string): boolean => {
        const pending = [from];
        const visited = new Set(pending);
        while (pending.length) {
          const current = pending.pop()!;
          if (current === to) return true;
          for (const [s, t] of paths) {
            if (s === current && p[t].rank > p[s].rank && !visited.has(t)) {
              visited.add(t);
              pending.push(t);
            }
          }
        }
        return false;
      };
      for (const [source, target, type] of flow) {
        if (type === 'sequential') {
          expect(p[target].rank, `${source} -> ${target}`).to.be.greaterThan(p[source].rank);
        } else if (p[target].rank <= p[source].rank) {
          expect(down(target, source), `${source} -> ${target} closes no cycle`).to.equal(true);
        }
      }
    });
  }
});
