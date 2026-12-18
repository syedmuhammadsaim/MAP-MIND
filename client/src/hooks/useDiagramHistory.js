import { useCallback, useReducer, useRef, useState } from 'react';

const MAX_HISTORY = 60;

function collectChanges(changes) {
  if (!changes) return [];
  if (Array.isArray(changes)) return changes;
  if (typeof changes.toArray === 'function') return changes.toArray();
  return [];
}

function applyChanges(changes, items) {
  if (!changes) return items;
  if (typeof changes.applyTo === 'function') return changes.applyTo(items);
  return items;
}

/**
 * Editor state with undo/redo. Live updates (selection, measuring and node dragging)
 * are not recorded as separate history steps. Structural edits and drag starts are.
 */
export function useDiagramHistory(initialNodes = [], initialEdges = []) {
  const [present, setPresent] = useState({ nodes: initialNodes, edges: initialEdges });
  const presentRef = useRef(present);
  presentRef.current = present;

  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const transactionRef = useRef(null);
  const [, forceRender] = useReducer((value) => value + 1, 0);

  const setPresentState = useCallback((next) => {
    presentRef.current = next;
    setPresent(next);
    forceRender();
  }, []);

  const commit = useCallback((next) => {
    const current = presentRef.current;
    if (next.nodes === current.nodes && next.edges === current.edges) return;

    pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), current];
    futureRef.current = [];
    transactionRef.current = null;
    setPresentState(next);
  }, [setPresentState]);

  const updateLive = useCallback((next) => {
    const current = presentRef.current;
    if (next.nodes === current.nodes && next.edges === current.edges) return;
    presentRef.current = next;
    setPresent(next);
  }, []);

  const beginTransaction = useCallback(() => {
    if (transactionRef.current) return;
    const current = presentRef.current;
    transactionRef.current = current;
    pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), current];
    futureRef.current = [];
    forceRender();
  }, []);

  const endTransaction = useCallback(() => {
    if (!transactionRef.current) return;
    const start = transactionRef.current;
    transactionRef.current = null;
    // A drag that did not move anything should not create an empty undo step.
    if (start === presentRef.current) {
      pastRef.current = pastRef.current.slice(0, -1);
    }
    forceRender();
  }, []);

  const onNodesChange = useCallback((changes) => {
    const list = collectChanges(changes);
    if (!list.length) return;

    const current = presentRef.current;
    const nextNodes = applyChanges(changes, current.nodes);

    const removedIds = new Set(list.filter((change) => change.type === 'remove').map((change) => change.id));
    if (removedIds.size) {
      const nextEdges = current.edges.filter((edge) => !removedIds.has(edge.source) && !removedIds.has(edge.target));
      commit({ nodes: nextNodes, edges: nextEdges });
      return;
    }

    const structural = list.some((change) => change.type === 'add' || change.type === 'replace');
    if (structural) {
      commit({ nodes: nextNodes, edges: current.edges });
    } else {
      updateLive({ nodes: nextNodes, edges: current.edges });
    }
  }, [commit, updateLive]);

  const onEdgesChange = useCallback((changes) => {
    const list = collectChanges(changes);
    if (!list.length) return;

    const current = presentRef.current;
    const nextEdges = applyChanges(changes, current.edges);
    const currentEdgeIds = new Set(current.edges.map((edge) => edge.id));
    const removedExisting = list.some((change) => change.type === 'remove' && currentEdgeIds.has(change.id));
    const structural = list.some((change) => change.type === 'add' || change.type === 'replace');

    if (removedExisting || structural) {
      commit({ nodes: current.nodes, edges: nextEdges });
    } else {
      updateLive({ nodes: current.nodes, edges: nextEdges });
    }
  }, [commit, updateLive]);

  const undo = useCallback(() => {
    if (!pastRef.current.length) return;
    transactionRef.current = null;
    const previous = pastRef.current[pastRef.current.length - 1];
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [presentRef.current, ...futureRef.current].slice(0, MAX_HISTORY);
    setPresentState(previous);
  }, [setPresentState]);

  const redo = useCallback(() => {
    if (!futureRef.current.length) return;
    transactionRef.current = null;
    const next = futureRef.current[0];
    futureRef.current = futureRef.current.slice(1);
    pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), presentRef.current];
    setPresentState(next);
  }, [setPresentState]);

  const reset = useCallback((next) => {
    pastRef.current = [];
    futureRef.current = [];
    transactionRef.current = null;
    setPresentState(next);
  }, [setPresentState]);

  return {
    nodes: present.nodes,
    edges: present.edges,
    onNodesChange,
    onEdgesChange,
    beginTransaction,
    endTransaction,
    undo,
    redo,
    reset,
    commit,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0
  };
}
