import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import { useTheme } from '../../theme/themeContext';

export default function TextNode({ id, data, selected }) {
  const { updateNodeData } = useReactFlow();
  const { colors } = useTheme();

  return (
    <div
      style={{
        background: colors.panel,
        border: `1px solid ${selected ? colors.accent : colors.line}`,
        borderRadius: 6,
        width: '100%',
        height: '100%',
        minWidth: 180,
        minHeight: 60,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={160}
        minHeight={40}
        lineStyle={{ borderColor: colors.noteOutline, borderStyle: 'dashed' }}
        handleStyle={{
          background: colors.panel,
          border: `1px solid ${colors.noteOutline}`,
          width: 8,
          height: 8,
          borderRadius: 2,
        }}
      />
      <div
        className="textnode-drag-handle"
        title="Drag to move"
        style={{
          height: 14,
          background: selected ? 'rgba(128,128,128,0.12)' : 'transparent',
          cursor: 'grab',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 10,
          color: selected ? colors.muted : 'transparent',
          userSelect: 'none',
          letterSpacing: 2,
        }}
      >
        ···
      </div>
      <textarea
        className="nodrag nowheel"
        value={data.text ?? ''}
        onChange={(e) => updateNodeData(id, { text: e.target.value })}
        placeholder="APIs, schema, notes…"
        spellCheck={false}
        style={{
          flex: 1,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          resize: 'none',
          padding: '4px 6px',
          fontSize: 13,
          lineHeight: 1.5,
          fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
          color: colors.text,
          caretColor: colors.text,
          minHeight: 0,
        }}
      />
      <Handle type="source" position={Position.Left}   id="left" />
      <Handle type="source" position={Position.Right}  id="right" />
      <Handle type="source" position={Position.Top}    id="top" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </div>
  );
}
