import { useContext, useEffect, useRef, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Box, Flag, GitBranch, Lightbulb, Play, StickyNote } from 'lucide-react';
import { resolveNodeColor } from '../../utils/constants';
import { DiagramEditorContext } from './DiagramEditorContext';

const TYPE_ICONS = {
  start: Play,
  process: Box,
  decision: GitBranch,
  end: Flag,
  idea: Lightbulb,
  note: StickyNote
};

export default function DiagramNode({ id, data, selected }) {
  const { updateNodeLabel } = useContext(DiagramEditorContext);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data?.label ?? '');
  const inputRef = useRef(null);

  const label = data?.label ?? '';
  const description = data?.description ?? '';
  const type = data?.type || 'process';
  const palette = resolveNodeColor(type, data?.color);
  const Icon = TYPE_ICONS[type] || Box;

  useEffect(() => {
    if (!editing) setDraft(label);
  }, [label, editing]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commitEdit = () => {
    const next = draft.replace(/\s+/g, ' ').trim().slice(0, 160);
    setEditing(false);
    if (!next && label) {
      setDraft(label);
      return;
    }
    if (next && next !== label) {
      updateNodeLabel?.(id, next);
    }
    if (!next) setDraft(label);
  };

  return (
    <div
      className={`diagram-node diagram-node--${type} ${selected ? 'is-selected' : ''}`}
      style={{
        '--node-bg': palette.bg,
        '--node-border': palette.border,
        '--node-text': palette.text,
        '--node-accent': palette.accent,
        '--node-soft': palette.soft
      }}
    >
      <Handle type="source" position={Position.Top} id="top" className="diagram-handle" />
      <Handle type="source" position={Position.Right} id="right" className="diagram-handle" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="diagram-handle" />
      <Handle type="source" position={Position.Left} id="left" className="diagram-handle" />

      <div className="diagram-node__icon" aria-hidden="true">
        <Icon size={15} strokeWidth={2.3} />
      </div>

      <div className="diagram-node__body">
        {editing ? (
          <input
            ref={inputRef}
            className="diagram-node__input nodrag nopan"
            value={draft}
            maxLength={160}
            aria-label="Node text"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitEdit}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.blur();
              } else if (event.key === 'Escape') {
                event.preventDefault();
                setDraft(label);
                setEditing(false);
              }
            }}
          />
        ) : (
          <div
            className="diagram-node__label"
            title="Double-click to edit"
            onDoubleClick={(event) => {
              event.stopPropagation();
              setEditing(true);
            }}
          >
            {label || 'Untitled step'}
          </div>
        )}
        {!editing && description && <div className="diagram-node__description">{description}</div>}
      </div>
    </div>
  );
}
