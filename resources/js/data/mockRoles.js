// ─── Mock Roles & Permission Definitions ──────────────────────────────────

// All possible granular permissions in the system
export const ALL_PERMISSIONS = {
  // POS
  pos_access:          { label: 'Access POS', module: 'POS' },
  pos_void:            { label: 'Void Transactions', module: 'POS' },
  pos_refund:          { label: 'Issue Refunds', module: 'POS' },
  pos_discount:        { label: 'Apply Discounts', module: 'POS' },
  pos_open_register:   { label: 'Open/Close Register', module: 'POS' },

  // Inventory
  inventory_view:      { label: 'View Inventory', module: 'Inventory' },
  inventory_edit:      { label: 'Edit Stock Levels', module: 'Inventory' },
  inventory_add:       { label: 'Add Ingredients', module: 'Inventory' },
  inventory_delete:    { label: 'Delete Ingredients', module: 'Inventory' },

  // Procurement
  procurement_view:    { label: 'View Procurement', module: 'Procurement' },
  procurement_create:  { label: 'Create Purchase Orders', module: 'Procurement' },
  procurement_approve: { label: 'Approve Purchase Orders', module: 'Procurement' },

  // Payroll
  payroll_view:        { label: 'View Payroll', module: 'Payroll' },
  payroll_process:     { label: 'Process Payroll', module: 'Payroll' },

  // Users
  users_view:          { label: 'View Staff List', module: 'Users' },
  users_invite:        { label: 'Invite Staff', module: 'Users' },
  users_manage_roles:  { label: 'Manage Roles', module: 'Users' },

  // Reports
  reports_view:        { label: 'View Reports', module: 'Reports' },
  reports_export:      { label: 'Export Reports', module: 'Reports' },

  // Settings
  settings_view:       { label: 'View Settings', module: 'Settings' },
  settings_edit:       { label: 'Edit Settings', module: 'Settings' },

  // Branches
  branches_view:       { label: 'View Branches', module: 'Branches' },
  branches_manage:     { label: 'Manage Branches', module: 'Branches' },
};

// Built-in role presets
export const ROLE_PRESETS = [
  {
    id: 'role-owner',
    name: 'Owner',
    isPreset: true,
    color: 'amber',
    description: 'Full access to all tenant modules',
    permissions: Object.keys(ALL_PERMISSIONS),
  },
  {
    id: 'role-manager',
    name: 'Manager',
    isPreset: true,
    color: 'blue',
    description: 'Operational access — reports, inventory, POS management',
    permissions: [
      'pos_access', 'pos_void', 'pos_refund', 'pos_discount', 'pos_open_register',
      'inventory_view', 'inventory_edit', 'inventory_add',
      'procurement_view', 'procurement_create',
      'users_view',
      'reports_view', 'reports_export',
      'settings_view',
      'branches_view',
    ],
  },
  {
    id: 'role-barista',
    name: 'Barista',
    isPreset: true,
    color: 'green',
    description: 'POS access only — take and process orders',
    permissions: ['pos_access', 'pos_discount'],
  },
  {
    id: 'role-kitchen',
    name: 'Kitchen Staff',
    isPreset: true,
    color: 'orange',
    description: 'View incoming orders and mark as prepared',
    permissions: ['pos_access'],
  },
  {
    id: 'role-hr',
    name: 'HR / Accountant',
    isPreset: true,
    color: 'purple',
    description: 'Payroll, billing, and financial reports access',
    permissions: [
      'payroll_view', 'payroll_process',
      'reports_view', 'reports_export',
    ],
  },
];

// Custom roles (tenant-created)
export const mockCustomRoles = [
  {
    id: 'role-custom-001',
    name: 'Senior Barista',
    isPreset: false,
    color: 'teal',
    description: 'Can void transactions on top of standard barista permissions',
    permissions: ['pos_access', 'pos_void', 'pos_discount', 'pos_open_register'],
  },
];

export const ALL_ROLES = [...ROLE_PRESETS, ...mockCustomRoles];
