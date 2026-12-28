import { SHAPES } from './nodes/ShapeNode';
import { nodeColors, useTheme } from '../theme/themeContext';

const TEXT_STYLE = { icon: '📝', color: '#fef3c7', border: '#f59e0b' };

const PALETTE = [
  { nodeType: 'text',  key: 'text',        label: 'Text / Note' },
  { nodeType: 'shape', shape: 'client',       label: 'Client' },
  { nodeType: 'shape', shape: 'apigateway',   label: 'API Gateway' },
  { nodeType: 'shape', shape: 'loadbalancer', label: 'Load Balancer' },
  { nodeType: 'shape', shape: 'server',       label: 'Server' },
  { nodeType: 'shape', shape: 'cache',        label: 'Cache' },
  { nodeType: 'shape', shape: 'database',     label: 'Database' },
  { nodeType: 'shape', shape: 'queue',        label: 'Message Queue' },
  { nodeType: 'shape', shape: 'cdn',          label: 'CDN' },
];

function styleFor(item) {
  return item.nodeType === 'text' ? TEXT_STYLE : SHAPES[item.shape];
}

function payloadFor(item) {
  return { nodeType: item.nodeType, shape: item.shape, label: item.label };
}

export default function Sidebar({ onAddNode }) {
  const { theme, colors } = useTheme();
  const onDragStart = (event, item) => {
    event.dataTransfer.setData(
      'application/hlsd-node',
      JSON.stringify(payloadFor(item))
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside
      style={{
        width: 220,
        padding: 16,
        borderRight: `1px solid ${colors.panelBorder}`,
        background: colors.panel,
        overflowY: 'auto',
      }}
    >
      <h3 style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: colors.text }}>
        Components
      </h3>
      <p style={{ margin: '0 0 12px', fontSize: 11, color: colors.muted }}>
        Click or drag onto the canvas
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {PALETTE.map((item) => {
          const s = styleFor(item);
          const c = nodeColors(s, theme);
          return (
            <button
              key={item.key ?? item.shape}
              type="button"
              draggable
              onDragStart={(e) => onDragStart(e, item)}
              onClick={() => onAddNode?.(payloadFor(item))}
              style={{
                background: c.background,
                border: `1px solid ${c.border}`,
                borderRadius: 6,
                padding: '6px 10px',
                fontSize: 12,
                fontFamily: 'inherit',
                lineHeight: 1.3,
                cursor: 'grab',
                userSelect: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: c.text,
                textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 16 }}>{s.icon}</span>
              {item.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
