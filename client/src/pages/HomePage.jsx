import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Download,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Layers,
  ListTree,
  MessageCircleQuestion,
  MousePointer2,
  Network,
  ShieldCheck,
  Sparkles,
  Wand2,
  Workflow
} from 'lucide-react';
import ExampleMiniDiagram from '../components/home/ExampleMiniDiagram';
import { useSeo } from '../hooks/useSeo';
import Spinner from '../components/ui/Spinner';
import { generateDiagram, getHealth } from '../services/aiService';
import {
  DIAGRAM_TYPE_EXAMPLES,
  DIAGRAM_TYPES,
  MAX_PROMPT_LENGTH
} from '../utils/constants';
import { normalizeDiagramPayload } from '../utils/diagram';

const PENDING_KEY = 'mapmind.pendingGeneration';

const TYPE_ICONS = {
  auto: Sparkles,
  flowchart: Workflow,
  mindmap: Network,
  process: ListTree,
  decision: GitBranch,
  study: GraduationCap,
  project: FolderKanban
};

const EXAMPLES = [
  {
    type: 'flowchart',
    title: 'Online shopping flow',
    blurb: 'From product search to order confirmation, with decisions along the way.',
    displayType: 'Flowchart'
  },
  {
    type: 'mindmap',
    title: 'Community garden plan',
    blurb: 'Turn one shared goal into clear branches of people, plants and budget.',
    displayType: 'Mind Map'
  },
  {
    type: 'study',
    title: 'Learn public speaking in 6 weeks',
    blurb: 'Split a big topic into weekly milestones that are easy to follow.',
    displayType: 'Study Plan'
  }
];

const STEPS = [
  {
    number: '01',
    icon: Wand2,
    title: 'Describe your idea',
    text: 'Write a sentence or two in plain language. Pick a diagram type or let AI choose the best one.'
  },
  {
    number: '02',
    icon: Sparkles,
    title: 'AI builds the first draft',
    text: 'MAP-MIND finds the key steps, connects them and places them on a clean canvas.'
  },
  {
    number: '03',
    icon: MessageCircleQuestion,
    title: 'Refine, save and share',
    text: 'Edit nodes, ask the assistant for changes, save to your workspace and export in one click.'
  }
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI that understands ideas',
    text: 'Describe a process, lesson or plan. MAP-MIND turns it into structured nodes and connections.'
  },
  {
    icon: MousePointer2,
    title: 'An editor that stays out of your way',
    text: 'Drag nodes, edit text, draw connections, change colors and undo anything.'
  },
  {
    icon: MessageCircleQuestion,
    title: 'An assistant that explains and improves',
    text: 'Ask for a plain-language walkthrough, missing steps or a simpler structure. Review every change first.'
  },
  {
    icon: Download,
    title: 'Export anywhere',
    text: 'Download a crisp PNG, an editable SVG or a PDF that keeps your layout and connections.'
  },
  {
    icon: Layers,
    title: 'Projects in one place',
    text: 'Save, search, rename and duplicate diagrams. Import or export project files any time.'
  },
  {
    icon: ShieldCheck,
    title: 'No sign-up required',
    text: 'Start in a private guest workspace. Your diagrams are tied to this browser, not an account.'
  }
];

const TYPE_VALUES = DIAGRAM_TYPES.map((type) => type.value);

export default function HomePage() {
  useSeo({
    title: 'MAP-MIND — Turn Ideas Into Visual Plans with AI',
    description:
      'MAP-MIND turns ideas, processes and study topics into editable visual diagrams with AI. Generate flowcharts, mind maps, decision trees and study plans, then edit, save and export as PNG, SVG or PDF.',
    path: '/'
  });
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [diagramType, setDiagramType] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiConfigured, setAiConfigured] = useState(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((result) => {
        if (active) setAiConfigured(result.aiConfigured);
      })
      .catch(() => {
        if (active) setAiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedType = TYPE_VALUES.includes(diagramType) ? diagramType : 'auto';
  const placeholder = DIAGRAM_TYPE_EXAMPLES[selectedType] || DIAGRAM_TYPE_EXAMPLES.auto;

  const handleGenerate = async (event) => {
    event?.preventDefault();
    if (loading) return;

    const text = prompt.replace(/\s+/g, ' ').trim();
    if (text.length < 3) {
      setError('Describe your idea in at least 3 characters so the AI has something to work with.');
      textareaRef.current?.focus();
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await generateDiagram({ prompt: text, diagramType: selectedType });
      const normalized = normalizeDiagramPayload(result.diagram, result.diagram?.diagramType);
      if (!normalized.nodes.length) {
        throw new Error('The AI returned an empty diagram. Try rephrasing your idea.');
      }

      window.sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({
          diagram: normalized,
          summary: result.summary || '',
          prompt: text,
          createdAt: Date.now()
        })
      );
      navigate('/workspace?new=1');
    } catch (requestError) {
      setError(requestError.message || 'Could not generate a diagram. Try again.');
      setLoading(false);
    }
  };

  const applyExample = (type) => {
    setDiagramType(type);
    setPrompt(DIAGRAM_TYPE_EXAMPLES[type] || DIAGRAM_TYPE_EXAMPLES.auto);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => textareaRef.current?.focus(), 380);
  };

  const focusComposer = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => textareaRef.current?.focus(), 380);
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-glow hero-glow--one" />
          <div className="hero-glow hero-glow--two" />
        </div>

        <div className="container hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" aria-hidden="true" />
            AI visual planning workspace
          </div>

          <h1>
            Turn ideas into <em>visual plans.</em>
          </h1>
          <p className="hero-lead">
            Describe a process, lesson or big idea in plain words. MAP-MIND draws a clear diagram
            you can edit, refine and share.
          </p>

          {aiConfigured === false && (
            <div className="config-notice" role="status">
              <AlertTriangle size={17} />
              <span>
                <strong>AI generation is not switched on yet.</strong> The editor, projects and exports still work.
              </span>
            </div>
          )}

          <form className="hero-composer" onSubmit={handleGenerate}>
            <div className="composer-top">
              <label htmlFor="idea-prompt" className="sr-only">
                Describe your idea
              </label>
              <textarea
                id="idea-prompt"
                ref={textareaRef}
                className="composer-input"
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                  if (error) setError('');
                }}
                onKeyDown={(event) => {
                  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                    event.preventDefault();
                    handleGenerate();
                  }
                }}
                rows={3}
                maxLength={MAX_PROMPT_LENGTH}
                placeholder={placeholder}
                disabled={loading}
              />
              <div className="composer-meta">
                <span>Plain words work best. Add details for a richer diagram.</span>
                <span>{prompt.length}/{MAX_PROMPT_LENGTH}</span>
              </div>
            </div>

            <div className="composer-bottom">
              <div className="type-picker" role="group" aria-label="Diagram type">
                <span className="type-picker-label">Diagram type</span>
                <div className="type-pills">
                  {DIAGRAM_TYPES.map((type) => {
                    const Icon = TYPE_ICONS[type.value] || Sparkles;
                    const active = selectedType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        className={`type-pill ${active ? 'is-active' : ''}`}
                        aria-pressed={active}
                        title={type.description}
                        onClick={() => setDiagramType(type.value)}
                        disabled={loading}
                      >
                        <Icon size={14} />
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className="btn btn-primary composer-submit" disabled={loading}>
                {loading ? <Spinner size={17} className="spinner--light" /> : <Sparkles size={17} />}
                {loading ? 'Building your diagram…' : 'Generate diagram'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </div>

            {loading && (
              <div className="composer-progress" role="status">
                <span className="composer-progress-bar" />
                <span>Reading your idea, choosing the structure and placing the nodes. This can take a few seconds.</span>
              </div>
            )}
          </form>

          {error && (
            <div className="composer-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button type="button" onClick={handleGenerate} disabled={loading}>
                Try again
              </button>
            </div>
          )}

          <p className="hero-note">
            No sign-up needed. Your work stays in this browser&apos;s guest workspace.
          </p>
        </div>
      </section>

      <section className="section examples-section" id="examples">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Example outcomes</span>
            <h2>See an idea take shape.</h2>
            <p>These are the kinds of diagrams MAP-MIND builds from a single sentence. Pick one to try it.</p>
          </div>

          <div className="example-grid">
            {EXAMPLES.map((example) => (
              <article key={example.type} className="example-card">
                <div className="example-canvas">
                  <ExampleMiniDiagram variant={example.type} />
                </div>
                <div className="example-body">
                  <span className="example-type">{example.displayType}</span>
                  <h3>{example.title}</h3>
                  <p>{example.blurb}</p>
                  <button type="button" className="text-link" onClick={() => applyExample(example.type)}>
                    Use this example
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section how-section" id="how-it-works">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">How it works</span>
            <h2>From a sentence to a plan in three steps.</h2>
            <p>No diagramming skills needed. You bring the idea. MAP-MIND handles the structure.</p>
          </div>

          <div className="steps-grid">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.number} className="step-card">
                  <div className="step-top">
                    <span className="step-number">{step.number}</span>
                    <span className="step-icon">
                      <Icon size={20} />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section features-section" id="features">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Everything you need</span>
            <h2>Think clearly. Share quickly.</h2>
            <p>A focused set of tools for turning rough thoughts into something other people understand.</p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="feature-card">
                  <span className="feature-icon">
                    <Icon size={20} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section home-cta-section">
        <div className="container">
          <div className="home-cta">
            <div className="home-cta-glow" aria-hidden="true" />
            <div className="home-cta-copy">
              <span className="eyebrow eyebrow--light">Ready when you are</span>
              <h2>Your next idea deserves a map.</h2>
              <p>Start with one sentence. Leave with a diagram you can edit, save and share.</p>
            </div>
            <div className="home-cta-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={focusComposer}>
                Start mapping
                <ArrowUpRight size={17} />
              </button>
              <Link to="/projects" className="btn btn-dark-outline btn-lg">
                View my projects
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
