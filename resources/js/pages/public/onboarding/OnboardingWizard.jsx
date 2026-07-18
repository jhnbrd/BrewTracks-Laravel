// --- Onboarding Wizard ----------------------------------------------------
// 5-step multi-form for new subscribers to configure their cafe.

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Turnstile } from '@marsidev/react-turnstile';
import { Check, ChevronRight, ChevronLeft, Upload, Plus, Trash2, Coffee, ArrowRight, Zap, Store, Building2, ShieldCheck } from 'lucide-react';
import { FaIcon } from '../../../utils/faIcons';
import { Button, Input, Select } from '../../../components/ui/index';
import { useAuthStore } from '../../../store/useAuthStore';
import apiClient from '../../../lib/apiClient';
import { clsx } from 'clsx';
import { uploadImageToCloudinary, isCloudinaryConfigured } from '../../../lib/cloudinary';
import { useBillingConfig } from '../../../hooks/useApi';

// --- Color Presets ---------------------------------------------------------
const COLOR_PRESETS = [
  { label: 'Amber', primary: '#d97706', light: '#f59e0b', dark: '#b45309', p50: '#fffbeb', p100: '#fef3c7' },
  { label: 'Emerald', primary: '#059669', light: '#10b981', dark: '#047857', p50: '#ecfdf5', p100: '#d1fae5' },
  { label: 'Sky', primary: '#0284c7', light: '#0ea5e9', dark: '#0369a1', p50: '#f0f9ff', p100: '#e0f2fe' },
  { label: 'Rose', primary: '#e11d48', light: '#f43f5e', dark: '#be123c', p50: '#fff1f2', p100: '#ffe4e6' },
  { label: 'Violet', primary: '#7c3aed', light: '#8b5cf6', dark: '#6d28d9', p50: '#f5f3ff', p100: '#ede9fe' },
  { label: 'Cyan', primary: '#0891b2', light: '#06b6d4', dark: '#0e7490', p50: '#ecfeff', p100: '#cffafe' },
];

// --- Step Components -------------------------------------------------------

const Step1CafeInfo = ({ data, onChange, errors }) => (
  <div className="space-y-5 animate-fade-in-up">
  <div>
  <h2 className="text-2xl font-black text-white">Tell us about your cafe </h2>
  <p className="text-slate-400 text-sm mt-1">This is what your staff and customers will see.</p>
  </div>
  <Input
  label="Cafe Name *"
  placeholder="e.g. Brews n' Blooms"
  value={data.cafeName}
  onChange={(e) => onChange({ cafeName: e.target.value })}
  error={errors?.cafeName}
  required
  />
  <Input
  label="Owner's Full Name *"
  placeholder="e.g. Lena Reyes"
  value={data.ownerName}
  onChange={(e) => onChange({ ownerName: e.target.value })}
  error={errors?.ownerName}
  />
  <Input
  label="Business Email *"
  type="email"
  placeholder="owner@yourcafe.ph"
  value={data.email}
  onChange={(e) => onChange({ email: e.target.value })}
  error={errors?.email}
  />
  <Input
  label="Contact Number"
  placeholder="+63 917 000 0000"
  value={data.phone}
  onChange={(e) => onChange({ phone: e.target.value })}
  />
  <Input
  label="Business Address"
  placeholder="123 Katipunan Ave, QC"
  value={data.address}
  onChange={(e) => onChange({ address: e.target.value })}
  />

  {/* -- Admin Account Setup ----------------------------------- */}
  <div className="pt-4 mt-4 border-t border-slate-700">
  <div className="flex items-center gap-2 mb-4">
  <ShieldCheck size={16} className="text-amber-400" />
  <h3 className="text-base font-bold text-white">Admin Account Setup</h3>
  </div>
  <p className="text-slate-400 text-xs mb-4">
  This will be the primary administrator account used to access your BrewTracks dashboard.
  </p>
  <div className="space-y-3">
  <Input
  label="Admin Full Name *"
  placeholder="e.g. Lena Reyes"
  value={data.adminFullName}
  onChange={(e) => onChange({ adminFullName: e.target.value })}
  error={errors?.adminFullName}
  />
  <Input
  label="Admin Username *"
  placeholder="e.g. admin_lena"
  value={data.adminUsername}
  onChange={(e) => onChange({ adminUsername: e.target.value.replace(/\s/g, '') })}
  error={errors?.adminUsername}
  />
  <Input
  label="Admin Email *"
  type="email"
  placeholder="admin@yourcafe.ph"
  value={data.adminEmail}
  onChange={(e) => onChange({ adminEmail: e.target.value })}
  error={errors?.adminEmail}
  />
  <Input
  label="Admin Password * (min. 8 characters)"
  type="password"
  placeholder="•••••"
  value={data.adminPassword}
  onChange={(e) => onChange({ adminPassword: e.target.value })}
  error={errors?.adminPassword}
  />
  <Input
  label="Confirm Password *"
  type="password"
  placeholder="•••••"
  value={data.adminPasswordConfirm}
  onChange={(e) => onChange({ adminPasswordConfirm: e.target.value })}
  error={errors?.adminPasswordConfirm}
  />
  </div>
  </div>
  </div>
);

const Step2Theme = ({ data, onChange, onLogoChange, uploadError, uploading }) => (
  <div className="space-y-5 animate-fade-in-up">
  <div>
  <h2 className="text-2xl font-black text-white">Brand your dashboard </h2>
  <p className="text-slate-400 text-sm mt-1">Your entire app interface will use this color. You can change it anytime.</p>
  </div>

  {/* Logo Upload */}
  <div>
  <label htmlFor="logo-upload" className="block text-sm font-medium text-slate-300 mb-2">Cafe Logo (optional)</label>
  <div className="border-2 border-dashed border-slate-600 rounded-2xl p-8 text-center hover:border-[var(--color-primary)] transition-colors cursor-pointer group">
  {data.logoPreview ? (
  <img src={data.logoPreview} alt="Logo preview" className="h-20 w-auto mx-auto object-contain" />
  ) : (
  <div>
  <Upload size={28} className="mx-auto text-slate-500 group-hover:text-[var(--color-primary)] transition-colors mb-2" />
  <p className="text-sm text-slate-500">Click to upload or drag & drop</p>
  <p className="text-xs text-slate-600 mt-0.5">PNG, JPG, SVG up to 5MB</p>
  </div>
  )}
  <input
  type="file"
  accept="image/*"
  className="hidden"
  onChange={onLogoChange}
  id="logo-upload"
  />
  </div>
  <label htmlFor="logo-upload" className="block mt-2 text-xs text-center text-[var(--color-primary)] cursor-pointer hover:underline">
  {data.logoPreview ? 'Change logo' : 'Choose file'}
  </label>
  {uploading && (
  <p className="mt-2 text-xs text-center text-slate-400">Uploading logo to Cloudinary...</p>
  )}
  {uploadError && (
  <p className="mt-2 text-xs text-center" style={{ color: 'var(--color-error)' }}>{uploadError}</p>
  )}
  {!isCloudinaryConfigured() && (
  <p className="mt-2 text-xs text-center text-amber-400">
  Cloudinary keys are not configured yet. Logo upload is disabled.
  </p>
  )}
  </div>

  {/* Color Swatches */}
  <div>
  <label htmlFor="theme-color-grid" className="block text-sm font-medium text-slate-300 mb-3">Primary Brand Color *</label>
  <div id="theme-color-grid" className="grid grid-cols-3 sm:grid-cols-6 gap-3">
  {COLOR_PRESETS.map((preset) => (
  <button
  key={preset.label}
  type="button"
  onClick={() => {
  onChange({ selectedColor: preset });
  // Live preview
  document.documentElement.style.setProperty('--color-primary', preset.primary);
  document.documentElement.style.setProperty('--color-primary-light', preset.light);
  document.documentElement.style.setProperty('--color-primary-dark', preset.dark);
  }}
  className={clsx(
  'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-200',
  data.selectedColor?.label === preset.label
  ? 'border-white bg-white/10'
  : 'border-slate-700 hover:border-slate-500'
  )}
  >
  <div
  className="w-8 h-8 rounded-full shadow-lg"
  style={{ backgroundColor: preset.primary }}
  />
  <span className="text-xs text-slate-400">{preset.label}</span>
  </button>
  ))}
  </div>
  </div>
  </div>
);

const Step3Ingredients = ({ data, onChange }) => {
  const addRow = () => {
  onChange({
  ingredients: [...data.ingredients, { _key: `i${Date.now()}`, name: '', unit: 'g', stock: '', threshold: '' }]
  });
  };
  const updateRow = (i, field, value) => {
  const updated = [...data.ingredients];
  updated[i] = { ...updated[i], [field]: value };
  onChange({ ingredients: updated });
  };
  const removeRow = (i) => {
  onChange({ ingredients: data.ingredients.filter((_, idx) => idx !== i) });
  };

  return (
  <div className="space-y-5 animate-fade-in-up">
  <div>
  <h2 className="text-2xl font-black text-white">Add your ingredients </h2>
  <p className="text-slate-400 text-sm mt-1">Add at least 3 ingredients. This powers your real-time inventory tracking.</p>
  </div>

  <div className="space-y-3">
  {data.ingredients.map((ing, i) => (
  <div key={ing._key} className="flex gap-2 items-start bg-slate-800/60 border border-slate-700 rounded-xl p-3">
  <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2">
  <input
  className="col-span-2 sm:col-span-1 bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  placeholder="Ingredient name"
  value={ing.name}
  onChange={(e) => updateRow(i, 'name', e.target.value)}
  />
  <select
  className="bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  value={ing.unit}
  onChange={(e) => updateRow(i, 'unit', e.target.value)}
  >
  {['g', 'kg', 'ml', 'L', 'pcs', 'oz'].map((u) => <option key={u}>{u}</option>)}
  </select>
  <input
  type="number"
  className="bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  placeholder="Current stock"
  value={ing.stock}
  onChange={(e) => updateRow(i, 'stock', e.target.value)}
  />
  <input
  type="number"
  className="bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  placeholder="Alert threshold"
  value={ing.threshold}
  onChange={(e) => updateRow(i, 'threshold', e.target.value)}
  />
  </div>
  <button
  onClick={() => removeRow(i)}
  className="p-2 text-slate-500 hover:text-rose-400 transition-colors flex-shrink-0"
  disabled={data.ingredients.length <= 1}
  >
  <Trash2 size={14} />
  </button>
  </div>
  ))}
  </div>

  <Button variant="outline" size="sm" onClick={addRow} leftIcon={<Plus size={14} />}>
  Add Ingredient
  </Button>

  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
  <strong>Tip:</strong> You can always add more ingredients later from the Inventory module. These are just your starting items.
  </div>
  </div>
  );
};

const Step4Product = ({ data, onChange, ingredients }) => (
  <div className="space-y-5 animate-fade-in-up">
  <div>
  <h2 className="text-2xl font-black text-white">Add your first menu item ╡</h2>
  <p className="text-slate-400 text-sm mt-1">Map a product to its ingredients so the POS can auto-deduct stock.</p>
  </div>

  <Input
  label="Product Name *"
  placeholder="e.g. Latte"
  value={data.productName}
  onChange={(e) => onChange({ productName: e.target.value })}
  />
  <div className="grid grid-cols-2 gap-4">
  <Input
  label="Selling Price (Php) *"
  type="number"
  placeholder="155"
  value={data.productPrice}
  onChange={(e) => onChange({ productPrice: e.target.value })}
  />
  <Select
  label="Category"
  value={data.productCategory}
  onChange={(e) => onChange({ productCategory: e.target.value })}
  >
  {['Coffee', 'Cold Drinks', 'Tea / Matcha', 'Pastries', 'Other'].map((c) => <option key={c}>{c}</option>)}
  </Select>
  </div>

  <div>
  <label htmlFor="ingredient-usage-list" className="block text-sm font-medium text-slate-300 mb-2">Ingredient Usage per Order</label>
  {ingredients.filter((i) => i.name).length === 0 ? (
  <p className="text-sm text-slate-500 italic">No ingredients added yet. Add some in Step 3.</p>
  ) : (
  <div id="ingredient-usage-list" className="space-y-2">
  {ingredients.filter((i) => i.name).map((ing, idx) => (
  <div key={`${ing.name}-${idx}`} className="flex items-center gap-3 bg-slate-800/60 border border-slate-700 rounded-xl px-3 py-2.5">
  <span className="text-sm text-slate-300 flex-1">{ing.name}</span>
  <input
  type="number"
  className="w-20 bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1.5 text-sm text-white text-center focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  placeholder="0"
  value={data.ingredientMap?.[idx] ?? ''}
  onChange={(e) => {
  const map = { ...data.ingredientMap, [idx]: e.target.value };
  onChange({ ingredientMap: map });
  }}
  />
  <span className="text-xs text-slate-500 w-6">{ing.unit}</span>
  </div>
  ))}
  </div>
  )}
  </div>
  </div>
);

// --- Subscription Plans ----------------------------------------------------
const PLANS = [
  {
  tier: 'Popup',
  label: 'Pop-up',
  price: 299,
  icon: Zap,
  description: 'Perfect for single-branch cafes',
  features: ['1 branch', 'POS + Orders', 'Basic inventory', 'Reports'],
  },
  {
  tier: 'Lokal',
  label: 'Lokal',
  price: 599,
  icon: Store,
  description: 'For growing multi-branch cafes',
  features: ['Up to 5 branches', 'Everything in Pop-up', 'Payroll', 'Loyalty program'],
  recommended: true,
  },
  {
  tier: 'Franchise',
  label: 'Franchise',
  price: 1299,
  icon: Building2,
  description: 'Unlimited scale for franchises',
  features: ['Unlimited branches', 'Everything in Lokal', 'Advanced analytics', 'Priority support'],
  },
];

const Step5Complete = ({ data, selectedPlan, onSelectPlan, trialDisplay }) => (
  <div className="space-y-6 animate-fade-in-up py-2">
  <div className="text-center">
  <div className="relative mx-auto w-16 h-16 mb-3">
  <div className="w-16 h-16 rounded-full brand-gradient flex items-center justify-center shadow-2xl shadow-amber-900/40">
  <Check size={28} className="text-white" />
  </div>
  <div className="absolute inset-0 rounded-full brand-gradient animate-ping opacity-20" />
  </div>
  <h2 className="text-2xl font-black text-white">Almost there! </h2>
  <p className="text-slate-400 mt-1 text-sm">
  <strong className="text-white">{data.cafeName || 'Your cafe'}</strong> is configured. Pick a plan to unlock your dashboard.
  </p>
  {trialDisplay && selectedPlan !== 'Franchise' && (
  <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
  <span className="text-xs font-semibold text-amber-400">
  Your {trialDisplay} free trial starts immediately  payment begins after the trial ends.
  </span>
  </div>
  )}
  {selectedPlan === 'Franchise' && (
  <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20">
  <span className="text-xs font-semibold text-violet-400">
  Franchise plan  no free trial. Payment is required immediately.
  </span>
  </div>
  )}
  </div>

  {/* Plan picker */}
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
  {PLANS.map((plan) => {
  const Icon = plan.icon;
  const active = selectedPlan === plan.tier;
  return (
  <button
  key={plan.tier}
  type="button"
  onClick={() => onSelectPlan(plan.tier)}
  className={clsx(
  'relative rounded-2xl border-2 p-4 text-left transition-all duration-200 cursor-pointer',
  active
  ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
  : 'border-slate-700 bg-slate-800/60 hover:border-slate-500'
  )}
  >
  {plan.recommended && (
  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider bg-[var(--color-primary)] text-white px-2.5 py-0.5 rounded-full">
  Popular
  </span>
  )}
  <div className="flex items-center gap-2 mb-2">
  <Icon size={16} className={active ? 'text-[var(--color-primary)]' : 'text-slate-400'} />
  <span className="font-bold text-white text-sm">{plan.label}</span>
  {active && <Check size={14} className="ml-auto text-[var(--color-primary)]" />}
  </div>
  <p className="text-xl font-black text-white">Php{plan.price}<span className="text-xs font-normal text-slate-400">/mo</span></p>
  <p className="text-xs text-slate-400 mt-0.5 mb-2">{plan.description}</p>
  <ul className="space-y-0.5">
  {plan.features.map((f) => (
  <li key={f} className="flex items-center gap-1.5 text-xs text-slate-300">
  <Check size={10} className="text-emerald-400 flex-shrink-0" />
  {f}
  </li>
  ))}
  </ul>
  </button>
  );
  })}
  </div>
  <p className="text-center text-xs text-slate-500">
  You'll be redirected to PayMongo to complete payment. Your trial remains active until payment is confirmed.
  </p>
  </div>
);

// --- Step 0: Policy Agreement -----------------------------------------------
const PolicyAgreement = ({ agreed, onAgree }) => (
  <div className="space-y-5 animate-fade-in-up">
  <div>
  <h2 className="text-2xl font-black text-white">Terms &amp; Privacy Policy </h2>
  <p className="text-slate-400 text-sm mt-1">Please read and agree to our policies before continuing.</p>
  </div>
  <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 max-h-72 overflow-y-auto space-y-4 text-sm text-slate-300">
  <div>
  <p className="font-bold text-white mb-1">Terms of Service</p>
  <p>By registering, you agree to use BrewTracks only for lawful purposes and in accordance with these Terms. You must not attempt to access other tenants' data, reverse-engineer the platform, or share credentials with unauthorized parties. You are responsible for all actions under your account.</p>
  </div>
  <div>
  <p className="font-bold text-white mb-1">Privacy Policy</p>
  <p>BrewTracks collects account data (name, email, hashed password, role), session data (IP, device, timestamps), and operational data entered by staff. We do NOT sell your data. Passwords are hashed with BCrypt and cannot be recovered. All tenant data is stored in isolated databases.</p>
  </div>
  <div>
  <p className="font-bold text-white mb-1">Security Policy</p>
  <p>Your account will be locked after 5 failed login attempts for 30 minutes. You are required to use a password of at least 8 characters. Report unauthorized access to security@jhnbrd.com immediately.</p>
  </div>
  <div>
  <p className="font-bold text-white mb-1">Data Retention</p>
  <p>Active records are retained indefinitely. Soft-deleted records are kept 90 days. Audit logs are kept 12 months minimum. After subscription cancellation, data is retained 30 days then permanently deleted.</p>
  </div>
  </div>
  <label className="flex items-start gap-3 cursor-pointer group">
  <input
  type="checkbox"
  checked={agreed}
  onChange={(e) => onAgree(e.target.checked)}
  className="mt-0.5 w-4 h-4 rounded border-slate-600 accent-[var(--color-primary)] cursor-pointer flex-shrink-0"
  />
  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
  I have read and agree to the <strong className="text-white">Terms of Service</strong>, <strong className="text-white">Privacy Policy</strong>, and <strong className="text-white">Security Policy</strong> of BrewTracks.
  </span>
  </label>
  </div>
);

// --- Step Metadata ---------------------------------------------------------
const STEPS = [
  { id: 0, label: 'Policies', icon: 'shield' },
  { id: 1, label: 'Cafe Info', icon: 'store' },
  { id: 2, label: 'Brand Theme', icon: 'palette' },
  { id: 3, label: 'Ingredients', icon: 'leaf' },
  { id: 4, label: 'First Product', icon: 'coffee' },
  { id: 5, label: 'Complete', icon: 'check' },
];

const getStepClass = (currentStep, stepId) => {
  if (currentStep > stepId) return 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white';
  if (currentStep === stepId) return 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]';
  return 'border-slate-700 bg-slate-800 text-slate-500';
};

// --- Main Wizard -----------------------------------------------------------
export const OnboardingWizard = () => {
  const navigate = useNavigate();
  const { completeOnboarding } = useAuthStore();
  const { data: billingConfig } = useBillingConfig();

  const trialDays = billingConfig?.trialDurationDays ?? billingConfig?.trialDays ?? 30;
  const trialDisplay = trialDays >= 30 ? `${Math.round(trialDays / 30)} month` : `${trialDays}-day`;

  const [step, setStep] = useState(0);
  const [policyAgreed, setPolicyAgreed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Lokal'); // default to popular
  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [step1Errors, setStep1Errors] = useState({});
  const [data, setData] = useState({
  cafeName: '',
  ownerName: '',
  email: '',
  phone: '',
  address: '',
  adminFullName: '',
  adminUsername: '',
  adminEmail: '',
  adminPassword: '',
  adminPasswordConfirm: '',
  logo: null,
  logoPreview: null,
  selectedColor: COLOR_PRESETS[0],
  ingredients: [
  { _key: 'i1', name: '', unit: 'g', stock: '', threshold: '' },
  { _key: 'i2', name: '', unit: 'ml', stock: '', threshold: '' },
  { _key: 'i3', name: '', unit: 'g', stock: '', threshold: '' },
  ],
  productName: '',
  productPrice: '',
  productCategory: 'Coffee',
  ingredientMap: {},
  logoUrl: null,
  });

  const update = (patch) => setData((prev) => ({ ...prev, ...patch }));

  const validateStep1 = () => {
  const errs = {};
  if (!data.cafeName.trim()) errs.cafeName = 'Cafe name is required.';
  if (!data.ownerName.trim()) errs.ownerName = 'Owner name is required.';
  if (!data.email.trim()) errs.email = 'Business email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = 'Enter a valid email address.';
  if (!data.adminFullName.trim()) errs.adminFullName = 'Admin name is required.';
  if (!data.adminUsername.trim()) errs.adminUsername = 'Admin username is required.';
  else if (data.adminUsername.length < 3) errs.adminUsername = 'Username must be at least 3 characters.';
  if (!data.adminEmail.trim()) errs.adminEmail = 'Admin email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.adminEmail)) errs.adminEmail = 'Enter a valid email address.';
  if (!data.adminPassword) errs.adminPassword = 'Password is required.';
  else if (data.adminPassword.length < 8) errs.adminPassword = 'Password must be at least 8 characters.';
  if (data.adminPassword !== data.adminPasswordConfirm) errs.adminPasswordConfirm = 'Passwords do not match.';
  return errs;
  };

  const canNext = () => {
  if (step === 0) return policyAgreed;
  if (step === 1) {
  if (!captchaToken) return false;
  const errs = validateStep1();
  return Object.keys(errs).length === 0;
  }
  if (step === 2) return !!data.selectedColor;
  if (step === 3) return data.ingredients.filter((i) => i.name.trim()).length >= 3;
  return true;
  };

  const handleNext = () => {
  if (step === 1) {
  const errs = validateStep1();
  if (Object.keys(errs).length > 0) { setStep1Errors(errs); return; }
  setStep1Errors({});
  }
  if (step < 5) setStep(step + 1);
  };

  const handleLogoFileChange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const localPreview = URL.createObjectURL(file);
  update({ logo: file, logoPreview: localPreview });
  setLogoUploadError('');

  if (!isCloudinaryConfigured()) return;

  setLogoUploading(true);
  try {
  const logoUrl = await uploadImageToCloudinary(file, 'brewtracks/onboarding');
  update({ logoUrl });
  } catch (err) {
  setLogoUploadError(err.message || 'Logo upload failed. You can continue without a logo.');
  update({ logoUrl: null });
  } finally {
  setLogoUploading(false);
  }
  };

  const handleFinish = async () => {
  setSubmitting(true);
  setSubmitError('');
  try {
  const color = data.selectedColor ?? COLOR_PRESETS[0];
  const res = await fetch('/api/onboarding', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
  businessName: data.cafeName,
  ownerFullName: data.ownerName,
  ownerEmail: data.email,
  ownerPhone: data.phone || null,
  address: data.address || null,
  captchaToken,
  primaryColor: color.primary,
  logoUrl: data.logoUrl || null,
  adminFullName: data.adminFullName,
  adminUsername: data.adminUsername,
  adminEmail: data.adminEmail,
  adminPassword: data.adminPassword,
  ingredients: (data.ingredients ?? [])
    .filter((i) => i.name?.trim())
    .map((i) => ({
      name: i.name.trim(),
      unit: i.unit || 'g',
      stock: Number(i.stock) || 0,
      threshold: Number(i.threshold) || 0,
    })),
  firstProduct: data.productName?.trim() ? {
    name: data.productName.trim(),
    price: Number(data.productPrice) || 0,
    category: data.productCategory || 'Others',
    ingredientUsage: data.ingredientMap ?? {},
  } : null,
  }),
  });
  const result = await res.json();
  if (!res.ok) {
  setSubmitError(result.message || result.title || 'Registration failed. Please try again.');
  setSubmitting(false);
  return;
  }
  // Hydrate auth store so apiClient gets the token + tenant headers
  completeOnboarding(result);

  // If a plan was selected, initiate PayMongo checkout (OB-4)
  if (selectedPlan) {
  try {
  const checkoutRes = await apiClient.post('/billing/checkout', { tier: selectedPlan });
  // PayMongo response: { checkoutUrl } or nested { data: { checkoutUrl } }
  const checkoutUrl =
  checkoutRes?.data?.checkoutUrl ||
  checkoutRes?.data?.data?.checkoutUrl ||
  checkoutRes?.data?.data?.attributes?.checkout_url;
  if (checkoutUrl) {
  globalThis.location.href = checkoutUrl;
  return;
  }
  // No URL returned — show error and stop, don't navigate
  setSubmitting(false);
  setSubmitError('Payment page could not be loaded. Your account is created. You can upgrade from Billing settings.');
  return;
  } catch (billingErr) {
  const billingMsg =
  billingErr?.response?.data?.message ||
  billingErr?.response?.data?.error ||
  'Could not start checkout. Your account is created — upgrade from Billing settings.';
  setSubmitting(false);
  setSubmitError(billingMsg);
  return;
  }
  }

  navigate('/change-password');
  } catch {
  setSubmitError('Network error. Please check your connection and try again.');
  setSubmitting(false);
  }
  };

  return (
  <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
  {/* Background */}
  <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
  <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-amber-600/5 rounded-full blur-3xl" />
  <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-violet-600/5 rounded-full blur-3xl" />
  </div>

  <div className="w-full max-w-2xl">
  {/* Header */}
  <div className="text-center mb-8">
  <div className="inline-flex items-center gap-2 mb-3">
  <Coffee size={20} className="brand-text" />
  <span className="text-sm font-semibold text-slate-400">BrewTracks Setup Wizard</span>
  </div>
  <h1 className="text-3xl font-black text-white">Let's set up your cafe </h1>
  </div>

  {/* Stepper */}
  <div className="flex items-center justify-between mb-8 relative">
  <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-700 -z-10" />
  <div
  className="absolute top-5 left-0 h-0.5 bg-[var(--color-primary)] -z-10 transition-all duration-500"
  style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
  />
  {STEPS.map((s) => (
  <div key={s.id} className="flex flex-col items-center gap-1.5">
  <div className={clsx(
  'w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-all duration-300',
  getStepClass(step, s.id)
  )}>
  {step > s.id ? <Check size={16} /> : <FaIcon icon={s.icon} size={14} />}
  </div>
  <span className={clsx(
  'text-xs font-medium hidden sm:block',
  step === s.id ? 'text-white' : 'text-slate-600'
  )}>
  {s.label}
  </span>
  </div>
  ))}
  </div>

  {/* Step Card */}
  <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 sm:p-8">
  {step === 0 && <PolicyAgreement agreed={policyAgreed} onAgree={setPolicyAgreed} />}
  {step === 1 && <Step1CafeInfo data={data} onChange={update} errors={step1Errors} />}
  {step === 2 && (
  <Step2Theme
  data={data}
  onChange={update}
  onLogoChange={handleLogoFileChange}
  uploadError={logoUploadError}
  uploading={logoUploading}
  />
  )}
  {step === 3 && <Step3Ingredients data={data} onChange={update} />}
  {step === 4 && <Step4Product data={data} onChange={update} ingredients={data.ingredients} />}
  {step === 5 && <Step5Complete data={data} selectedPlan={selectedPlan} onSelectPlan={setSelectedPlan} trialDisplay={trialDisplay} />}

  {/* Cloudflare Turnstile  shown only on step 1 (cafe info / captcha) */}
  {step === 1 && (
  <div className="flex justify-center mt-6">
  <Turnstile
  ref={captchaRef}
  siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
  onSuccess={(token) => setCaptchaToken(token)}
  onExpire={() => setCaptchaToken('')}
  options={{ theme: 'dark' }}
  />
  </div>
  )}

  {/* Navigation */}
  {submitError && (
  <p className="text-xs px-3 py-2 rounded-lg mt-4" style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.08)' }}>
  {submitError}
  </p>
  )}
  <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-700">
  <Button
  variant="ghost"
  size="md"
  onClick={() => setStep(step - 1)}
  disabled={step === 0}
  leftIcon={<ChevronLeft size={16} />}
  >
  Back
  </Button>
  <span className="text-xs text-slate-500">Step {step + 1} of {STEPS.length}</span>
  {step < 5 ? (
  <Button
  variant="brand"
  size="md"
  onClick={handleNext}
  disabled={!canNext() || logoUploading}
  rightIcon={<ChevronRight size={16} />}
  >
  {step === 0 ? 'I Agree  Continue' : step === 4 ? 'Finish Setup' : 'Continue'}
  </Button>
  ) : (
  <Button
  variant="brand"
  size="md"
  onClick={handleFinish}
  disabled={submitting || logoUploading}
  rightIcon={submitting ? undefined : <ArrowRight size={16} />}
  >
  {(() => {
  if (submitting) return 'Creating account...';
  if (selectedPlan) return `Subscribe & Pay Php ${PLANS.find(p => p.tier === selectedPlan)?.price}/mo`;
  return 'Launch Dashboard';
  })()}
  </Button>
  )}
  </div>
  </div>
  </div>
  </div>
  );
};
