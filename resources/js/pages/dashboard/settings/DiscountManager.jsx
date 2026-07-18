// --- Discount & Promo Manager ---------------------------------------------
// Manage promotions, promo codes, SC/PWD, gift certificates, and time-based promos.

import { useState } from 'react';
import { useDiscounts, useDiscountSettings, useCreateDiscount, useToggleDiscount } from '../../../hooks/useApi';
import { getApiErrorMessage } from '../../../lib/apiErrors';
import { SectionHeader, Button, Card, TabBar } from '../../../components/ui/index';
import { StatusText } from '../../../components/ui/StatusText';
import { Plus, Tag, Clock, Gift, Users } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';

const today = new Date('2026-04-22');
const getDiscountStatus = (d) => {
  if (!d.isActive) return 'inactive';
  if (d.expiresAt && new Date(d.expiresAt) < today) return 'expired';
  if (d.usageLimit && d.usageCount >= d.usageLimit) return 'depleted';
  return 'active';
};

const Toggle = ({ checked, onChange }) => (
  <div
  onClick={onChange}
  className="w-10 h-6 rounded-full relative cursor-pointer transition-colors flex-shrink-0"
  style={{ background: checked ? 'var(--color-primary)' : 'var(--surface-overlay)' }}
  >
  <div className={clsx('absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform', checked ? 'translate-x-5' : 'translate-x-1')} />
  </div>
);

const TAB_TYPE_MAP = {
  'promo_codes': 'promo_code',
  'gift_certs': 'gift_certificate',
  'time_based': 'time_based',
  'sc_pwd': 'sc_pwd',
};

export const DiscountManager = () => {
  const [tab, setTab] = useState('promo_codes');
  const [showModal, setShowModal] = useState(false);
  const [newForm, setNewForm] = useState({
  name: '', discountType: 'percentage', value: '', expiresAt: '', usageLimit: '',
  });
  const updForm = (f, v) => setNewForm((p) => ({ ...p, [f]: v }));

  const { data: apiDiscounts } = useDiscounts();
  const { data: apiSettings } = useDiscountSettings();
  const createMutation = useCreateDiscount();
  const toggleMutation = useToggleDiscount();

  const discounts = Array.isArray(apiDiscounts) ? apiDiscounts : (apiDiscounts?.items ?? []);
  const settings = apiSettings ?? { discountsEnabled: true, scPwdEnabled: false };

  const toggleDiscount = async (id, currentActive) => {
  try {
  await toggleMutation.mutateAsync({ id, isActive: !currentActive });
  } catch (e) {
  toast.error(getApiErrorMessage(e, 'Failed to update discount.'));
  }
  };

  const handleCreate = async () => {
  if (!newForm.name || !newForm.value) return;
  const typeMap = { promo_codes: 'promo_code', sc_pwd: 'sc_pwd', time_based: 'time_based', gift_certs: 'gift_certificate' };
  try {
  await createMutation.mutateAsync({
  name: newForm.name,
  type: typeMap[tab],
  discountType: newForm.discountType,
  value: parseFloat(newForm.value),
  vatExempt: newForm.discountType === 'percentage' && parseFloat(newForm.value) >= 20,
  isActive: true,
  usageLimit: newForm.usageLimit ? parseInt(newForm.usageLimit) : null,
  expiresAt: newForm.expiresAt || null,
  scheduleJson: null,
  notes: null,
  });
  toast.success('Discount created.');
  setNewForm({ name: '', discountType: 'percentage', value: '', expiresAt: '', usageLimit: '' });
  setShowModal(false);
  } catch {
  toast.error('Failed to create discount.');
  }
  };

  const typeFilter = TAB_TYPE_MAP[tab];
  const tabDiscounts = discounts.filter((d) => d.type === typeFilter);

  if (!settings.discountsEnabled) {
  return (
  <div className="page-enter">
  <SectionHeader title="Discount & Promo Manager" subtitle="Manage all customer discounts and promotions" />
  <Card className="mt-5 text-center py-12">
  <Tag size={36} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
  <p className="font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Discounts are disabled</p>
  <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Enable discounts in Module Settings to use this feature.</p>
  </Card>
  </div>
  );
  }

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Discount & Promo Manager"
  subtitle="Manage promotions, promo codes, SC/PWD, and gift certificates"
  actions={<Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowModal(true)}>Create</Button>}
  />

  {/* Master toggles */}
  <Card>
  <h3 className="font-bold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Module Toggles</h3>
  <div className="space-y-3">
  {[
  { key: 'discountsEnabled', label: 'Discounts & Promos Master Switch', critical: true },
  { key: 'scPwdEnabled', label: 'SC / PWD Discounts (RA 9994)' },
  { key: 'promoCodesEnabled', label: 'Promotional Codes' },
  { key: 'giftCertificatesEnabled', label: 'Gift Certificates' },
  { key: 'timeBasedPromosEnabled', label: 'Time-Based Promotions' },
  ].map(({ key, label, critical }) => (
  <div key={key} className="flex items-center justify-between py-2 border-b last:border-0"
  style={{ borderColor: 'var(--surface-border)' }}>
  <p className={clsx('text-sm font-medium', critical && 'text-warning')} style={{ color: critical ? undefined : 'var(--text-primary)' }}>
  {label}
  </p>
  <Toggle checked={settings[key] ?? false} onChange={() => { }} />
  </div>
  ))}
  </div>
  </Card>

  {/* Tabs */}
  <TabBar
  active={tab}
  onChange={setTab}
  tabs={[
  { id: 'promo_codes', label: 'Promo Codes', icon: Tag, badge: discounts.filter((d) => d.type === 'promo_code').length },
  { id: 'sc_pwd', label: 'SC / PWD', icon: Users, badge: discounts.filter((d) => d.type === 'sc_pwd').length },
  { id: 'time_based', label: 'Time-Based', icon: Clock, badge: discounts.filter((d) => d.type === 'time_based').length },
  { id: 'gift_certs', label: 'Gift Certs', icon: Gift, badge: discounts.filter((d) => d.type === 'gift_certificate').length },
  ]}
  />

  {/* Table */}
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>Name</th>
  <th>Discount</th>
  <th className="hidden md:table-cell">Usage</th>
  <th className="hidden lg:table-cell">Expires</th>
  <th>Status</th>
  <th>Active</th>
  </tr>
  </thead>
  <tbody>
  {tabDiscounts.map((d) => {
  const status = getDiscountStatus(d);
  const discId = d.discountId ?? d.id;
  return (
  <tr key={discId}>
  <td>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{d.name}</p>
  {d.notes && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.notes}</p>}
  </td>
  <td className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
  {d.discountType === 'percentage' ? `${d.value}%` : `Php ${d.value}`}
  {d.vatExempt && <span className="text-xs ml-1 text-info">(VAT-exempt)</span>}
  </td>
  <td className="text-sm hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
  {d.usageCount} {d.usageLimit ? `/ ${d.usageLimit}` : ''}
  </td>
  <td className="text-xs hidden lg:table-cell" style={{ color: 'var(--text-muted)' }}>
  {d.expiresAt ?? 'No expiry'}
  </td>
  <td><StatusText status={status} /></td>
  <td>
  <Toggle checked={d.isActive} onChange={() => toggleDiscount(discId, d.isActive)} />
  </td>
  </tr>
  );
  })}
  {tabDiscounts.length === 0 && (
  <tr>
  <td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
  No {tab.replace('_', ' ')} configured.
  </td>
  </tr>
  )}
  </tbody>
  </table>
  </div>

  {/* Quick Create Modal */}
  {showModal && (
  <div className="modal-backdrop">
  <div className="modal-panel modal-md">
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Create Discount / Promo</h2>
  <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:opacity-70" style={{ color: 'var(--text-muted)' }}></button>
  </div>
  <div className="space-y-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Name *</label>
  <input type="text" className="input-base" placeholder="Promo name or code" value={newForm.name} onChange={(e) => updForm('name', e.target.value)} />
  </div>
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Type</label>
  <select className="input-base" value={newForm.discountType} onChange={(e) => updForm('discountType', e.target.value)}>
  <option value="percentage">Percentage</option>
  <option value="fixed">Fixed Amount</option>
  </select>
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Value *</label>
  <input type="number" className="input-base" placeholder="e.g. 10 or 100" value={newForm.value} onChange={(e) => updForm('value', e.target.value)} />
  </div>
  </div>
  <div className="grid grid-cols-2 gap-3">
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Expiry Date (optional)</label>
  <input type="date" className="input-base" value={newForm.expiresAt} onChange={(e) => updForm('expiresAt', e.target.value)} />
  </div>
  <div>
  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>Usage Limit (optional)</label>
  <input type="number" className="input-base" placeholder="Unlimited" value={newForm.usageLimit} onChange={(e) => updForm('usageLimit', e.target.value)} />
  </div>
  </div>
  </div>
  <div className="flex gap-2 justify-end mt-5">
  <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
  <Button variant="brand" onClick={handleCreate} disabled={!newForm.name || !newForm.value}>Create</Button>
  </div>
  </div>
  </div>
  )}
  </div>
  );
};
