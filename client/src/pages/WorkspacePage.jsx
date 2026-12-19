import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow
} from '@xyflow/react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  X
} from 'lucide-react';
import Brand from '../components/Brand';
import { useSeo } from '../hooks/useSeo';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../components/ToastProvider';
import { DiagramEditorContext } from '../components/workspace/DiagramEditorContext';
import DiagramNode from '../components/workspace/DiagramNode';
import FloatingEdge from '../components/workspace/FloatingEdge';
import WorkspaceToolbar from '../components/workspace/WorkspaceToolbar';
import LeftSidebar from '../components/workspace/LeftSidebar';
import AssistantPanel from '../components/workspace/AssistantPanel';
import PropertiesPanel from '../components/workspace/PropertiesPanel';
import ExportPanel from '../components/workspace/ExportPanel';
import { useDiagramHistory } from '../hooks/useDiagramHistory';
import { explainDiagram, generateDiagram, getHealth, improveDiagram } from '../services/aiService';
import { createProject, getProject, updateProject } from '../services/projectService';
import { DIAGRAM_TYPE_LABELS, resolveNodeColor } from '../utils/constants';
import {
  createFlowEdge,
  createFlowNode,
  getDiagramSignature,
  normalizeDiagramPayload,
  toDiagramDto,
  toFlowEdges,
  toFlowNodes
} from '../utils/diagram';
import { exportDiagram } from '../utils/exportDiagram';
import { layoutDiagram } from '../utils/layout';
import { downloadProjectJson } from '../utils/projectFile';

const PENDING_KEY = 'mapmind.pendingGeneration';
const WELCOME_MESSAGE = 'Hi! I am your diagram assistant. Ask me to explain this diagram or describe a change. I will show you a preview before anything is applied.';

const nodeTypes = { diagramNode: DiagramNode };
const edgeTypes = { floating: FloatingEdge };

const PANEL_TABS = [
  { id: 'assistant', label: 'Assistant', icon: Sparkles },
  { id: 'properties', label: 'Properties', icon: SlidersHorizontal },
  { id: 'export', label: 'Export', icon: Download }
];

function WorkspaceInner() {
  useSeo({
    title: 'Diagram Workspace — MAP-MIND',
    description:
      'Create and edit diagrams with AI in the MAP-MIND workspace. Add nodes, connect ideas, refine with the assistant and export as PNG, SVG or PDF.',
    path: '/workspace'
  });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const reactFlow = useReactFlow();
  const projectId = searchParams.get('project');

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    beginTransaction,
    endTransaction,
    undo,
    redo,
    reset,
    commit,
    canUndo,
    canRedo
  } = useDiagramHistory([], []);

  const [title, setTitle] = useState('Untitled diagram');
  const [description, setDescription] = useState('');
  const [diagramType, setDiagramType] = useState('flowchart');
  const [savedSignature, setSavedSignature] = useState('');
  const [loadingProject, setLoadingProject] = useState(Boolean(projectId));
  const [loadError, setLoadError] = useState('');
  const [loadNonce, setLoadNonce] = useState(0);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState('assistant');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [fitToken, setFitToken] = useState(0);

  const [messages, setMessages] = useState([{ id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE }]);
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantError, setAssistantError] = useState('');
  const [proposal, setProposal] = useState(null);
  const [health, setHealth] = useState(null);
  const [exporting, setExporting] = useState('');

  const canvasRef = useRef(null);
  const loadedProjectIdRef = useRef(null);
  const messageIdRef = useRef(1);
  const lastActionRef = useRef(null);
  const saveRef = useRef(null);

  const createMessage = useCallback((role, text) => {
    messageIdRef.current += 1;
    return { id: `m-${Date.now().toString(36)}-${messageIdRef.current}`, role, text };
  }, []);

  const selectedNode = useMemo(() => nodes.find((node) => node.selected), [nodes]);
  const selectedEdge = useMemo(() => edges.find((edge) => edge.selected), [edges]);
  const currentDto = useMemo(
    () => toDiagramDto(nodes, edges, { title, diagramType }),
    [nodes, edges, title, diagramType]
  );
  const currentSignature = useMemo(
    () => getDiagramSignature({ title, description, diagramType, nodes, edges }),
    [title, description, diagramType, nodes, edges]
  );
  const dirty = currentSignature !== savedSignature;
  const currentStats = useMemo(() => ({ nodes: nodes.length, edges: edges.length }), [nodes.length, edges.length]);

  // Server health tells us whether Gemini is configured, so the UI can explain failures up front.
  useEffect(() => {
    let active = true;
    getHealth()
      .then((result) => {
        if (active) setHealth(result);
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load a saved project, consume a freshly generated diagram, or start a blank canvas.
  useEffect(() => {
    if (projectId && loadedProjectIdRef.current === projectId) return undefined;

    let active = true;

    const initialize = async () => {
      if (projectId) {
        setLoadingProject(true);
        setLoadError('');
        setAssistantError('');
        setProposal(null);

        try {
          const project = await getProject(projectId);
          if (!active) return;

          const normalized = normalizeDiagramPayload(
            { ...project.diagram, title: project.title, diagramType: project.diagramType },
            project.diagramType
          );
          const flowNodes = toFlowNodes(normalized.nodes);
          const flowEdges = toFlowEdges(normalized.edges);

          reset({ nodes: flowNodes, edges: flowEdges });
          setTitle(project.title);
          setDescription(project.description || '');
          setDiagramType(project.diagramType);
          setSavedSignature(
            getDiagramSignature({
              title: project.title,
              description: project.description || '',
              diagramType: project.diagramType,
              nodes: flowNodes,
              edges: flowEdges
            })
          );
          loadedProjectIdRef.current = project.id;
          setMessages([
            createMessage(
              'assistant',
              flowNodes.length
                ? `Loaded "${project.title}". Ask me to explain it or tell me what to change.`
                : 'This project is a blank canvas. Describe an idea to generate a diagram, or add nodes from the tools.'
            )
          ]);
          setFitToken((value) => value + 1);
        } catch (error) {
          if (!active) return;
          setLoadError(error.message || 'Could not load this project.');
        } finally {
          if (active) setLoadingProject(false);
        }
        return;
      }

      let pending = null;
      try {
        const raw = window.sessionStorage.getItem(PENDING_KEY);
        if (raw) {
          pending = JSON.parse(raw);
          window.sessionStorage.removeItem(PENDING_KEY);
        }
      } catch {
        try {
          window.sessionStorage.removeItem(PENDING_KEY);
        } catch {
          // Storage may be unavailable in private browsing. A blank canvas still works.
        }
      }

      if (!active) return;

      loadedProjectIdRef.current = null;

      if (pending?.diagram) {
        const normalized = normalizeDiagramPayload(pending.diagram, pending.diagram?.diagramType);
        const laidOut = layoutDiagram(toFlowNodes(normalized.nodes), toFlowEdges(normalized.edges), normalized.diagramType);

        reset(laidOut);
        setTitle(normalized.title);
        setDescription(typeof pending.summary === 'string' ? pending.summary.trim().slice(0, 1000) : '');
        setDiagramType(normalized.diagramType);
        setSavedSignature('');
        setMessages([
          createMessage(
            'assistant',
            `${pending.summary ? `${pending.summary} ` : ''}Ask me to explain it or tell me what to change.`
          )
        ]);
        setFitToken((value) => value + 1);
        toast.success('Diagram generated. Review it, then save it to My Projects.');
      } else {
        reset({ nodes: [], edges: [] });
        setTitle('Untitled diagram');
        setDescription('');
        setDiagramType('flowchart');
        setSavedSignature('');
        setMessages([{ id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE }]);
      }
      setLoadingProject(false);
    };

    initialize();
    return () => {
      active = false;
    };
  }, [projectId, loadNonce, reset, createMessage, toast]);

  // Fit the view once nodes have been laid out and measured.
  useEffect(() => {
    if (!fitToken) return undefined;
    const timer = window.setTimeout(() => {
      reactFlow.fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [fitToken, reactFlow]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Ctrl/Cmd+S saves. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z undo and redo outside text fields.
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const typing = target instanceof HTMLElement && (
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      );
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      if (mod && key === 's') {
        event.preventDefault();
        saveRef.current?.();
        return;
      }
      if (typing) return;

      if (mod && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (mod && key === 'y') {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  const closeMobilePanels = useCallback(() => {
    setSidebarOpen(false);
    setPanelOpen(false);
  }, []);

  const handleConnect = useCallback((connection) => {
    const source = connection?.source;
    const target = connection?.target;
    if (!source || !target || source === target) return;

    const duplicate = edges.some(
      (edge) => edge.source === source && edge.target === target && !(edge.data?.label || '').trim()
    );
    if (duplicate) {
      toast.info('These nodes are already connected.');
      return;
    }

    commit({ nodes, edges: [...edges, createFlowEdge(source, target)] });
  }, [nodes, edges, commit, toast]);

  const handleAddNode = useCallback((type) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    let position = {
      x: 80 + (nodes.length % 5) * 28,
      y: 80 + (nodes.length % 5) * 24
    };

    if (bounds && bounds.width > 0 && bounds.height > 0) {
      const center = reactFlow.screenToFlowPosition({
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2
      });
      position = {
        x: center.x - 104 + (nodes.length % 5) * 18,
        y: center.y - 38 + (nodes.length % 5) * 16
      };
    }

    const newNode = createFlowNode(type, position);
    const nextNodes = nodes.map((node) => (node.selected ? { ...node, selected: false } : node));
    commit({ nodes: [...nextNodes, { ...newNode, selected: true }], edges });
    setActiveTab('properties');
    setSidebarOpen(false);
  }, [nodes, edges, reactFlow, commit]);

  const handleUpdateNode = useCallback((id, patch) => {
    commit({
      nodes: nodes.map((node) => (node.id === id ? { ...node, data: { ...node.data, ...patch } } : node)),
      edges
    });
  }, [nodes, edges, commit]);

  const handleUpdateNodeLabel = useCallback((id, label) => {
    commit({
      nodes: nodes.map((node) => (node.id === id ? { ...node, data: { ...node.data, label } } : node)),
      edges
    });
  }, [nodes, edges, commit]);

  const editorActions = useMemo(
    () => ({ updateNodeLabel: handleUpdateNodeLabel }),
    [handleUpdateNodeLabel]
  );

  const handleDeleteNode = useCallback((id) => {
    commit({
      nodes: nodes.filter((node) => node.id !== id),
      edges: edges.filter((edge) => edge.source !== id && edge.target !== id)
    });
  }, [nodes, edges, commit]);

  const handleUpdateEdgeLabel = useCallback((id, label) => {
    commit({
      nodes,
      edges: edges.map((edge) => (edge.id === id ? { ...edge, data: { ...edge.data, label } } : edge))
    });
  }, [nodes, edges, commit]);

  const handleDeleteEdge = useCallback((id) => {
    commit({ nodes, edges: edges.filter((edge) => edge.id !== id) });
  }, [nodes, edges, commit]);

  const handleAutoLayout = useCallback(() => {
    if (!nodes.length) {
      toast.info('Add a node before arranging the diagram.');
      return;
    }
    commit(layoutDiagram(nodes, edges, diagramType));
    window.setTimeout(() => {
      reactFlow.fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 });
    }, 90);
    toast.success('Diagram arranged.');
  }, [nodes, edges, diagramType, commit, reactFlow, toast]);

  const handleFitView = useCallback(() => {
    if (!nodes.length) {
      toast.info('Add a node or generate a diagram first.');
      return;
    }
    reactFlow.fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 });
    setSidebarOpen(false);
  }, [nodes.length, reactFlow, toast]);

  const handleSave = useCallback(async () => {
    if (saving) return;

    const cleanTitle = title.replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!cleanTitle) {
      toast.error('Add a title before saving.');
      setActiveTab('properties');
      setPanelOpen(true);
      return;
    }

    const payload = {
      title: cleanTitle,
      description: description.trim().slice(0, 1000),
      diagramType,
      diagram: toDiagramDto(nodes, edges, { title: cleanTitle, diagramType })
    };

    setSaving(true);
    try {
      const saved = projectId
        ? await updateProject(projectId, payload)
        : await createProject(payload);

      setTitle(saved.title);
      setDescription(saved.description || '');
      setDiagramType(saved.diagramType);
      setSavedSignature(
        getDiagramSignature({
          title: saved.title,
          description: saved.description || '',
          diagramType: saved.diagramType,
          nodes,
          edges
        })
      );

      if (!projectId) {
        loadedProjectIdRef.current = saved.id;
        navigate(`/workspace?project=${saved.id}`, { replace: true });
        toast.success('Project saved to My Projects.');
      } else {
        toast.success('Project saved.');
      }
    } catch (error) {
      toast.error(error.message || 'Could not save the project. Try again.');
    } finally {
      setSaving(false);
    }
  }, [saving, title, description, diagramType, nodes, edges, projectId, navigate, toast]);

  saveRef.current = handleSave;

  const handleAssistantAction = useCallback(async (action, { appendUser = true } = {}) => {
    if (!action || assistantBusy || proposal) return;

    lastActionRef.current = action;
    setAssistantBusy(true);
    setAssistantError('');
    if (appendUser) {
      setMessages((current) => [...current, createMessage('user', action.userText)]);
    }

    try {
      if (action.type === 'generate') {
        const result = await generateDiagram({ prompt: action.prompt, diagramType: 'auto' });
        const normalized = normalizeDiagramPayload(result.diagram, result.diagram?.diagramType);
        const laidOut = layoutDiagram(toFlowNodes(normalized.nodes), toFlowEdges(normalized.edges), normalized.diagramType);
        const summary = typeof result.summary === 'string' ? result.summary.trim().slice(0, 1000) : '';

        commit(laidOut);
        setTitle(normalized.title);
        setDiagramType(normalized.diagramType);
        setDescription(summary);
        setProposal(null);
        setFitToken((value) => value + 1);
        setMessages((current) => [
          ...current,
          createMessage(
            'assistant',
            summary
              ? `${summary} Review it on the canvas, or tell me what to change.`
              : `I created "${normalized.title}". Review it on the canvas, or tell me what to change.`
          )
        ]);
        toast.success('Diagram generated.');
        return;
      }

      if (action.type === 'explain') {
        const result = await explainDiagram({ diagram: currentDto, question: action.question || '' });
        setMessages((current) => [...current, createMessage('assistant', result.explanation)]);
        return;
      }

      const result = await improveDiagram({ instruction: action.instruction, diagram: currentDto });
      const normalized = normalizeDiagramPayload(result.diagram, result.diagram?.diagramType || diagramType);
      const summary = typeof result.summary === 'string' && result.summary.trim()
        ? result.summary.trim()
        : 'MAP-MIND prepared an updated version of your diagram.';

      setProposal({ diagram: normalized, summary, instruction: action.instruction });
      setMessages((current) => [
        ...current,
        createMessage('assistant', `${summary} Review the proposed changes below, then apply or discard them.`)
      ]);
    } catch (error) {
      setAssistantError(error.message || 'The assistant could not complete that request. Try again.');
    } finally {
      setAssistantBusy(false);
    }
  }, [assistantBusy, proposal, currentDto, diagramType, commit, createMessage, toast]);

  const handleAssistantSend = useCallback((text) => {
    const prompt = text.trim();
    if (!prompt || assistantBusy || proposal) return;

    if (nodes.length === 0) {
      handleAssistantAction({ type: 'generate', prompt, userText: prompt });
      return;
    }

    const asksForExplanation = /^(explain|describe|summari[sz]e|walk me through|tell me about|what does|how does)\b/i.test(prompt)
      || /\bexplain (this|the) diagram\b/i.test(prompt);

    if (asksForExplanation) {
      handleAssistantAction({ type: 'explain', question: prompt, userText: prompt });
    } else {
      handleAssistantAction({ type: 'improve', instruction: prompt, userText: prompt });
    }
  }, [assistantBusy, proposal, nodes.length, handleAssistantAction]);

  const handleQuickAction = useCallback((action) => {
    handleAssistantAction(action);
  }, [handleAssistantAction]);

  const handleRetry = useCallback(() => {
    if (lastActionRef.current) {
      handleAssistantAction(lastActionRef.current, { appendUser: false });
    }
  }, [handleAssistantAction]);

  const handleApplyProposal = useCallback(() => {
    if (!proposal) return;
    const proposed = proposal.diagram;
    const laidOut = layoutDiagram(
      toFlowNodes(proposed.nodes),
      toFlowEdges(proposed.edges),
      proposed.diagramType
    );

    commit(laidOut);
    setDiagramType(proposed.diagramType);
    setProposal(null);
    setFitToken((value) => value + 1);
    setMessages((current) => [
      ...current,
      createMessage('assistant', 'Applied. The updated diagram is on the canvas. Use Undo (Ctrl+Z) if you want to go back.')
    ]);
    toast.success('AI changes applied. Undo is available if you change your mind.');
  }, [proposal, commit, createMessage, toast]);

  const handleDiscardProposal = useCallback(() => {
    if (!proposal) return;
    setProposal(null);
    setMessages((current) => [
      ...current,
      createMessage('assistant', 'No changes were applied. Tell me what you would like to do differently.')
    ]);
  }, [proposal, createMessage]);

  const handleExport = useCallback(async (format) => {
    if (!nodes.length) {
      toast.info('Add at least one node before exporting.');
      return;
    }
    setExporting(format);
    try {
      await exportDiagram(format, {
        nodes,
        edges,
        title: title.trim() || 'Untitled diagram',
        diagramType
      });
      toast.success(`${format.toUpperCase()} exported.`);
    } catch (error) {
      toast.error(error.message || `Could not export ${format.toUpperCase()}. Try again.`);
    } finally {
      setExporting('');
    }
  }, [nodes, edges, title, diagramType, toast]);

  const handleExportJson = useCallback(() => {
    downloadProjectJson({
      title: title.trim() || 'Untitled diagram',
      description: description.trim(),
      diagramType,
      diagram: currentDto
    });
    toast.success('Project JSON exported.');
  }, [title, description, diagramType, currentDto, toast]);

  const openPanel = (tab) => {
    setActiveTab(tab);
    setPanelOpen(true);
  };

  if (loadingProject) {
    return (
      <div className="workspace-state">
        <Brand />
        <div className="workspace-state-card">
          <Spinner size={28} />
          <h1>Loading your diagram…</h1>
          <p>Fetching the project from your guest workspace.</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="workspace-state">
        <Brand />
        <div className="workspace-state-card workspace-state-card--error">
          <span className="workspace-state-icon">
            <AlertTriangle size={24} />
          </span>
          <h1>We could not open this project</h1>
          <p>{loadError}</p>
          <div className="workspace-state-actions">
            <Link to="/projects" className="btn btn-secondary">
              <ArrowLeft size={16} />
              Back to projects
            </Link>
            <button type="button" className="btn btn-primary" onClick={() => setLoadNonce((value) => value + 1)}>
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace">
      <WorkspaceToolbar
        title={title}
        onTitleChange={setTitle}
        isNew={!projectId}
        dirty={dirty}
        saving={saving}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onArrange={handleAutoLayout}
        onSave={handleSave}
        onOpenSidebar={() => setSidebarOpen(true)}
        onOpenAssistant={() => openPanel('assistant')}
      />

      <div className="workspace-body">
        <LeftSidebar
          open={sidebarOpen}
          onAddNode={handleAddNode}
          onAutoLayout={handleAutoLayout}
          onFitView={handleFitView}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="workspace-canvas" ref={canvasRef}>
          <DiagramEditorContext.Provider value={editorActions}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={handleConnect}
              onNodeDragStart={beginTransaction}
              onNodeDragStop={endTransaction}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              connectionMode={ConnectionMode.Loose}
              connectionRadius={28}
              connectionLineStyle={{ stroke: '#10b981', strokeWidth: 2.2 }}
              deleteKeyCode={['Backspace', 'Delete']}
              fitView
              fitViewOptions={{ padding: 0.25, maxZoom: 1.05 }}
              minZoom={0.2}
              maxZoom={2}
              proOptions={{ hideAttribution: true }}
              className="workspace-flow"
            >
              <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} color="#d4d4d8" />
              <Controls showInteractive={false} position="bottom-left" className="flow-controls" />
              <MiniMap
                pannable
                zoomable
                position="bottom-right"
                className="workspace-minimap"
                maskColor="rgba(250, 250, 250, 0.74)"
                nodeColor={(node) => resolveNodeColor(node.data?.type, node.data?.color).accent}
                nodeStrokeColor="#ffffff"
                nodeStrokeWidth={2}
              />
            </ReactFlow>
          </DiagramEditorContext.Provider>

          {nodes.length === 0 && (
            <div className="canvas-empty">
              <span className="canvas-empty-icon">
                <Sparkles size={22} />
              </span>
              <h2>Start with an idea</h2>
              <p>Describe what you want to map in the assistant, or add a node from the tools.</p>
              <div className="canvas-empty-actions">
                <button type="button" className="btn btn-primary" onClick={() => openPanel('assistant')}>
                  <Sparkles size={16} />
                  Open AI assistant
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => handleAddNode('process')}>
                  <Plus size={16} />
                  Add first node
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          className={`workspace-backdrop ${sidebarOpen || panelOpen ? 'is-visible' : ''}`}
          onClick={closeMobilePanels}
          aria-hidden="true"
        />

        <aside className={`workspace-panel ${panelOpen ? 'is-open' : ''}`} aria-label="Diagram panel">
          <div className="panel-tabs" role="tablist" aria-label="Workspace panels">
            {PANEL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`panel-tab ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            <button type="button" className="icon-btn panel-close" onClick={() => setPanelOpen(false)} aria-label="Close panel">
              <X size={18} />
            </button>
          </div>

          <div className="panel-body">
            {activeTab === 'assistant' && (
              <AssistantPanel
                messages={messages}
                busy={assistantBusy}
                error={assistantError}
                proposal={proposal}
                hasProposal={Boolean(proposal)}
                currentStats={currentStats}
                currentDiagramType={diagramType}
                nodesCount={nodes.length}
                aiConfigured={health ? health.aiConfigured : null}
                onSend={handleAssistantSend}
                onQuickAction={handleQuickAction}
                onApplyProposal={handleApplyProposal}
                onDiscardProposal={handleDiscardProposal}
                onRetry={handleRetry}
              />
            )}

            {activeTab === 'properties' && (
              <PropertiesPanel
                nodes={nodes}
                edges={edges}
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                diagramType={diagramType}
                onDiagramTypeChange={setDiagramType}
                description={description}
                onDescriptionChange={setDescription}
                onUpdateNode={handleUpdateNode}
                onDeleteNode={handleDeleteNode}
                onUpdateEdgeLabel={handleUpdateEdgeLabel}
                onDeleteEdge={handleDeleteEdge}
              />
            )}

            {activeTab === 'export' && (
              <ExportPanel
                nodeCount={nodes.length}
                exporting={exporting}
                onExport={handleExport}
                onExportJson={handleExportJson}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <ReactFlowProvider>
      <WorkspaceInner />
    </ReactFlowProvider>
  );
}
