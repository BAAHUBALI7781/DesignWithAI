import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/authContext';
import { navigate } from '../router';
import { useTheme } from '../theme/themeContext';
import Icon from './Icon';

const STATUS = {
  saving: { text: 'Saving…' },
  saved: { text: 'Saved' },
  error: { text: 'Save failed', failed: true },
  conflict: { text: 'Out of sync — reload the page', failed: true },
};

export default function AppHeader({ title, saveStatus, onAskAi }) {
  const { user, logout } = useAuth();
  const { theme, colors, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const status = saveStatus ? STATUS[saveStatus] : null;
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  const menuItem = {
    display: 'block',
    width: '100%',
    padding: '8px 14px',
    textAlign: 'left',
    color: colors.text,
    fontSize: 13,
    cursor: 'pointer',
  };

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 50,
        height: 48,
        flexShrink: 0,
        background: colors.panel,
        color: colors.text,
        borderBottom: `1px solid ${colors.line}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        fontSize: 14,
        letterSpacing: 0,
        gap: 10,
      }}
    >
      <button
        type="button"
        onClick={() => navigate('/designs')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'transparent',
          border: 'none',
          color: colors.text,
          font: 'inherit',
          fontWeight: 600,
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: colors.accent,
            color: colors.onAccent,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Icon name="sparkle" size={13} />
        </span>
        DesignAI
      </button>

      {title && (
        <>
          <span style={{ color: colors.muted }}>/</span>
          <span
            style={{
              maxWidth: 360,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </span>
        </>
      )}
      {status && (
        <span style={{ fontSize: 12, color: status.failed ? colors.danger : colors.muted }}>
          {status.text}
        </span>
      )}

      <button
        type="button"
        className="ui-ghost"
        onClick={toggle}
        title={`Switch to ${nextTheme} mode`}
        aria-label={`Switch to ${nextTheme} mode`}
        style={{
          marginLeft: 'auto',
          width: 30,
          height: 30,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 6,
          color: colors.text,
          cursor: 'pointer',
        }}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>

      {onAskAi && (
        <button
          type="button"
          onClick={onAskAi}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            height: 30,
            padding: '0 12px',
            background: colors.accent,
            color: colors.onAccent,
            border: 'none',
            borderRadius: 6,
            font: 'inherit',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Icon name="sparkle" size={14} />
          Ask AI
        </button>
      )}

      <div ref={menuRef} style={{ position: 'relative' }}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          title="Account"
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'transparent',
            border: `1px solid ${colors.line}`,
            color: colors.text,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {user.user_name.charAt(0).toUpperCase()}
        </button>

        {open && (
          <div
            role="menu"
            style={{
              position: 'absolute',
              top: 36,
              right: 0,
              minWidth: 200,
              background: colors.panel,
              border: `1px solid ${colors.line}`,
              borderRadius: 8,
              boxShadow: colors.shadow,
              padding: '6px 0',
              textAlign: 'left',
            }}
          >
            <div style={{ padding: '8px 14px 10px', borderBottom: `1px solid ${colors.line}` }}>
              <div style={{ fontWeight: 600 }}>{user.user_name}</div>
              <div style={{ fontSize: 12, color: colors.muted }}>{user.email}</div>
            </div>
            <button
              type="button"
              role="menuitem"
              className="ui-ghost"
              style={menuItem}
              onClick={() => {
                setOpen(false);
                navigate('/designs');
              }}
            >
              My Designs
            </button>
            <button
              type="button"
              role="menuitem"
              className="ui-ghost"
              style={{ ...menuItem, color: colors.danger }}
              onClick={() => {
                setOpen(false);
                logout();
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
