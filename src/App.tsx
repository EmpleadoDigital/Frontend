import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/core/query/query-client';
import { SocketProvider } from '@/core/realtime/SocketProvider';
import { ProtectedRoute, RoleGuard } from '@/core/router/ProtectedRoute';
import { AdminDashboardPage } from '@/modules/admin/pages/AdminDashboardPage';
import { useHydrateAuth } from '@/modules/auth/hooks/useAuth';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { RegisterPage } from '@/modules/auth/pages/RegisterPage';
import { AppointmentsPage } from '@/modules/appointments/pages/AppointmentsPage';
import { BillingOverviewPage } from '@/modules/billing/pages/BillingOverviewPage';
import { UpgradeModal } from '@/modules/billing/components/UpgradeModal';
import { usePlanAccess } from '@/modules/billing/hooks/usePlanAccess';
import { CopilotActionPlanCard } from '@/modules/copilot/components/CopilotActionPlanCard';
import { CopilotResultChips } from '@/modules/copilot/components/CopilotResultChips';
import { CopilotChatPage } from '@/modules/copilot/pages/CopilotChatPage';
import { CustomerDetailPage } from '@/modules/customers/pages/CustomerDetailPage';
import { CustomersPage } from '@/modules/customers/pages/CustomersPage';
import { DiscountsPage } from '@/modules/discounts/pages/DiscountsPage';
import { IntegrationsPage } from '@/modules/google-calendar/pages/IntegrationsPage';
import { OnboardingPage } from '@/modules/onboarding/pages/OnboardingPage';
import { PaymentsCenterPage } from '@/modules/payments/pages/PaymentsCenterPage';
import { PayPalSdkProvider } from '@/modules/payments/components/PayPalSdkProvider';
import { PublicCheckoutPage } from '@/modules/payments/pages/PublicCheckoutPage';
import { ProductsPage } from '@/modules/products/pages/ProductsPage';
import { PromotionsPage } from '@/modules/promotions/pages/PromotionsPage';
import { ReportsPage } from '@/modules/reports/pages/ReportsPage';
import { ResourcesPage } from '@/modules/resources/pages/ResourcesPage';
import { SalesPage } from '@/modules/sales/pages/SalesPage';
import { SecuritySettingsPage } from '@/modules/security/pages/SecuritySettingsPage';
import { SystemCheckPage } from '@/modules/security/pages/SystemCheckPage';
import { ServicesPage } from '@/modules/services/pages/ServicesPage';
import { BusinessProfilePage } from '@/modules/tenant/pages/BusinessProfilePage';
import { InboxPage } from '@/modules/whatsapp/pages/InboxPage';
import { WhatsAppSettingsPage } from '@/modules/whatsapp/pages/WhatsAppSettingsPage';
import { AppLayout } from '@/shared/layout/AppLayout';
import { NotificationCenter } from '@/shared/layout/NotificationCenter';

function ModuleComingSoonPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[#D9DADC] bg-white p-8 text-center shadow-xs space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2B2D31] text-[#FFC93C] font-extrabold">
        ED
      </div>
      <h2 className="text-lg font-bold text-[#2B2D31]">
        Modulo en construccion
      </h2>
      <p className="text-sm text-[#2B2D31]/70">
        Esta seccion estara disponible en la siguiente entrega. Tu sesion sigue
        activa y puedes navegar a los demas modulos.
      </p>
      <div className="pt-2 flex justify-center gap-2">
        <Link
          to="/copilot"
          className="inline-flex items-center justify-center rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-semibold text-[#2B2D31] hover:bg-[#F2B71C]"
        >
          Ir al Copiloto
        </Link>
        <Link
          to="/appointments"
          className="inline-flex items-center justify-center rounded-xl border border-[#D9DADC] bg-white px-4 py-2 text-xs font-medium text-[#2B2D31] hover:bg-[#F6F7F9]"
        >
          Ir a Agenda
        </Link>
      </div>
    </div>
  );
}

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
      <Route path="/pay/:paymentId" element={<PublicCheckoutPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/discounts" element={<DiscountsPage />} />
          <Route path="/promotions" element={<PromotionsPage />} />
          <Route path="/settings/business" element={<BusinessProfilePage />} />
          <Route path="/settings/whatsapp" element={<WhatsAppSettingsPage />} />
          <Route path="/settings/integrations" element={<IntegrationsPage />} />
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
                    resultsSlot={
                      executionResult ? (
                        <CopilotResultChips results={executionResult} />
                      ) : undefined
                    }
                  />
                )}
              />
            }
          />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/payments" element={<PaymentsCenterPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route element={<RoleGuard allowedRoles={['OWNER', 'SUPER_ADMIN']} />}>
            <Route path="/settings/system-check" element={<SystemCheckPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
          <Route path="*" element={<ModuleComingSoonPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/copilot" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PayPalSdkProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PayPalSdkProvider>
    </QueryClientProvider>
  );
}

export default App;
