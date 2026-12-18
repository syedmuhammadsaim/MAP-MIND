import { useEffect, useState } from 'react';
import {
  Box,
  Flag,
  GitBranch,
  Lightbulb,
  Link2,
  Play,
  RotateCcw,
  StickyNote,
  Trash2
} from 'lucide-react';
import {
  CANONICAL_DIAGRAM_TYPES,
  DIAGRAM_TYPE_LABELS,
  MAX_DESCRIPTION_LENGTH,
  NODE_COLOR_DEFS,
  NODE_TYPE_DEFS
} from '../../utils/constants';

const TYPE_ICONS = {
  start: Play,
  process: Box,
  decision: GitBranch,
  end: Flag,
  idea: Lightbulb,
  note: StickyNote
};

export default function PropertiesPanel({
  nodes,
  edges,
  selectedNode,
  selectedEdge,
  diagramType,
  onDiagramTypeChange,
  description,
  onDescriptionChange,
  onUpdateNode,
  onDeleteNode,
  onUpdateEdgeLabel,
  onDeleteEdge
}) {
  const [labelDraft, setLabelDraft] = useState('');
  const [nodeDescriptionDraft, setNodeDescriptionDraft] = useState('');
  const [edgeLabelDraft, setEdgeLabelDraft] = useState('');

  const selectedNodeId = selectedNode?.id;
  const selectedNodeLabel = selectedNode?.data?.label ?? '';
  const selectedNodeDescription = selectedNode?.data?.description ?? '';
  const selectedEdgeId = selectedEdge?.id;
  const selectedEdgeLabel = selectedEdge?.data?.label ?? '';

  useEffect(() => {
    setLabelDraft(selectedNodeLabel);
    setNodeDescriptionDraft(selectedNodeDescription);
  }, [selectedNodeId, selectedNodeLabel, selectedNodeDescription]);

  useEffect(() => {
    setEdgeLabelDraft(selectedEdgeLabel);
  }, [selectedEdgeId, selectedEdgeLabel]);

  const commitNodeLabel = () => {
    if (!selectedNode) return;
    const next = labelDraft.replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!next) {
      setLabelDraft(selectedNodeLabel);
      return;
    }
    if (next !== selectedNodeLabel) onUpdateNode(selectedNode.id, { label: next });
  };

  const commitNodeDescription = () => {
    if (!selectedNode) return;
    const next = nodeDescriptionDraft.replace(/\s+/g, ' ').trim().slice(0, 240);
    if (next !== selectedNodeDescription) onUpdateNode(selectedNode.id, { description: next });
  };

  const commitEdgeLabel = () => {
    if (!selectedEdge) return;
    const next = edgeLabelDraft.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (next !== selectedEdgeLabel) onUpdateEdgeLabel(selectedEdge.id, next);
  };

  if (selectedNode) {
    return (
      <div className="panel-section properties-panel">
        <div className="properties-heading">
          <span className="eyebrow">Selected node</span>
          <span className={`type-pill type-pill--${selectedNode.data?.type || 'process'}`}>
            {NODE_TYPE_DEFS.find((item) => item.value === selectedNode.data?.type)?.label || 'Process'}
          </span>
        </div>

        <label className="field">
          <span className="field-label">Node text</span>
          <input
            className="text-input"
            value={labelDraft}
            maxLength={160}
            onChange={(event) => setLabelDraft(event.target.value)}
            onBlur={commitNodeLabel}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
              if (event.key === 'Escape') {
                setLabelDraft(selectedNodeLabel);
                event.currentTarget.blur();
              }
            }}
          />
        </label>

        <label className="field">
          <span className="field-label">Short description <em>optional</em></span>
          <textarea
            className="text-input text-area"
            rows={2}
            value={nodeDescriptionDraft}
            maxLength={240}
            placeholder="Add a sentence of context"
            onChange={(event) => setNodeDescriptionDraft(event.target.value)}
            onBlur={commitNodeDescription}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setNodeDescriptionDraft(selectedNodeDescription);
                event.currentTarget.blur();
              }
            }}
          />
        </label>

        <div className="field">
          <span className="field-label">Node type</span>
          <div className="type-grid">
            {NODE_TYPE_DEFS.map((definition) => {
              const Icon = TYPE_ICONS[definition.value] || Box;
              const active = selectedNode.data?.type === definition.value;
              return (
                <button
                  key={definition.value}
                  type="button"
                  className={`type-option ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onUpdateNode(selectedNode.id, { type: definition.value })}
                >
                  <Icon size={14} />
                  {definition.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <span className="field-label">Color</span>
          <div className="color-row">
            <button
              type="button"
              className={`color-auto ${!selectedNode.data?.color ? 'is-active' : ''}`}
              aria-pressed={!selectedNode.data?.color}
              aria-label="Use automatic color"
              title="Automatic color"
              onClick={() => onUpdateNode(selectedNode.id, { color: '' })}
            >
              <RotateCcw size={14} />
            </button>
            {NODE_COLOR_DEFS.map((color) => {
              const active = selectedNode.data?.color === color.value;
              return (
                <button
                  key={color.value}
                  type="button"
                  className={`color-swatch ${active ? 'is-active' : ''}`}
                  style={{ '--swatch': color.accent, '--swatch-soft': color.soft }}
                  aria-label={`${color.label} color`}
                  aria-pressed={active}
                  title={color.label}
                  onClick={() => onUpdateNode(selectedNode.id, { color: color.value })}
                />
              );
            })}
          </div>
          <p className="field-hint">Automatic uses a color that fits the node type.</p>
        </div>

        <button type="button" className="btn btn-danger-ghost btn-full" onClick={() => onDeleteNode(selectedNode.id)}>
          <Trash2 size={16} />
          Delete node
        </button>
      </div>
    );
  }

  if (selectedEdge) {
    const source = nodes.find((node) => node.id === selectedEdge.source);
    const target = nodes.find((node) => node.id === selectedEdge.target);

    return (
      <div className="panel-section properties-panel">
        <div className="properties-heading">
          <span className="eyebrow">Selected connection</span>
          <span className="type-pill type-pill--edge">
            <Link2 size={12} />
            Connection
          </span>
        </div>

        <div className="edge-summary">
          <span>{source?.data?.label || 'Source'}</span>
          <span className="edge-summary-arrow">→</span>
          <span>{target?.data?.label || 'Target'}</span>
        </div>

        <label className="field">
          <span className="field-label">Connection label <em>optional</em></span>
          <input
            className="text-input"
            value={edgeLabelDraft}
            maxLength={80}
            placeholder="For example: Yes, No, Approved"
            onChange={(event) => setEdgeLabelDraft(event.target.value)}
            onBlur={commitEdgeLabel}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
              if (event.key === 'Escape') {
                setEdgeLabelDraft(selectedEdgeLabel);
                event.currentTarget.blur();
              }
            }}
          />
          <p className="field-hint">Labels help most on branches from a decision node.</p>
        </label>

        <button type="button" className="btn btn-danger-ghost btn-full" onClick={() => onDeleteEdge(selectedEdge.id)}>
          <Trash2 size={16} />
          Delete connection
        </button>
      </div>
    );
  }

  return (
    <div className="panel-section properties-panel">
      <div className="properties-heading">
        <span className="eyebrow">Diagram properties</span>
      </div>

      <label className="field">
        <span className="field-label">Diagram type</span>
        <select
          className="text-input select-input"
          value={diagramType}
          onChange={(event) => onDiagramTypeChange(event.target.value)}
        >
          {CANONICAL_DIAGRAM_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <p className="field-hint">
          {CANONICAL_DIAGRAM_TYPES.find((type) => type.value === diagramType)?.description}
        </p>
      </label>

      <label className="field">
        <span className="field-label">Description <em>optional</em></span>
        <textarea
          className="text-input text-area"
          rows={4}
          value={description}
          maxLength={MAX_DESCRIPTION_LENGTH}
          placeholder="What is this diagram for? This helps you find it later."
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </label>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{nodes.length}</span>
          <span className="stat-label">Nodes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{edges.length}</span>
          <span className="stat-label">Connections</span>
        </div>
      </div>

      <div className="properties-empty-note">
        <p>Select a node or a connection on the canvas to edit its details here.</p>
        {nodes.length > 0 && (
          <p className="field-hint">
            Current type: {DIAGRAM_TYPE_LABELS[diagramType] || 'Flowchart'}. Use Auto-arrange after changing the type.
          </p>
        )}
      </div>
    </div>
  );
}
