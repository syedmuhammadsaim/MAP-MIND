import { MarkerType } from '@xyflow/react';
import {
  DIAGRAM_TYPE_LABELS,
  NODE_COLOR_VALUES,
  NODE_TYPE_MAP,
  NODE_TYPE_VALUES
} from './constants';

export const EDGE_COLOR = '#64748b';

let idCounter = 0;

export function makeId(prefix = 'id') {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

function clampText(value, maxLength) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function normalizeColor(value) {
  return NODE_COLOR_VALUES.includes(value) ? value : '';
}

export function normalizeNodeType(value, diagramType = 'flowchart') {
  if (NODE_TYPE_VALUES.includes(value)) return value;
  return diagramType === 'mindmap' ? 'idea' : 'process';
}

export function createFlowEdge(source, target, label = '', id = makeId('e')) {
  return {
    id,
    source,
    target,
    type: 'floating',
    data: { label: label || '' },
    markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: EDGE_COLOR }
  };
}

export function createFlowNode(type = 'process', position = { x: 0, y: 0 }, label) {
  const definition = NODE_TYPE_MAP[type] || NODE_TYPE_MAP.process;
  return {
    id: makeId('n'),
    type: 'diagramNode',
    position: { x: position.x, y: position.y },
    data: {
      label: label || definition.defaultLabel,
      description: '',
      type: definition.value,
      color: ''
    }
  };
}

export function toFlowNodes(nodes = []) {
  const usedIds = new Set();
  return (Array.isArray(nodes) ? nodes : []).slice(0, 200).map((node, index) => {
    let id = clampText(node?.id, 64) || `n${index + 1}`;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${clampText(node?.id, 64) || `n${index + 1}`}-${suffix++}`;
    }
    usedIds.add(id);

    const type = normalizeNodeType(node?.type);
    const x = Number(node?.position?.x);
    const y = Number(node?.position?.y);

    return {
      id,
      type: 'diagramNode',
      position: {
        x: Number.isFinite(x) ? x : (index % 4) * 260,
        y: Number.isFinite(y) ? y : Math.floor(index / 4) * 150
      },
      data: {
        label: clampText(node?.label, 160) || `Step ${index + 1}`,
        description: clampText(node?.description, 240),
        type,
        color: normalizeColor(node?.color)
      }
    };
  });
}

export function toFlowEdges(edges = []) {
  const usedIds = new Set();
  return (Array.isArray(edges) ? edges : []).slice(0, 500).map((edge, index) => {
    const baseId = clampText(edge?.id, 64) || `e${index + 1}`;
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedIds.add(id);

    const label = clampText(edge?.label ?? edge?.data?.label, 80);
    return createFlowEdge(String(edge?.source ?? ''), String(edge?.target ?? ''), label, id);
  });
}

export function toDiagramDto(nodes = [], edges = [], { title = 'Untitled diagram', diagramType = 'flowchart' } = {}) {
  return {
    title: clampText(title, 160) || 'Untitled diagram',
    diagramType: DIAGRAM_TYPE_LABELS[diagramType] ? diagramType : 'flowchart',
    nodes: (nodes || []).map((node) => ({
      id: String(node.id),
      label: clampText(node.data?.label, 160) || 'Untitled step',
      description: clampText(node.data?.description, 240) || null,
      type: normalizeNodeType(node.data?.type),
      color: normalizeColor(node.data?.color) || null,
      position: {
        x: Math.round(Number(node.position?.x) || 0),
        y: Math.round(Number(node.position?.y) || 0)
      }
    })),
    edges: (edges || []).map((edge, index) => {
      const label = clampText(edge.data?.label ?? edge.label, 80);
      return {
        id: String(edge.id || `e${index + 1}`),
        source: String(edge.source),
        target: String(edge.target),
        label: label || null
      };
    })
  };
}

/**
 * Client-side safety net for diagrams from AI, SQL Server, or an imported JSON file.
 * The API already validates these payloads; this keeps the editor resilient even if
 * a malformed diagram reaches it.
 */
export function normalizeDiagramPayload(raw, fallbackType = 'flowchart') {
  const source = raw && typeof raw === 'object' ? raw : {};
  const diagramType = DIAGRAM_TYPE_LABELS[source.diagramType] && source.diagramType !== 'auto'
    ? source.diagramType
    : (DIAGRAM_TYPE_LABELS[fallbackType] && fallbackType !== 'auto' ? fallbackType : 'flowchart');

  const rawNodes = Array.isArray(source.nodes) ? source.nodes.slice(0, 200) : [];
  const nodes = [];
  const idMap = new Map();

  rawNodes.forEach((node, index) => {
    if (!node || typeof node !== 'object') return;
    const rawId = clampText(node.id, 64) || `n${index + 1}`;
    let id = rawId;
    let suffix = 2;
    while (idMap.has(id.toLowerCase())) {
      id = `${rawId}-${suffix++}`;
    }
    if (!idMap.has(rawId.toLowerCase())) idMap.set(rawId.toLowerCase(), id);

    const x = Number(node.position?.x);
    const y = Number(node.position?.y);
    const label = clampText(node.label, 160) || `Step ${nodes.length + 1}`;

    nodes.push({
      id,
      label,
      description: clampText(node.description, 240),
      type: normalizeNodeType(node.type, diagramType),
      color: normalizeColor(node.color),
      position: {
        x: Number.isFinite(x) ? Math.max(-50000, Math.min(50000, x)) : (nodes.length % 4) * 260,
        y: Number.isFinite(y) ? Math.max(-50000, Math.min(50000, y)) : Math.floor(nodes.length / 4) * 150
      }
    });
  });

  const rawEdges = Array.isArray(source.edges) ? source.edges.slice(0, 500) : [];
  const usedEdgeIds = new Set();
  const seen = new Set();
  const edges = [];

  rawEdges.forEach((edge, index) => {
    if (!edge || typeof edge !== 'object') return;
    const sourceId = idMap.get(clampText(edge.source, 64).toLowerCase());
    const targetId = idMap.get(clampText(edge.target, 64).toLowerCase());
    if (!sourceId || !targetId || sourceId === targetId) return;

    const label = clampText(edge.label, 80);
    const pairKey = `${sourceId}\u001f${targetId}\u001f${label}`;
    if (seen.has(pairKey)) return;
    seen.add(pairKey);

    const baseId = clampText(edge.id, 64) || `e${edges.length + 1}`;
    let id = baseId;
    let suffix = 2;
    while (usedEdgeIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedEdgeIds.add(id);

    edges.push({ id, source: sourceId, target: targetId, label });
  });

  if (edges.length === 0 && nodes.length > 1) {
    for (let i = 0; i < nodes.length - 1; i += 1) {
      let id = `e${i + 1}`;
      let suffix = 2;
      while (usedEdgeIds.has(id)) id = `e${i + 1}-${suffix++}`;
      usedEdgeIds.add(id);
      edges.push({ id, source: nodes[i].id, target: nodes[i + 1].id, label: '' });
    }
  }

  return {
    title: clampText(source.title, 160) || 'Untitled diagram',
    diagramType,
    nodes,
    edges
  };
}

export function getDiagramStats(nodes = [], edges = []) {
  return { nodes: nodes?.length || 0, edges: edges?.length || 0 };
}

export function getDiagramSignature({ title, description = '', diagramType, nodes, edges }) {
  const dto = toDiagramDto(nodes, edges, { title, diagramType });
  return JSON.stringify({ ...dto, description: clampText(description, 1000) });
}

export function slugifyFilename(value) {
  const slug = String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'mapmind-diagram';
}
