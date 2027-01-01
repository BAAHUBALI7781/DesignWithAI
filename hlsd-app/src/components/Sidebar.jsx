import { useTheme } from '../theme/themeContext';
import Icon from './Icon';

const GROUPS = [
  {
    title: 'Traffic',
    items: [
      { shape: 'client', label: 'Client' },
      { shape: 'cdn', label: 'CDN' },
      { shape: 'apigateway', label: 'API Gateway' },
      { shape: 'loadbalancer', label: 'Load Balancer' },
    ],
  },
  {
    title: 'Compute',
    items: [
      { shape: 'server', label: 'Server' },
      { shape: 'queue', label: 'Message Queue' },
    ],
  },
  {
    title: 'Data',
    items: [
      { shape: 'cache', label: 'Cache' },
      { shape: 'database', label: 'Database' },
    ],
  },
  { title: 'Annotate', items: [{ nodeType: 'text', label: 'Text / Note' }] },
];

function payloadFor({ nodeType = 'shape', shape, label }) {
  return { nodeType, shape, label };
}

export default function Sidebar({ onAddNode }) {
  const { colors } = useTheme();
  const onDragStart = (event, item) => {
    event.dataTransfer.setData('application/hlsd-node', JSON.stringify(payloadFor(item)));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside
      aria-label="Components"
      style={{
        width: 212,
        flexShrink: 0,
        boxSizing: 'border-box',
        padding: '8px 10px',
        borderRight: `1px solid ${colors.line}`,
        background: colors.panel,
        overflowY: 'auto',
        textAlign: 'left',
      }}
    >
      {GROUPS.map((group) => (
        <div key={group.title}>
          <h3
            style={{
              margin: '12px 8px 4px',
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: colors.muted,
            }}
          >
            {group.title}
          </h3>
          {group.items.map((item) => (
            <button
              key={item.label}
              type="button"
              className="ui-ghost"
              title="Click or drag onto the canvas"
              draggable
              onDragStart={(e) => onDragStart(e, item)}
              onClick={() => onAddNode?.(payloadFor(item))}
              style={{
                width: '100%',
                height: 32,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 8px',
                borderRadius: 6,
                fontSize: 13,
                color: colors.text,
                cursor: 'grab',
                userSelect: 'none',
              }}
            >
              <Icon name={item.shape ?? 'note'} />
              {item.label}
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}
