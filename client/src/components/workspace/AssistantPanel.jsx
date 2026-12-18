import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Briefcase,
  Check,
  ListPlus,
  MessageCircleQuestion,
  Minimize2,
  Network,
  RefreshCw,
  Send,
  Sparkles,
  User,
  Workflow,
  X
} from 'lucide-react';
import { DIAGRAM_TYPE_LABELS, MAX_INSTRUCTION_LENGTH } from '../../utils/constants';

export const ASSISTANT_QUICK_ACTIONS = [
  {
    id: 'explain',
    label: 'Explain this diagram',
    icon: MessageCircleQuestion,
    action: { type: 'explain', question: '', userText: 'Explain this diagram.' }
  },
  {
    id: 'missing',
    label: 'Find missing steps',
    icon: ListPlus,
    action: {
      type: 'improve',
      instruction: 'Find missing steps or gaps in this diagram and add them. Keep the existing steps and their meaning.',
      userText: 'Find missing steps in this diagram.'
    }
  },
  {
    id: 'simplify',
    label: 'Simplify this process',
    icon: Minimize2,
    action: {
      type: 'improve',
      instruction: 'Simplify this diagram. Merge or remove unnecessary steps so the main path is easy to follow.',
      userText: 'Simplify this process.'
    }
  },
  {
    id: 'structure',
    label: 'Improve the structure',
    icon: Workflow,
    action: {
      type: 'improve',
      instruction: 'Improve the structure and flow of this diagram. Reorder or regroup steps where needed and add useful connections.',
      userText: 'Improve the structure of this diagram.'
    }
  },
  {
    id: 'professional',
    label: 'Make it more professional',
    icon: Briefcase,
    action: {
      type: 'improve',
      instruction: 'Make this diagram more professional. Use clear, consistent labels, suitable node types and a logical flow.',
      userText: 'Make this diagram more professional.'
    }
  },
  {
    id: 'mindmap',
    label: 'Convert to a mind map',
    icon: Network,
    action: {
      type: 'improve',
      instruction: 'Convert this diagram into a mind map with one central idea and clear branches. Use the mindmap diagram type and idea nodes.',
      userText: 'Convert this diagram into a mind map.'
    }
  }
];

export default function AssistantPanel({
  messages,
  busy,
  error,
  proposal,
  hasProposal,
  currentStats,
  currentDiagramType,
  nodesCount,
  aiConfigured,
  onSend,
  onQuickAction,
  onApplyProposal,
  onDiscardProposal,
  onRetry
}) {
  const [input, setInput] = useState('');
  const endRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages.length, busy, proposal, error]);

  const submit = (event) => {
    event?.preventDefault();
    const text = input.replace(/\s+/g, ' ').trim();
    if (!text || busy || hasProposal) return;
    setInput('');
    onSend(text);
  };

  const noDiagram = nodesCount === 0;
  const inputLocked = busy || hasProposal;

  return (
    <div className="assistant-panel">
      <div className="assistant-scroll">
        <div className="assistant-intro">
          <div className="assistant-intro-head">
            <span className="assistant-spark">
              <Sparkles size={16} />
            </span>
            <div>
              <h3>Diagram assistant</h3>
              <p>Ask about this diagram or describe a change. Nothing changes until you confirm.</p>
            </div>
          </div>
        </div>

        {aiConfigured === false && (
          <div className="assistant-warning" role="status">
            <AlertTriangle size={17} />
            <div>
              <strong>AI generation is not switched on yet.</strong>
              <p>The editor, projects and exports still work.</p>
            </div>
          </div>
        )}

        <div className="quick-actions">
          <span className="quick-actions-label">Quick actions</span>
          <div className="quick-actions-grid">
            {ASSISTANT_QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="quick-action"
                  onClick={() => onQuickAction(item.action)}
                  disabled={busy || noDiagram || hasProposal}
                  title={hasProposal ? 'Apply or discard the proposed changes first' : noDiagram ? 'Add or generate a diagram first' : item.label}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          {noDiagram && (
            <p className="quick-actions-hint">Generate a diagram or add a node first. Then the quick actions become available.</p>
          )}
        </div>

        <div className="chat-thread" aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`chat-message chat-message--${message.role}`}>
              <span className="chat-avatar" aria-hidden="true">
                {message.role === 'assistant' ? <Sparkles size={14} /> : <User size={14} />}
              </span>
              <div className="chat-bubble">{message.text}</div>
            </div>
          ))}

          {busy && (
            <div className="chat-message chat-message--assistant">
              <span className="chat-avatar" aria-hidden="true">
                <Sparkles size={14} />
              </span>
              <div className="chat-bubble chat-bubble--typing">
                <span className="typing-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Thinking through your diagram…</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="assistant-error" role="alert">
            <AlertCircle size={18} />
            <div className="assistant-error-text">
              <strong>That request did not complete.</strong>
              <p>{error}</p>
            </div>
            <button type="button" className="assistant-retry" onClick={onRetry} disabled={busy}>
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {proposal && (
          <div className="proposal-card" aria-label="Proposed diagram changes">
            <div className="proposal-head">
              <span className="proposal-badge">
                <Sparkles size={13} />
                Proposed changes
              </span>
              <button
                type="button"
                className="proposal-dismiss"
                onClick={onDiscardProposal}
                aria-label="Discard proposed changes"
                disabled={busy}
              >
                <X size={15} />
              </button>
            </div>
            <p className="proposal-summary">{proposal.summary}</p>
            <div className="proposal-stats">
              <span>{currentStats.nodes} → {proposal.diagram.nodes.length} nodes</span>
              <span>{currentStats.edges} → {proposal.diagram.edges.length} connections</span>
              {proposal.diagram.diagramType !== currentDiagramType && (
                <span>
                  {DIAGRAM_TYPE_LABELS[currentDiagramType]} → {DIAGRAM_TYPE_LABELS[proposal.diagram.diagramType]}
                </span>
              )}
            </div>
            <div className="proposal-actions">
              <button type="button" className="btn btn-primary btn-sm" onClick={onApplyProposal} disabled={busy}>
                <Check size={16} />
                Apply changes
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onDiscardProposal} disabled={busy}>
                Discard
              </button>
            </div>
            <p className="proposal-note">Your current diagram stays unchanged until you apply.</p>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form className="assistant-composer" onSubmit={submit}>
        <textarea
          ref={textareaRef}
          className="assistant-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          rows={2}
          maxLength={MAX_INSTRUCTION_LENGTH}
          disabled={inputLocked}
          placeholder={hasProposal ? 'Apply or discard the proposed changes first…' : noDiagram ? 'Describe an idea to generate a diagram…' : 'Ask for a change, or ask MAP-MIND to explain…'}
          aria-label="Message the diagram assistant"
        />
        <div className="assistant-composer-foot">
          <span>{hasProposal ? 'Review the proposal above' : noDiagram ? 'Enter to generate' : 'Enter to send · Shift + Enter for a new line'}</span>
          <button
            type="submit"
            className="assistant-send"
            disabled={inputLocked || !input.trim()}
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
