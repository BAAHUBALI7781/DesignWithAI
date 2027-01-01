import { useEffect, useRef, useState } from 'react';
import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import { useTheme } from '../../theme/themeContext';
import Icon from '../Icon';
import { SHAPES } from './shapes';

export default function ShapeNode({ id, data, selected }) {
  const kind = SHAPES[data.shape] ? data.shape : 'server';
  const { theme, colors } = useTheme();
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
        background: colors.panel,
        border: `1px solid ${selected ? colors.accent : colors.line}`,
        borderRadius: 8,
        padding: '10px 14px',
        width: '100%',
        height: '100%',
        minWidth: 130,
        minHeight: 44,
        boxSizing: 'border-box',
        fontSize: 13,
        fontWeight: 500,
        color: colors.text,
        boxShadow: colors.shadow,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={100}
        minHeight={40}
        lineStyle={{ borderColor: colors.accent }}
        handleStyle={{ background: colors.accent, width: 8, height: 8, borderRadius: 2 }}
      />
      <Handle type="source" position={Position.Left}   id="left" />
      <Handle type="source" position={Position.Right}  id="right" />
      <Handle type="source" position={Position.Top}    id="top" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Icon name={kind} size={18} color={SHAPES[kind][theme]} />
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
