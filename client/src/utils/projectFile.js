import { MAX_TITLE_LENGTH, DIAGRAM_TYPE_LABELS } from './constants';
import { normalizeDiagramPayload, slugifyFilename } from './diagram';
import { downloadBlob } from './exportDiagram';

export function buildProjectExport({ title, description = '', diagramType, diagram }) {
  return {
    format: 'mapmind-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    project: {
      title,
      description,
      diagramType,
      diagram
    }
  };
}

export function downloadProjectJson(project) {
  const payload = buildProjectExport(project);
  const filename = `${slugifyFilename(project.title)}.mapmind.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, filename);
}

export function parseProjectFile(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON. Choose a MAP-MIND project export.');
  }

  const project = parsed?.format === 'mapmind-project' && parsed.project ? parsed.project : parsed;
  const diagramSource = project?.diagram ?? (Array.isArray(project?.nodes) ? project : null);

  if (!diagramSource || !Array.isArray(diagramSource.nodes)) {
    throw new Error('This JSON file does not contain a MAP-MIND diagram.');
  }

  const requestedType = project.diagramType ?? diagramSource.diagramType ?? 'flowchart';
  const diagram = normalizeDiagramPayload(
    {
      ...diagramSource,
      title: project.title ?? diagramSource.title,
      diagramType: requestedType
    },
    DIAGRAM_TYPE_LABELS[requestedType] ? requestedType : 'flowchart'
  );

  return {
    title: String(project.title ?? diagram.title ?? 'Imported diagram').trim().slice(0, MAX_TITLE_LENGTH) || 'Imported diagram',
    description: String(project.description ?? '').trim().slice(0, 1000),
    diagramType: diagram.diagramType,
    diagram
  };
}
