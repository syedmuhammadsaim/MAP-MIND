import { apiRequest } from './apiClient';

const AI_TIMEOUT_MS = 90000;

export function generateDiagram({ prompt, diagramType = 'auto' }, options = {}) {
  return apiRequest('/ai/generate', {
    method: 'POST',
    body: { prompt, diagramType: diagramType || 'auto' },
    timeoutMs: AI_TIMEOUT_MS,
    ...options
  });
}

export function improveDiagram({ instruction, diagram }, options = {}) {
  return apiRequest('/ai/improve', {
    method: 'POST',
    body: { instruction, diagram },
    timeoutMs: AI_TIMEOUT_MS,
    ...options
  });
}

export function explainDiagram({ diagram, question = '' }, options = {}) {
  return apiRequest('/ai/explain', {
    method: 'POST',
    body: { diagram, question },
    timeoutMs: AI_TIMEOUT_MS,
    ...options
  });
}

export function getHealth(options = {}) {
  return apiRequest('/health', { timeoutMs: 6000, ...options });
}
