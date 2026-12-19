import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  Copy,
  FileJson,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Layers,
  ListTree,
  Network,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Workflow,
  X
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useSeo } from '../hooks/useSeo';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../components/ToastProvider';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject
} from '../services/projectService';
import { DIAGRAM_TYPE_LABELS, MAX_TITLE_LENGTH } from '../utils/constants';
import { formatRelativeTime, pluralize } from '../utils/format';
import { downloadProjectJson, parseProjectFile } from '../utils/projectFile';

const TYPE_ICONS = {
  flowchart: Workflow,
  mindmap: Network,
  process: ListTree,
  decision: GitBranch,
  study: GraduationCap,
  project: FolderKanban
};

function ProjectSkeleton() {
  return (
    <div className="project-card project-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--pill" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
      <div className="skeleton skeleton--button" />
    </div>
  );
}

function EmptyProjectsIllustration() {
  return (
    <svg viewBox="0 0 260 170" className="empty-illustration" role="img" aria-label="An empty diagram canvas">
      <defs>
        <marker id="empty-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#a1a1aa" />
        </marker>
      </defs>
      <rect x="26" y="20" width="208" height="130" rx="18" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1.5" />
      <path d="M130 54 L130 78" stroke="#a1a1aa" strokeWidth="1.6" strokeDasharray="4 4" markerEnd="url(#empty-arrow)" />
      <path d="M130 104 L92 126 M130 104 L168 126" stroke="#a1a1aa" strokeWidth="1.6" strokeDasharray="4 4" markerEnd="url(#empty-arrow)" />
      <rect x="88" y="34" width="84" height="26" rx="10" fill="#ecfdf5" stroke="#a7f3d0" />
      <rect x="94" y="43" width="3" height="8" rx="1.5" fill="#10b981" />
      <text x="134" y="51" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="10.5" fontWeight="700" fill="#065f46">Your idea</text>
      <rect x="90" y="80" width="80" height="26" rx="10" fill="#fffbeb" stroke="#fde68a" />
      <rect x="96" y="89" width="3" height="8" rx="1.5" fill="#f59e0b" />
      <text x="134" y="97" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="10.5" fontWeight="700" fill="#78350f">First step</text>
      <circle cx="70" cy="130" r="15" fill="#f4f4f5" stroke="#d4d4d8" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M64 130h12M70 124v12" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="190" cy="130" r="15" fill="#f4f4f5" stroke="#d4d4d8" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M184 130h12M190 124v12" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function ProjectsPage() {
  useSeo({
    title: 'My Projects — MAP-MIND',
    description:
      'View, search, rename, duplicate, import and export your saved diagrams in the MAP-MIND guest workspace.',
    path: '/projects'
  });
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [busyAction, setBusyAction] = useState('');
  const [importing, setImporting] = useState(false);

  const [renaming, setRenaming] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameBusy, setRenameBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Refresh the list when the tab becomes visible again, so newly saved projects appear without a manual reload.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') setReloadNonce((value) => value + 1);
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');

    listProjects(debouncedSearch, { signal: controller.signal })
      .then((result) => {
        if (!active) return;
        setProjects(Array.isArray(result) ? result : []);
      })
      .catch((requestError) => {
        if (!active || requestError?.message === 'The request was cancelled.') return;
        setError(requestError?.message || 'Could not load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedSearch, reloadNonce]);

  const openRename = (project) => {
    setRenaming({ id: project.id, originalTitle: project.title });
    setRenameValue(project.title);
  };

  const handleRename = async (event) => {
    event?.preventDefault();
    if (!renaming || renameBusy) return;

    const nextTitle = renameValue.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH);
    if (!nextTitle) {
      toast.error('Enter a title for the project.');
      return;
    }
    if (nextTitle === renaming.originalTitle) {
      setRenaming(null);
      return;
    }

    setRenameBusy(true);
    try {
      const detail = await getProject(renaming.id);
      const updated = await updateProject(renaming.id, {
        title: nextTitle,
        description: detail.description || '',
        diagramType: detail.diagramType,
        diagram: { ...detail.diagram, title: nextTitle, diagramType: detail.diagramType }
      });
      setProjects((current) =>
        current.map((project) =>
          project.id === updated.id
            ? { ...project, title: updated.title, updatedAt: updated.updatedAt, description: updated.description }
            : project
        )
      );
      setRenaming(null);
      toast.success('Project renamed.');
    } catch (requestError) {
      toast.error(requestError.message || 'Could not rename the project.');
    } finally {
      setRenameBusy(false);
    }
  };

  const handleDuplicate = async (project) => {
    const actionKey = `duplicate-${project.id}`;
    if (busyAction) return;
    setBusyAction(actionKey);

    try {
      const detail = await getProject(project.id);
      const baseTitle = `${detail.title} copy`;
      let copyTitle = baseTitle.slice(0, MAX_TITLE_LENGTH);
      let counter = 2;
      while (projects.some((item) => item.title.toLowerCase() === copyTitle.toLowerCase()) && counter < 50) {
        copyTitle = `${baseTitle} ${counter++}`.slice(0, MAX_TITLE_LENGTH);
      }

      const created = await createProject({
        title: copyTitle,
        description: detail.description || '',
        diagramType: detail.diagramType,
        diagram: { ...detail.diagram, title: copyTitle, diagramType: detail.diagramType }
      });

      setProjects((current) => [created, ...current]);
      toast.success(`Duplicated as "${copyTitle}".`);
    } catch (requestError) {
      toast.error(requestError.message || 'Could not duplicate the project.');
    } finally {
      setBusyAction('');
    }
  };

  const handleExportJson = async (project) => {
    const actionKey = `export-${project.id}`;
    if (busyAction) return;
    setBusyAction(actionKey);

    try {
      const detail = await getProject(project.id);
      downloadProjectJson({
        title: detail.title,
        description: detail.description || '',
        diagramType: detail.diagramType,
        diagram: detail.diagram
      });
      toast.success('Project JSON exported.');
    } catch (requestError) {
      toast.error(requestError.message || 'Could not export the project.');
    } finally {
      setBusyAction('');
    }
  };

  const handleDelete = async () => {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await deleteProject(deleting.id);
      setProjects((current) => current.filter((project) => project.id !== deleting.id));
      toast.success('Project deleted.');
      setDeleting(null);
    } catch (requestError) {
      toast.error(requestError.message || 'Could not delete the project.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 512 * 1024) {
      toast.error('This file is too large. Choose a MAP-MIND project JSON under 512 KB.');
      return;
    }

    setImporting(true);
    try {
      const text = await file.text();
      const parsed = parseProjectFile(text);
      const created = await createProject(parsed);
      toast.success(`Imported "${created.title}".`);
      navigate(`/workspace?project=${created.id}`);
    } catch (requestError) {
      toast.error(requestError.message || 'Could not import the project.');
    } finally {
      setImporting(false);
    }
  };

  const hasSearch = Boolean(debouncedSearch);
  const showEmpty = !loading && !error && projects.length === 0;

  return (
    <div className="projects-page">
      <section className="page-head">
        <div className="container">
          <div className="page-head-row">
            <div>
              <span className="eyebrow">Guest workspace</span>
              <h1>My Projects</h1>
              <p>Every diagram you save appears here, with the most recently edited first.</p>
            </div>
            <div className="page-head-actions">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={handleImportFile}
                tabIndex={-1}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
              >
                {importing ? <Spinner size={16} /> : <Upload size={16} />}
                {importing ? 'Importing…' : 'Import JSON'}
              </button>
              <Link to="/workspace?new=1" className="btn btn-primary">
                <Plus size={16} />
                New diagram
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="projects-content">
        <div className="container">
          <div className="projects-toolbar">
            <div className="search-box">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search diagrams by title or description"
                aria-label="Search saved diagrams"
              />
              {search && (
                <button type="button" className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>
            <span className="projects-count" aria-live="polite">
              {loading
                ? 'Loading diagrams…'
                : hasSearch
                  ? `${pluralize(projects.length, 'diagram')} found`
                  : pluralize(projects.length, 'diagram')}
            </span>
          </div>

          {loading && (
            <div className="project-grid" aria-label="Loading projects">
              <ProjectSkeleton />
              <ProjectSkeleton />
              <ProjectSkeleton />
            </div>
          )}

          {!loading && error && (
            <div className="projects-state projects-state--error" role="alert">
              <span className="projects-state-icon">
                <AlertCircle size={24} />
              </span>
              <h2>Could not load your projects</h2>
              <p>{error}</p>
              <button type="button" className="btn btn-primary" onClick={() => setReloadNonce((value) => value + 1)}>
                Try again
              </button>
            </div>
          )}

          {showEmpty && !hasSearch && (
            <div className="projects-state projects-state--empty">
              <EmptyProjectsIllustration />
              <h2>No diagrams yet</h2>
              <p>Describe an idea and let MAP-MIND draw the first draft. It takes about ten seconds.</p>
              <div className="projects-state-actions">
                <Link to="/" className="btn btn-primary">
                  <Sparkles size={16} />
                  Create with AI
                </Link>
                <Link to="/workspace?new=1" className="btn btn-secondary">
                  <Plus size={16} />
                  Open blank canvas
                </Link>
              </div>
              <span className="projects-state-note">Already have a MAP-MIND file? Use Import JSON above.</span>
            </div>
          )}

          {showEmpty && hasSearch && (
            <div className="projects-state projects-state--empty projects-state--compact">
              <span className="projects-state-icon projects-state-icon--soft">
                <Search size={22} />
              </span>
              <h2>No diagrams match “{debouncedSearch}”</h2>
              <p>Try a different word, or clear the search to see every saved diagram.</p>
              <button type="button" className="btn btn-secondary" onClick={() => setSearch('')}>
                Clear search
              </button>
            </div>
          )}

          {!loading && !error && projects.length > 0 && (
            <div className="project-grid">
              {projects.map((project) => {
                const Icon = TYPE_ICONS[project.diagramType] || Workflow;
                const duplicateBusy = busyAction === `duplicate-${project.id}`;
                const exportBusy = busyAction === `export-${project.id}`;

                return (
                  <article key={project.id} className="project-card">
                    <div className="project-card-top">
                      <span className={`project-type project-type--${project.diagramType}`}>
                        <Icon size={13} />
                        {DIAGRAM_TYPE_LABELS[project.diagramType] || 'Diagram'}
                      </span>
                      <span className="project-updated" title="Last edited">
                        <Clock size={13} />
                        {formatRelativeTime(project.updatedAt)}
                      </span>
                    </div>

                    <Link to={`/workspace?project=${project.id}`} className="project-card-main">
                      <h3>{project.title}</h3>
                      <p>{project.description?.trim() || 'No description yet. Open it to add context.'}</p>
                    </Link>

                    <div className="project-stats">
                      <span>
                        <Layers size={14} />
                        {pluralize(project.nodeCount, 'node')}
                      </span>
                      <span>
                        <GitBranch size={14} />
                        {pluralize(project.edgeCount, 'connection')}
                      </span>
                    </div>

                    <div className="project-actions">
                      <Link to={`/workspace?project=${project.id}`} className="btn btn-primary btn-sm project-open">
                        Open
                      </Link>
                      <div className="project-icon-actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn--soft"
                          onClick={() => openRename(project)}
                          aria-label={`Rename ${project.title}`}
                          title="Rename"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--soft"
                          onClick={() => handleDuplicate(project)}
                          disabled={Boolean(busyAction)}
                          aria-label={`Duplicate ${project.title}`}
                          title="Duplicate"
                        >
                          {duplicateBusy ? <Spinner size={15} /> : <Copy size={16} />}
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--soft"
                          onClick={() => handleExportJson(project)}
                          disabled={Boolean(busyAction)}
                          aria-label={`Export ${project.title} as JSON`}
                          title="Export project JSON"
                        >
                          {exportBusy ? <Spinner size={15} /> : <FileJson size={16} />}
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--soft icon-btn--danger"
                          onClick={() => setDeleting(project)}
                          aria-label={`Delete ${project.title}`}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {renaming && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !renameBusy) setRenaming(null);
          }}
        >
          <form
            className="modal-card modal-card--small"
            onSubmit={handleRename}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !renameBusy) setRenaming(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Rename project"
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setRenaming(null)}
              disabled={renameBusy}
              aria-label="Close rename dialog"
            >
              <X size={18} />
            </button>
            <span className="eyebrow">Project details</span>
            <h2>Rename project</h2>
            <label className="field">
              <span className="field-label">Project title</span>
              <input
                className="text-input"
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                maxLength={MAX_TITLE_LENGTH}
                autoFocus
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setRenaming(null)} disabled={renameBusy}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={renameBusy || !renameValue.trim()}>
                {renameBusy && <Spinner size={15} className="spinner--light" />}
                Save name
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title={deleting ? `Delete “${deleting.title}”?` : 'Delete project?'}
        message="This removes the diagram from your guest workspace. It cannot be undone."
        confirmLabel={deleteBusy ? 'Deleting…' : 'Delete project'}
        danger
        loading={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleteBusy) setDeleting(null);
        }}
      />
    </div>
  );
}
