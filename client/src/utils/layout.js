const NODE_WIDTH = 208;
const NODE_HEIGHT = 86;
const HORIZONTAL_GAP = 56;
const VERTICAL_GAP = 66;

/**
 * Arranges nodes in clean layers.
 * Flow-style diagrams run top-to-bottom. Mind maps run left-to-right.
 * Every node is placed, including disconnected nodes and cycles.
 */
export function layoutDiagram(nodes = [], edges = [], diagramType = 'flowchart') {
  if (!nodes.length) return { nodes: [], edges: edges || [] };

  const horizontal = diagramType === 'mindmap' || diagramType === 'study';
  const nodeIds = new Set(nodes.map((node) => node.id));
  const validEdges = (edges || []).filter(
    (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target) && edge.source !== edge.target
  );

  const outgoing = new Map(nodes.map((node) => [node.id, []]));
  const indegree = new Map(nodes.map((node) => [node.id, 0]));
  validEdges.forEach((edge) => {
    outgoing.get(edge.source).push(edge.target);
    indegree.set(edge.target, indegree.get(edge.target) + 1);
  });

  const rank = new Map(nodes.map((node) => [node.id, 0]));
  const remainingIndegree = new Map(indegree);
  const queue = nodes.filter((node) => remainingIndegree.get(node.id) === 0).map((node) => node.id);
  const processed = new Set();

  while (queue.length) {
    const id = queue.shift();
    processed.add(id);
    for (const next of outgoing.get(id)) {
      rank.set(next, Math.max(rank.get(next), rank.get(id) + 1));
      remainingIndegree.set(next, remainingIndegree.get(next) - 1);
      if (remainingIndegree.get(next) === 0) queue.push(next);
    }
  }

  // Cycles: seed unprocessed nodes after their processed predecessors, then relax gently.
  const unprocessed = nodes.filter((node) => !processed.has(node.id));
  if (unprocessed.length) {
    for (const node of unprocessed) {
      let startRank = 0;
      for (const edge of validEdges) {
        if (edge.target === node.id && processed.has(edge.source)) {
          startRank = Math.max(startRank, rank.get(edge.source) + 1);
        }
      }
      rank.set(node.id, startRank);
    }

    for (let iteration = 0; iteration < unprocessed.length; iteration += 1) {
      let changed = false;
      for (const edge of validEdges) {
        if (processed.has(edge.source) && processed.has(edge.target)) continue;
        const candidate = Math.min(rank.get(edge.source) + 1, nodes.length);
        if (candidate > rank.get(edge.target)) {
          rank.set(edge.target, candidate);
          changed = true;
        }
      }
      if (!changed) break;
    }
  }

  const maxRank = Math.max(...rank.values());
  const layers = Array.from({ length: maxRank + 1 }, () => []);
  const inputOrder = new Map(nodes.map((node, index) => [node.id, index]));
  nodes.forEach((node) => layers[rank.get(node.id)].push(node));

  // Order each layer by the average position of its predecessors to reduce edge crossings.
  for (let layerIndex = 1; layerIndex < layers.length; layerIndex += 1) {
    const previousPositions = new Map(layers[layerIndex - 1].map((node, index) => [node.id, index]));
    const score = (node) => {
      const positions = validEdges
        .filter((edge) => edge.target === node.id && previousPositions.has(edge.source))
        .map((edge) => previousPositions.get(edge.source));
      if (!positions.length) return inputOrder.get(node.id);
      return positions.reduce((sum, position) => sum + position, 0) / positions.length;
    };
    layers[layerIndex].sort((a, b) => score(a) - score(b) || inputOrder.get(a.id) - inputOrder.get(b.id));
  }

  // For horizontal mind maps, split children of the center node across left and right sides.
  const sideMap = new Map();
  if (horizontal) {
    for (let layerIndex = 0; layerIndex < layers.length; layerIndex += 1) {
      for (const node of layers[layerIndex]) {
        if (sideMap.has(node.id)) continue;
        const parents = validEdges.filter((edge) => edge.target === node.id).map((edge) => edge.source);
        if (parents.length === 0) {
          sideMap.set(node.id, 0);
        } else {
          const parent = parents[0];
          const parentSide = sideMap.get(parent) ?? 0;
          if (parentSide === 0) {
            const siblings = validEdges.filter((edge) => edge.source === parent).map((edge) => edge.target);
            const siblingIndex = siblings.indexOf(node.id);
            sideMap.set(node.id, siblingIndex % 2 === 0 ? 1 : -1);
          } else {
            sideMap.set(node.id, parentSide);
          }
        }
      }
    }
  }

  const positions = new Map();
  if (horizontal) {
    layers.forEach((layer, layerIndex) => {
      const groups = new Map();
      for (const node of layer) {
        const side = sideMap.get(node.id) ?? 0;
        if (!groups.has(side)) groups.set(side, []);
        groups.get(side).push(node);
      }
      for (const [side, groupNodes] of groups) {
        const count = groupNodes.length;
        groupNodes.forEach((node, index) => {
          const offset = index - (count - 1) / 2;
          const depth = layerIndex === 0 ? 0 : layerIndex;
          const x = side === 0 ? 0 : side * depth * (NODE_WIDTH + HORIZONTAL_GAP);
          const y = offset * (NODE_HEIGHT + VERTICAL_GAP);
          positions.set(node.id, { x: Math.round(x), y: Math.round(y) });
        });
      }
    });
  } else {
    layers.forEach((layer, layerIndex) => {
      const count = layer.length;
      layer.forEach((node, index) => {
        const offset = index - (count - 1) / 2;
        positions.set(node.id, {
          x: Math.round(offset * (NODE_WIDTH + HORIZONTAL_GAP)),
          y: Math.round(layerIndex * (NODE_HEIGHT + VERTICAL_GAP))
        });
      });
    });
  }

  return {
    nodes: nodes.map((node) => ({
      ...node,
      position: {
        x: Math.round(positions.get(node.id).x),
        y: Math.round(positions.get(node.id).y)
      }
    })),
    edges: edges || []
  };
}
