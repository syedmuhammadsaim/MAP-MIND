import { useId } from 'react';
import { BaseEdge, EdgeLabelRenderer, useInternalNode } from '@xyflow/react';
import { EDGE_COLOR } from '../../utils/diagram';

const EDGE_SELECTED_COLOR = '#34d399';

function boundaryPoint(node, otherNode) {
  const width = node.measured?.width ?? 208;
  const height = node.measured?.height ?? 72;
  const otherWidth = otherNode.measured?.width ?? 208;
  const otherHeight = otherNode.measured?.height ?? 72;

  const cx = node.internals.positionAbsolute.x + width / 2;
  const cy = node.internals.positionAbsolute.y + height / 2;
  const tx = otherNode.internals.positionAbsolute.x + otherWidth / 2;
  const ty = otherNode.internals.positionAbsolute.y + otherHeight / 2;

  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  const scaleX = dx === 0 ? Number.POSITIVE_INFINITY : (width / 2) / Math.abs(dx);
  const scaleY = dy === 0 ? Number.POSITIVE_INFINITY : (height / 2) / Math.abs(dy);
  const scale = Math.min(scaleX, scaleY);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

/**
 * A curved connection that starts and ends on node borders. It works for every
 * layout direction without depending on fixed handle positions.
 */
export default function FloatingEdge({ id, source, target, data, style, selected }) {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);
  const markerId = `mm-edge-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (!sourceNode || !targetNode) return null;

  const start = boundaryPoint(sourceNode, targetNode);
  const end = boundaryPoint(targetNode, sourceNode);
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

  const path = `M ${start.x} ${start.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`;
  const labelX = (start.x + 3 * control1.x + 3 * control2.x + end.x) / 8;
  const labelY = (start.y + 3 * control1.y + 3 * control2.y + end.y) / 8;
  const label = data?.label ?? '';
  const edgeColor = selected ? EDGE_SELECTED_COLOR : EDGE_COLOR;

  return (
    <>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={edgeColor} />
        </marker>
      </defs>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={`url(#${markerId})`}
        interactionWidth={24}
        style={{
          ...style,
          stroke: edgeColor,
          strokeWidth: selected ? 2.6 : 2.2,
          strokeLinecap: 'round'
        }}
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            className={`edge-label ${selected ? 'is-selected' : ''}`}
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
