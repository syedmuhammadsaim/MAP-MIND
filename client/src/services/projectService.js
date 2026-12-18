import { apiRequest } from './apiClient';

export function listProjects(search = '', options = {}) {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return apiRequest(`/projects${query}`, options);
}

export function getProject(id, options = {}) {
  return apiRequest(`/projects/${encodeURIComponent(id)}`, options);
}

export function createProject(payload, options = {}) {
  return apiRequest('/projects', { method: 'POST', body: payload, ...options });
}

export function updateProject(id, payload, options = {}) {
  return apiRequest(`/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: payload, ...options });
}

export function deleteProject(id, options = {}) {
  return apiRequest(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE', ...options });
}
