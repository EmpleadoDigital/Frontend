import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/core/query/query-client';
import { ProtectedRoute } from '@/core/router/ProtectedRoute';
import { useHydrateAuth } from '@/modules/auth/hooks/useAuth';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { RegisterPage } from '@/modules/auth/pages/RegisterPage';
import { SecuritySettingsPage } from '@/modules/security/pages/SecuritySettingsPage';

function AppRoutes() {
  useHydrateAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/settings/security" element={<SecuritySettingsPage />} />
        <Route
          path="/copilot"
          element={
            <div className="p-8 text-sm font-medium text-[#2B2D31]">
              Copiloto Gemini (en construccion)
            </div>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
