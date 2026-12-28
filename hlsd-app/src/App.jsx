import AuthProvider from './auth/AuthProvider';
import { useAuth } from './auth/authContext';
import { useRoute } from './router';
import LoginPage from './components/LoginPage';
import DesignsPage from './components/DesignsPage';
import Whiteboard from './components/Whiteboard';

function Screen() {
  const { user, loading } = useAuth();
  const route = useRoute();

  if (loading) {
    return <div style={{ padding: 24, color: '#6b7280', fontSize: 14 }}>Loading…</div>;
  }
  if (!user) return <LoginPage />;
  if (route.name === 'editor') return <Whiteboard key={route.designId} designId={route.designId} />;
  return <DesignsPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Screen />
    </AuthProvider>
  );
}
