import { useEffect, useMemo, useState } from 'react';
import { PALETTE, ThemeContext } from './themeContext';

const STORAGE_KEY = 'hlsd-theme';

function initialTheme() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // storage unavailable (private mode) — preference just won't persist
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      colors: PALETTE[theme],
      toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
