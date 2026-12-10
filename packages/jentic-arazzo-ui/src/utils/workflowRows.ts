import type { ArazzoEdge, ArazzoNode } from '../types/viewer';

interface Placement {
  node: ArazzoNode;
  lane: number;
  recovery: boolean;
}

// rank by execution order. an edge that loops back must not add a row.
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
  // failure edges between main-flow steps would pull the conditional branches out of line, so
  // they don't shape the layout. failure edges into or out of recovery steps do.
  const candidates = success.map(
    (targets, source) =>
      new Set([
        ...targets,
        ...[...failure[source]].filter((target) => !primary.has(source) || !primary.has(target)),
      ]),
  );
  const outgoing = (node: number) => [...sequential[node], ...candidates[node]];
  // whether `to` can be reached from `from` along `next`, never passing through `avoid`.
  const search = (
    from: number,
    to: (node: number) => boolean,
    next: (node: number) => Iterable<number>,
    avoid?: number,
  ) => {
    const visited = new Set<number>([from]);
    if (avoid !== undefined) visited.add(avoid);
    const pending = [from];
    while (pending.length) {
      const current = pending.pop()!;
      if (to(current)) return true;
      for (const node of next(current)) {
        if (!visited.has(node)) {
          visited.add(node);
          pending.push(node);
        }
      }
    }
    return false;
  };
  const connected = (from: number, to: number) => search(from, (node) => node === to, outgoing);

  // sequential edges always progress forward, so they seed the graph. the other edges are ranked
  // by how strongly they look like a loop-back and added in that order, skipping any that would
  // close a cycle. so the edge that is rejected in each cycle is the one most like a loop-back.
  const paths = sequential.map((targets) => new Set(targets));

  // a node the entry cannot reach without passing through `gate` is dominated by it.
  const dominates = (gate: number, node: number) =>
    gate === 0 || !search(0, (current) => current === node, outgoing, gate);
  // a node is a terminal when the workflow ends there.
  const terminal = (node: number) => nodes[node].type === 'end' || outgoing(node).length === 0;
  // a node that cannot reach a terminal without passing through `gate` is post-dominated by it.
  // a node that cannot reach a terminal at all has no post-dominators.
  const postDominates = (gate: number, node: number) =>
    search(node, terminal, outgoing) && !search(node, terminal, outgoing, gate);
  const forks = success.flatMap((targets, fork) =>
    targets.size > 1 ? [...targets].map((target) => ({ fork, target })) : [],
  );
  // an edge from a join back into one of the branches that feed it is the loop-back.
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
            search(sibling.target, (node) => node === from, outgoing, to),
        ),
    );
  const loopBackScore = (from: number, to: number) => {
    if (!connected(to, from)) return 0;
    // recovery steps are only entered by failure, so returning to the main flow closes the loop
    if (!primary.has(from) && primary.has(to)) return 5;
    // a natural loop returns to a node that dominates its source
    if (dominates(to, from)) return 4;
    if (returnsToBranch(from, to)) return 3;
    // the mirror of a natural loop: the source lies on every path from the target to the end
    if (postDominates(from, to)) return 2;
    return 1;
  };
  // depth-first order from the entry breaks remaining ties.
  const preorder = new Set<number>();
  const walk = (from: number) => {
    preorder.add(from);
    for (const to of outgoing(from)) if (!preorder.has(to)) walk(to);
  };
  for (let root = 0; root < nodes.length; root++) if (!preorder.has(root)) walk(root);
  const ordered = [...preorder]
    .flatMap((source) =>
      [...candidates[source]].map((target) => ({
        source,
        target,
        score: loopBackScore(source, target),
        // otherwise a goto to an earlier declared step is the loop-back
        backward: target < source ? 1 : 0,
      })),
    )
    .sort((a, b) => a.score - b.score || a.backward - b.backward);
  const reaches = (from: number, to: number) =>
    search(
      from,
      (node) => node === to,
      (node) => paths[node],
    );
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
