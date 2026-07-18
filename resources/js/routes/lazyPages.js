import { lazy } from 'react';

/** Lazy-load named exports to keep @react-pdf and dashboard code out of the landing bundle. */
const lazyNamed = (loader, name) =>
  lazy(() => loader().then((m) => ({ default: m[name] })));

export const LoginPage = lazyNamed(() => import('../pages/public/LoginPage'), 'LoginPage');
export const ForgotPasswordPage = lazyNamed(() => import('../pages/public/ForgotPasswordPage'), 'ForgotPasswordPage');
export const ResetPasswordPage = lazyNamed(() => import('../pages/public/ResetPasswordPage'), 'ResetPasswordPage');
export const OnboardingWizard = lazyNamed(() => import('../pages/public/onboarding/OnboardingWizard'), 'OnboardingWizard');
export const CafeStorePage = lazyNamed(() => import('../pages/public/CafeStorePage'), 'CafeStorePage');
export const TimeInOut = lazyNamed(() => import('../pages/public/TimeInOut'), 'TimeInOut');

export const DashboardHome = lazyNamed(() => import('../pages/dashboard/DashboardHome'), 'DashboardHome');
export const POSPage = lazyNamed(() => import('../pages/dashboard/pos/POSPage'), 'POSPage');
export const OrdersPage = lazyNamed(() => import('../pages/dashboard/orders/OrdersPage'), 'OrdersPage');
export const ProductsPage = lazyNamed(() => import('../pages/dashboard/products/ProductsPage'), 'ProductsPage');
export const InventoryPage = lazyNamed(() => import('../pages/dashboard/inventory/InventoryPage'), 'InventoryPage');
export const ProcurementPage = lazyNamed(() => import('../pages/dashboard/procurement/ProcurementPage'), 'ProcurementPage');
export const PayrollPage = lazyNamed(() => import('../pages/dashboard/payroll/PayrollPage'), 'PayrollPage');
export const BillingPage = lazyNamed(() => import('../pages/dashboard/billing/BillingPage'), 'BillingPage');
export const UsersPage = lazyNamed(() => import('../pages/dashboard/users/UsersPage'), 'UsersPage');
export const ReportsPage = lazyNamed(() => import('../pages/dashboard/reports/ReportsPage'), 'ReportsPage');
export const SettingsPage = lazyNamed(() => import('../pages/dashboard/settings/SettingsPage'), 'SettingsPage');
export const ProfilePage = lazyNamed(() => import('../pages/dashboard/profile/ProfilePage'), 'ProfilePage');
export const BranchesPage = lazyNamed(() => import('../pages/dashboard/branches/BranchesPage'), 'BranchesPage');
export const SuperAdminPage = lazyNamed(() => import('../pages/dashboard/superadmin/SuperAdminPage'), 'SuperAdminPage');
export const AuditPage = lazyNamed(() => import('../pages/dashboard/audit/AuditPage'), 'AuditPage');
export const DatabasePage = lazyNamed(() => import('../pages/dashboard/database/DatabasePage'), 'DatabasePage');
export const DiagramsPage = lazyNamed(() => import('../pages/dashboard/diagrams/DiagramsPage'), 'DiagramsPage');
export const LedgerJournal = lazyNamed(() => import('../pages/dashboard/finance/LedgerJournal'), 'LedgerJournal');
export const PricingManager = lazyNamed(() => import('../pages/dashboard/products/PricingManager'), 'PricingManager');
export const BatchManagement = lazyNamed(() => import('../pages/dashboard/inventory/BatchManagement'), 'BatchManagement');
export const IndirectCosts = lazyNamed(() => import('../pages/dashboard/inventory/IndirectCosts'), 'IndirectCosts');
export const EmployeePayrollSettings = lazyNamed(() => import('../pages/dashboard/payroll/EmployeePayrollSettings'), 'EmployeePayrollSettings');
export const DiscountManager = lazyNamed(() => import('../pages/dashboard/settings/DiscountManager'), 'DiscountManager');
export const CafeLandingCustomizer = lazyNamed(() => import('../pages/dashboard/settings/CafeLandingCustomizer'), 'CafeLandingCustomizer');
export const BestSellersReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/BestSellersReport'), 'BestSellersReport');
export const SlowMoversReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/SlowMoversReport'), 'SlowMoversReport');
export const AssociationAnalysisReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/AssociationAnalysisReport'), 'AssociationAnalysisReport');
export const ProfitabilityMatrixReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/ProfitabilityMatrixReport'), 'ProfitabilityMatrixReport');
export const TrafficPatternReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/TrafficPatternReport'), 'TrafficPatternReport');
export const InventoryTurnoverReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/InventoryTurnoverReport'), 'InventoryTurnoverReport');
export const OverheadAnalysisReport = lazyNamed(() => import('../pages/dashboard/reports/analytics/OverheadAnalysisReport'), 'OverheadAnalysisReport');
export const VoidApprovalsPage = lazyNamed(() => import('../pages/dashboard/approvals/VoidApprovalsPage'), 'VoidApprovalsPage');
export const ArchivePage = lazyNamed(() => import('../pages/dashboard/archive/ArchivePage'), 'ArchivePage');
export const EmployeesPage = lazyNamed(() => import('../pages/dashboard/employees/EmployeesPage'), 'EmployeesPage');
export const HelpPage = lazyNamed(() => import('../pages/dashboard/help/HelpPage'), 'HelpPage');
export const SecurityPoliciesPage = lazyNamed(() => import('../pages/dashboard/help/SecurityPoliciesPage'), 'SecurityPoliciesPage');
export const ChangePasswordPage = lazyNamed(() => import('../pages/dashboard/profile/ChangePasswordPage'), 'ChangePasswordPage');
export const SchedulePage = lazyNamed(() => import('../pages/dashboard/schedule/SchedulePage'), 'SchedulePage');
export const LoyaltyPage = lazyNamed(() => import('../pages/dashboard/loyalty/LoyaltyPage'), 'LoyaltyPage');
