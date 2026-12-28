import { useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler } from '../api';
import { AuthContext } from './authContext';

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    setUnauthorizedHandler(() => setState({ user: null, loading: false }));
    api
      .get('/auth/me')
      .then(({ user }) => !cancelled && setState({ user, loading: false }))
      .catch(() => !cancelled && setState({ user: null, loading: false }));
    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  const value = useMemo(
    () => ({
      user: state.user,
      loading: state.loading,
      async login(email, password) {
        const { user } = await api.post('/auth/login', { email, password });
        setState({ user, loading: false });
      },
      async register({ email, user_name, password }) {
        const { user } = await api.post('/auth/register', { email, user_name, password });
        setState({ user, loading: false });
      },
      async logout() {
        try {
          await api.post('/auth/logout');
        } finally {
          window.location.hash = '';
          setState({ user: null, loading: false });
        }
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
