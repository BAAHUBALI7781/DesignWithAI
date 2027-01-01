import { useEffect, useState } from 'react';
import { api } from '../api';
import { navigate } from '../router';
import AppHeader from './AppHeader';
import { useTheme } from '../theme/themeContext';

export default function DesignsPage() {
  const { colors } = useTheme();
  const primaryBtn = {
    padding: '8px 14px',
    fontSize: 14,
    fontWeight: 600,
    color: colors.onAccent,
    background: colors.accent,
    border: `1px solid ${colors.accent}`,
    borderRadius: 6,
    cursor: 'pointer',
  };
  const secondaryBtn = { ...primaryBtn, color: colors.text, background: 'transparent', border: `1px solid ${colors.line}` };
  const [designs, setDesigns] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('Untitled design');
  const [createError, setCreateError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/designs')
      .then(({ designs }) => !cancelled && setDesigns(designs))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  async function createDesign(e) {
    e.preventDefault();
    setBusy(true);
    setCreateError('');
    try {
      const { design } = await api.post('/designs', { name: name.trim() });
      navigate(`/designs/${design.design_id}`);
    } catch (err) {
      setCreateError(err.message);
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: colors.canvas }}>
      <AppHeader />
      <main style={{ width: '100%', maxWidth: 960, margin: '0 auto', padding: 24, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: 0, color: colors.text }}>
            My Designs
          </h1>
          <button style={primaryBtn} onClick={() => setCreating(true)}>
            + New design
          </button>
        </div>

        {loadError && <div style={{ color: colors.danger, fontSize: 14 }}>{loadError}</div>}
        {!designs && !loadError && <div style={{ color: colors.muted, fontSize: 14 }}>Loading…</div>}

        {designs?.length === 0 && (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              color: colors.muted,
              fontSize: 14,
              background: colors.panel,
              border: `1px dashed ${colors.line}`,
              borderRadius: 10,
            }}
          >
            You have no designs yet. Click “New design” to create your first one.
          </div>
        )}

        {designs?.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 16,
            }}
          >
            {designs.map((d) => (
              <button
                key={d.design_id}
                onClick={() => navigate(`/designs/${d.design_id}`)}
                style={{
                  textAlign: 'left',
                  padding: 16,
                  background: colors.panel,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 10,
                  cursor: 'pointer',
                  boxShadow: colors.shadow,
                }}
              >
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: colors.text,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {d.name}
                </div>
                <div style={{ fontSize: 12, color: colors.muted, marginTop: 6 }}>
                  Updated {new Date(d.updated_at).toLocaleString()}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {creating && (
        <div
          onMouseDown={() => !busy && setCreating(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <form
            onSubmit={createDesign}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ width: 360, maxWidth: '90%', background: colors.panel, borderRadius: 10, padding: 22 }}
          >
            <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, marginBottom: 12 }}>New design</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
              autoFocus
              onFocus={(e) => e.target.select()}
              aria-label="Design name"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 11px',
                fontSize: 14,
                border: `1px solid ${colors.line}`,
                borderRadius: 6,
                background: colors.panel,
                color: colors.text,
              }}
            />
            {createError && <div style={{ color: colors.danger, fontSize: 13, marginTop: 8 }}>{createError}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" style={secondaryBtn} disabled={busy} onClick={() => setCreating(false)}>
                Cancel
              </button>
              <button type="submit" style={primaryBtn} disabled={busy || !name.trim()}>
                {busy ? 'Creating…' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
