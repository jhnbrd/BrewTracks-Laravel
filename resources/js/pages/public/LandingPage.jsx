// --- Landing Page ---------------------------------------------------------
// Full SaaS marketing landing page for BrewTracks.

import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useBillingConfig } from '../../hooks/useApi';
import {
  Coffee, Zap, Shield, BarChart3, Users, Package,
  ChevronRight, Check, Star, ArrowRight, Smartphone,
  TrendingUp, Clock, Globe, MessageCircle, Mail, Phone,
  Sun, Moon, Menu as MenuIcon, X as XIcon,
} from 'lucide-react';
import { Button, Modal, Badge } from '../../components/ui/index';
import { useAuthStore, SYSTEM_ROLES } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { clsx } from 'clsx';

// --- Pricing Data ---------------------------------------------------------
const PRICING = [
  {
  id: 'popup',
  name: 'Pop-up / Kiosk',
  tagline: 'For coffee carts & solo baristas',
  price: 599,
  annual: null,
  hasTrial: true,
  color: 'emerald',

  features: [
  '1 POS Terminal',
  'Basic Inventory Tracking',
  'Up to 3 User Accounts',
  'End-of-Day Reports',
  'Email Support',
  ],
  notIncluded: ['Auto Inventory Deduction', 'Payroll Module', 'Custom Roles', 'Branch Management'],
  },
  {
  id: 'lokal',
  name: 'Lokal',
  tagline: 'For full cafes with seating & staff',
  price: 1499,
  annual: null,
  hasTrial: true,
  color: 'amber',

  popular: true,
  features: [
  'Up to 3 POS Terminals',
  'Real-Time Auto Inventory Deduction',
  'Automated Payroll Calculation',
  'Supplier Tracking & Procurement',
  'Unlimited User Accounts',
  'Priority Email & Chat Support',
  ],
  notIncluded: ['Custom Roles', 'Branch Management'],
  },
  {
  id: 'franchise',
  name: 'Franchise',
  tagline: 'For multi-branch chains & franchisees',
  price: 3499,
  annual: null,
  hasTrial: false,
  priceSuffix: '/mo',
  color: 'violet',
  features: [
  'Everything in Lokal',
  'Multi-Branch Management',
  'Inter-Branch Inventory Transfers',
  'Consolidated Analytics',
  'Custom Role Builder',
  'Direct Viber/WhatsApp Support',
  ],
  notIncluded: [],
  },
];

const FEATURES = [
  { icon: Zap, title: 'Lightning-Fast POS', desc: 'Touch-optimized order entry built for peak-hour rush. Works on any Php 5,000 Android tablet.' },
  { icon: Package, title: 'Real-Time Inventory', desc: 'Every latte sold = exact ingredient grams automatically deducted. No more guessing or manual logs.' },
  { icon: Users, title: 'Role-Based Access', desc: 'Owners, managers, baristas & kitchen staff each see only what they need. No confusing interfaces.' },
  { icon: BarChart3, title: 'Financial Analytics', desc: 'Daily Z-readings, gross sales, top sellers, VAT reports  all exportable to Excel for your accountant.' },
  { icon: Shield, title: 'Enterprise Security', desc: 'AES-256 encryption, JWT auth, Row-Level multi-tenancy isolation. Your data stays yours.' },
  { icon: Globe, title: 'Works Anywhere', desc: 'Self-hosted on your network, tunneled securely via Cloudflare. No monthly cloud bills.' },
];

const TESTIMONIALS = [
  { name: 'Carmela Dizon', cafe: 'Kape Sariwa, Marikina', rating: 5, quote: 'Ang ganda! Our milk waste dropped by 60% in the first month. The auto inventory tracking is a game changer.' },
  { name: 'Raffy Ocampo', cafe: 'Third Wave Collective, BGC', rating: 5, quote: 'Finally a POS that actually works on our old tablet. Setup took 20 minutes. Highly recommend.' },
  { name: 'Pia Villanueva', cafe: 'Casa Brew Franchise (3 branches)', rating: 5, quote: 'Managing 3 branches from one dashboard is insane. BrewTracks paid for itself in two weeks.' },
];

// --- Sub-components -------------------------------------------------------

const PricingCard = ({ plan, onSelect, dark, trialDisplay }) => {
  const colorMap = {
  emerald: { ring: 'ring-emerald-500/30', glow: 'shadow-emerald-900/20', badge: 'bg-emerald-500/20 text-emerald-400', btn: 'bg-emerald-600 hover:bg-emerald-700' },
  amber: { ring: 'ring-amber-500/50', glow: 'shadow-amber-900/30', badge: 'bg-amber-500/20  text-amber-400', btn: 'brand-gradient' },
  violet: { ring: 'ring-violet-500/30', glow: 'shadow-violet-900/20', badge: 'bg-violet-500/20  text-violet-400', btn: 'bg-violet-600 hover:bg-violet-700' },
  };
  const c = colorMap[plan.color];

  return (
  <div className={clsx(
  'relative flex flex-col border rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1',
  dark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-white border-slate-200 shadow-md',
  plan.popular && `ring-2 shadow-2xl ${c.ring} ${c.glow}`
  )}>
  {plan.popular && (
  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
  <span className={clsx('px-4 py-1 rounded-full text-xs font-bold text-white', c.btn.includes('gradient') ? 'brand-gradient' : c.btn)}>
  Most Popular
  </span>
  </div>
  )}

  <h3 className={clsx('text-xl font-bold', dark ? 'text-white' : 'text-slate-900')}>{plan.name}</h3>
  <p className={clsx('text-sm mb-4', dark ? 'text-slate-400' : 'text-slate-500')}>{plan.tagline}</p>

  <div className="mb-6">
  <div className="flex items-baseline gap-1">
  <span className={clsx('text-3xl font-black', dark ? 'text-white' : 'text-slate-900')}>Php{plan.price.toLocaleString()}</span>
  <span className={clsx('text-sm', dark ? 'text-slate-400' : 'text-slate-500')}>{plan.priceSuffix ?? '/month'}</span>
  </div>
  {plan.annual && (
  <p className="text-xs text-emerald-400 mt-1">Php{plan.annual.toLocaleString()}/year  save 2 months!</p>
  )}
  {plan.hasTrial && trialDisplay && (
  <p className="text-xs text-amber-400 font-semibold mt-1">
   {trialDisplay} free trial  then Php{plan.price.toLocaleString()}/mo
  </p>
  )}
  </div>

  <div className="flex-1 space-y-2.5 mb-6">
  {plan.features.map((f) => (
  <div key={f} className={clsx('flex items-center gap-2 text-sm', dark ? 'text-slate-300' : 'text-slate-700')}>
  <Check size={14} className="text-emerald-400 flex-shrink-0" />
  {f}
  </div>
  ))}
  {plan.notIncluded.map((f) => (
  <div key={f} className={clsx('flex items-center gap-2 text-sm line-through', dark ? 'text-slate-600' : 'text-slate-400')}>
  <Check size={14} className={dark ? 'text-slate-700 flex-shrink-0' : 'text-slate-300 flex-shrink-0'} />
  {f}
  </div>
  ))}
  </div>

  <button
  onClick={() => onSelect(plan)}
  className={clsx(
  'w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 active:scale-95',
  c.btn.includes('gradient') ? c.btn : c.btn
  )}
  >
  Get Started  {plan.name}
  </button>
  </div>
  );
};

// --- Main Landing Page ----------------------------------------------------
export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, switchRole } = useAuthStore();
  const { mode, toggleMode, init } = useThemeStore();
  const { data: billingConfig } = useBillingConfig();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [annual, setAnnual] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // Derive trial display from backend config
  const trialDays = billingConfig?.trialDurationDays ?? billingConfig?.trialDays ?? 30;
  const trialDisplay = trialDays >= 30
  ? `${Math.round(trialDays / 30)} month`
  : `${trialDays}-day`;

  useEffect(() => { init(); }, []);

  // Auto-scroll to #pricing if URL hash points there
  useEffect(() => {
  if (location.hash === '#pricing') {
  setTimeout(() => {
  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  }, 150);
  }
  }, [location.hash]);

  const dark = mode === 'dark';

  // Mode-aware style helpers for landing page
  const lp = {
  page: dark ? 'bg-[#0a0705] text-white' : 'bg-slate-50 text-slate-900',
  navBg: dark ? 'rgba(15,11,8,0.85)' : 'rgba(248,250,252,0.95)',
  navBorder: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)',
  navLink: dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900',
  card: dark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-white border-slate-200',
  cardAlt: dark ? 'bg-slate-900/50' : 'bg-slate-100',
  heading: dark ? 'text-white' : 'text-slate-900',
  muted: dark ? 'text-slate-400' : 'text-slate-500',
  subtle: dark ? 'text-slate-500' : 'text-slate-400',
  featureCard: dark ? '' : 'bg-white/90 border-slate-200 shadow-sm',
  };

  const handleTryDemo = async () => {
  setDemoLoading(true);
  await new Promise((resolve) => setTimeout(resolve, 800));
  switchRole(SYSTEM_ROLES.TENANT_OWNER);
  navigate('/app/dashboard');
  setDemoLoading(false);
  };

  const handleSelectPlan = (plan) => {
  setSelectedPlan(plan);
  };

  const handleProceedOnboarding = () => {
  setSelectedPlan(null);
  navigate('/onboarding');
  };

  const handleContactSubmit = (e) => {
  e.preventDefault();
  setFormSent(true);
  };

  return (
  <div className={clsx('overflow-x-hidden', lp.page)}>
  {/* -- Sticky Navbar ----------------------------------------------- */}
  <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: lp.navBg, backdropFilter: 'blur(12px)', borderColor: lp.navBorder }}>
  <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-16 gap-4">
  {/* Logo */}
  <Link to="/" className="flex-shrink-0">
  <img src="/brewtracks-logo.png" alt="BrewTracks" className="h-9 w-auto" style={{ objectFit: 'contain', filter: dark ? undefined : 'brightness(0) saturate(1)' }} />
  </Link>

  {/* Desktop links */}
  <div className="hidden md:flex items-center gap-6 ml-6">
  {[['#features', 'Features'], ['#pricing', 'Pricing'], ['#contact', 'Contact']].map(([href, label]) => (
  <a key={href} href={href} className={clsx('text-sm transition-colors', lp.navLink)}>{label}</a>
  ))}
  </div>

  <div className="flex-1" />

  {/* Theme toggle */}
  <button
  onClick={toggleMode}
  className={clsx('p-2 rounded-lg transition-colors', lp.navLink)}
  title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
  >
  {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
  </button>

  {/* Sign in */}
  <Link
  to="/login"
  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border transition-all text-slate-300 hover:text-white"
  style={{ borderColor: 'rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }}
  >
  Sign In
  </Link>

  {/* Demo CTA */}
  <button
  onClick={handleTryDemo}
  disabled={demoLoading}
  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl transition-all active:scale-95 disabled:opacity-60 brand-gradient"
  >
  {demoLoading ? 'Loading...' : 'Try Demo'}
  {!demoLoading && <ArrowRight size={14} />}
  </button>

  {/* Mobile toggle */}
  <button
  onClick={() => setMobileNavOpen(!mobileNavOpen)}
  className="md:hidden p-2 rounded-lg text-slate-400"
  >
  {mobileNavOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
  </button>
  </div>

  {/* Mobile nav menu */}
  {mobileNavOpen && (
  <div className="md:hidden px-4 pb-4 space-y-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
  {[['#features', 'Features'], ['#pricing', 'Pricing'], ['#contact', 'Contact']].map(([href, label]) => (
  <a key={href} href={href} onClick={() => setMobileNavOpen(false)} className="block py-2 text-sm text-slate-400 hover:text-white">{label}</a>
  ))}
  <div className="flex gap-2 pt-2">
  <Link to="/login" className="flex-1 text-center py-2 text-sm font-semibold rounded-xl border text-slate-300" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>Sign In</Link>
  <button onClick={handleTryDemo} className="flex-1 py-2 text-sm font-bold text-white rounded-xl brand-gradient">Try Demo</button>
  </div>
  </div>
  )}
  </nav>

  {/* Spacer for fixed navbar */}
  <div className="h-16" />

  {/* -- Hero ------------------------------------------------------- */}
  <section className="relative min-h-screen flex items-center justify-center px-4 py-20 overflow-hidden">
  {/* Background blobs */}
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
  <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl animate-float" />
  <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl animate-float delay-300" />
  <div className={clsx('absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl', dark ? 'bg-slate-800/20' : 'bg-slate-200/40')} />
  </div>

  <div className="relative max-w-5xl mx-auto text-center">
  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-6 animate-fade-in">
  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
  Trusted by 50+ Philippine cafes  ·  Starts at Php 149/month
  </div>

  <h1 className={clsx('text-5xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6 animate-fade-in-up', lp.heading)}>
  The Cafe OS
  <br />
  <span className="brand-text">Built for Pinoy</span>
  <br />
  Coffee Shops.
  </h1>

  <p className={clsx('text-lg sm:text-xl max-w-2xl mx-auto mb-10 animate-fade-in-up delay-200', lp.muted)}>
  BrewTracks replaces your logbook, Excel sheets, and multiple apps with one integrated platform  POS, real-time inventory, payroll, procurement, and analytics. All for less than a bag of espresso beans a day.
  </p>

  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
  <Button variant="brand" size="xl" onClick={handleTryDemo} disabled={demoLoading} rightIcon={!demoLoading ? <ArrowRight size={18} /> : undefined}>
  {demoLoading ? 'Loading Demo...' : 'Try the Live Demo  Free'}
  </Button>
  <a
  href="#pricing"
  className="inline-flex items-center gap-2 px-6 py-4 text-base font-semibold text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-xl transition-all duration-200"
  >
  View Pricing <ChevronRight size={16} />
  </a>
  </div>

  {/* Trust signals */}
  <div className={clsx('flex flex-wrap items-center justify-center gap-6 mt-12 text-xs animate-fade-in-up delay-400', lp.subtle)}>
  <span className="flex items-center gap-1.5"><Shield size={12} className="text-emerald-400" /> AES-256 Encrypted</span>
  <span className="flex items-center gap-1.5"><Smartphone size={12} className="text-sky-400" /> Works on any tablet</span>
  <span className="flex items-center gap-1.5"><Clock size={12} className="text-violet-400" /> 14-day free trial</span>
  <span className="flex items-center gap-1.5"><Globe size={12} className="text-amber-400" /> Cloudflare secured</span>
  </div>
  </div>
  </section>

  {/* -- Problem / Solution ------------------------------------------- */}
  <section className={clsx('py-20 px-4', lp.cardAlt)}>
  <div className="max-w-5xl mx-auto">
  <div className="grid md:grid-cols-2 gap-12 items-center">
  <div>
  <Badge variant="danger" className="mb-4">The Problem</Badge>
  <h2 className={clsx('text-3xl font-black mb-4', lp.heading)}>Running a cafe on guesswork & Excel is costing you money.</h2>
  <div className="space-y-3">
  {[
  'Milk & espresso beans run out mid-rush with zero warning',
  'Manual logbooks get "misplaced" during busy shifts',
  'No idea which drinks are actually profitable',
  'Paying Php 30,000+ for enterprise POS hardware you barely use',
  'Payroll computation takes 3 hours every cutoff',
  ].map((p) => (
  <div key={p} className={clsx('flex items-start gap-2 text-sm', lp.muted)}>
  <span className="text-rose-400 mt-0.5 flex-shrink-0"></span> {p}
  </div>
  ))}
  </div>
  </div>
  <div>
  <Badge variant="success" className="mb-4">The BrewTracks Solution</Badge>
  <h2 className={clsx('text-3xl font-black mb-4', lp.heading)}>One dashboard. Every operation. Fully automated.</h2>
  <div className="space-y-3">
  {[
  'Auto-deducts exact ingredient grams on every order',
  'Critical stock alerts before you run out',
  'Real-time sales, top products, and profit margins',
  'Runs on your existing Php 5k tablet  no new hardware',
  'Auto-calculates payroll based on clock-in data',
  ].map((s) => (
  <div key={s} className={clsx('flex items-start gap-2 text-sm', lp.muted)}>
  <Check size={14} className="text-emerald-400 mt-0.5 flex-shrink-0" /> {s}
  </div>
  ))}
  </div>
  </div>
  </div>
  </div>
  </section>

  {/* -- Features Grid ------------------------------------------------ */}
  <section id="features" className="py-20 px-4">
  <div className="max-w-6xl mx-auto">
  <div className="text-center mb-12">
  <Badge variant="info" className="mb-3">Features</Badge>
  <h2 className={clsx('text-4xl font-black', lp.heading)}>Everything your cafe needs.</h2>
  <p className={clsx('mt-2 max-w-xl mx-auto', lp.muted)}>Built for Philippine cafe owners who need real solutions, not bloated software.</p>
  </div>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
  {FEATURES.map((f, i) => {
  const Icon = f.icon;
  return (
  <div
  key={f.title}
  className={clsx(
  'rounded-2xl p-5 border hover:border-amber-500/20 transition-all duration-300 hover:-translate-y-1',
  dark ? 'glass' : 'bg-white border-slate-200 shadow-sm',
  `animate-fade-in-up delay-${(i + 1) * 100}`
  )}
  >
  <div className="w-10 h-10 rounded-xl brand-gradient/20 border border-amber-500/20 flex items-center justify-center mb-3">
  <Icon size={18} className="brand-text" />
  </div>
  <h3 className={clsx('font-bold mb-1', lp.heading)}>{f.title}</h3>
  <p className={clsx('text-sm', lp.muted)}>{f.desc}</p>
  </div>
  );
  })}
  </div>
  </div>
  </section>

  {/* -- Demo CTA Banner ---------------------------------------------- */}
  <section className="py-16 px-4">
  <div className="max-w-4xl mx-auto">
  <div className="relative rounded-3xl overflow-hidden brand-gradient p-10 text-center shadow-2xl shadow-amber-900/30">
  <div className="absolute inset-0 opacity-10">
  {[...Array(6)].map((_, i) => (
  <Coffee key={i} className="absolute text-white" style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, transform: `rotate(${Math.random() * 360}deg)`, width: 40, height: 40 }} />
  ))}
  </div>
  <h2 className="text-3xl font-black text-white mb-2 relative">See BrewTracks in action.</h2>
  <p className="text-amber-100/80 mb-6 relative">Click through a real POS, check live inventory, explore every module  no sign up needed.</p>
  <Button
  variant="secondary"
  size="lg"
  onClick={handleTryDemo}
  disabled={demoLoading}
  rightIcon={!demoLoading ? <ArrowRight size={18} /> : undefined}
  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white relative"
  >
  {demoLoading ? 'Loading Demo...' : 'Launch Interactive Demo'}
  </Button>
  </div>
  </div>
  </section>

  {/* -- Pricing ------------------------------------------------------ */}
  <section id="pricing" className="py-20 px-4 bg-slate-900/50">
  <div className="max-w-6xl mx-auto">
  <div className="text-center mb-12">
  <Badge variant="primary" className="mb-3">Pricing</Badge>
  <h2 className="text-4xl font-black text-white">Straight-up honest pricing.</h2>
  <p className="text-slate-400 mt-2">No hidden fees. No lock-in contracts. Cancel anytime.</p>

  {/* Annual toggle */}
  <div className="flex items-center justify-center gap-3 mt-6">
  <span className={clsx('text-sm', !annual ? 'text-white font-semibold' : 'text-slate-500')}>Monthly</span>
  <button
  onClick={() => setAnnual(!annual)}
  className={clsx('w-12 h-6 rounded-full transition-colors relative', annual ? 'bg-[var(--color-primary)]' : 'bg-slate-600')}
  >
  <div className={clsx('absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform', annual && 'translate-x-6')} />
  </button>
  <span className={clsx('text-sm', annual ? 'text-white font-semibold' : 'text-slate-500')}>
  Yearly <span className="text-emerald-400 text-xs font-semibold">(Save 2 months!)</span>
  </span>
  </div>
  </div>

  <div className="grid md:grid-cols-3 gap-6">
  {PRICING.map((plan) => (
  <PricingCard key={plan.id} plan={plan} onSelect={handleSelectPlan} dark={dark} trialDisplay={plan.hasTrial ? trialDisplay : null} />
  ))}
  </div>

  <p className="text-center text-sm text-slate-500 mt-6">
   Pop-up &amp; Lokal include a <strong className="text-slate-300">{trialDisplay} free trial</strong>. No credit card required to start.
  </p>
  </div>
  </section>

  {/* -- Testimonials ------------------------------------------------- */}
  <section className="py-20 px-4">
  <div className="max-w-5xl mx-auto">
  <div className="text-center mb-12">
  <Badge variant="success" className="mb-3">Testimonials</Badge>
  <h2 className={clsx('text-3xl font-black', lp.heading)}>Real cafes. Real results.</h2>
  </div>
  <div className="grid md:grid-cols-3 gap-5">
  {TESTIMONIALS.map((t) => (
  <div key={t.name} className={clsx('rounded-2xl p-5 border', dark ? 'glass' : 'bg-white border-slate-200 shadow-sm')}>
  <div className="flex mb-3">
  {[...Array(t.rating)].map((_, i) => (
  <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
  ))}
  </div>
  <p className={clsx('text-sm italic mb-4', lp.muted)}>&#34;{t.quote}&#34;</p>
  <div>
  <p className={clsx('text-sm font-semibold', lp.heading)}>{t.name}</p>
  <p className="text-xs text-slate-500">{t.cafe}</p>
  </div>
  </div>
  ))}
  </div>
  </div>
  </section>

  {/* -- Contact ------------------------------------------------------ */}
  <section id="contact" className="py-20 px-4 bg-slate-900/50">
  <div className="max-w-3xl mx-auto">
  <div className="text-center mb-10">
  <Badge variant="info" className="mb-3">Contact</Badge>
  <h2 className="text-3xl font-black text-white">Got questions? Let's talk.</h2>
  <p className="text-slate-400 mt-2">We'll get back to you within 24 hours.</p>
  </div>

  {formSent ? (
  <div className="glass rounded-2xl p-10 text-center">
  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
  <Check size={32} className="text-emerald-400" />
  </div>
  <h3 className="text-xl font-bold text-white mb-2">Message Received!</h3>
  <p className="text-slate-400">We'll reply to your email within 24 hours. Thanks!</p>
  </div>
  ) : (
  <form onSubmit={handleContactSubmit} className="glass rounded-2xl p-8 space-y-4">
  <div className="grid sm:grid-cols-2 gap-4">
  <div>
  <label className="block text-sm font-medium text-slate-300 mb-1.5">Your Name</label>
  <input
  required
  type="text"
  placeholder="Maria Santos"
  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  value={contactForm.name}
  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
  />
  </div>
  <div>
  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
  <input
  required
  type="email"
  placeholder="maria@yourcafe.ph"
  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
  value={contactForm.email}
  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
  />
  </div>
  </div>
  <div>
  <label className="block text-sm font-medium text-slate-300 mb-1.5">Message</label>
  <textarea
  required
  rows={4}
  placeholder="Tell us about your cafe and what you need..."
  className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"
  value={contactForm.message}
  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
  />
  </div>
  <Button type="submit" variant="brand" size="lg" fullWidth rightIcon={<Mail size={16} />}>
  Send Message
  </Button>
  </form>
  )}
  </div>
  </section>

  {/* -- Pricing Plan Selection Modal ------------------------------- */}
  <Modal
  isOpen={!!selectedPlan}
  onClose={() => setSelectedPlan(null)}
  title={`You selected: ${selectedPlan?.name} Plan`}
  size="md"
  >
  <div className="p-5">
  <div className="bg-slate-700/40 rounded-xl p-4 mb-5">
  <div className="flex justify-between items-center mb-2">
  <span className="font-bold text-white text-lg">{selectedPlan?.name}</span>
  <span className="text-2xl font-black text-white">Php{selectedPlan?.price?.toLocaleString()}<span className="text-sm text-slate-400">/mo</span></span>
  </div>
  <p className="text-sm text-slate-400">{selectedPlan?.tagline}</p>
  </div>
  <p className="text-sm text-slate-400 mb-5">
  You'll be taken to our secure onboarding flow where you can set up your cafe, upload your logo, and pick your brand colors.
  Your 14-day free trial starts immediately  no payment required yet.
  </p>
  <div className="flex gap-3">
  <Button variant="outline" size="md" onClick={() => setSelectedPlan(null)} className="flex-1">
  Back
  </Button>
  <Button variant="brand" size="md" onClick={handleProceedOnboarding} className="flex-1" rightIcon={<ArrowRight size={16} />}>
  Continue to Setup
  </Button>
  </div>
  </div>
  </Modal>
  </div>
  );
};
