import { createContext, useContext } from 'react';

export const PALETTE = {
  light: {
    canvas: '#f7f8fa',
    panel: '#ffffff',
    line: '#e3e5ea',
    hover: '#eef0f4',
    text: '#1b1d22',
    muted: '#6b6f78',
    accent: '#4f5bd5',
    onAccent: '#ffffff',
    ai: '#0f766e',
    danger: '#b91c1c',
    dot: '#d3d6dd',
    edge: '#9a9ea8',
    shadow: '0 4px 16px rgba(20,22,30,0.08)',
    noteOutline: 'rgba(0,0,0,0.35)',
  },
  dark: {
    canvas: '#0e0f11',
    panel: '#151619',
    line: '#26282d',
    hover: '#212328',
    text: '#e6e7ea',
    muted: '#8b8f98',
    accent: '#6e79f2',
    onAccent: '#ffffff',
    ai: '#2dd4bf',
    danger: '#f87171',
    dot: '#25272c',
    edge: '#7d818a',
    shadow: '0 4px 16px rgba(0,0,0,0.4)',
    noteOutline: 'rgba(255,255,255,0.35)',
  },
};

export const ThemeContext = createContext(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
