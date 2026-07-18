// --- Loyalty & CRM Page ---------------------------------------------------

import { useState } from 'react';
import { useLoyaltyCustomers, useCreateLoyaltyCustomer, useAddLoyaltyPoints } from '../../../hooks/useApi';
import { SectionHeader, Button, Badge, Card, StatCard, SearchInput, Input, Modal } from '../../../components/ui/index';
import { Heart, Plus, QrCode, Star, Gift, Mail, TrendingUp, Users } from 'lucide-react';

const TIER_CONFIG = {
  Platinum: { variant: 'purple', threshold: 2000, next: null },
  Gold: { variant: 'warning', threshold: 1000, next: 'Platinum' },
  Silver: { variant: 'info', threshold: 500, next: 'Gold' },
  Bronze: { variant: 'default', threshold: 0, next: 'Silver' },
};

const getQRUrl = (id) =>
  `https://quickchart.io/qr?text=${encodeURIComponent(`brewtracks:loyalty:${id}`)}&size=180&margin=1`;

const EMPTY_ENROLL = { name: '', email: '', phone: '' };
const EMPTY_POINTS = { points: '', note: '' };

export const LoyaltyPage = () => {
  const [search, setSearch] = useState('');
  const [qrCustomer, setQrCustomer] = useState(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollForm, setEnrollForm] = useState(EMPTY_ENROLL);
  const [pointsCustomer, setPointsCustomer] = useState(null);
  const [pointsForm, setPointsForm] = useState(EMPTY_POINTS);

  const { data: apiData, isLoading } = useLoyaltyCustomers({ search });
  const enroll = useCreateLoyaltyCustomer();
  const addPoints = useAddLoyaltyPoints();

  const handleEnroll = () => {
  enroll.mutate(enrollForm, {
  onSuccess: () => { setEnrollOpen(false); setEnrollForm(EMPTY_ENROLL); },
  });
  };

  const handleAddPoints = () => {
  addPoints.mutate(
  { customerId: pointsCustomer.id, points: Number(pointsForm.points), note: pointsForm.note || undefined },
  { onSuccess: () => { setPointsCustomer(null); setPointsForm(EMPTY_POINTS); } },
  );
  };

  const rawCustomers = apiData?.items ?? apiData ?? [];
  // Normalize API fields: API uses customerId/totalVisits/lastVisit vs mock id/visits/lastVisit
  const customers = rawCustomers.map((c) => ({
  ...c,
  id: c.customerId ?? c.id,
  name: c.name ?? c.fullName,
  visits: c.visits ?? c.totalVisits,
  lastVisit: c.lastVisit ?? (c.lastVisitAt ? c.lastVisitAt.slice(0, 10) : null),
  totalSpend: c.totalSpend ?? 0,
  }));

  const filtered = customers.filter((c) =>
  c.name.toLowerCase().includes(search.toLowerCase()) ||
  c.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPoints = customers.reduce((s, c) => s + c.points, 0);
  const totalCustomers = customers.length;
  const goldPlus = customers.filter((c) => ['Gold', 'Platinum'].includes(c.tier)).length;
  // Repeat visit rate = customers who visited more than once / total customers
  const repeatVisitors = customers.filter((c) => (c.visits ?? 0) > 1).length;
  const repeatRate = totalCustomers > 0 ? Math.round((repeatVisitors / totalCustomers) * 100) : 0;

  const handleEmailCampaign = () => {
    const emails = customers.map((c) => c.email).filter(Boolean).join(',');
    window.open(`mailto:?bcc=${encodeURIComponent(emails)}&subject=BrewTracks%20Loyalty%20Update&body=Dear%20Valued%20Customer%2C%0A%0AThank%20you%20for%20your%20continued%20support!`, '_blank');
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Loyalty & CRM"
  subtitle="Customer profiles, point tracking, QR loyalty cards"
  actions={
  <div className="flex gap-2">
  <Button variant="outline" size="sm" leftIcon={<Mail size={14} />} onClick={handleEmailCampaign}>Email Campaign</Button>
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setEnrollOpen(true)}>Add Customer</Button>
  </div>
  }
  />

  {/* KPIs */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
  <StatCard label="Total Customers" value={totalCustomers} icon={<Users size={20} />} color="primary" />
  <StatCard label="Points Issued" value={totalPoints.toLocaleString()} icon={<Star size={20} />} color="warning" />
  <StatCard label="Gold+ Members" value={goldPlus} icon={<Gift size={20} />} color="purple" />
  <StatCard label="Repeat visit rate" value={`${repeatRate}%`} icon={<TrendingUp size={20} />} color="success" />
  </div>

  {/* Tier Guide */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
  {[
  { tier: 'Bronze', pts: '0-499', perks: 'Birthday treat, 1pt/Php 10' },
  { tier: 'Silver', pts: '500-999', perks: '+5% discount, 2pts/Php 10' },
  { tier: 'Gold', pts: '1,000-1,999', perks: '+10% discount, priority service' },
  { tier: 'Platinum', pts: '2,000+', perks: 'Free monthly, event invites' },
  ].map(({ tier, pts, perks }) => (
  <Card key={tier} className="p-4 text-center">
  <Badge variant={TIER_CONFIG[tier].variant} size="sm">{tier}</Badge>
  <p className="text-xs font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{pts} pts</p>
  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{perks}</p>
  </Card>
  ))}
  </div>

  {/* Search */}
  <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." />

  {/* Customer Table */}
  <div className="table-container">
  {isLoading ? (
  <p className="p-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Loading customers...</p>
  ) : filtered.length === 0 ? (
  <p className="p-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
  No loyalty customers yet. Use &quot;Add Customer&quot; to enroll your first member.
  </p>
  ) : (
  <table>
  <thead>
  <tr>
  <th>Customer</th>
  <th>Tier</th>
  <th className="text-right">Points</th>
  <th className="hidden md:table-cell text-right">Visits</th>
  <th className="hidden lg:table-cell text-right">Total Spend</th>
  <th className="hidden sm:table-cell">Last Visit</th>
  <th className="text-center">Actions</th>
  </tr>
  </thead>
  <tbody>
  {filtered.map((c) => {
  const tierCfg = TIER_CONFIG[c.tier];
  const ptsToNext = tierCfg.next
  ? TIER_CONFIG[tierCfg.next].threshold - c.points
  : 0;
  return (
  <tr key={c.id}>
  <td>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{c.name}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.email}</p>
  </td>
  <td>
  <Badge variant={tierCfg.variant} size="xs">{c.tier}</Badge>
  </td>
  <td className="text-right">
  <p className="text-sm font-black" style={{ color: 'var(--color-accent)' }}>{c.points.toLocaleString()}</p>
  {tierCfg.next && (
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>+{ptsToNext} to {tierCfg.next}</p>
  )}
  </td>
  <td className="text-right text-sm hidden md:table-cell" style={{ color: 'var(--text-secondary)' }}>{c.visits}</td>
  <td className="text-right text-sm font-semibold hidden lg:table-cell" style={{ color: 'var(--text-primary)' }}>Php{c.totalSpend.toLocaleString()}</td>
  <td className="text-sm hidden sm:table-cell" style={{ color: 'var(--text-secondary)' }}>{c.lastVisit}</td>
  <td className="text-center">
  <div className="flex items-center justify-center gap-1">
  <Button variant="ghost" size="xs" leftIcon={<Star size={12} />} onClick={() => setPointsCustomer(c)}>+Pts</Button>
  <Button variant="ghost" size="xs" leftIcon={<QrCode size={12} />} onClick={() => setQrCustomer(c)}>QR</Button>
  </div>
  </td>
  </tr>
  );
  })}
  </tbody>
  </table>
  )}
  </div>

  {/* QR Modal */}
  {qrCustomer && (
  <Modal isOpen onClose={() => setQrCustomer(null)} title="Loyalty QR Card" size="sm">
  <div className="p-6 text-center space-y-4">
  <div className="loyalty-card p-6 mx-auto max-w-xs">
  <div className="flex justify-between items-start mb-4">
  <div>
  <p className="text-xs font-bold text-white/70">BrewTracks Loyalty</p>
  <p className="text-lg font-black text-white">{qrCustomer.name}</p>
  </div>
  <Badge variant={TIER_CONFIG[qrCustomer.tier].variant} size="sm">{qrCustomer.tier}</Badge>
  </div>
  <img
  src={getQRUrl(qrCustomer.id)}
  alt="Loyalty QR"
  className="w-32 h-32 mx-auto rounded-xl bg-white p-1"
  onError={(e) => e.target.style.display = 'none'}
  />
  <div className="mt-3 flex justify-between text-white text-sm">
  <span className="font-bold">{qrCustomer.points} pts</span>
  <span className="text-white/70">{qrCustomer.visits} visits</span>
  </div>
  </div>
  <Button variant="outline" size="md" fullWidth onClick={() => setQrCustomer(null)}>Close</Button>
  </div>
  </Modal>
  )}

  {/* Enroll Customer Modal */}
  {enrollOpen && (
  <Modal isOpen onClose={() => { setEnrollOpen(false); setEnrollForm(EMPTY_ENROLL); }} title="Enroll New Customer" size="sm">
  <div className="p-5 space-y-4">
  <Input
  label="Full Name"
  value={enrollForm.name}
  onChange={(e) => setEnrollForm((f) => ({ ...f, name: e.target.value }))}
  placeholder="e.g. Ana Gonzales"
  required
  />
  <Input
  label="Email"
  type="email"
  value={enrollForm.email}
  onChange={(e) => setEnrollForm((f) => ({ ...f, email: e.target.value }))}
  placeholder="ana@email.com"
  required
  />
  <Input
  label="Phone (optional)"
  value={enrollForm.phone}
  onChange={(e) => setEnrollForm((f) => ({ ...f, phone: e.target.value }))}
  placeholder="+63 917 000 0000"
  />
  <div className="flex gap-2 pt-2">
  <Button variant="outline" fullWidth onClick={() => { setEnrollOpen(false); setEnrollForm(EMPTY_ENROLL); }}>Cancel</Button>
  <Button
  variant="brand"
  fullWidth
  disabled={!enrollForm.name || !enrollForm.email || enroll.isPending}
  onClick={handleEnroll}
  >
  {enroll.isPending ? 'Enrolling...' : 'Enroll'}
  </Button>
  </div>
  </div>
  </Modal>
  )}

  {/* Add Points Modal */}
  {pointsCustomer && (
  <Modal isOpen onClose={() => { setPointsCustomer(null); setPointsForm(EMPTY_POINTS); }} title={`Add Points  ${pointsCustomer.name}`} size="sm">
  <div className="p-5 space-y-4">
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
  Current balance: <span className="font-bold" style={{ color: 'var(--color-accent)' }}>{pointsCustomer.points.toLocaleString()} pts</span>
  </p>
  <Input
  label="Points to Add"
  type="number"
  min="1"
  value={pointsForm.points}
  onChange={(e) => setPointsForm((f) => ({ ...f, points: e.target.value }))}
  placeholder="e.g. 50"
  required
  />
  <Input
  label="Note (optional)"
  value={pointsForm.note}
  onChange={(e) => setPointsForm((f) => ({ ...f, note: e.target.value }))}
  placeholder="e.g. Birthday bonus"
  />
  <div className="flex gap-2 pt-2">
  <Button variant="outline" fullWidth onClick={() => { setPointsCustomer(null); setPointsForm(EMPTY_POINTS); }}>Cancel</Button>
  <Button
  variant="brand"
  fullWidth
  disabled={!pointsForm.points || Number(pointsForm.points) < 1 || addPoints.isPending}
  onClick={handleAddPoints}
  >
  {addPoints.isPending ? 'Adding...' : 'Add Points'}
  </Button>
  </div>
  </div>
  </Modal>
  )}
  </div>
  );
};
