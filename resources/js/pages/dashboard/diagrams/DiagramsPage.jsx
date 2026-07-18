// ─── Diagrams Page ────────────────────────────────────────────────────────
// Live, interactive ERD and Use Case diagrams for BrewTracks ETPS.
// Rendered via Mermaid.js (CDN), fully theme-aware, 16:9 layout.
// Untangled: ERD uses LR direction; Use Case uses TB with cluster grouping.

import { useState, useEffect, useRef } from 'react';
import { SectionHeader, Button, Badge } from '../../../components/ui/index';
import { useThemeStore } from '../../../store/useThemeStore';
import {
  Database, GitBranch, Download, ZoomIn, ZoomOut, Maximize2,
  RefreshCw, Copy, CheckSquare
} from 'lucide-react';
import { clsx } from 'clsx';

// ──────────────────────────────────────────────────────────────────────────
// MERMAID DEFINITIONS
// ──────────────────────────────────────────────────────────────────────────

const ERD_DEFINITION = `erDiagram
    TENANT {
        uuid    id PK
        string  name
        string  plan
        string  owner_email
        string  status
        json    theme_config
        datetime created_at
    }

    BRANCH {
        uuid    id PK
        uuid    tenant_id FK
        string  name
        string  address
        bool    is_active
    }

    USER {
        uuid    id PK
        uuid    tenant_id FK
        uuid    branch_id FK
        string  name
        string  email
        string  role
        string  pin_hash
        bool    is_active
    }

    PRODUCT {
        uuid    id PK
        uuid    tenant_id FK
        uuid    category_id FK
        string  name
        decimal price
        decimal cost_of_goods
        string  image_url
        bool    is_available
        bool    is_best_seller
        int     prep_time_min
    }

    CATEGORY {
        uuid    id PK
        uuid    tenant_id FK
        string  name
        string  emoji
        string  description
    }

    ORDER {
        uuid    id PK
        uuid    tenant_id FK
        uuid    branch_id FK
        uuid    cashier_id FK
        string  order_type
        string  payment_method
        decimal subtotal
        decimal discount_amount
        decimal tax_amount
        decimal total_amount
        string  status
        string  order_number
        datetime created_at
    }

    ORDER_ITEM {
        uuid    id PK
        uuid    order_id FK
        uuid    product_id FK
        int     quantity
        decimal unit_price
        decimal line_total
        string  notes
    }

    INGREDIENT {
        uuid    id PK
        uuid    tenant_id FK
        uuid    supplier_id FK
        string  name
        string  unit
        decimal stock_quantity
        decimal warning_threshold
        decimal critical_threshold
        decimal cost_per_unit
    }

    PRODUCT_INGREDIENT {
        uuid    id PK
        uuid    product_id FK
        uuid    ingredient_id FK
        decimal quantity_used
    }

    STOCK_MOVEMENT {
        uuid    id PK
        uuid    ingredient_id FK
        uuid    reference_id FK
        string  reference_type
        decimal quantity_change
        decimal stock_after
        string  reason
        datetime created_at
    }

    SUPPLIER {
        uuid    id PK
        uuid    tenant_id FK
        string  name
        string  contact_person
        string  phone
        string  email
        string  delivery_days
    }

    PURCHASE_ORDER {
        uuid    id PK
        uuid    tenant_id FK
        uuid    supplier_id FK
        uuid    created_by FK
        string  po_number
        string  status
        decimal total_amount
        datetime expected_date
    }

    PO_ITEM {
        uuid    id PK
        uuid    po_id FK
        uuid    ingredient_id FK
        decimal quantity_ordered
        decimal quantity_received
        decimal unit_price
    }

    EMPLOYEE {
        uuid    id PK
        uuid    tenant_id FK
        uuid    branch_id FK
        uuid    user_id FK
        string  first_name
        string  last_name
        string  pay_type
        decimal base_pay
        decimal hourly_rate
        string  sss_no
        string  philhealth_no
        string  pagibig_no
    }

    SHIFT {
        uuid    id PK
        uuid    employee_id FK
        uuid    branch_id FK
        datetime clock_in
        datetime clock_out
        decimal  hours_worked
        string   status
    }

    PAYROLL_RUN {
        uuid    id PK
        uuid    tenant_id FK
        string  period_label
        date    period_start
        date    period_end
        decimal total_gross
        decimal total_deductions
        decimal total_net
        string  status
        datetime processed_at
    }

    PAYROLL_LINE {
        uuid    id PK
        uuid    payroll_run_id FK
        uuid    employee_id FK
        decimal regular_pay
        decimal overtime_pay
        decimal sss_deduction
        decimal philhealth_deduction
        decimal pagibig_deduction
        decimal net_pay
    }

    CUSTOMER {
        uuid    id PK
        uuid    tenant_id FK
        string  name
        string  phone
        string  email
        string  loyalty_tier
        int     points_balance
        int     total_visits
        decimal total_spend
    }

    LOYALTY_TRANSACTION {
        uuid    id PK
        uuid    customer_id FK
        uuid    order_id FK
        int     points_earned
        int     points_redeemed
        string  transaction_type
        datetime created_at
    }

    AUDIT_SECURITY {
        uuid    id PK
        uuid    tenant_id FK
        string  event_type
        string  user_identifier
        string  ip_address
        string  severity
        string  details
        datetime timestamp
    }

    AUDIT_SYSTEM {
        uuid    id PK
        uuid    tenant_id FK
        string  event_type
        string  user_identifier
        string  module
        string  action
        string  entity
        string  entity_id
        string  details
        datetime timestamp
    }

    TENANT         ||--o{ BRANCH              : "operates"
    TENANT         ||--o{ USER                : "has"
    TENANT         ||--o{ PRODUCT             : "sells"
    TENANT         ||--o{ CATEGORY            : "classifies"
    TENANT         ||--o{ INGREDIENT          : "stocks"
    TENANT         ||--o{ SUPPLIER            : "sources from"
    TENANT         ||--o{ PURCHASE_ORDER      : "creates"
    TENANT         ||--o{ EMPLOYEE            : "employs"
    TENANT         ||--o{ PAYROLL_RUN         : "processes"
    TENANT         ||--o{ CUSTOMER            : "serves"
    TENANT         ||--o{ AUDIT_SECURITY      : "logs"
    TENANT         ||--o{ AUDIT_SYSTEM        : "logs"
    BRANCH         ||--o{ ORDER               : "processes"
    BRANCH         ||--o{ USER                : "staffed by"
    BRANCH         ||--o{ SHIFT               : "schedules"
    BRANCH         ||--o{ EMPLOYEE            : "based at"
    USER           ||--o{ ORDER               : "creates"
    CATEGORY       ||--o{ PRODUCT             : "contains"
    PRODUCT        ||--o{ ORDER_ITEM          : "appears in"
    PRODUCT        ||--o{ PRODUCT_INGREDIENT  : "requires"
    ORDER          ||--o{ ORDER_ITEM          : "contains"
    ORDER          ||--o{ LOYALTY_TRANSACTION : "generates"
    ORDER_ITEM     }o--|| PRODUCT             : "references"
    INGREDIENT     ||--o{ PRODUCT_INGREDIENT  : "used in"
    INGREDIENT     ||--o{ STOCK_MOVEMENT      : "tracks"
    INGREDIENT     ||--o{ PO_ITEM             : "ordered as"
    SUPPLIER       ||--o{ PURCHASE_ORDER      : "fulfills"
    PURCHASE_ORDER ||--o{ PO_ITEM             : "includes"
    EMPLOYEE       ||--o{ SHIFT               : "logs"
    EMPLOYEE       ||--o{ PAYROLL_LINE        : "receives"
    PAYROLL_RUN    ||--o{ PAYROLL_LINE        : "contains"
    CUSTOMER       ||--o{ LOYALTY_TRANSACTION : "earns"
`;

const USECASE_DEFINITION = `flowchart LR
    classDef actor fill:#c45d1a,color:#fff,stroke:#9b4510,rx:30,font-weight:bold
    classDef superadmin fill:#7c3aed,color:#fff,stroke:#5b21b6,rx:8,font-weight:bold
    classDef owner fill:#0284c7,color:#fff,stroke:#075985,rx:8,font-weight:bold
    classDef manager fill:#059669,color:#fff,stroke:#047857,rx:8,font-weight:bold
    classDef barista fill:#d97706,color:#fff,stroke:#b45309,rx:8,font-weight:bold
    classDef invmgr fill:#64748b,color:#fff,stroke:#475569,rx:8,font-weight:bold
    classDef hr fill:#9333ea,color:#fff,stroke:#7e22ce,rx:8,font-weight:bold
    classDef system fill:#1e293b,color:#94a3b8,stroke:#334155,rx:4

    SA(["🛡️ SuperAdmin"]):::actor
    OW(["👑 Business Owner"]):::actor
    MG(["🎯 Manager"]):::actor
    BA(["☕ Barista"]):::actor
    IM(["📦 Inventory Mgr"]):::actor
    HR(["💼 HR / Accountant"]):::actor
    SY(["⚙️ System"]):::actor

    subgraph SaaS["☁️  SaaS Platform (SuperAdmin Only)"]
        direction TB
        UC_SA1[Manage Tenants]:::superadmin
        UC_SA2[View Platform Analytics]:::superadmin
        UC_SA3[Manage Billing & Plans]:::superadmin
        UC_SA4[Configure Global Settings]:::superadmin
        UC_SA5[View All Security Logs]:::superadmin
    end

    subgraph POS_GRP["🧾  Point of Sale"]
        direction TB
        UC_P1[Search & Browse Menu]:::barista
        UC_P2[Add Items to Cart]:::barista
        UC_P3[Apply Discount / Promo]:::manager
        UC_P4[Select Order Type]:::barista
        UC_P5[Process Payment]:::barista
        UC_P6[Void / Refund Order]:::manager
        UC_P7[Print / Send Receipt]:::barista
        UC_PAUTO[Auto-Deduct Inventory]:::system
    end

    subgraph PROD_GRP["🏷️  Products"]
        direction TB
        UC_PR1[Add / Edit Product]:::owner
        UC_PR2[Manage Categories]:::owner
        UC_PR3[Map Ingredients]:::owner
        UC_PR4[Toggle Availability]:::manager
        UC_PR5[View COGS & Margin]:::owner
    end

    subgraph INV_GRP["📦  Inventory"]
        direction TB
        UC_I1[View Stock Levels]:::invmgr
        UC_I2[Adjust Stock Manually]:::invmgr
        UC_I3[Log Wastage]:::invmgr
        UC_I4[Receive Goods from PO]:::invmgr
        UC_ILOW[Trigger Low Stock Alert]:::system
    end

    subgraph PROC_GRP["🚚  Procurement"]
        direction TB
        UC_PO1[Create Purchase Order]:::invmgr
        UC_PO2[Manage Suppliers]:::owner
        UC_PO3[Approve Purchase Order]:::owner
        UC_PO4[Mark Goods Received]:::invmgr
    end

    subgraph SCHED_GRP["🕐  Shifts & Attendance"]
        direction TB
        UC_SH1[Clock In via PIN]:::barista
        UC_SH2[Clock Out]:::barista
        UC_SH3[Build Weekly Roster]:::manager
        UC_SH4[Export DTR]:::hr
        UC_SH5[Override Timekeeping]:::manager
    end

    subgraph PAY_GRP["💰  Payroll"]
        direction TB
        UC_PY1[View Payroll Summary]:::hr
        UC_PY2[Process Payroll Run]:::hr
        UC_PY3[Calculate Deductions]:::system
        UC_PY4[Generate Payslips]:::hr
        UC_PY5[Approve Payroll]:::owner
    end

    subgraph RPT_GRP["📊  Reports & Analytics"]
        direction TB
        UC_R1[View EOD Summary]:::manager
        UC_R2[View COGS Report]:::owner
        UC_R3[Fast vs Slow Items]:::manager
        UC_R4[Branch Comparison]:::owner
        UC_R5[Tax & BIR Export]:::hr
        UC_R6[Export Excel / PDF]:::owner
    end

    subgraph USR_GRP["👥  Users & RBAC"]
        direction TB
        UC_U1[Invite Team Member]:::owner
        UC_U2[Assign Roles]:::owner
        UC_U3[Deactivate User]:::owner
        UC_U4[View User Activity]:::owner
    end

    subgraph LYL_GRP["❤️  Loyalty & CRM"]
        direction TB
        UC_L1[Scan Loyalty Card]:::barista
        UC_L2[Earn Points on Order]:::system
        UC_L3[Redeem Points]:::barista
        UC_L4[View Customer Profile]:::manager
        UC_L5[Send Email Campaign]:::owner
    end

    subgraph AUD_GRP["🔐  Audit & Security"]
        direction TB
        UC_A1[View Security Audit Log]:::owner
        UC_A2[View System Audit Log]:::manager
        UC_A3[Export Audit Trail]:::hr
        UC_A42[Log Security Event]:::system
        UC_A5[Flag Brute Force Alert]:::system
    end

    subgraph BRC_GRP["🏪  Branches"]
        direction TB
        UC_B1[Add New Branch]:::owner
        UC_B2[Transfer Inventory]:::owner
        UC_B3[Set Branch Active]:::owner
    end

    subgraph DB_GRP["🗄️  Database"]
        direction TB
        UC_D1[Manual Backup]:::owner
        UC_D2[View Table Stats]:::owner
        UC_D3[Auto Daily Backup]:::system
        UC_D4[Download Backup]:::owner
    end

    SA --> SaaS
    SA --> AUD_GRP

    OW --> POS_GRP
    OW --> PROD_GRP
    OW --> INV_GRP
    OW --> PROC_GRP
    OW --> SCHED_GRP
    OW --> PAY_GRP
    OW --> RPT_GRP
    OW --> USR_GRP
    OW --> LYL_GRP
    OW --> AUD_GRP
    OW --> BRC_GRP
    OW --> DB_GRP

    MG --> POS_GRP
    MG --> PROD_GRP
    MG --> INV_GRP
    MG --> PROC_GRP
    MG --> SCHED_GRP
    MG --> RPT_GRP
    MG --> LYL_GRP
    MG --> AUD_GRP

    BA --> POS_GRP
    BA --> SCHED_GRP
    BA --> LYL_GRP

    IM --> INV_GRP
    IM --> PROC_GRP
    IM --> PROD_GRP
    IM --> RPT_GRP

    HR --> SCHED_GRP
    HR --> PAY_GRP
    HR --> RPT_GRP
    HR --> USR_GRP
    HR --> AUD_GRP

    SY --> POS_GRP
    SY --> INV_GRP
    SY --> PAY_GRP
    SY --> LYL_GRP
    SY --> AUD_GRP
    SY --> DB_GRP
`;

// ──────────────────────────────────────────────────────────────────────────
// Mermaid renderer using CDN + iframe sandbox
// ──────────────────────────────────────────────────────────────────────────
const MERMAID_CDN = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';

function buildHtml(definition, isDark) {
  const bg        = isDark ? '#0f172a' : '#ffffff';
  const textColor = isDark ? '#f8fafc'  : '#0f172a';
  const edgeColor = isDark ? '#94a3b8'  : '#475569';
  const nodeBg    = isDark ? '#1e293b'  : '#f1f5f9';

  const escaped = definition.replace(/`/g, '\\`');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; background: ${bg}; overflow: auto; }
  #diagram {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 24px;
    min-height: 100%;
  }
  #diagram svg {
    max-width: 100%;
    height: auto;
    border-radius: 12px;
  }
  .mermaid { display: block; width: 100%; }
</style>
</head>
<body>
<div id="diagram">
  <div class="mermaid" id="mermaid-content">
${definition}
  </div>
</div>
<script src="${MERMAID_CDN}"></script>
<script>
  mermaid.initialize({
    startOnLoad: true,
    theme: '${isDark ? 'dark' : 'default'}',
    themeVariables: {
      background:        '${bg}',
      primaryColor:      '#c45d1a',
      primaryTextColor:  '${textColor}',
      primaryBorderColor:'#9b4510',
      lineColor:         '${edgeColor}',
      secondaryColor:    '#5c2400',
      tertiaryColor:     '${nodeBg}',
      edgeLabelBackground: '${nodeBg}',
      fontSize:          '13px',
      fontFamily:        'Inter, system-ui, sans-serif',
    },
    er: {
      diagramPadding: 24,
      layoutDirection: 'LR',
      minEntityWidth:  120,
      minEntityHeight: 35,
      entityPadding:   12,
      useMaxWidth:     false,
    },
    flowchart: {
      diagramPadding: 24,
      htmlLabels:     true,
      rankSpacing:    80,
      nodeSpacing:    40,
      useMaxWidth:    false,
      curve:         'basis',
    },
    securityLevel: 'loose',
  });
</script>
</body>
</html>`;
}

// ──────────────────────────────────────────────────────────────────────────
// Diagram Viewer Component
// ──────────────────────────────────────────────────────────────────────────
const DiagramViewer = ({ definition, isDark, label }) => {
  const iframeRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);

  const html = buildHtml(definition, isDark);
  const blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));

  useEffect(() => {
    return () => URL.revokeObjectURL(blobUrl);
  }, [blobUrl]);

  const handleZoom = (delta) => setZoom((z) => Math.min(3, Math.max(0.4, z + delta)));
  const handleReset = () => setZoom(1);

  const handleCopy = () => {
    navigator.clipboard.writeText(definition).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(definition);
    a.download = `brewtracks-${label.toLowerCase().replace(/\s+/g, '-')}.mmd`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--surface-bg)' }}>
      {/* Toolbar */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b flex-shrink-0 flex-wrap"
        style={{ background: 'var(--surface-base)', borderColor: 'var(--surface-border)' }}
      >
        <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
          {label}
        </span>
        <div className="flex-1" />

        {/* Zoom controls */}
        <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: 'var(--surface-raised)' }}>
          <button
            onClick={() => handleZoom(-0.15)}
            className="p-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <span className="text-xs font-bold w-10 text-center" style={{ color: 'var(--text-primary)' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => handleZoom(0.15)}
            className="p-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
            title="Reset Zoom"
          >
            <RefreshCw size={14} />
          </button>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border"
          style={{
            background: copied ? 'rgba(34,197,94,0.1)' : 'var(--surface-raised)',
            borderColor: copied ? 'var(--color-success)' : 'var(--surface-border)',
            color: copied ? 'var(--color-success)' : 'var(--text-secondary)',
          }}
        >
          <CheckSquare size={12} />
          {copied ? 'Copied!' : 'Copy .mmd'}
        </button>

        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all"
          style={{
            background: 'var(--surface-raised)',
            borderColor: 'var(--surface-border)',
            color: 'var(--text-secondary)',
          }}
        >
          <Download size={12} /> Download
        </button>

        <a
          href={`https://mermaid.live/edit#pako:${btoa(unescape(encodeURIComponent(definition)))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all"
          style={{
            background: 'color-mix(in srgb, var(--color-primary) 10%, transparent)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-primary)',
          }}
        >
          <Maximize2 size={12} /> Open in Mermaid Live
        </a>
      </div>

      {/* 16:9 Diagram Canvas */}
      <div
        className="flex-1 overflow-auto"
        style={{ background: isDark ? '#0a1628' : '#f8fafc', padding: '20px' }}
      >
        <div
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            minHeight: 480,
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s ease',
            borderRadius: 16,
            overflow: 'hidden',
            border: `1px solid var(--surface-border)`,
            background: isDark ? '#0f172a' : '#ffffff',
          }}
        >
          <iframe
            ref={iframeRef}
            src={blobUrl}
            title={label}
            style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
        {zoom !== 1 && (
          <p className="text-center text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
            Use scroll inside the diagram to explore · <button onClick={handleReset} style={{ color: 'var(--color-primary)' }}>Reset zoom</button>
          </p>
        )}
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────────────────
// ERD Legend
// ──────────────────────────────────────────────────────────────────────────
const ERD_DOMAINS = [
  { label: 'SaaS Core',     color: '#7c3aed', entities: ['TENANT', 'BRANCH'] },
  { label: 'Identity/RBAC', color: '#0284c7', entities: ['USER'] },
  { label: 'POS & Orders',  color: '#c45d1a', entities: ['ORDER', 'ORDER_ITEM', 'LOYALTY_TRANSACTION'] },
  { label: 'Products',      color: '#d97706', entities: ['PRODUCT', 'CATEGORY', 'PRODUCT_INGREDIENT'] },
  { label: 'Inventory',     color: '#059669', entities: ['INGREDIENT', 'STOCK_MOVEMENT'] },
  { label: 'Procurement',   color: '#0891b2', entities: ['SUPPLIER', 'PURCHASE_ORDER', 'PO_ITEM'] },
  { label: 'HR & Payroll',  color: '#e11d48', entities: ['EMPLOYEE', 'SHIFT', 'PAYROLL_RUN', 'PAYROLL_LINE'] },
  { label: 'Loyalty & CRM', color: '#f59e0b', entities: ['CUSTOMER', 'LOYALTY_TRANSACTION'] },
  { label: 'Audit',         color: '#a855f7', entities: ['AUDIT_SECURITY', 'AUDIT_SYSTEM'] },
];

const UC_ROLES = [
  { label: 'SuperAdmin',     color: '#7c3aed' },
  { label: 'Business Owner', color: '#0284c7' },
  { label: 'Manager',        color: '#059669' },
  { label: 'Barista',        color: '#d97706' },
  { label: 'Inventory Mgr',  color: '#64748b' },
  { label: 'HR/Accountant',  color: '#9333ea' },
  { label: 'System (Auto)',  color: '#1e293b' },
];

// ──────────────────────────────────────────────────────────────────────────
// Main Page
// ──────────────────────────────────────────────────────────────────────────
export const DiagramsPage = () => {
  const { mode } = useThemeStore();
  const isDark = mode === 'dark';
  const [activeDiagram, setActiveDiagram] = useState('erd');
  const [showLegend, setShowLegend] = useState(true);

  const DIAGRAMS = [
    {
      id: 'erd',
      label: 'Entity-Relationship Diagram (ERD)',
      short: 'ERD — 24 Entities',
      icon: Database,
      definition: ERD_DEFINITION,
      legendItems: ERD_DOMAINS,
      legendTitle: 'Domain Color Key',
      note: 'LR layout · 24 entities · 28 relationships · Foreign key annotations',
    },
    {
      id: 'usecase',
      label: 'Use Case Diagram — All 6 Actor Roles',
      short: 'Use Cases — 6 Actors',
      icon: GitBranch,
      definition: USECASE_DEFINITION,
      legendItems: UC_ROLES,
      legendTitle: 'Actor / Role Legend',
      note: 'LR layout · 6 actor roles · 13 functional domains · 53+ use cases',
    },
  ];

  const current = DIAGRAMS.find((d) => d.id === activeDiagram);

  return (
    <div
      className="flex flex-col page-enter"
      style={{ height: 'calc(100vh - var(--header-height))', margin: '-28px', overflow: 'hidden' }}
    >
      {/* Page Header */}
      <div
        className="flex items-center gap-3 px-6 py-3 border-b flex-shrink-0 flex-wrap"
        style={{ background: 'var(--surface-base)', borderColor: 'var(--surface-border)' }}
      >
        <div>
          <h1 className="text-base font-black" style={{ color: 'var(--text-primary)' }}>
            System Diagrams
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Live Mermaid.js · 16:9 canvas · untangled layout
          </p>
        </div>

        {/* Diagram type switcher */}
        <div className="flex gap-1.5 ml-4">
          {DIAGRAMS.map((d) => (
            <button
              key={d.id}
              id={`diagram-tab-${d.id}`}
              onClick={() => setActiveDiagram(d.id)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all"
              style={{
                background: activeDiagram === d.id ? 'var(--color-primary)' : 'var(--surface-raised)',
                borderColor: activeDiagram === d.id ? 'var(--color-primary)' : 'var(--surface-border)',
                color: activeDiagram === d.id ? '#fff' : 'var(--text-muted)',
              }}
            >
              <d.icon size={13} />
              {d.short}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <button
          onClick={() => setShowLegend((v) => !v)}
          className="px-3 py-2 rounded-xl text-xs font-bold border transition-all"
          style={{
            background: showLegend ? 'var(--surface-overlay)' : 'var(--surface-raised)',
            borderColor: 'var(--surface-border)',
            color: 'var(--text-secondary)',
          }}
        >
          {showLegend ? 'Hide Legend' : 'Show Legend'}
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Diagram */}
        <div className="flex-1 overflow-hidden flex flex-col" style={{ minWidth: 0 }}>
          {/* Note bar */}
          <div
            className="px-4 py-2 text-xs flex items-center gap-2 border-b flex-shrink-0"
            style={{ background: 'color-mix(in srgb, var(--color-primary) 6%, var(--surface-base))', borderColor: 'var(--surface-border)', color: 'var(--text-muted)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] animate-pulse flex-shrink-0" />
            {current.note}
            <span className="flex-1" />
            <span>Tip: Use zoom controls or scroll inside diagram to explore</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <DiagramViewer
              key={`${activeDiagram}-${isDark}`}
              definition={current.definition}
              isDark={isDark}
              label={current.label}
            />
          </div>
        </div>

        {/* Legend Sidebar */}
        {showLegend && (
          <div
            className="w-52 flex-shrink-0 flex flex-col border-l overflow-y-auto"
            style={{ background: 'var(--surface-base)', borderColor: 'var(--surface-border)' }}
          >
            <div className="px-3 py-3 border-b" style={{ borderColor: 'var(--surface-border)' }}>
              <p className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {current.legendTitle}
              </p>
            </div>

            <div className="p-3 space-y-1.5">
              {current.legendItems.map((item) => (
                <div key={item.label} className="flex items-start gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0 mt-0.5"
                    style={{ background: item.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.label}
                    </p>
                    {item.entities && (
                      <p className="text-xs leading-tight mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {item.entities.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Relationship notation */}
            {activeDiagram === 'erd' && (
              <>
                <div className="px-3 py-3 border-t border-b" style={{ borderColor: 'var(--surface-border)' }}>
                  <p className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Cardinality Notation
                  </p>
                </div>
                <div className="p-3 space-y-1.5">
                  {[
                    { sym: '||--||', label: 'Exactly one to one' },
                    { sym: '||--o{', label: 'One to zero-or-many' },
                    { sym: '}o--||', label: 'Zero-or-many to one' },
                    { sym: '}|--|{', label: 'Many to many' },
                  ].map(({ sym, label }) => (
                    <div key={sym} className="flex flex-col gap-0.5">
                      <code className="text-xs font-mono px-1.5 py-0.5 rounded" style={{ background: 'var(--surface-raised)', color: 'var(--color-primary)' }}>
                        {sym}
                      </code>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Stats */}
            <div className="p-3 mt-auto border-t" style={{ borderColor: 'var(--surface-border)' }}>
              {activeDiagram === 'erd' ? (
                <>
                  <p className="text-xs font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>Stats</p>
                  {[
                    { label: 'Tables', value: '24' },
                    { label: 'Relationships', value: '28' },
                    { label: 'FK Columns', value: '32+' },
                    { label: 'Multi-tenant', value: 'Row-Level' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-xs py-0.5">
                      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                      <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{value}</span>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <p className="text-xs font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>Stats</p>
                  {[
                    { label: 'Actor roles', value: '6' },
                    { label: 'Use cases', value: '53+' },
                    { label: 'Domains', value: '13' },
                    { label: 'System actors', value: '1' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-xs py-0.5">
                      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                      <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{value}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
