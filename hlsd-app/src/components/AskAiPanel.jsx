import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useTheme } from '../theme/themeContext';
import Icon from './Icon';

const MAX_HISTORY = 19;

export default function AskAiPanel({ open, onClose, getBoard }) {
  const { colors } = useTheme();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'end' });
  }, [open, messages, busy, error]);

  const send = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...messages, { role: 'user', text }];
    setMessages(next);
    setDraft('');
    setError('');
    setBusy(true);
    try {
      const history = next.slice(-MAX_HISTORY).map((m) => ({ ...m, text: m.text.slice(0, 8000) }));
      const { reply } = await api.post('/ai/chat', { messages: history, board: getBoard() });
      setMessages([...next, { role: 'model', text: reply }]);
    } catch (err) {
      // Put the question back so it can be resent.
      setMessages(messages);
      setDraft(text);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
  };

  const field = {
    background: colors.canvas,
    color: colors.text,
    border: `1px solid ${colors.line}`,
    borderRadius: 6,
    font: 'inherit',
  };

  return (
    <aside
      aria-label="Ask AI"
      style={{
        display: open ? 'flex' : 'none',
        flexDirection: 'column',
        width: '17vw',
        minWidth: 280,
        flexShrink: 0,
        background: colors.panel,
        color: colors.text,
        borderLeft: `1px solid ${colors.line}`,
        fontSize: 13,
        lineHeight: 1.45,
        textAlign: 'left',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 12px',
          borderBottom: `1px solid ${colors.line}`,
          fontWeight: 600,
        }}
      >
        Ask AI
        <button
          type="button"
          className="ui-ghost"
          onClick={onClose}
          aria-label="Close"
          style={{ display: 'grid', placeItems: 'center', padding: 6, borderRadius: 6, color: colors.muted, cursor: 'pointer' }}
        >
          <Icon name="close" />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {!messages.length && <p style={{ opacity: 0.6 }}>Ask a system design question, or ask for improvements to your board. Your board is sent with each question.</p>}
        {messages.map((m, i) => {
          const tone = m.role === 'user' ? colors.accent : colors.ai;
          return (
            <div
              key={i}
              style={{
                marginBottom: 12,
                padding: '8px 10px',
                background: `${tone}1f`,
                borderLeft: `3px solid ${tone}`,
                borderRadius: 6,
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
              }}
            >
              <div style={{ fontWeight: 700, color: tone }}>{m.role === 'user' ? 'You' : 'AI'}</div>
              {m.text}
            </div>
          );
        })}
        {busy && <p style={{ opacity: 0.6 }}>Thinking…</p>}
        {error && <p style={{ color: colors.danger }}>{error}</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} style={{ padding: 12, borderTop: `1px solid ${colors.line}` }}>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          rows={3}
          maxLength={8000}
          placeholder="Enter to send, Shift+Enter for a new line"
          style={{ ...field, width: '100%', boxSizing: 'border-box', resize: 'none', padding: 8 }}
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            width: '100%',
            height: 32,
            marginTop: 6,
            background: colors.accent,
            color: colors.onAccent,
            border: 'none',
            borderRadius: 6,
            font: 'inherit',
            fontWeight: 600,
            cursor: 'pointer',
            opacity: busy || !draft.trim() ? 0.5 : 1,
          }}
        >
          <Icon name="sparkle" size={14} />
          Ask AI
        </button>
      </form>
    </aside>
  );
}
