import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Layers,
  Lock,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow
} from 'lucide-react';

const PRINCIPLES = [
  {
    icon: Target,
    title: 'Built for the first draft',
    text: 'The hardest part of a diagram is starting. MAP-MIND turns a plain sentence into a structured draft in seconds.'
  },
  {
    icon: Compass,
    title: 'You stay in control',
    text: 'AI is an assistant, not an autopilot. Every change is shown for review before it touches your canvas.'
  },
  {
    icon: BookOpen,
    title: 'Simple enough for everyone',
    text: 'Students, teachers, founders and engineers can all use the same focused workspace without learning a complex tool.'
  }
];

const SAFEGUARDS = [
  {
    icon: Lock,
    title: 'Your connection stays private',
    text: 'Access details are never sent to your browser. All AI requests are handled privately on our side.'
  },
  {
    icon: ShieldCheck,
    title: 'Checked before it reaches the canvas',
    text: 'Every node, connection, type and size is checked. Broken connections are removed before they appear on your canvas.'
  },
  {
    icon: Layers,
    title: 'Your guest workspace is separate',
    text: 'Each browser gets its own private workspace, so your saved diagrams stay separate from other guests.'
  }
];

export default function AboutPage() {
  useSeo({
    title: 'About MAP-MIND — AI Visual Planning Workspace',
    description:
      'Learn how MAP-MIND turns plain text into structured diagrams. See the six diagram types, the review-first AI assistant and the private guest workspace.',
    path: '/about'
  });

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero-inner">
          <span className="eyebrow">About MAP-MIND</span>
          <h1>A clearer way to think in diagrams.</h1>
          <p>
            MAP-MIND is an AI-powered visual planning platform. It turns ordinary text into
            structured diagrams that you can edit, improve and share. The goal is simple: remove
            the blank-canvas problem so you can spend your time on the idea, not the boxes and lines.
          </p>
          <div className="about-hero-actions">
            <Link to="/" className="btn btn-primary">
              Try the generator
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/workspace" className="btn btn-secondary">
              Open the workspace
            </Link>
          </div>
        </div>
      </section>

      <section className="section about-purpose">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Why it exists</span>
            <h2>Ideas are easier to understand when you can see them.</h2>
            <p>
              Processes, lesson plans and project workflows often live in long paragraphs. A visual
              plan shows the order, the branches and the gaps at a glance. MAP-MIND makes that first
              visual draft fast, then gives you a real editor and an assistant to shape it.
            </p>
          </div>

          <div className="about-principles">
            {PRINCIPLES.map((principle) => {
              const Icon = principle.icon;
              return (
                <article key={principle.title} className="about-card">
                  <span className="feature-icon">
                    <Icon size={20} />
                  </span>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section about-workflow-section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">What you can build</span>
            <h2>Six diagram types, one focused workspace.</h2>
          </div>

          <div className="about-types">
            {[
              { icon: Workflow, label: 'Flowcharts', text: 'Map a step-by-step path with clear decision branches.' },
              { icon: Sparkles, label: 'Mind maps', text: 'Grow a central idea into organized branches.' },
              { icon: Layers, label: 'Process diagrams', text: 'Document a repeatable workflow from start to end.' },
              { icon: Compass, label: 'Decision trees', text: 'Compare conditions, options and outcomes.' },
              { icon: BookOpen, label: 'Study plans', text: 'Turn a topic into a practical learning path.' },
              { icon: MousePointer2, label: 'Project workflows', text: 'Plan phases, tasks and milestones that a team can follow.' }
            ].map((type) => {
              const Icon = type.icon;
              return (
                <div key={type.label} className="about-type">
                  <span className="about-type-icon">
                    <Icon size={17} />
                  </span>
                  <div>
                    <strong>{type.label}</strong>
                    <p>{type.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section about-safety-section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Security and reliability</span>
            <h2>Guardrails are part of the design.</h2>
          </div>
          <div className="safety-grid">
            {SAFEGUARDS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="about-card about-card--compact">
                  <span className="feature-icon">
                    <Icon size={19} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section about-cta-section">
        <div className="container">
          <div className="about-cta">
            <div>
              <span className="eyebrow eyebrow--light">Try it with your own idea</span>
              <h2>Describe it once. See it clearly.</h2>
            </div>
            <Link to="/" className="btn btn-primary btn-lg">
              Start mapping
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
