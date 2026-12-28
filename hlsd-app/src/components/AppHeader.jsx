import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/authContext';
import { navigate } from '../router';

const STATUS = {
  saving: { text: 'Saving…', color: '#9ca3af' },
  saved: { text: 'Saved', color: '#9ca3af' },
  error: { text: 'Save failed', color: '#f87171' },
  conflict: { text: 'Out of sync — reload the page', color: '#f87171' },
};

const menuItem = {
  display: 'block',
  width: '100%',
  padding: '8px 14px',
  textAlign: 'left',
  background: 'transparent',
  border: 'none',
  color: '#111827',
  fontSize: 14,
  cursor: 'pointer',
};

export default function AppHeader({ title, saveStatus }) {
  const { user, logout } = useAuth();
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

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 50,
        height: 44,
        flexShrink: 0,
        background: '#000',
        color: '#fff',
        borderBottom: '1px solid #1f1f1f',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: 0.4,
        gap: 12,
      }}
    >
      <button
        onClick={() => navigate('/designs')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'transparent',
          border: 'none',
          color: '#fff',
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: 0.4,
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <span style={{ fontSize: 18 }}>🎨</span>
        <span>DesignAI</span>
      </button>

      {title && (
        <>
          <span style={{ color: '#4b5563' }}>/</span>
          <span
            style={{
              fontWeight: 500,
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
        <span style={{ fontSize: 12, fontWeight: 400, color: status.color }}>{status.text}</span>
      )}

      <div ref={menuRef} style={{ marginLeft: 'auto', position: 'relative' }}>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          title="Account"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'transparent',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {user.user_name.charAt(0).toUpperCase()}
          </span>
          <span style={{ fontSize: 10 }}>▾</span>
        </button>

        {open && (
          <div
            role="menu"
            style={{
              position: 'absolute',
              top: 36,
              right: 0,
              minWidth: 200,
              background: '#fff',
              color: '#111827',
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
              padding: '6px 0',
              letterSpacing: 0,
              fontWeight: 400,
            }}
          >
            <div style={{ padding: '8px 14px 10px', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{user.user_name}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{user.email}</div>
            </div>
            <button
              role="menuitem"
              style={menuItem}
              onClick={() => {
                setOpen(false);
                navigate('/designs');
              }}
            >
              My Designs
            </button>
            <button
              role="menuitem"
              style={{ ...menuItem, color: '#b91c1c' }}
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
