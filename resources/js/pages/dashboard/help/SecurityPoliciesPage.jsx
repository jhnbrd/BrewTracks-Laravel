// ─── Security Policies Page ───────────────────────────────────────────────
// In-app viewer for all BrewTracks security and compliance policies.
// Tabs: Security | Privacy | Terms | Password | Data Retention | Acceptable Use | Cookies

import { useState } from 'react';
import { Shield, Lock, FileText, Key, Database, AlertTriangle, Cookie } from 'lucide-react';

const TABS = [
    { id: 'security',    label: 'Security',       icon: Shield },
    { id: 'privacy',     label: 'Privacy',         icon: Lock },
    { id: 'terms',       label: 'Terms of Service', icon: FileText },
    { id: 'password',    label: 'Password Policy', icon: Key },
    { id: 'retention',   label: 'Data Retention',  icon: Database },
    { id: 'acceptable',  label: 'Acceptable Use',  icon: AlertTriangle },
    { id: 'cookies',     label: 'Cookies',         icon: Cookie },
];

// ── Inline policy content (mirrors md/policies/*.md) ───────────────────────

const SECURITY_CONTENT = [
    { heading: 'Overview', body: 'BrewTracks is committed to protecting tenant data and system integrity through defence-in-depth security practices.' },
    { heading: 'Authentication Requirements', body: 'Minimum password length: 8 characters with complexity (uppercase, lowercase, digit, special character). Account lockout after 5 failed attempts (30 min). Cloudflare Turnstile on every login. 15-minute access tokens + 7-day HTTP-only refresh cookie.' },
    { heading: 'Security Headers', body: 'All API responses include X-Content-Type-Options, X-Frame-Options: DENY, Referrer-Policy, Permissions-Policy, and a strict Content-Security-Policy in production. HSTS is enforced in production.' },
    { heading: 'Transport Security', body: 'The production deployment runs exclusively over HTTPS via Cloudflare Zero Trust Tunnel. All HTTP traffic is redirected to HTTPS.' },
    { heading: 'Vulnerability Disclosure', body: 'Report vulnerabilities responsibly to security@jhnbrd.com. Do not publicly disclose before resolution. We aim to respond within 48 hours and patch critical issues within 7 days.' },
    { heading: 'Data Retention', body: 'Audit logs retained 12 months minimum. Soft-deleted records retained 90 days. Password reset tokens expire after 15 minutes.' },
];

const PRIVACY_CONTENT = [
    { heading: 'What Data We Collect', body: 'Account data (name, email, hashed password, role), session data (IP address, device info, login timestamps), operational data entered by staff, and security audit logs.' },
    { heading: 'How We Use Your Data', body: 'To authenticate users, provide core application features, and maintain accountability via audit trails. We do NOT sell or share your data with third parties for marketing.' },
    { heading: 'Data Storage', body: 'All data is stored in tenant-isolated databases. Passwords are hashed using BCrypt (cost factor 12) — we cannot recover them. Databases are encrypted at rest.' },
    { heading: 'Your Rights', body: 'Right to access (request a copy), right to deletion (subject to legal retention requirements), right to correction (via Settings profile). Contact: privacy@jhnbrd.com.' },
];

const TERMS_CONTENT = [
    { heading: 'Acceptance', body: 'By using BrewTracks, you agree to these Terms of Service. If you do not agree, do not use the platform.' },
    { heading: 'Use of the Platform', body: 'BrewTracks is licensed for registered tenant businesses only. You must not attempt to access other tenants\' data or reverse-engineer the platform.' },
    { heading: 'Account Security', body: 'You are responsible for all actions performed under your account. Report unauthorized access immediately to security@jhnbrd.com.' },
    { heading: 'Prohibited Activities', body: 'Uploading malicious code, attempting injection attacks, credential sharing, automated scraping, or using the platform for illegal purposes.' },
    { heading: 'Limitation of Liability', body: 'BrewTracks is provided "as is." We are not liable for business losses from downtime, data loss, or unauthorized access resulting from user negligence.' },
    { heading: 'Termination', body: 'We reserve the right to terminate accounts that violate these terms without notice. Contact: legal@jhnbrd.com.' },
];

const PASSWORD_CONTENT = [
    { heading: 'Requirements', body: 'Minimum 8 characters. Must include: uppercase (A–Z), lowercase (a–z), digit (0–9), and special character (!@#$%^&* etc.). Must not contain your username or email local-part.' },
    { heading: 'Password Storage', body: 'Passwords are hashed using BCrypt (work factor 12). Plain-text passwords are never stored, logged, or transmitted. We cannot recover your password — only reset it.' },
    { heading: 'Password Reset', body: 'Use "Forgot password?" on the login page. A one-time reset link is emailed (expires in 15 minutes). After reset, all active sessions are revoked.' },
    { heading: 'Account Lockout', body: '5 consecutive failed logins triggers a 30-minute lockout. The counter resets on successful login after the lockout expires.' },
];

const RETENTION_CONTENT = [
    { heading: 'Active Records', body: 'Retained indefinitely while subscription is active (orders, products, inventory, employees, payroll).' },
    { heading: 'Soft-Deleted Records', body: 'Retained 90 days in the Archive module. Tenant owners can restore within this window. After 90 days, permanently deleted.' },
    { heading: 'User Sessions', body: 'Revoked/expired sessions purged after 30 days.' },
    { heading: 'Password Reset Tokens', body: 'Unused tokens expire after 15 minutes. All tokens are purged daily.' },
    { heading: 'Audit Logs', body: 'Security, transaction, and inventory logs: 12 months. Financial and payroll audit logs: 7 years (legal/tax compliance).' },
    { heading: 'Subscription Cancellation', body: 'Tenant data retained 30 days after cancellation, then permanently deleted. 14-day advance notice is sent before deletion.' },
];

const ACCEPTABLE_CONTENT = [
    { heading: 'Acceptable Uses', body: 'Managing café operations, generating business reports, configuring branches/products/pricing, and managing staff accounts within your assigned role.' },
    { heading: 'Security Violations', body: 'Attempting to access another tenant\'s data, bypassing authentication, automated brute-force attacks, or testing for vulnerabilities without written permission.' },
    { heading: 'Data Misuse', body: 'Uploading illegal content, processing personal data beyond operational necessity, or sharing exported data with unauthorized parties.' },
    { heading: 'System Abuse', body: 'Sending excessive API requests (DDoS), reverse-engineering proprietary logic, or introducing malware or unauthorized scripts.' },
    { heading: 'Enforcement', body: 'Violations may result in account suspension, tenancy termination without refund, or reporting to relevant authorities. Contact: security@jhnbrd.com.' },
];

const COOKIE_CONTENT = [
    { heading: 'Cookies We Use', body: 'One essential cookie: refresh_token — HTTP-only, Secure, SameSite=Strict (prod) / Lax (dev), 7-day expiry. This maintains your session across page reloads.' },
    { heading: 'Access Tokens', body: 'JWT access tokens (15-minute lifetime) are stored in memory only — not in localStorage or cookies. They are reissued silently using the refresh cookie.' },
    { heading: 'Third-Party Cookies', body: 'Cloudflare Turnstile (used on the login and forgot-password pages) may set its own cookies subject to Cloudflare\'s privacy policy. No analytics or tracking cookies are used.' },
    { heading: 'Cookie Control', body: 'The refresh_token cookie is essential for authentication. Block it and you will need to log in on every page reload. Log out to delete the cookie and revoke your session.' },
];

const CONTENT_MAP = {
    security:   SECURITY_CONTENT,
    privacy:    PRIVACY_CONTENT,
    terms:      TERMS_CONTENT,
    password:   PASSWORD_CONTENT,
    retention:  RETENTION_CONTENT,
    acceptable: ACCEPTABLE_CONTENT,
    cookies:    COOKIE_CONTENT,
};

export function SecurityPoliciesPage() {
    const [activeTab, setActiveTab] = useState('security');
    const sections = CONTENT_MAP[activeTab] ?? [];

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center gap-3">
                <Shield size={22} style={{ color: 'var(--color-primary)' }} />
                <div>
                    <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Security &amp; Policies
                    </h1>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        BrewTracks compliance and security documentation
                    </p>
                </div>
            </div>

            {/* Tab bar */}
            <div className="flex flex-wrap gap-1.5 border-b pb-2" style={{ borderColor: 'var(--border-color)' }}>
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        style={{
                            background:  activeTab === id ? 'var(--color-primary)' : 'transparent',
                            color:       activeTab === id ? '#fff' : 'var(--text-secondary)',
                            border:      `1px solid ${activeTab === id ? 'transparent' : 'var(--border-color)'}`,
                        }}
                    >
                        <Icon size={13} />
                        {label}
                    </button>
                ))}
            </div>

            {/* Policy content */}
            <div className="space-y-4">
                {sections.map((section) => (
                    <div
                        key={section.heading}
                        className="rounded-xl border p-5"
                        style={{ background: 'var(--surface-card)', borderColor: 'var(--border-color)' }}
                    >
                        <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                            {section.heading}
                        </h3>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {section.body}
                        </p>
                    </div>
                ))}
            </div>

            {/* Footer note */}
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Last reviewed: July 2025 · Full policy documents available in{' '}
                <code className="px-1 py-0.5 rounded text-xs" style={{ background: 'var(--surface-input)' }}>
                    md/policies/
                </code>
            </p>
        </div>
    );
}
