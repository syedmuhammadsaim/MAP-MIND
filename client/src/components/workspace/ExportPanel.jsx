import { Download, FileCode2, FileJson, FileText, Image } from 'lucide-react';
import Spinner from '../ui/Spinner';

const FORMATS = [
  {
    id: 'png',
    label: 'PNG image',
    description: 'High-resolution image for slides, docs and chat.',
    icon: Image
  },
  {
    id: 'svg',
    label: 'SVG vector',
    description: 'Scalable vector file that stays sharp at any size.',
    icon: FileCode2
  },
  {
    id: 'pdf',
    label: 'PDF document',
    description: 'Ready-to-share page with the full diagram.',
    icon: FileText
  }
];

export default function ExportPanel({ nodeCount, exporting, onExport, onExportJson }) {
  const disabled = nodeCount === 0;

  return (
    <div className="panel-section export-panel">
      <div className="properties-heading">
        <span className="eyebrow">Export diagram</span>
      </div>
      <p className="panel-lead">
        Your layout, node text and connections stay intact in every format.
      </p>

      {disabled && (
        <div className="panel-notice">Add at least one node before exporting.</div>
      )}

      <div className="export-list">
        {FORMATS.map((format) => {
          const Icon = format.icon;
          const busy = exporting === format.id;
          return (
            <button
              key={format.id}
              type="button"
              className="export-option"
              onClick={() => onExport(format.id)}
              disabled={disabled || Boolean(exporting)}
            >
              <span className="export-option-icon">
                <Icon size={19} />
              </span>
              <span className="export-option-text">
                <strong>{format.label}</strong>
                <small>{format.description}</small>
              </span>
              {busy ? <Spinner size={17} /> : <Download size={17} className="export-option-download" />}
            </button>
          );
        })}
      </div>

      <div className="export-divider" />

      <div className="panel-subheading">
        <span className="eyebrow">Project file</span>
      </div>
      <p className="panel-lead">
        Back up this diagram or move it to another browser. Import the file from My Projects.
      </p>
      <button type="button" className="btn btn-secondary btn-full" onClick={onExportJson}>
        <FileJson size={16} />
        Export project JSON
      </button>
    </div>
  );
}
