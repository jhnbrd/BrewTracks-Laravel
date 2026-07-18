// ─── App.jsx V5 ───────────────────────────────────────────────────────────

import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/public/LandingPage';
import { PageLoader } from './components/shared/PageLoader';
import * as Pages from './routes/lazyPages';

function App() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Pages.LoginPage />} />
                    <Route path="/forgot-password" element={<Pages.ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<Pages.ResetPasswordPage />} />
                    <Route path="/onboarding" element={<Pages.OnboardingWizard />} />
                </Route>

                <Route path="/app" element={<DashboardLayout />}>
                    <Route index element={<Navigate to="/app/dashboard" replace />} />
                    <Route path="dashboard" element={<Pages.DashboardHome />} />
                    <Route path="pos" element={<Pages.POSPage />} />
                    <Route path="orders" element={<Pages.OrdersPage />} />
                    <Route path="products" element={<Pages.ProductsPage />} />
                    <Route path="inventory" element={<Pages.InventoryPage />} />
                    <Route path="inventory/batches" element={<Pages.BatchManagement />} />
                    <Route path="inventory/costs" element={<Pages.IndirectCosts />} />
                    <Route path="inventory/pricing" element={<Pages.PricingManager />} />
                    <Route path="procurement" element={<Pages.ProcurementPage />} />
                    <Route path="procurement/suppliers" element={<Pages.ProcurementPage />} />
                    <Route path="procurement/orders" element={<Pages.ProcurementPage />} />
                    <Route path="payroll" element={<Pages.PayrollPage />} />
                    <Route path="payroll/employees" element={<Pages.PayrollPage />} />
                    <Route path="payroll/employees/:id/settings" element={<Pages.EmployeePayrollSettings />} />
                    <Route path="payroll/runs" element={<Pages.PayrollPage />} />
                    <Route path="finance" element={<Navigate to="/app/finance/ledger" replace />} />
                    <Route path="finance/ledger" element={<Pages.LedgerJournal />} />
                    <Route path="reports" element={<Pages.ReportsPage />} />
                    <Route path="reports/analytics/best-sellers" element={<Pages.BestSellersReport />} />
                    <Route path="reports/analytics/slow-movers" element={<Pages.SlowMoversReport />} />
                    <Route path="reports/analytics/association" element={<Pages.AssociationAnalysisReport />} />
                    <Route path="reports/analytics/profitability" element={<Pages.ProfitabilityMatrixReport />} />
                    <Route path="reports/analytics/traffic" element={<Pages.TrafficPatternReport />} />
                    <Route path="reports/analytics/turnover" element={<Pages.InventoryTurnoverReport />} />
                    <Route path="reports/analytics/overhead" element={<Pages.OverheadAnalysisReport />} />
                    <Route path="users" element={<Pages.UsersPage />} />
                    <Route path="users/roles" element={<Pages.UsersPage />} />
                    <Route path="employees" element={<Pages.EmployeesPage />} />
                    <Route path="branches" element={<Pages.BranchesPage />} />
                    <Route path="audit" element={<Pages.AuditPage />} />
                    <Route path="billing" element={<Pages.BillingPage />} />
                    <Route path="profile" element={<Pages.ProfilePage />} />
                    <Route path="change-password" element={<Pages.ChangePasswordPage />} />
                    <Route path="settings" element={<Pages.SettingsPage />} />
                    <Route path="settings/discounts" element={<Pages.DiscountManager />} />
                    <Route path="settings/cafe-page" element={<Pages.CafeLandingCustomizer />} />
                    <Route path="settings/database" element={<Pages.DatabasePage />} />
                    <Route path="superadmin" element={<Pages.SuperAdminPage />} />
                    <Route path="superadmin/*" element={<Pages.SuperAdminPage />} />
                    <Route path="approvals" element={<Pages.VoidApprovalsPage />} />
                    <Route path="archive" element={<Pages.ArchivePage />} />
                    <Route path="help" element={<Pages.HelpPage />} />
                    <Route path="security-policies" element={<Pages.SecurityPoliciesPage />} />
                    <Route path="diagrams" element={<Pages.DiagramsPage />} />
                    <Route path="schedule" element={<Pages.SchedulePage />} />
                    <Route path="loyalty" element={<Pages.LoyaltyPage />} />
                    <Route path="products/pricing" element={<Navigate to="/app/inventory/pricing" replace />} />
                    <Route path="inventory/indirect-costs" element={<Navigate to="/app/inventory/costs" replace />} />
                    <Route path="database" element={<Navigate to="/app/settings/database" replace />} />
                </Route>

                <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
                <Route path="/dashboard/*" element={<Navigate to="/app/dashboard" replace />} />
                <Route path="/timeinout" element={<Pages.TimeInOut />} />
                <Route path="/time-in-out" element={<Pages.TimeInOut />} />
                <Route path="/store/:tenantSlug" element={<Pages.CafeStorePage />} />
                <Route path="/change-password" element={<Pages.ChangePasswordPage />} />
                <Route path="/cafe/:slug" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}

export default App;
