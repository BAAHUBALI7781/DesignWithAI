import AuthProvider from './auth/AuthProvider';
import { useAuth } from './auth/authContext';
import { useRoute } from './router';
import LoginPage from './components/LoginPage';
import DesignsPage from './components/DesignsPage';
import Whiteboard from './components/Whiteboard';
import ThemeProvider from './theme/ThemeProvider';
import { useTheme } from './theme/themeContext';

function Screen() {
  const { user, loading } = useAuth();
  const route = useRoute();
  const { colors } = useTheme();

  if (loading) {
    return <div style={{ padding: 24, color: colors.muted, fontSize: 14 }}>Loading…</div>;
  }
  if (!user) return <LoginPage />;
  if (route.name === 'editor') return <Whiteboard key={route.designId} designId={route.designId} />;
  return <DesignsPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Screen />
      </AuthProvider>
    </ThemeProvider>
  );
}
