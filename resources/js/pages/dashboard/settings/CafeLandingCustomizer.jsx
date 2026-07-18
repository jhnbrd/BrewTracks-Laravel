// --- Cafe Landing Page Customizer -------------------------------------------
// Allows cafe owners to customize their public-facing store page.
// Route: /dashboard/settings/cafe-page

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTenantStore } from '../../../store/useTenantStore';
import { useSettings, useUpdateSettings } from '../../../hooks/useApi';
import { Card, Button, Badge, SectionHeader } from '../../../components/ui/index';
import {
  Globe, Eye, Palette, Clock, Image, Coffee, Star,
  MessageCircle, Link as LinkIcon, Wifi, Save, ExternalLink,
  Plus, Trash2, MapPin, Phone, Mail, CheckCircle2,
} from 'lucide-react';
import { clsx } from 'clsx';

const SECTION_TABS = [
  { id: 'branding',  label: 'Branding',  icon: Palette  },
  { id: 'hero',  label: 'Hero Section', icon: Star  },
  { id: 'menu',  label: 'Featured Menu',icon: Coffee  },
  { id: 'hours',  label: 'Hours',  icon: Clock  },
  { id: 'contact',  label: 'Contact',  icon: Phone  },
];

const InputField = ({ label, value, onChange, placeholder, type = 'text', hint }) => (
  <div>
  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
  <input
  type={type}
  value={value}
  onChange={e => onChange(e.target.value)}
  placeholder={placeholder}
  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  {hint && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{hint}</p>}
  </div>
);

const TextareaField = ({ label, value, onChange, placeholder, rows = 3 }) => (
  <div>
  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
  <textarea
  rows={rows}
  value={value}
  onChange={e => onChange(e.target.value)}
  placeholder={placeholder}
  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none resize-none transition-all"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
);

export const CafeLandingCustomizer = () => {
  const navigate = useNavigate();
  const { tenant } = useTenantStore();
  const { data: settingsData } = useSettings();
  const updateMut = useUpdateSettings();
  const [tab, setTab] = useState('branding');
  const [saved, setSaved] = useState(false);

  const parseLanding = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'string') {
  try { return JSON.parse(raw); } catch { return {}; }
  }
  return raw;
  };

  const tenantLp = parseLanding(settingsData?.landingPageJson) || tenant?.landingPage || {};
  const [form, setForm] = useState({
  enabled:  tenantLp.enabled ?? true,
  accentColor:  tenantLp.accentColor || tenant?.primaryColor || '#c45d1a',
  heroTagline:  tenantLp.heroTagline || '',
  heroSubtitle:  tenantLp.heroSubtitle || '',
  announcementText: tenantLp.announcementText || '',
  showWifi:  tenantLp.showWifi ?? true,
  wifiPassword:  tenantLp.wifiPassword || '',
  facebook:  tenantLp.socialLinks?.facebook || '',
  instagram:  tenantLp.socialLinks?.instagram || '',
  viber:  tenantLp.socialLinks?.viber || '',
  hours:  tenantLp.hours || [
  { day: 'Mon – Fri', open: '7:00 AM', close: '9:00 PM' },
  { day: 'Saturday',  open: '8:00 AM', close: '10:00 PM' },
  { day: 'Sunday',  open: '9:00 AM', close: '8:00 PM' },
  ],
  featuredProducts: tenantLp.featuredProducts || [],
  });

  useEffect(() => {
  const lp = parseLanding(settingsData?.landingPageJson);
  if (!lp || Object.keys(lp).length === 0) return;
  setForm((f) => ({
  ...f,
  enabled: lp.enabled ?? f.enabled,
  accentColor: lp.accentColor || f.accentColor,
  heroTagline: lp.heroTagline ?? f.heroTagline,
  heroSubtitle: lp.heroSubtitle ?? f.heroSubtitle,
  announcementText: lp.announcementText ?? f.announcementText,
  showWifi: lp.showWifi ?? f.showWifi,
  wifiPassword: lp.wifiPassword ?? f.wifiPassword,
  facebook: lp.socialLinks?.facebook ?? f.facebook,
  instagram: lp.socialLinks?.instagram ?? f.instagram,
  viber: lp.socialLinks?.viber ?? f.viber,
  hours: lp.hours?.length ? lp.hours : f.hours,
  featuredProducts: lp.featuredProducts?.length ? lp.featuredProducts : f.featuredProducts,
  }));
  }, [settingsData?.landingPageJson]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const buildLandingJson = () => JSON.stringify({
  enabled: form.enabled,
  accentColor: form.accentColor,
  heroTagline: form.heroTagline,
  heroSubtitle: form.heroSubtitle,
  announcementText: form.announcementText,
  showWifi: form.showWifi,
  wifiPassword: form.wifiPassword,
  socialLinks: { facebook: form.facebook, instagram: form.instagram, viber: form.viber },
  hours: form.hours,
  featuredProducts: form.featuredProducts,
  coverGradient: `linear-gradient(135deg, ${form.accentColor}40 0%, #0f0a05 100%)`,
  });

  const handleSave = async () => {
  await updateMut.mutateAsync({ landingPageJson: buildLandingJson() });
  setSaved(true);
  setTimeout(() => setSaved(false), 3000);
  };

  const handlePreview = () => {
  const slug = tenant?.slug || 'your-cafe';
  window.open(`/cafe/${slug}`, '_blank');
  };

  const addHour = () => set('hours', [...form.hours, { day: '', open: '', close: '' }]);
  const removeHour = (i) => set('hours', form.hours.filter((_, idx) => idx !== i));
  const setHour = (i, field, val) => set('hours', form.hours.map((h, idx) => idx === i ? { ...h, [field]: val } : h));

  const addProduct = () => set('featuredProducts', [...form.featuredProducts, { name: '', price: 0, desc: '', tag: '' }]);
  const removeProduct = (i) => set('featuredProducts', form.featuredProducts.filter((_, idx) => idx !== i));
  const setProduct = (i, field, val) => set('featuredProducts', form.featuredProducts.map((p, idx) => idx === i ? { ...p, [field]: val } : p));

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Cafe Public Page"
  subtitle="Customize the public-facing landing page your customers see."
  actions={
  <div className="flex items-center gap-2">
  <Button variant="outline" size="sm" onClick={handlePreview} leftIcon={<Eye size={14} />}>
  Preview
  </Button>
  <Button variant="brand" size="sm" onClick={handleSave} disabled={updateMut.isPending} leftIcon={saved ? <CheckCircle2 size={14} /> : <Save size={14} />}>
  {updateMut.isPending ? 'Saving…' : saved ? 'Saved!' : 'Save Changes'}
  </Button>
  </div>
  }
  />

  {/* Page enable toggle + public URL */}
  <Card className="p-4">
  <div className="flex items-center justify-between gap-4">
  <div className="flex items-center gap-3">
  <Globe size={18} style={{ color: 'var(--color-primary)' }} />
  <div>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Public Cafe Page</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  {window.location.origin}/cafe/{tenant?.slug || 'your-slug'}
  </p>
  </div>
  </div>
  <div className="flex items-center gap-3">
  <Button
  variant="ghost"
  size="xs"
  onClick={handlePreview}
  leftIcon={<ExternalLink size={12} />}
  >
  Open
  </Button>
  <button
  onClick={() => set('enabled', !form.enabled)}
  className={clsx('w-11 h-6 rounded-full relative transition-colors')}
  style={{ background: form.enabled ? 'var(--color-primary)' : 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}
  >
  <div className={clsx('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.enabled ? 'translate-x-5' : 'translate-x-0.5')} />
  </button>
  <Badge variant={form.enabled ? 'success' : 'default'} size="xs">
  {form.enabled ? 'Live' : 'Hidden'}
  </Badge>
  </div>
  </div>
  </Card>

  {/* Section tabs */}
  <div className="flex items-center gap-1 p-1 rounded-xl overflow-x-auto" style={{ background: 'var(--surface-raised)' }}>
  {SECTION_TABS.map(t => {
  const Icon = t.icon;
  return (
  <button
  key={t.id}
  onClick={() => setTab(t.id)}
  className={clsx(
  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-150 flex-shrink-0',
  tab === t.id ? 'text-white' : 'hover:opacity-80'
  )}
  style={{
  background: tab === t.id ? 'var(--color-primary)' : 'transparent',
  color: tab === t.id ? 'white' : 'var(--text-muted)',
  }}
  >
  <Icon size={14} />
  {t.label}
  </button>
  );
  })}
  </div>

  {/* Tab: Branding */}
  {tab === 'branding' && (
  <Card>
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Brand Settings</h2>
  <div className="grid sm:grid-cols-2 gap-4">
  <div>
  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
  Accent Color
  </label>
  <div className="flex items-center gap-3">
  <input
  type="color"
  value={form.accentColor}
  onChange={e => set('accentColor', e.target.value)}
  className="w-12 h-10 rounded-xl cursor-pointer p-0.5 border"
  style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}
  />
  <input
  type="text"
  value={form.accentColor}
  onChange={e => set('accentColor', e.target.value)}
  className="flex-1 px-3 py-2.5 rounded-xl text-sm font-mono outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  placeholder="#c45d1a"
  />
  </div>
  <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>Used for buttons, product prices, highlights.</p>
  </div>

  <div className="flex flex-col gap-2">
  <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Color Preview</label>
  <div className="flex gap-2">
  <div className="flex-1 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold transition-colors"
  style={{ background: form.accentColor }}>
  Button
  </div>
  <div className="flex-1 h-10 rounded-xl flex items-center justify-center text-xs font-bold transition-colors"
  style={{ background: `${form.accentColor}20`, color: form.accentColor, border: `1px solid ${form.accentColor}40` }}>
  Tag
  </div>
  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black transition-colors"
  style={{ background: form.accentColor }}>
  {(tenant?.name || 'B')[0]}
  </div>
  </div>
  </div>
  </div>
  </Card>
  )}

  {/* Tab: Hero */}
  {tab === 'hero' && (
  <Card>
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Hero Section</h2>
  <div className="space-y-4">
  <InputField
  label="Tagline (short, punchy)"
  value={form.heroTagline}
  onChange={v => set('heroTagline', v)}
  placeholder="Where every cup tells a story."
  hint="Displayed prominently below your cafe name."
  />
  <TextareaField
  label="Subtitle / Description"
  value={form.heroSubtitle}
  onChange={v => set('heroSubtitle', v)}
  placeholder="A short paragraph about your cafe..."
  rows={3}
  />
  <InputField
  label="Announcement Banner Text (optional)"
  value={form.announcementText}
  onChange={v => set('announcementText', v)}
  placeholder="e.g. Now open in BGC! Visit our newest branch..."
  hint="Leave blank to hide the announcement banner."
  />
  </div>
  </Card>
  )}

  {/* Tab: Menu */}
  {tab === 'menu' && (
  <Card>
  <div className="flex items-center justify-between mb-4">
  <div>
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Featured Menu Items</h2>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Up to 6 items displayed on your public page.</p>
  </div>
  <Button variant="outline" size="sm" onClick={addProduct} leftIcon={<Plus size={14} />}>
  Add Item
  </Button>
  </div>
  <div className="space-y-3">
  {form.featuredProducts.length === 0 && (
  <div className="text-center py-8">
  <Coffee size={32} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No featured products yet. Add some!</p>
  </div>
  )}
  {form.featuredProducts.map((prod, i) => (
  <div key={i} className="grid sm:grid-cols-4 gap-3 p-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <div className="sm:col-span-2">
  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Product Name</label>
  <input
  type="text"
  value={prod.name}
  onChange={e => setProduct(i, 'name', e.target.value)}
  placeholder="e.g. Signature Cold Brew"
  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
  style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  <div>
  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Price (Php)</label>
  <input
  type="number"
  value={prod.price}
  onChange={e => setProduct(i, 'price', Number(e.target.value))}
  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
  style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  <div>
  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Tag (optional)</label>
  <div className="flex gap-1">
  <select
  value={prod.tag || ''}
  onChange={e => setProduct(i, 'tag', e.target.value || null)}
  className="flex-1 px-2 py-2 rounded-lg text-sm outline-none"
  style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  >
  <option value="">None</option>
  {['Best Seller','New','Popular','Seasonal','Limited'].map(t => <option key={t} value={t}>{t}</option>)}
  </select>
  <button onClick={() => removeProduct(i)} className="p-2 rounded-lg transition-colors hover:opacity-70" style={{ color: 'var(--color-error)' }}>
  <Trash2 size={14} />
  </button>
  </div>
  </div>
  <div className="sm:col-span-4">
  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Description</label>
  <input
  type="text"
  value={prod.desc}
  onChange={e => setProduct(i, 'desc', e.target.value)}
  placeholder="Short description of the drink..."
  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
  style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  </div>
  ))}
  </div>
  </Card>
  )}

  {/* Tab: Hours */}
  {tab === 'hours' && (
  <Card>
  <div className="flex items-center justify-between mb-4">
  <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Opening Hours</h2>
  <Button variant="outline" size="sm" onClick={addHour} leftIcon={<Plus size={14} />}>Add Row</Button>
  </div>
  <div className="space-y-2">
  {form.hours.map((h, i) => (
  <div key={i} className="grid grid-cols-7 gap-2 items-center">
  <div className="col-span-3">
  <input
  type="text"
  value={h.day}
  onChange={e => setHour(i, 'day', e.target.value)}
  placeholder="e.g. Mon - Fri"
  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  <div className="col-span-2">
  <input
  type="text"
  value={h.open}
  onChange={e => setHour(i, 'open', e.target.value)}
  placeholder="7:00 AM"
  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  </div>
  <div className="col-span-2">
  <div className="flex gap-1">
  <input
  type="text"
  value={h.close}
  onChange={e => setHour(i, 'close', e.target.value)}
  placeholder="9:00 PM"
  className="flex-1 w-full px-3 py-2 rounded-xl text-sm outline-none"
  style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
  />
  <button onClick={() => removeHour(i)} className="p-2 rounded-lg hover:opacity-70" style={{ color: 'var(--color-error)' }}>
  <Trash2 size={14} />
  </button>
  </div>
  </div>
  </div>
  ))}
  </div>
  </Card>
  )}

  {/* Tab: Contact */}
  {tab === 'contact' && (
  <Card>
  <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Contact & Social</h2>
  <div className="space-y-4">
  <InputField
  label="Facebook Page URL"
  value={form.facebook}
  onChange={v => set('facebook', v)}
  placeholder="https://facebook.com/yourcafe"
  />
  <InputField
  label="Instagram URL"
  value={form.instagram}
  onChange={v => set('instagram', v)}
  placeholder="https://instagram.com/yourcafe"
  />
  <InputField
  label="Viber Number"
  value={form.viber}
  onChange={v => set('viber', v)}
  placeholder="+63 917 123 4567"
  />
  <div className="flex items-center gap-3 pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <Wifi size={16} style={{ color: 'var(--color-primary)' }} />
  <div className="flex-1">
  <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Show WiFi Password</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Display your WiFi password on the public page</p>
  </div>
  <button
  onClick={() => set('showWifi', !form.showWifi)}
  className="w-11 h-6 rounded-full relative transition-colors"
  style={{ background: form.showWifi ? 'var(--color-primary)' : 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}
  >
  <div className={clsx('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.showWifi ? 'translate-x-5' : 'translate-x-0.5')} />
  </button>
  </div>
  {form.showWifi && (
  <InputField
  label="WiFi Password"
  value={form.wifiPassword}
  onChange={v => set('wifiPassword', v)}
  placeholder="cafewifi2024"
  />
  )}
  </div>
  </Card>
  )}

  {/* Save bar */}
  <div className="flex justify-end gap-3 pb-4">
  <Button variant="outline" size="md" onClick={handlePreview} leftIcon={<Eye size={14} />}>
  Preview Page
  </Button>
  <Button variant="brand" size="md" onClick={handleSave} disabled={updateMut.isPending} leftIcon={saved ? <CheckCircle2 size={14} /> : <Save size={14} />}>
  {updateMut.isPending ? 'Saving…' : saved ? 'Changes Saved!' : 'Save Changes'}
  </Button>
  </div>
  </div>
  );
};
