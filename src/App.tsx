import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/core/query/query-client';
import { SocketProvider } from '@/core/realtime/SocketProvider';
import { ProtectedRoute } from '@/core/router/ProtectedRoute';
import { useHydrateAuth } from '@/modules/auth/hooks/useAuth';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { RegisterPage } from '@/modules/auth/pages/RegisterPage';
import { BillingOverviewPage } from '@/modules/billing/pages/BillingOverviewPage';
import { UpgradeModal } from '@/modules/billing/components/UpgradeModal';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { CopilotActionPlanCard } from '@/modules/copilot/components/CopilotActionPlanCard';
import { CopilotChatPage } from '@/modules/copilot/pages/CopilotChatPage';
import { SecuritySettingsPage } from '@/modules/security/pages/SecuritySettingsPage';
import { InboxPage } from '@/modules/whatsapp/pages/InboxPage';
import { AppLayout } from '@/shared/layout/AppLayout';
import { NotificationCenter } from '@/shared/layout/NotificationCenter';

function AppShell() {
  const { planName } = usePlanAccess();
  return (
    <SocketProvider>
      <AppLayout
        planName={planName}
        notificationSlot={<NotificationCenter />}
        upgradeModalSlot={<UpgradeModal />}
      />
    </SocketProvider>
  );
}

function AppRoutes() {
  useHydrateAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/settings/security" element={<SecuritySettingsPage />} />
          <Route path="/settings/billing" element={<BillingOverviewPage />} />
          <Route
            path="/copilot"
            element={
              <CopilotChatPage
                renderPlanCard={(plan, executionResult, onExecuted) => (
                  <CopilotActionPlanCard
                    plan={plan}
                    executionResult={executionResult}
                    onExecuted={onExecuted}
                  />
                )}
              />
            }
          />
          <Route path="/inbox" element={<InboxPage />} />
        </Route>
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
