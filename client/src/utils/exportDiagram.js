import { DIAGRAM_TYPE_LABELS, resolveNodeColor } from './constants';
import { slugifyFilename } from './diagram';

const NODE_WIDTH = 208;
const FONT_STACK = "Manrope, 'Segoe UI', Arial, sans-serif";
const EDGE_COLOR = '#64748b';

function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function wrapText(value, maxChars) {
  const words = String(value ?? '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const lines = [];
  let current = '';

  for (const word of words) {
    let rest = word;
    while (rest.length > maxChars) {
      if (current) {
        lines.push(current);
        current = '';
      }
      lines.push(rest.slice(0, maxChars));
      rest = rest.slice(maxChars);
    }

    if (!rest) continue;
    const candidate = current ? `${current} ${rest}` : rest;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = rest;
    }
  }

  if (current) lines.push(current);
  return lines;
}

function readNode(node, index) {
  const data = node.data || {};
  const type = data.type || node.type || 'process';
  const label = String(data.label ?? 'Untitled step').trim() || 'Untitled step';
  const description = String(data.description ?? '').trim();
  const labelLines = wrapText(label, 23);
  const descriptionLines = wrapText(description, 29);
  const estimatedHeight = Math.max(72, 28 + labelLines.length * 18 + (descriptionLines.length ? descriptionLines.length * 15 + 6 : 0));
  const measuredWidth = Number(node.measured?.width);
  const measuredHeight = Number(node.measured?.height);

  return {
    id: String(node.id ?? `n${index + 1}`),
    x: Number(node.position?.x) || 0,
    y: Number(node.position?.y) || 0,
    width: Number.isFinite(measuredWidth) && measuredWidth > 0 ? measuredWidth : NODE_WIDTH,
    height: Number.isFinite(measuredHeight) && measuredHeight > 0 ? measuredHeight : estimatedHeight,
    label,
    description,
    type,
    labelLines,
    descriptionLines,
    palette: resolveNodeColor(type, data.color)
  };
}

function boundaryPoint(cx, cy, width, height, targetX, targetY) {
  const dx = targetX - cx;
  const dy = targetY - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const tx = dx === 0 ? Number.POSITIVE_INFINITY : (width / 2) / Math.abs(dx);
  const ty = dy === 0 ? Number.POSITIVE_INFINITY : (height / 2) / Math.abs(dy);
  const t = Math.min(tx, ty);
  return { x: cx + dx * t, y: cy + dy * t };
}

function edgeGeometry(source, target) {
  const sourceCenter = { x: source.x + source.width / 2, y: source.y + source.height / 2 };
  const targetCenter = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
  const start = boundaryPoint(sourceCenter.x, sourceCenter.y, source.width, source.height, targetCenter.x, targetCenter.y);
  const end = boundaryPoint(targetCenter.x, targetCenter.y, target.width, target.height, sourceCenter.x, sourceCenter.y);
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  let control1;
  let control2;
  if (Math.abs(dy) >= Math.abs(dx)) {
    control1 = { x: start.x, y: start.y + dy * 0.5 };
    control2 = { x: end.x, y: end.y - dy * 0.5 };
  } else {
    control1 = { x: start.x + dx * 0.5, y: start.y };
    control2 = { x: end.x - dx * 0.5, y: end.y };
  }

  return {
    path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${control1.x.toFixed(1)} ${control1.y.toFixed(1)}, ${control2.x.toFixed(1)} ${control2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
    labelX: (start.x + 3 * control1.x + 3 * control2.x + end.x) / 8,
    labelY: (start.y + 3 * control1.y + 3 * control2.y + end.y) / 8
  };
}

/**
 * Builds a standalone SVG that preserves diagram layout, text and connections.
 * The same SVG is used for SVG, PNG and PDF exports.
 */
export function buildDiagramSvg({ nodes = [], edges = [], title = 'Untitled diagram', diagramType = 'flowchart' } = {}) {
  const padding = 64;
  const items = nodes.map(readNode);
  const byId = new Map(items.map((item) => [item.id, item]));

  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  if (items.length) {
    minX = Math.min(...items.map((item) => item.x));
    minY = Math.min(...items.map((item) => item.y));
    maxX = Math.max(...items.map((item) => item.x + item.width));
    maxY = Math.max(...items.map((item) => item.y + item.height));
  }

  const contentWidth = Math.max(0, maxX - minX);
  const contentHeight = Math.max(0, maxY - minY);
  const width = Math.max(900, Math.ceil(contentWidth + padding * 2));
  const titleText = String(title || 'Untitled diagram').trim() || 'Untitled diagram';
  const titleLines = wrapText(titleText, Math.max(28, Math.floor((width - padding * 2 - 180) / 14))).slice(0, 2);
  const headerHeight = 34 + titleLines.length * 32 + 20;
  const footerHeight = 42;
  const bodyTop = headerHeight + 18;
  const height = Math.max(520, Math.ceil(bodyTop + contentHeight + padding + footerHeight));

  const offsetX = Math.round(padding + (width - padding * 2 - contentWidth) / 2 - minX);
  const offsetY = Math.round(bodyTop + (height - bodyTop - footerHeight - padding - contentHeight) / 2 - minY);

  const typeLabel = (DIAGRAM_TYPE_LABELS[diagramType] && diagramType !== 'auto' ? DIAGRAM_TYPE_LABELS[diagramType] : 'Diagram').toUpperCase();
  const pillWidth = Math.max(92, typeLabel.length * 7.8 + 32);

  let svg = '';
  svg += `<?xml version="1.0" encoding="UTF-8"?>\n`;
  svg += `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xmlEscape(titleText)}">\n`;
  svg += `<defs>\n`;
  svg += `<marker id="mm-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${EDGE_COLOR}"/></marker>\n`;
  svg += `</defs>\n`;
  svg += `<rect width="${width}" height="${height}" fill="#ffffff"/>\n`;

  // Header
  titleLines.forEach((line, index) => {
    svg += `<text x="${padding}" y="${52 + index * 32}" font-family="${FONT_STACK}" font-size="26" font-weight="800" fill="#18181b">${xmlEscape(line)}</text>\n`;
  });
  const pillX = width - padding - pillWidth;
  svg += `<rect x="${pillX}" y="${30}" width="${pillWidth}" height="28" rx="14" fill="#ecfdf5" stroke="#a7f3d0"/>\n`;
  svg += `<text x="${pillX + pillWidth / 2}" y="48" text-anchor="middle" font-family="${FONT_STACK}" font-size="11" font-weight="800" letter-spacing="0.7" fill="#047857">${xmlEscape(typeLabel)}</text>\n`;
  svg += `<line x1="${padding}" y1="${headerHeight - 6}" x2="${width - padding}" y2="${headerHeight - 6}" stroke="#f4f4f5" stroke-width="1"/>\n`;

  // Connections
  svg += `<g id="connections">\n`;
  for (const edge of edges || []) {
    const source = byId.get(String(edge.source));
    const target = byId.get(String(edge.target));
    if (!source || !target || source.id === target.id) continue;
    const geometry = edgeGeometry(
      { ...source, x: source.x + offsetX, y: source.y + offsetY },
      { ...target, x: target.x + offsetX, y: target.y + offsetY }
    );
    svg += `<path d="${geometry.path}" fill="none" stroke="${EDGE_COLOR}" stroke-width="2.2" stroke-linecap="round" marker-end="url(#mm-arrow)"/>\n`;

    const label = String(edge.data?.label ?? edge.label ?? '').trim();
    if (label) {
      const textWidth = Math.max(26, label.length * 6.4 + 18);
      svg += `<rect x="${(geometry.labelX - textWidth / 2).toFixed(1)}" y="${(geometry.labelY - 10).toFixed(1)}" width="${textWidth.toFixed(1)}" height="20" rx="10" fill="#ffffff" stroke="#e4e4e7"/>\n`;
      svg += `<text x="${geometry.labelX.toFixed(1)}" y="${(geometry.labelY + 4).toFixed(1)}" text-anchor="middle" font-family="${FONT_STACK}" font-size="11" font-weight="700" fill="#52525b">${xmlEscape(label)}</text>\n`;
    }
  }
  svg += `</g>\n`;

  // Nodes
  svg += `<g id="nodes">\n`;
  for (const item of items) {
    const x = (item.x + offsetX).toFixed(1);
    const y = (item.y + offsetY).toFixed(1);
    const w = item.width;
    const h = item.height;
    const radius = item.type === 'start' || item.type === 'end' ? 28 : 16;
    const palette = item.palette;

    svg += `<g transform="translate(${x} ${y})">\n`;
    svg += `<rect x="0.75" y="0.75" width="${(w - 1.5).toFixed(1)}" height="${(h - 1.5).toFixed(1)}" rx="${radius}" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1.5"/>\n`;
    svg += `<rect x="1" y="14" width="4" height="${Math.max(16, h - 28).toFixed(1)}" rx="2" fill="${palette.accent}"/>\n`;

    const labelLineHeight = 18;
    const descriptionLineHeight = 15;
    const blockHeight =
      item.labelLines.length * labelLineHeight +
      (item.descriptionLines.length ? item.descriptionLines.length * descriptionLineHeight + 6 : 0);
    let cursor = (h - blockHeight) / 2 + 13;

    item.labelLines.forEach((line) => {
      svg += `<text x="19" y="${cursor.toFixed(1)}" font-family="${FONT_STACK}" font-size="14" font-weight="800" fill="${palette.text}">${xmlEscape(line)}</text>\n`;
      cursor += labelLineHeight;
    });

    if (item.descriptionLines.length) {
      cursor += 3;
      item.descriptionLines.forEach((line) => {
        svg += `<text x="19" y="${cursor.toFixed(1)}" font-family="${FONT_STACK}" font-size="11.5" font-weight="500" fill="#52525b">${xmlEscape(line)}</text>\n`;
        cursor += descriptionLineHeight;
      });
    }

    svg += `</g>\n`;
  }
  svg += `</g>\n`;

  // Footer
  const footerY = height - 24;
  svg += `<line x1="${padding}" y1="${height - footerHeight}" x2="${width - padding}" y2="${height - footerHeight}" stroke="#f4f4f5" stroke-width="1"/>\n`;
  svg += `<text x="${padding}" y="${footerY}" font-family="${FONT_STACK}" font-size="11" font-weight="600" fill="#a1a1aa">Created with MAP-MIND</text>\n`;
  if (!items.length) {
    svg += `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" font-family="${FONT_STACK}" font-size="16" font-weight="600" fill="#a1a1aa">This diagram is empty.</text>\n`;
  }
  svg += `</svg>\n`;

  return { svg, width, height };
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the exported image.'));
    reader.readAsDataURL(blob);
  });
}

async function rasterizeSvg(built, scale = 2) {
  const blob = new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const image = new Image();
    image.decoding = 'async';
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Could not render the diagram image.'));
      image.src = url;
    });

    const safeScale = Math.min(scale, Math.max(0.5, 6000 / Math.max(built.width, built.height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(built.width * safeScale));
    canvas.height = Math.max(1, Math.round(built.height * safeScale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot create an image from the diagram.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const png = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('The diagram is too large to export as an image. Try Auto-arrange or make it smaller.'));
      }, 'image/png');
    });
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportDiagram(format, { nodes, edges, title, diagramType }) {
  const built = buildDiagramSvg({ nodes, edges, title, diagramType });
  const filename = slugifyFilename(title);

  if (format === 'svg') {
    downloadBlob(new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' }), `${filename}.svg`);
    return;
  }

  const pngBlob = await rasterizeSvg(built, 2);
  if (format === 'png') {
    downloadBlob(pngBlob, `${filename}.png`);
    return;
  }

  if (format === 'pdf') {
    const { jsPDF } = await import('jspdf');
    const dataUrl = await blobToDataUrl(pngBlob);
    const orientation = built.width >= built.height ? 'landscape' : 'portrait';
    const pdf = new jsPDF({
      orientation,
      unit: 'pt',
      format: [built.width, built.height],
      compress: true
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
    pdf.save(`${filename}.pdf`);
    return;
  }

  throw new Error(`Unsupported export format: ${format}`);
}
