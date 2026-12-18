import { LayoutTemplate, PanelLeft, Redo2, Save, Sparkles, Undo2 } from 'lucide-react';
import Brand from '../Brand';
import Spinner from '../ui/Spinner';

export default function WorkspaceToolbar({
  title,
  onTitleChange,
  isNew,
  dirty,
  saving,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onArrange,
  onSave,
  onOpenSidebar,
  onOpenAssistant
}) {
  const statusText = saving ? 'Saving…' : dirty ? (isNew ? 'Not saved yet' : 'Unsaved changes') : 'All changes saved';

  return (
    <header className="workspace-toolbar">
      <div className="toolbar-left">
        <button type="button" className="icon-btn toolbar-menu-btn" onClick={onOpenSidebar} aria-label="Open tools">
          <PanelLeft size={19} />
        </button>
        <Brand to="/" className="workspace-brand" />
        <span className="toolbar-divider" aria-hidden="true" />
        <input
          className="toolbar-title"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          maxLength={160}
          placeholder="Untitled diagram"
          aria-label="Diagram title"
        />
      </div>

      <div className="toolbar-center">
        <button
          type="button"
          className="icon-btn"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          <Undo2 size={18} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
        >
          <Redo2 size={18} />
        </button>
        <span className="toolbar-divider toolbar-divider--center" aria-hidden="true" />
        <button
          type="button"
          className="toolbar-text-btn"
          onClick={onArrange}
          title="Automatically arrange the diagram"
        >
          <LayoutTemplate size={17} />
          <span>Arrange</span>
        </button>
      </div>

      <div className="toolbar-right">
        <span className={`save-state ${dirty ? 'save-state--dirty' : ''}`}>
          <span className="save-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </span>
        <button
          type="button"
          className="icon-btn toolbar-assistant-btn"
          onClick={onOpenAssistant}
          aria-label="Open AI assistant"
          title="AI assistant"
        >
          <Sparkles size={18} />
        </button>
        <button type="button" className="btn btn-primary btn-sm toolbar-save" onClick={onSave} disabled={saving}>
          {saving ? <Spinner size={15} className="spinner--light" /> : <Save size={16} />}
          <span>{saving ? 'Saving…' : 'Save'}</span>
        </button>
      </div>
    </header>
  );
}
