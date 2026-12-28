import { createContext, useContext } from 'react';

export const PALETTE = {
  light: {
    canvas: '#ffffff',
    panel: '#fafafa',
    panelBorder: '#e5e7eb',
    text: '#111827',
    muted: '#6b7280',
    btnBg: '#ffffff',
    btnBorder: '#d1d5db',
    groupBg: '#f3f4f6',
    groupBorder: '#e5e7eb',
    activeBg: '#111827',
    activeText: '#ffffff',
    edge: '#b1b1b7',
    noteBg: '#fffbeb',
    noteBorder: '#fcd34d',
    noteText: '#1f2937',
    noteMuted: '#9ca3af',
    noteOutline: 'rgba(0,0,0,0.35)',
    noteHandle: '#ffffff',
  },
  dark: {
    canvas: '#141414',
    panel: '#1b1b1b',
    panelBorder: '#2e2e2e',
    text: '#f3f4f6',
    muted: '#9ca3af',
    btnBg: '#262626',
    btnBorder: '#3f3f46',
    groupBg: '#1b1b1b',
    groupBorder: '#2e2e2e',
    activeBg: '#f3f4f6',
    activeText: '#111827',
    edge: '#9ca3af',
    noteBg: '#1e222b',
    noteBorder: '#3b4252',
    noteText: '#e5e7eb',
    noteMuted: '#6b7280',
    noteOutline: 'rgba(255,255,255,0.35)',
    noteHandle: '#262626',
  },
};

export const ThemeContext = createContext(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

// Light: pastel fill with dark text. Dark: the accent color mixed into a dark fill with light text.
export function nodeColors(shape, theme) {
  if (theme === 'dark') {
    return {
      background: `color-mix(in srgb, ${shape.border} 24%, #111318)`,
      border: shape.border,
      text: '#f3f4f6',
    };
  }
  return { background: shape.color, border: shape.border, text: '#111111' };
}
