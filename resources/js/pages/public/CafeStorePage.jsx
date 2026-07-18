// --- Cafe Store Page ---------------------------------------------------------
// Public-facing landing page for each individual cafe tenant.
// Accessible at /cafe/:slug (e.g. /cafe/brews-n-blooms)
// No authentication required.

import { useParams, Link } from 'react-router-dom';
import { usePublicCafe } from '../../hooks/useApi';
import {
  MapPin, Phone, Mail, Clock, Wifi, ExternalLink, Star,
  Facebook, Instagram, MessageCircle, ChevronRight, ArrowLeft,
} from 'lucide-react';
import { clsx } from 'clsx';

export const CafeStorePage = () => {
  const { slug } = useParams();
  const { data: cafe, isLoading, isError } = usePublicCafe(slug);

  if (isLoading) {
  return (
  <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f0a05', color: '#fff' }}>
  <p className="text-slate-400">Loading cafe page…</p>
  </div>
  );
  }

  const rawLp = cafe?.landingPage && typeof cafe.landingPage === 'object' ? cafe.landingPage : null;
  const lpEnabled = rawLp?.enabled !== false;

  if (isError || !cafe || !rawLp || !lpEnabled) {
  return (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-4"
  style={{ background: '#0f0a05', color: '#fff' }}>
  <div className="text-6xl mb-4">404</div>
  <h1 className="text-2xl font-black mb-2">Cafe page not found</h1>
  <p className="text-slate-400 mb-6">This cafe hasn't set up their public page yet.</p>
  <Link to="/" className="px-5 py-2.5 rounded-xl font-semibold text-white" style={{ background: '#c45d1a' }}>
  Back to BrewTracks
  </Link>
  </div>
  );
  }

  const branches = (cafe.branches ?? []).map((b, i) => ({
  id: i,
  name: b.name ?? b.Name,
  address: [b.address ?? b.Address, b.city ?? b.City].filter(Boolean).join(', '),
  phone: b.phone ?? b.Phone,
  }));
  const tenant = {
  name: cafe.businessName ?? cafe.BusinessName,
  slug: cafe.slug ?? cafe.Slug,
  primaryColor: cafe.primaryColor ?? cafe.PrimaryColor,
  phone: branches[0]?.phone ?? '',
  email: '',
  address: branches[0]?.address ?? '',
  currency: 'Php ',
  branches,
  };
  const lp = {
  ...rawLp,
  coverGradient: rawLp.coverGradient ?? `linear-gradient(135deg, ${rawLp.accentColor ?? tenant.primaryColor}40 0%, #0f0a05 100%)`,
  socialLinks: rawLp.socialLinks ?? {},
  };
  const primary = lp.accentColor || tenant.primaryColor || '#c45d1a';

  return (
  <div className="min-h-screen" style={{ background: '#0f0a05', color: '#fff' }}>
  {/* ── Sticky mini nav ── */}
  <nav className="fixed top-0 left-0 right-0 z-50 flex items-center px-4 sm:px-6 h-14 gap-3"
  style={{ background: 'rgba(15,10,5,0.90)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
  <Link to="/" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
  <ArrowLeft size={14} />
  BrewTracks
  </Link>
  <div className="flex-1" />
  <span className="text-sm font-bold text-white">{tenant.name}</span>
  {tenant.branches?.length > 0 && (
  <span className="hidden sm:inline text-xs text-slate-500">{tenant.branches.length} branch{tenant.branches.length > 1 ? 'es' : ''}</span>
  )}
  </nav>
  <div className="h-14" />

  {/* ── Hero ── */}
  <section className="relative py-24 px-4 text-center overflow-hidden">
  <div className="absolute inset-0 pointer-events-none" style={{ background: lp.coverGradient }} />
  <div className="absolute inset-0 pointer-events-none opacity-30"
  style={{ backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.04) 0%, transparent 50%)' }} />

  {lp.announcementText && (
  <div className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
  style={{ background: 'rgba(255,255,255,0.12)', color: '#fef3c7' }}>
  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: primary }} />
  {lp.announcementText}
  </div>
  )}

  <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-black shadow-2xl"
  style={{ background: primary }}>
  {tenant.name[0]}
  </div>

  <h1 className="relative text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight">
  {tenant.name}
  </h1>
  <p className="relative text-xl font-medium mb-3" style={{ color: primary }}>
  {lp.heroTagline}
  </p>
  <p className="relative text-slate-300 max-w-xl mx-auto text-base mb-8">
  {lp.heroSubtitle}
  </p>

  <div className="relative flex flex-wrap items-center justify-center gap-3">
  <a href={`tel:${tenant.phone}`}
  className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-white transition-all active:scale-95"
  style={{ background: primary }}>
  <Phone size={16} />
  Call Us
  </a>
  {tenant.branches?.[0] && (
  <a href={lp.googleMapsEmbed} target="_blank" rel="noopener noreferrer"
  className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white transition-all border"
  style={{ borderColor: 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.06)' }}>
  <MapPin size={16} />
  Get Directions
  </a>
  )}
  </div>
  </section>

  {/* ── Featured Menu ── */}
  {lp.featuredProducts?.length > 0 && (
  <section className="py-16 px-4">
  <div className="max-w-5xl mx-auto">
  <div className="text-center mb-10">
  <span className="text-xs font-bold uppercase tracking-widest mb-3 block" style={{ color: primary }}>Our Menu</span>
  <h2 className="text-3xl font-black text-white">Featured Drinks</h2>
  </div>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {lp.featuredProducts.map((product, i) => (
  <div key={i}
  className="rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 border"
  style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.07)' }}>
  {/* Color swatch / avatar */}
  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-lg mb-4"
  style={{ background: `${primary}30`, border: `1px solid ${primary}40`, color: primary }}>
  {product.name[0]}
  </div>
  <div className="flex items-start justify-between gap-2 mb-1">
  <h3 className="font-bold text-white text-base">{product.name}</h3>
  {product.tag && (
  <span className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
  style={{ background: `${primary}25`, color: primary }}>
  {product.tag}
  </span>
  )}
  </div>
  <p className="text-sm text-slate-400 mb-3 leading-relaxed">{product.desc}</p>
  <p className="text-lg font-black" style={{ color: primary }}>
  {tenant.currency}{product.price.toLocaleString()}
  </p>
  </div>
  ))}
  </div>
  </div>
  </section>
  )}

  {/* ── Info row ── */}
  <section className="py-12 px-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
  <div className="max-w-5xl mx-auto">
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Hours */}
  {lp.hours && (
  <div>
  <div className="flex items-center gap-2 mb-4">
  <Clock size={16} style={{ color: primary }} />
  <h3 className="font-bold text-white">Opening Hours</h3>
  </div>
  <div className="space-y-2">
  {lp.hours.map((h, i) => (
  <div key={i} className="flex items-center justify-between text-sm">
  <span className="text-slate-400">{h.day}</span>
  <span className="text-white font-medium">{h.open} – {h.close}</span>
  </div>
  ))}
  </div>
  </div>
  )}

  {/* Location / branches */}
  <div>
  <div className="flex items-center gap-2 mb-4">
  <MapPin size={16} style={{ color: primary }} />
  <h3 className="font-bold text-white">Location{tenant.branches?.length > 1 ? 's' : ''}</h3>
  </div>
  <div className="space-y-3">
  {tenant.branches?.map(b => (
  <div key={b.id}>
  <p className="text-sm font-semibold text-white">{b.name}</p>
  <p className="text-xs text-slate-400">{b.address}</p>
  </div>
  ))}
  {!tenant.branches?.length && (
  <p className="text-sm text-slate-400">{tenant.address}</p>
  )}
  </div>
  </div>

  {/* Contact / WiFi */}
  <div>
  <div className="flex items-center gap-2 mb-4">
  <Phone size={16} style={{ color: primary }} />
  <h3 className="font-bold text-white">Contact</h3>
  </div>
  <div className="space-y-2 text-sm">
  <div className="flex items-center gap-2">
  <Phone size={12} className="text-slate-500 flex-shrink-0" />
  <a href={`tel:${tenant.phone}`} className="text-slate-300 hover:text-white">{tenant.phone}</a>
  </div>
  <div className="flex items-center gap-2">
  <Mail size={12} className="text-slate-500 flex-shrink-0" />
  <a href={`mailto:${tenant.email}`} className="text-slate-300 hover:text-white">{tenant.email}</a>
  </div>
  {lp.showWifi && lp.wifiPassword && (
  <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
  <Wifi size={12} style={{ color: primary }} />
  <span className="text-slate-400 text-xs">WiFi: </span>
  <code className="text-xs font-mono text-white">{lp.wifiPassword}</code>
  </div>
  )}
  </div>

  {/* Social */}
  {lp.socialLinks && (
  <div className="flex items-center gap-2 mt-4">
  {lp.socialLinks.facebook && (
  <a href={lp.socialLinks.facebook} target="_blank" rel="noopener noreferrer"
  className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
  style={{ background: 'rgba(255,255,255,0.05)' }}>
  <Facebook size={16} />
  </a>
  )}
  {lp.socialLinks.instagram && (
  <a href={lp.socialLinks.instagram} target="_blank" rel="noopener noreferrer"
  className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
  style={{ background: 'rgba(255,255,255,0.05)' }}>
  <Instagram size={16} />
  </a>
  )}
  {lp.socialLinks.viber && (
  <a href={`viber://chat?number=${lp.socialLinks.viber.replace(/\s/g,'')}`}
  className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
  style={{ background: 'rgba(255,255,255,0.05)' }}>
  <MessageCircle size={16} />
  </a>
  )}
  </div>
  )}
  </div>
  </div>
  </div>
  </section>

  {/* ── Footer ── */}
  <footer className="py-8 px-4 text-center">
  <p className="text-xs text-slate-600">
  Powered by{' '}
  <Link to="/" className="hover:text-slate-400 transition-colors" style={{ color: primary }}>
  BrewTracks
  </Link>
  {' '}· SaaS Data Solutions for Philippine Cafes
  </p>
  </footer>
  </div>
  );
};
