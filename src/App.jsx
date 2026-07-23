import React, { useEffect } from 'react';
import { useAuth } from './features/auth/useAuth';
import { AppRoutes } from './routes';
import { LoadingScreen } from './shared/components/LoadingScreen';

function App() {
  const { bootstrap, isLoading } = useAuth();

  // Bootstrap session state validation on mount
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return <AppRoutes />;
}

export default App;
