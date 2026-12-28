import { useEffect, useRef, useState } from 'react';
import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import { nodeColors, useTheme } from '../../theme/themeContext';

const SHAPES = {
  client:      { icon: '👤', color: '#e0f2fe', border: '#0284c7' },
  server:      { icon: '🖥️', color: '#dcfce7', border: '#16a34a' },
  database:    { icon: '🗄️', color: '#fef3c7', border: '#d97706' },
  loadbalancer:{ icon: '⚖️', color: '#ede9fe', border: '#7c3aed' },
  cache:       { icon: '⚡', color: '#fee2e2', border: '#dc2626' },
  queue:       { icon: '📬', color: '#ffe4e6', border: '#e11d48' },
  apigateway:  { icon: '🚪', color: '#e0e7ff', border: '#4f46e5' },
  cdn:         { icon: '🌐', color: '#ccfbf1', border: '#0d9488' },
};

export default function ShapeNode({ id, data, selected }) {
  const shape = SHAPES[data.shape] ?? SHAPES.server;
  const { theme } = useTheme();
  const c = nodeColors(shape, theme);
  const { updateNodeData } = useReactFlow();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(data.label);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== data.label) {
      updateNodeData(id, { label: next });
    } else {
      setDraft(data.label);
    }
    setIsEditing(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(data.label);
      setIsEditing(false);
    }
  };

  return (
    <div
      onDoubleClick={() => {
        setDraft(data.label);
        setIsEditing(true);
      }}
      style={{
        background: c.background,
        border: `2px solid ${c.border}`,
        borderRadius: 8,
        padding: '10px 14px',
        width: '100%',
        height: '100%',
        minWidth: 130,
        minHeight: 44,
        boxSizing: 'border-box',
        fontSize: 13,
        fontWeight: 500,
        color: c.text,
        boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={100}
        minHeight={40}
        lineStyle={{ borderColor: shape.border }}
        handleStyle={{ background: shape.border, width: 8, height: 8, borderRadius: 2 }}
      />
      <Handle type="source" position={Position.Left}   id="left" />
      <Handle type="source" position={Position.Right}  id="right" />
      <Handle type="source" position={Position.Top}    id="top" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <span style={{ fontSize: 18, flexShrink: 0 }}>{shape.icon}</span>
      {isEditing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={onKeyDown}
          className="nodrag"
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            font: 'inherit',
            color: 'inherit',
            padding: 0,
          }}
        />
      ) : (
        <span
          style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {data.label}
        </span>
      )}
    </div>
  );
}

export { SHAPES };
