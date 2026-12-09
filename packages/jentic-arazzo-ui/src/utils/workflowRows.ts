import type { ArazzoEdge, ArazzoNode } from '../types/viewer';

interface Placement {
  node: ArazzoNode;
  lane: number;
  recovery: boolean;
}

// rank by execution order. a DFS back edge closes a loop and must not add a row.
export function workflowRows(nodes: ArazzoNode[], edges: ArazzoEdge[]): Placement[][] {
  const indexes = new Map(nodes.map((node, index) => [node.id, index]));
  const success = nodes.map(() => new Set<number>());
  const failure = nodes.map(() => new Set<number>());
  const sequential = nodes.map(() => new Set<number>());
  for (const edge of edges) {
    const target = indexes.get(edge.target);
    if (target === undefined) continue;
    const paths = ['sequential', 'success', 'bundled-success'].includes(edge.type ?? '')
      ? success
      : failure;
    const sources =
      edge.data && 'sources' in edge.data ? edge.data.sources.map((s) => s.nodeId) : [edge.source];
    for (const id of sources) {
      const source = indexes.get(id);
      if (source === undefined || source === target) continue;
      paths[source].add(target);
      if (edge.type === 'sequential') sequential[source].add(target);
    }
  }

  if (!success.some((targets) => targets.size > 1)) {
    return nodes.map((node) => [{ node, lane: 0, recovery: false }]);
  }

  const primary = new Set<number>([0]);
  for (const source of primary) {
    for (const target of success[source]) primary.add(target);
  }

  const parents = nodes.map(() => [] as number[]);
  const seen = new Set<number>();
  const active = new Set<number>();
  const order: number[] = [];
  const candidates = success.map(
    (targets, source) =>
      new Set([...targets, ...[...failure[source]].filter((target) => !primary.has(target))]),
  );
  // sequential edges always progress forward, so they seed the graph. other edges are added in
  // depth-first order and any that would close a cycle is the loop-back, whatever the DFS order.
  const paths = sequential.map((targets) => new Set(targets));
  const reaches = (from: number, to: number) => {
    const visited = new Set<number>([from]);
    const pending = [from];
    while (pending.length) {
      const current = pending.pop()!;
      if (current === to) return true;
      for (const next of paths[current]) {
        if (!visited.has(next)) {
          visited.add(next);
          pending.push(next);
        }
      }
    }
    return false;
  };
  // an edge leaving a node close to the end is a loop-back when it closes a cycle, so edges are
  // added from the nodes farthest from the end first. depth-first order from the entry breaks ties.
  const incomingEdges = nodes.map(() => [] as number[]);
  candidates.forEach((targets, from) => {
    for (const to of [...sequential[from], ...targets]) incomingEdges[to].push(from);
  });
  const toEnd = nodes.map(() => Infinity);
  const queue = nodes.flatMap((node, index) => (node.type === 'end' ? [index] : []));
  queue.forEach((index) => (toEnd[index] = 0));
  for (let head = 0; head < queue.length; head++) {
    for (const from of incomingEdges[queue[head]]) {
      if (toEnd[from] === Infinity) {
        toEnd[from] = toEnd[queue[head]] + 1;
        queue.push(from);
      }
    }
  }
  const preorder: number[] = [];
  const seenNodes = new Set<number>();
  const walk = (from: number) => {
    seenNodes.add(from);
    preorder.push(from);
    for (const to of [...sequential[from], ...candidates[from]]) if (!seenNodes.has(to)) walk(to);
  };
  for (let root = 0; root < nodes.length; root++) if (!seenNodes.has(root)) walk(root);
  const visitOrder = [...preorder].sort(
    (a, b) =>
      (toEnd[b] === toEnd[a]
        ? 0
        : toEnd[b] === Infinity
          ? 1
          : toEnd[a] === Infinity
            ? -1
            : toEnd[b] - toEnd[a]) || preorder.indexOf(a) - preorder.indexOf(b),
  );
  // a goto back into a cycle is a loop-back when its target dominates the source, is entered by
  // sequential flow or is another node's fork branch, whatever the distance to the end. such edges are added last so they are the ones
  // rejected when they close a cycle.
  const forks = success.flatMap((targets, fork) =>
    targets.size > 1 ? [...targets].map((target) => ({ fork, target })) : [],
  );
  // a node the entry cannot reach without passing through `gate` is dominated by it.
  const dominates = (gate: number, node: number) => {
    if (gate === 0) return true;
    const visited = new Set<number>([0]);
    const pending = [0];
    while (pending.length) {
      const current = pending.pop()!;
      if (current === node) return false;
      for (const next of [...sequential[current], ...candidates[current]]) {
        if (next !== gate && !visited.has(next)) {
          visited.add(next);
          pending.push(next);
        }
      }
    }
    return true;
  };
  const hasSequentialEntry = new Set(sequential.flatMap((targets) => [...targets]));
  const connected = (from: number, to: number) => {
    const visited = new Set<number>([from]);
    const pending = [from];
    while (pending.length) {
      const current = pending.pop()!;
      if (current === to) return true;
      for (const next of [...sequential[current], ...candidates[current]]) {
        if (!visited.has(next)) {
          visited.add(next);
          pending.push(next);
        }
      }
    }
    return false;
  };
  // whether `from` can be reached from `start` without passing through `avoid`.
  const reachesAvoiding = (start: number, from: number, avoid: number) => {
    const visited = new Set<number>([start, avoid]);
    const pending = [start];
    while (pending.length) {
      const current = pending.pop()!;
      if (current === from) return true;
      for (const next of [...sequential[current], ...candidates[current]]) {
        if (!visited.has(next)) {
          visited.add(next);
          pending.push(next);
        }
      }
    }
    return false;
  };
  // an edge from a join back into one of the branches that feed it is the loop-back, even when
  // the edge from that branch to the join looks like a loop-back by the other measures.
  const returnsToBranch = (from: number, to: number) =>
    forks.some(
      (entry) =>
        entry.target === to &&
        entry.fork !== from &&
        forks.some(
          (sibling) =>
            sibling.fork === entry.fork &&
            sibling.target !== to &&
            sibling.target !== from &&
            // a fork's sequential successor is its main flow, so `to` would be a skip over it
            !sequential[sibling.fork].has(sibling.target) &&
            reachesAvoiding(sibling.target, from, to),
        ),
    );
  const loopBackScore = (from: number, to: number) => {
    if (!connected(to, from)) return 0;
    if (returnsToBranch(from, to)) return 4;
    // a natural loop returns to a node that dominates its source
    if (dominates(to, from)) return 3;
    if (hasSequentialEntry.has(to)) return 2;
    // a fork's own branch edges are forward, so only another node's branch child counts
    return forks.some((entry) => entry.target === to && entry.fork !== from) ? 1 : 0;
  };
  const ordered = visitOrder
    .flatMap((source) =>
      [...candidates[source]].map((target) => ({
        source,
        target,
        score: loopBackScore(source, target),
      })),
    )
    .sort((a, b) => a.score - b.score);
  for (const { source, target } of ordered) {
    if (!paths[source].has(target) && !reaches(target, source)) paths[source].add(target);
  }
  for (let root = 0; root < nodes.length; root++) {
    if (seen.has(root)) continue;
    const stack = [{ source: root, targets: paths[root].values() }];
    seen.add(root);
    active.add(root);
    while (stack.length) {
      const { source, targets } = stack[stack.length - 1];
      const next = targets.next();
      if (next.done) {
        stack.pop();
        active.delete(source);
        order.push(source);
        continue;
      }
      const target = next.value;
      if (active.has(target)) continue;
      parents[target].push(source);
      if (!seen.has(target)) {
        seen.add(target);
        active.add(target);
        stack.push({ source: target, targets: paths[target].values() });
      }
    }
  }

  const ranks: number[] = [];
  const lanes: number[] = [];
  const rows: number[][] = [];
  for (const index of order.reverse()) {
    if (nodes[index].type === 'end') continue;
    const rank = parents[index].reduce((max, parent) => Math.max(max, ranks[parent] + 1), 0);
    ranks[index] = rank;
    (rows[rank] ??= []).push(index);
  }
  const end = nodes.findIndex((node) => node.type === 'end');
  if (end >= 0) rows.push([end]);

  return rows.map((row) => {
    const placements: Placement[] = [];
    for (const recovery of [false, true]) {
      const group = row.filter((i) => (!primary.has(i) && i !== end) === recovery);
      // distribute siblings in document order around their parent's lane.
      const siblings = new Map<number, number[]>();
      const incoming = (index: number) =>
        parents[index].filter((p) => primary.has(p) === primary.has(index));
      for (const index of group.sort((a, b) => a - b)) {
        for (const parent of incoming(index)) {
          if (!siblings.has(parent)) siblings.set(parent, []);
          siblings.get(parent)!.push(index);
        }
      }
      const preferred = (index: number) => {
        const sources = incoming(index);
        if (!sources.length) return 0;
        return (
          sources.reduce((sum, parent) => {
            const children = siblings.get(parent)!;
            return sum + lanes[parent] + children.indexOf(index) - (children.length - 1) / 2;
          }, 0) / sources.length
        );
      };
      const sorted = group
        .map((index) => {
          const parents = incoming(index);
          const parentLane = parents.length
            ? parents.reduce((sum, p) => sum + lanes[p], 0) / parents.length
            : 0;
          return { index, parentLane, ideal: preferred(index) };
        })
        .sort((a, b) => a.parentLane - b.parentLane || a.ideal - b.ideal || a.index - b.index);
      let previous = -Infinity;
      let displacement = 0;
      for (const { index, ideal } of sorted) {
        lanes[index] = Math.max(ideal, previous + 1);
        previous = lanes[index];
        displacement += previous - ideal;
      }
      for (const { index } of sorted) {
        lanes[index] -= displacement / sorted.length;
        placements.push({ node: nodes[index], lane: lanes[index], recovery });
      }
    }
    return placements;
  });
}
