export const DIAGRAM_TYPES = [
  {
    value: 'auto',
    label: 'Auto-detect',
    description: 'Let AI choose the best format for your idea.',
    example: 'Create a visual plan for launching a small online store.'
  },
  {
    value: 'flowchart',
    label: 'Flowchart',
    description: 'Step-by-step paths with clear decisions.',
    example: 'Create a flowchart for an online shopping process.'
  },
  {
    value: 'mindmap',
    label: 'Mind Map',
    description: 'Branches of ideas around one central topic.',
    example: 'Create a mind map for planning a community garden.'
  },
  {
    value: 'process',
    label: 'Process Diagram',
    description: 'A repeatable sequence from start to finish.',
    example: 'Create a process diagram for onboarding a new employee.'
  },
  {
    value: 'decision',
    label: 'Decision Tree',
    description: 'Compare options, conditions and outcomes.',
    example: 'Create a decision tree for choosing a project management tool.'
  },
  {
    value: 'study',
    label: 'Study Plan',
    description: 'Break a topic into a clear learning path.',
    example: 'Create a 6-week study plan for learning public speaking basics.'
  },
  {
    value: 'project',
    label: 'Project Workflow',
    description: 'Plan phases, tasks and milestones.',
    example: 'Create a project workflow for building a mobile app MVP.'
  }
];

export const DIAGRAM_TYPE_VALUES = DIAGRAM_TYPES.map((type) => type.value);
export const CANONICAL_DIAGRAM_TYPES = DIAGRAM_TYPES.filter((type) => type.value !== 'auto');
export const DIAGRAM_TYPE_LABELS = Object.fromEntries(DIAGRAM_TYPES.map((type) => [type.value, type.label]));
export const DIAGRAM_TYPE_EXAMPLES = Object.fromEntries(DIAGRAM_TYPES.map((type) => [type.value, type.example]));

export const MAX_PROMPT_LENGTH = 1200;
export const MAX_INSTRUCTION_LENGTH = 800;
export const MAX_TITLE_LENGTH = 160;
export const MAX_DESCRIPTION_LENGTH = 1000;

export const NODE_TYPE_DEFS = [
  {
    value: 'start',
    label: 'Start',
    hint: 'Where the flow begins',
    defaultColor: 'emerald',
    defaultLabel: 'Start'
  },
  {
    value: 'process',
    label: 'Process',
    hint: 'An action or step',
    defaultColor: 'charcoal',
    defaultLabel: 'New step'
  },
  {
    value: 'decision',
    label: 'Decision',
    hint: 'A question with branches',
    defaultColor: 'amber',
    defaultLabel: 'Decision?'
  },
  {
    value: 'end',
    label: 'End',
    hint: 'The final outcome',
    defaultColor: 'charcoal',
    defaultLabel: 'End'
  },
  {
    value: 'idea',
    label: 'Idea',
    hint: 'A concept or topic',
    defaultColor: 'emerald',
    defaultLabel: 'New idea'
  },
  {
    value: 'note',
    label: 'Note',
    hint: 'Extra context or detail',
    defaultColor: 'violet',
    defaultLabel: 'Note'
  }
];

export const NODE_TYPE_MAP = Object.fromEntries(NODE_TYPE_DEFS.map((definition) => [definition.value, definition]));
export const NODE_TYPE_VALUES = NODE_TYPE_DEFS.map((definition) => definition.value);

export const NODE_COLOR_DEFS = [
  { value: 'emerald', label: 'Emerald', bg: '#ecfdf5', border: '#a7f3d0', text: '#064e3b', accent: '#059669', soft: '#d1fae5' },
  { value: 'charcoal', label: 'Charcoal', bg: '#f4f4f5', border: '#d4d4d8', text: '#18181b', accent: '#3f3f46', soft: '#e4e4e7' },
  { value: 'amber', label: 'Amber', bg: '#fffbeb', border: '#fde68a', text: '#78350f', accent: '#d97706', soft: '#fef3c7' },
  { value: 'rose', label: 'Rose', bg: '#fff1f2', border: '#fecdd3', text: '#881337', accent: '#e11d48', soft: '#ffe4e6' },
  { value: 'violet', label: 'Violet', bg: '#f5f3ff', border: '#ddd6fe', text: '#4c1d95', accent: '#7c3aed', soft: '#ede9fe' },
  { value: 'teal', label: 'Teal', bg: '#f0fdfa', border: '#99f6e4', text: '#134e4a', accent: '#0d9488', soft: '#ccfbf1' }
];

export const NODE_COLOR_MAP = Object.fromEntries(NODE_COLOR_DEFS.map((color) => [color.value, color]));
export const NODE_COLOR_VALUES = NODE_COLOR_DEFS.map((color) => color.value);

export function resolveNodeColor(type, color) {
  if (color && NODE_COLOR_MAP[color]) return NODE_COLOR_MAP[color];
  const definition = NODE_TYPE_MAP[type] || NODE_TYPE_MAP.process;
  return NODE_COLOR_MAP[definition.defaultColor] || NODE_COLOR_DEFS[0];
}
