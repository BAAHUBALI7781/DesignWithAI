import { useTheme } from '../theme/themeContext';
import Icon from './Icon';

const TOOLS = [
  { id: 'pan', label: 'Pan: drag empty canvas to move' },
  { id: 'select', label: 'Select: drag empty canvas to select' },
];

const ARROWS = [
  { id: 'left', label: 'Arrow pointing back' },
  { id: 'both', label: 'Arrow both ways' },
  { id: 'right', label: 'Arrow pointing forward' },
];

export default function Toolbar({ arrowMode, onArrowMode, toolMode, onToolMode }) {
  const { colors } = useTheme();

  const button = ({ id, label }, active, onClick) => (
    <button
      key={id}
      type="button"
      className="ui-ghost"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={() => onClick(id)}
      style={{
        width: 34,
        height: 32,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 6,
        cursor: 'pointer',
        color: active ? colors.accent : colors.text,
        ...(active && { background: colors.hover }),
      }}
    >
      <Icon name={id} />
    </button>
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 5,
        display: 'flex',
        gap: 4,
        padding: 5,
        background: colors.panel,
        border: `1px solid ${colors.line}`,
        borderRadius: 10,
        boxShadow: colors.shadow,
      }}
    >
      {TOOLS.map((t) => button(t, toolMode === t.id, onToolMode))}
      <span style={{ width: 1, margin: 4, background: colors.line }} />
      {ARROWS.map((a) => button(a, arrowMode === a.id, onArrowMode))}
    </div>
  );
}
