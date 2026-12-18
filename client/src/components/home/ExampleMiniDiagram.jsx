const TONES = {
  emerald: { bg: '#ecfdf5', border: '#6ee7b7', text: '#065f46', accent: '#059669' },
  neutral: { bg: '#ffffff', border: '#d4d4d8', text: '#27272a', accent: '#71717a' },
  amber: { bg: '#fffbeb', border: '#fcd34d', text: '#78350f', accent: '#d97706' },
  violet: { bg: '#f5f3ff', border: '#c4b5fd', text: '#4c1d95', accent: '#7c3aed' },
  teal: { bg: '#f0fdfa', border: '#5eead4', text: '#134e4a', accent: '#0d9488' }
};

const PREVIEWS = {
  flowchart: {
    nodes: [
      { x: 130, y: 12, w: 100, h: 28, label: 'Start', tone: 'emerald' },
      { x: 102, y: 64, w: 156, h: 36, label: 'Choose products', tone: 'neutral' },
      { x: 122, y: 124, w: 116, h: 32, label: 'In stock?', tone: 'amber' },
      { x: 112, y: 180, w: 136, h: 28, label: 'Order confirmed', tone: 'emerald' }
    ],
    edges: [
      { d: 'M180 40 L180 62' },
      { d: 'M180 100 L180 122' },
      { d: 'M180 156 L180 178', label: { x: 194, y: 171, text: 'Yes' } }
    ]
  },
  mindmap: {
    nodes: [
      { x: 112, y: 92, w: 136, h: 38, label: 'Community garden', tone: 'emerald' },
      { x: 16, y: 22, w: 98, h: 30, label: 'Plants', tone: 'teal' },
      { x: 16, y: 168, w: 98, h: 30, label: 'Volunteers', tone: 'violet' },
      { x: 252, y: 22, w: 94, h: 30, label: 'Budget', tone: 'amber' },
      { x: 252, y: 168, w: 94, h: 30, label: 'Events', tone: 'neutral' }
    ],
    edges: [
      { d: 'M132 104 C 108 104, 112 40, 114 37' },
      { d: 'M140 130 C 112 140, 112 180, 114 183' },
      { d: 'M226 104 C 244 104, 238 40, 252 37' },
      { d: 'M226 118 C 246 118, 238 180, 252 183' }
    ]
  },
  study: {
    nodes: [
      { x: 18, y: 24, w: 116, h: 38, label: 'Week 1 · Basics', tone: 'emerald' },
      { x: 122, y: 94, w: 116, h: 38, label: 'Week 2 · The DOM', tone: 'teal' },
      { x: 226, y: 164, w: 116, h: 38, label: 'Week 3 · Projects', tone: 'violet' },
      { x: 226, y: 30, w: 116, h: 34, label: 'Practice daily', tone: 'amber' }
    ],
    edges: [
      { d: 'M134 58 C 160 58, 148 104, 178 108' },
      { d: 'M238 128 C 266 128, 256 168, 282 178' },
      { d: 'M282 68 C 282 84, 282 76, 282 92' }
    ]
  }
};

export default function ExampleMiniDiagram({ variant = 'flowchart' }) {
  const preview = PREVIEWS[variant] || PREVIEWS.flowchart;

  return (
    <svg
      viewBox="0 0 360 224"
      className="example-mini-diagram"
      role="img"
      aria-label={`${variant} example preview`}
    >
      <defs>
        <marker id={`mini-arrow-${variant}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
        </marker>
      </defs>

      {preview.edges.map((edge, index) => (
        <g key={`edge-${index}`}>
          <path
            d={edge.d}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeLinecap="round"
            markerEnd={`url(#mini-arrow-${variant})`}
          />
          {edge.label && (
            <text
              x={edge.label.x}
              y={edge.label.y}
              fontFamily="Manrope, sans-serif"
              fontSize="8.5"
              fontWeight="700"
              fill="#71717a"
            >
              {edge.label.text}
            </text>
          )}
        </g>
      ))}

      {preview.nodes.map((node, index) => {
        const tone = TONES[node.tone] || TONES.neutral;
        return (
          <g key={`node-${index}`}>
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx={node.h > 32 ? 11 : 14}
              fill={tone.bg}
              stroke={tone.border}
              strokeWidth="1.3"
            />
            <rect x={node.x + 1} y={node.y + 8} width="3" height={node.h - 16} rx="1.5" fill={tone.accent} />
            <text
              x={node.x + node.w / 2 + 2}
              y={node.y + node.h / 2 + 3.5}
              textAnchor="middle"
              fontFamily="Manrope, sans-serif"
              fontSize="10.5"
              fontWeight="700"
              fill={tone.text}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
