import { useTheme } from '../theme/themeContext';

export default function Toolbar({ arrowMode, onArrowMode, toolMode, onToolMode }) {
  const { theme, colors, toggle } = useTheme();

  const btn = (active) => ({
    padding: '6px 10px',
    fontSize: 14,
    lineHeight: 1,
    border: `1px solid ${colors.btnBorder}`,
    background: active ? colors.activeBg : colors.btnBg,
    color: active ? colors.activeText : colors.text,
    cursor: 'pointer',
    borderRadius: 6,
  });

  const group = {
    display: 'flex',
    gap: 4,
    padding: 4,
    background: colors.groupBg,
    border: `1px solid ${colors.groupBorder}`,
    borderRadius: 8,
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
  };

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 5,
        display: 'flex',
        gap: 8,
      }}
    >
      <div style={group} title="Arrow direction (applies to new edges and any selected edge)">
        <button style={btn(arrowMode === 'left')}  onClick={() => onArrowMode('left')}>←</button>
        <button style={btn(arrowMode === 'both')}  onClick={() => onArrowMode('both')}>↔</button>
        <button style={btn(arrowMode === 'right')} onClick={() => onArrowMode('right')}>→</button>
      </div>
      <div style={group} title="Left-drag behavior on empty canvas">
        <button style={btn(toolMode === 'pan')}    onClick={() => onToolMode('pan')}>✋ Pan</button>
        <button style={btn(toolMode === 'select')} onClick={() => onToolMode('select')}>▭ Select</button>
      </div>
      <div style={group}>
        <button
          style={btn(false)}
          onClick={toggle}
          title={`Switch to ${nextTheme} mode`}
          aria-label={`Switch to ${nextTheme} mode`}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </div>
  );
}
