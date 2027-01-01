import { useState } from 'react';
import { useAuth } from '../auth/authContext';
import { useTheme } from '../theme/themeContext';
import Icon from './Icon';

export default function LoginPage() {
  const { colors } = useTheme();
  const input = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '9px 11px',
    fontSize: 14,
    border: `1px solid ${colors.line}`,
    borderRadius: 6,
    background: colors.canvas,
    color: colors.text,
  };
  const label = { display: 'block', fontSize: 13, fontWeight: 500, color: colors.text, marginBottom: 4 };
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', user_name: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: colors.canvas,
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          width: 360,
          maxWidth: '100%',
          background: colors.panel,
          border: `1px solid ${colors.line}`,
          borderRadius: 10,
          boxShadow: colors.shadow,
          padding: 28,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <Icon name="sparkle" size={28} color={colors.accent} />
        </div>
        <h1
          style={{
            margin: '4px 0 20px',
            textAlign: 'center',
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: 0,
            color: colors.text,
          }}
        >
          {isRegister ? 'Create your account' : 'Sign in to DesignAI'}
        </h1>

        {isRegister && (
          <div style={{ marginBottom: 14 }}>
            <label style={label} htmlFor="user_name">Name</label>
            <input
              id="user_name"
              style={input}
              value={form.user_name}
              onChange={set('user_name')}
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>
        )}
        <div style={{ marginBottom: 14 }}>
          <label style={label} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            style={input}
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            autoFocus
            required
          />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={label} htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            style={input}
            value={form.password}
            onChange={set('password')}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            maxLength={128}
            required
          />
          {isRegister && (
            <div style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>At least 8 characters</div>
          )}
        </div>

        {error && (
          <div role="alert" style={{ color: colors.danger, fontSize: 13, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          style={{
            width: '100%',
            padding: '10px 0',
            fontSize: 14,
            fontWeight: 600,
            color: colors.onAccent,
            background: colors.accent,
            opacity: busy ? 0.6 : 1,
            border: 'none',
            borderRadius: 6,
            cursor: busy ? 'default' : 'pointer',
          }}
        >
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 13, color: colors.muted }}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={() => {
              setMode(isRegister ? 'login' : 'register');
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: colors.accent,
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </div>
      </form>
    </div>
  );
}
