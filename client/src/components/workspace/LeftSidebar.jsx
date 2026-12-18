import { Box, Flag, GitBranch, LayoutTemplate, Lightbulb, Maximize2, Play, Plus, StickyNote, X } from 'lucide-react';
import { NODE_TYPE_DEFS } from '../../utils/constants';

const TYPE_ICONS = {
  start: Play,
  process: Box,
  decision: GitBranch,
  end: Flag,
  idea: Lightbulb,
  note: StickyNote
};

export default function LeftSidebar({ open, onAddNode, onAutoLayout, onFitView, onClose }) {
  return (
    <aside className={`workspace-sidebar ${open ? 'is-open' : ''}`} aria-label="Diagram tools">
      <div className="sidebar-head">
        <span className="sidebar-eyebrow">Tools</span>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close tools">
          <X size={18} />
        </button>
      </div>

      <section className="sidebar-section">
        <h3>Add a node</h3>
        <p className="sidebar-help">Click a type to add it to the center of the canvas.</p>
        <div className="node-palette">
          {NODE_TYPE_DEFS.map((definition) => {
            const Icon = TYPE_ICONS[definition.value] || Box;
            return (
              <button
                key={definition.value}
                type="button"
                className={`node-palette-btn node-palette-btn--${definition.value}`}
                onClick={() => onAddNode(definition.value)}
                title={definition.hint}
              >
                <span className="node-palette-icon">
                  <Icon size={15} />
                </span>
                <span className="node-palette-label">{definition.label}</span>
                <Plus size={14} className="node-palette-plus" />
              </button>
            );
          })}
        </div>
      </section>

      <section className="sidebar-section">
        <h3>Arrange</h3>
        <div className="sidebar-actions">
          <button type="button" className="tool-row" onClick={onAutoLayout}>
            <LayoutTemplate size={17} />
            <span>
              <strong>Auto-arrange</strong>
              <small>Tidy nodes into clean layers</small>
            </span>
          </button>
          <button type="button" className="tool-row" onClick={onFitView}>
            <Maximize2 size={17} />
            <span>
              <strong>Fit to screen</strong>
              <small>Bring the whole diagram into view</small>
            </span>
          </button>
        </div>
      </section>

      <section className="sidebar-section sidebar-tips">
        <h3>Quick tips</h3>
        <ul>
          <li>Double-click a node to edit its text.</li>
          <li>Drag from a dot on a node to connect it to another node.</li>
          <li>Select a node or connection, then press Delete to remove it.</li>
          <li>Use Ctrl + Z to undo and Ctrl + S to save.</li>
        </ul>
      </section>

      <div className="sidebar-foot">
        <span className="sidebar-guest-dot" aria-hidden="true" />
        Guest workspace saved in this browser
      </div>
    </aside>
  );
}
