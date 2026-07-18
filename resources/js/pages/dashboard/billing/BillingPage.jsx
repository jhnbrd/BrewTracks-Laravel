// --- Billing Page ---------------------------------------------------------

import { useEffect, useState, useCallback } from 'react';
import { Badge, Button, SectionHeader, Card } from '../../../components/ui/index';
import { CreditCard, ArrowUp, ExternalLink, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import apiClient from '../../../lib/apiClient';

const TIERS = [
  { id: 'Popup',  name: 'Pop-up',  price: 599,  color: 'emerald' },
  { id: 'Lokal',  name: 'Lokal',  price: 1499, color: 'amber' },
  { id: 'Franchise', name: 'Franchise', price: 3499, color: 'violet' },
];

const TIER_RANK = { Popup: 0, Lokal: 1, Franchise: 2 };

const STATUS_VARIANT = {
  paid:  'success',
  trial:  'info',
  pending: 'warning',
  failed:  'danger',
};

export const BillingPage = () => {
  const [status,  setStatus]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,  setError]  = useState(null);
  const [checkingOut, setCheckingOut] = useState(null); // tier id being checked out

  // -- Payment result banner (after redirect back from PayMongo) ----------
  const params  = new URLSearchParams(window.location.search);
  const payResult  = params.get('payment'); // "success" | "cancelled"

  const fetchStatus = useCallback(async () => {
  setLoading(true);
  setError(null);
  try {
  const res  = await apiClient.get('/billing/status');
  setStatus(res.data.data);
  } catch {
  setError('Failed to load billing information.');
  } finally {
  setLoading(false);
  }
  }, []);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const handleCheckout = async (tierId) => {
  setCheckingOut(tierId);
  try {
  const res  = await apiClient.post('/billing/checkout', { tier: tierId });
  const url  = res.data.data.checkoutUrl;
  window.location.href = url;
  } catch (err) {
  const msg = err.response?.data?.message ?? 'Could not start checkout. Please try again.';
  setError(msg);
  setCheckingOut(null);
  }
  };

  if (loading) {
  return (
  <div className="flex items-center justify-center h-48 text-slate-400">
  <RefreshCw size={20} className="animate-spin mr-2" /> Loading billing...
  </div>
  );
  }

  const normalizeTier = (raw) => {
  if (!raw) return null;
  const s = String(raw);
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  };
  const tierKey = normalizeTier(status?.tier);
  const currentTier = TIERS.find((t) => t.id === tierKey) ?? TIERS[1];
  const currentRank = TIER_RANK[tierKey] ?? 0;
  const upgradeTier = currentRank >= 2
  ? null
  : TIERS.find((t) => TIER_RANK[t.id] === currentRank + 1);

  const subscriptionStatusLabel = status?.subscriptionStatus ?? 'Unknown';
  const subscriptionVariant =
  subscriptionStatusLabel === 'Active'  ? 'success' :
  subscriptionStatusLabel === 'Trial'  ? 'info'  :
  subscriptionStatusLabel === 'PastDue' ? 'warning' : 'danger';

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader title="Billing & Subscription" subtitle="Manage your BrewTracks subscription" />

  {/* Payment result banners */}
  {payResult === 'success' && (
  <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
  <CheckCircle2 size={16} /> Payment successful! Your subscription is now active.
  </div>
  )}
  {payResult === 'cancelled' && (
  <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
  <AlertCircle size={16} /> Payment cancelled. Your subscription was not changed.
  </div>
  )}
  {error && (
  <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
  <AlertCircle size={16} /> {error}
  </div>
  )}

  {/* Current Plan + Upgrade */}
  <div className="grid md:grid-cols-2 gap-5">
  <Card>
  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Current Plan</p>
  <div className="flex items-center justify-between mb-4">
  <div>
  <h2 className="text-2xl font-black text-white">{currentTier.name}</h2>
  <p className="text-[var(--color-primary)] font-bold">
  Php{status?.monthlyAmount?.toLocaleString()}/month
  </p>
  </div>
  <Badge variant={subscriptionVariant} size="md">{subscriptionStatusLabel}</Badge>
  </div>
  <div className="space-y-1.5 text-sm text-slate-400 mb-5">
  {status?.trialEndsAt && (
  <div className="flex justify-between">
  <span>Trial Ends</span>
  <span className="text-amber-400 font-medium">
  {new Date(status.trialEndsAt).toLocaleDateString()}
  </span>
  </div>
  )}
  {status?.nextRenewal && (
  <div className="flex justify-between">
  <span>Next Renewal</span>
  <span className="text-white">{new Date(status.nextRenewal).toLocaleDateString()}</span>
  </div>
  )}
  </div>
  {/* Subscribe button for trial tenants */}
  {subscriptionStatusLabel === 'Trial' && (
  <Button
  variant="brand"
  size="sm"
  leftIcon={<CreditCard size={14} />}
  onClick={() => handleCheckout(currentTier.id)}
  disabled={!!checkingOut}
  >
  {checkingOut === currentTier.id ? 'Redirecting...' : `Subscribe  Php ${currentTier.price}/mo`}
  </Button>
  )}
  </Card>

  {/* Upgrade card */}
  {upgradeTier && subscriptionStatusLabel !== 'Trial' && (
  <Card className="border border-violet-500/20 bg-violet-500/5">
  <p className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-3"> Upgrade Available</p>
  <h3 className="text-xl font-black text-white mb-1">Upgrade to {upgradeTier.name}</h3>
  <p className="text-sm text-slate-400 mb-4">
  Unlock additional branches, payroll automation, and advanced reporting.
  </p>
  <p className="text-[var(--color-primary)] font-bold text-lg mb-4">
  Php{upgradeTier.price.toLocaleString()}/month
  </p>
  <Button
  variant="brand"
  size="md"
  leftIcon={<ArrowUp size={14} />}
  onClick={() => handleCheckout(upgradeTier.id)}
  disabled={!!checkingOut}
  >
  {checkingOut === upgradeTier.id ? 'Redirecting...' : 'Upgrade Plan'}
  </Button>
  </Card>
  )}

  {/* If on trial, show all tiers */}
  {subscriptionStatusLabel === 'Trial' && (
  <Card className="border border-violet-500/20 bg-violet-500/5">
  <p className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-3"> All Plans</p>
  <div className="space-y-3">
  {TIERS.map((t) => (
  <div key={t.id} className="flex items-center justify-between">
  <div>
  <span className="text-white font-semibold">{t.name}</span>
  <span className="text-slate-400 text-sm ml-2">Php{t.price.toLocaleString()}/mo</span>
  </div>
  <Button
  variant={t.id === currentTier.id ? 'brand' : 'outline'}
  size="xs"
  onClick={() => handleCheckout(t.id)}
  disabled={!!checkingOut}
  >
  {checkingOut === t.id ? '...' : 'Select'}
  </Button>
  </div>
  ))}
  </div>
  </Card>
  )}
  </div>

  {/* Billing History */}
  <Card>
  <h2 className="font-bold text-white mb-4">Payment History</h2>
  {status?.history?.length > 0 ? (
  <table className="w-full text-sm">
  <thead>
  <tr className="text-xs text-slate-500 uppercase tracking-wider">
  <th className="text-left pb-3">Date</th>
  <th className="text-left pb-3">Plan</th>
  <th className="text-left pb-3">Period</th>
  <th className="text-right pb-3">Amount</th>
  <th className="text-center pb-3">Status</th>
  </tr>
  </thead>
  <tbody className="divide-y divide-slate-700/50">
  {status.history.map((h) => (
  <tr key={h.subscriptionId} className="hover:bg-slate-700/20 transition-colors">
  <td className="py-3 text-slate-300">
  {h.paidAt ? new Date(h.paidAt).toLocaleDateString() : new Date(h.periodStart).toLocaleDateString()}
  </td>
  <td className="py-3 text-slate-300">{h.tier}</td>
  <td className="py-3 text-slate-400 text-xs">
  {new Date(h.periodStart).toLocaleDateString()} - {new Date(h.periodEnd).toLocaleDateString()}
  </td>
  <td className="py-3 text-right font-bold text-white">
  Php{Number(h.amount).toLocaleString()}
  </td>
  <td className="py-3 text-center">
  <Badge variant={STATUS_VARIANT[h.status] ?? 'default'} size="xs">
  {h.status}
  </Badge>
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  ) : (
  <p className="text-slate-500 text-sm text-center py-6">No payment history yet.</p>
  )}
  </Card>
  </div>
  );
};

