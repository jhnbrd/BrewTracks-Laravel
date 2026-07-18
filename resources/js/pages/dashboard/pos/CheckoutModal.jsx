// --- Checkout Modal V2 -----------------------------------------------------
// Payment method selection, change calculation, and receipt generation with QR.
// Uses CSS variables for full light/dark mode compatibility.

import { useState } from 'react';
import { usePOSStore } from '../../../store/usePOSStore';
import { useTenantStore } from '../../../store/useTenantStore';
import { useNotificationStore } from '../../../store/useNotificationStore';
import { useAlertStore } from '../../../store/useAlertStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { useCreateOrder } from '../../../hooks/useApi';
import { Button } from '../../../components/ui/index';
import { clsx } from 'clsx';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ReceiptPDF } from '../../../utils/pdfTemplates';
import {
  X, Check, Printer, QrCode, Wallet, Banknote,
  Smartphone, ArrowRight, Coffee, Receipt
} from 'lucide-react';
import { FaIcon } from '../../../utils/faIcons';

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: Banknote, color: 'emerald' },
  { id: 'gcash', label: 'GCash', icon: Smartphone, color: 'sky' },
  { id: 'maya', label: 'Maya', icon: Wallet, color: 'violet' },
  { id: 'card', label: 'Card', icon: QrCode, color: 'amber' },
];

const genOrderId = () => {
  const d = new Date();
  const dateStr = d.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(Math.random() * 900 + 100);
  return `ORD-${dateStr}-${rand}`;
};

// Generate a QuickChart QR code URL
const getQRUrl = (orderId) =>
  `https://quickchart.io/qr?text=${encodeURIComponent(`brewtracks:order:${orderId}`)}&size=120&margin=1`;

export const CheckoutModal = ({ checkoutData }) => {
  const {
  cart, getSubtotal, getTax, getTotal,
  closeCheckout, clearCart, setLastOrder, orderType
  } = usePOSStore();
  const { addNotification } = useNotificationStore();
  const { success } = useAlertStore();
  const { user, isDemoMode } = useAuthStore();
  const { tenant } = useTenantStore();
  const createOrder = useCreateOrder();

  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashInput, setCashInput] = useState('');
  const [step, setStep] = useState('payment'); // 'payment' | 'receipt'
  const [orderId, setOrderId] = useState('');

  const subtotal = getSubtotal();
  const tax = getTax();
  const total = getTotal();
  const cashAmount = parseFloat(cashInput) || 0;
  const change = cashAmount - total;

  // Map frontend string values -> backend C# enum names
  const ORDER_TYPE_MAP = { 'dine-in': 'Counter', 'dine_in': 'Counter', 'takeout': 'Counter', 'qr_table': 'QrTable', 'qr-table': 'QrTable' };
  const PAYMENT_MAP = { 'cash': 'Cash', 'gcash': 'GCash', 'maya': 'Maya', 'card': 'Card', 'giftcert': 'GiftCert' };

  const handleConfirmPayment = async () => {
  if (paymentMethod === 'cash' && cashAmount < total) return;

  // Demo mode: simulate order locally without hitting the API
  if (isDemoMode) {
  const newOrderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 900 + 100)}`;
  setOrderId(newOrderId);
  addNotification({
  type: 'order',
  title: `Order ${newOrderId} Completed`,
  message: `${cart.reduce((s, i) => s + i.quantity, 0)} items  ·  Php ${total.toFixed(2)} via ${paymentMethod}`,
  time: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }),
  });
  setStep('receipt');
  return;
  }

  // POST to real API  map enums to backend expected values
  try {
  const payload = {
  orderType: ORDER_TYPE_MAP[orderType] ?? 'Counter',
  paymentMethod: PAYMENT_MAP[paymentMethod] ?? 'Cash',
  tableNumber: null,
  amountTendered: paymentMethod === 'cash' ? cashAmount : null,
  discountType: null,
  discountReference: null,
  items: cart.map(({ product, quantity }) => ({
  productId: product.id,
  quantity,
  notes: '',
  })),
  };
  const result = await createOrder.mutateAsync(payload);
  const newOrderId = result?.orderNumber ?? result?.orderId ?? `ORD-${Date.now()}`;
  setOrderId(newOrderId);

  addNotification({
  type: 'order',
  title: `Order ${newOrderId} Completed`,
  message: `${cart.reduce((s, i) => s + i.quantity, 0)} items  ·  Php ${total.toFixed(2)} via ${paymentMethod}`,
  time: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }),
  });

  setStep('receipt');
  } catch {
  // toast from mutation's onError
  }
  };

  const handleDone = () => {
  clearCart();
  closeCheckout();
  };

  const QUICK_AMOUNTS = [200, 300, 500, 1000];

  return (
  <div className="modal-backdrop">
  {/* Panel */}
  <div className="modal-panel modal-md scale-in">
  {/* Header */}
  <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex items-center gap-2">
  <Receipt size={18} style={{ color: 'var(--color-primary)' }} />
  <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
  {step === 'payment' ? 'Checkout' : 'Order Complete! '}
  </h2>
  </div>
  <button onClick={closeCheckout} className="p-1.5 rounded-lg transition-colors hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
  <X size={18} />
  </button>
  </div>

  {step === 'payment' && (
  <div className="p-5 space-y-5">
  {/* Order Summary */}
  <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--surface-raised)' }}>
  <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>ORDER SUMMARY</p>
  {cart.map(({ product, quantity }) => (
  <div key={product.id} className="flex justify-between text-sm">
  <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}><FaIcon icon={product.icon} size={14} /> {product.name} × {quantity}</span>
  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Php{(product.price * quantity).toLocaleString()}</span>
  </div>
  ))}
  <div className="border-t pt-2 mt-2 space-y-1" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
  <span>Subtotal</span><span>Php{subtotal.toFixed(2)}</span>
  </div>
  {checkoutData?.discountAmt > 0 && (
  <div className="flex justify-between text-sm text-emerald-400">
  <span>Discount</span><span>-Php{checkoutData.discountAmt.toFixed(2)}</span>
  </div>
  )}
  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
  <span>VAT 12%</span><span>Php{tax.toFixed(2)}</span>
  </div>
  <div className="flex justify-between text-base font-black" style={{ color: 'var(--text-primary)' }}>
  <span>TOTAL</span>
  <span style={{ color: 'var(--color-primary)' }}>Php{total.toFixed(2)}</span>
  </div>
  </div>
  </div>

  {/* Payment Method */}
  <div>
  <p className="text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Payment Method</p>
  <div className="grid grid-cols-4 gap-2">
  {PAYMENT_METHODS.map(({ id, label, icon: Icon }) => (
  <button
  key={id}
  id={`payment-method-${id}`}
  onClick={() => setPaymentMethod(id)}
  className="flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 text-xs font-semibold transition-all"
  style={{
  borderColor: paymentMethod === id ? 'var(--color-primary)' : 'var(--surface-border)',
  background: paymentMethod === id ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'var(--surface-raised)',
  color: paymentMethod === id ? 'var(--color-primary)' : 'var(--text-muted)',
  }}
  >
  <Icon size={18} />
  {label}
  </button>
  ))}
  </div>
  </div>

  {/* Cash Fields */}
  {paymentMethod === 'cash' && (
  <div className="space-y-3">
  <div>
  <label className="text-sm font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)' }}>Cash Received (Php)</label>
  <input
  id="cash-input"
  type="number"
  placeholder={`${Math.ceil(total / 100) * 100}`}
  className="input-base text-lg font-bold"
  value={cashInput}
  onChange={(e) => setCashInput(e.target.value)}
  />
  </div>
  {/* Quick amounts */}
  <div className="flex gap-2">
  {QUICK_AMOUNTS.map((amt) => (
  <button
  key={amt}
  onClick={() => setCashInput(String(amt))}
  className="flex-1 text-xs py-2 rounded-lg border font-semibold transition-all"
  style={{
  borderColor: cashInput === String(amt) ? 'var(--color-primary)' : 'var(--surface-border)',
  background: cashInput === String(amt) ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'var(--surface-raised)',
  color: cashInput === String(amt) ? 'var(--color-primary)' : 'var(--text-muted)',
  }}
  >
  Php{amt}
  </button>
  ))}
  </div>
  {/* Change */}
  {cashAmount >= total && (
  <div className="flex justify-between items-center rounded-xl px-4 py-3 border" style={{ background: 'rgba(34,197,94,0.08)', borderColor: 'rgba(34,197,94,0.25)' }}>
  <span className="text-sm font-bold text-emerald-400">Change</span>
  <span className="text-xl font-black text-emerald-400">Php{change.toFixed(2)}</span>
  </div>
  )}
  {cashInput && cashAmount < total && (
  <p className="text-xs text-red-400"> Need Php{(total - cashAmount).toFixed(2)} more.</p>
  )}
  </div>
  )}

  {/* E-wallet note */}
  {paymentMethod !== 'cash' && (
  <div className="rounded-xl px-4 py-3 text-sm border" style={{ background: 'rgba(59,130,246,0.08)', borderColor: 'rgba(59,130,246,0.2)', color: '#60a5fa' }}>
  ▓ Show customer QR or request {paymentMethod === 'gcash' ? 'GCash' : paymentMethod === 'maya' ? 'Maya' : 'card'} for <strong>Php{total.toFixed(2)}</strong>
  </div>
  )}

  {/* Confirm Button */}
  <Button
  id="confirm-payment-btn"
  variant="brand"
  size="lg"
  fullWidth
  disabled={paymentMethod === 'cash' && cashAmount < total}
  onClick={handleConfirmPayment}
  rightIcon={<Check size={18} />}
  >
  Confirm Payment
  </Button>
  </div>
  )}

  {/* Receipt Step */}
  {step === 'receipt' && (
  <div className="p-5 space-y-4">
  {/* Success Banner */}
  <div className="flex flex-col items-center py-4">
  <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3" style={{ background: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.3)' }}>
  <Check size={28} className="text-emerald-400" />
  </div>
  <h3 className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>Payment Received!</h3>
  {paymentMethod === 'cash' && (
  <p className="text-2xl font-black text-emerald-400 mt-1">Change: Php{change.toFixed(2)}</p>
  )}
  </div>

  {/* Receipt */}
  <div className="rounded-2xl p-4 font-mono text-xs space-y-1.5" style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)' }}>
  {/* Header */}
  <div className="text-center border-b pb-3 mb-3" style={{ borderColor: 'var(--surface-border)' }}>
  <Coffee size={20} className="mx-auto mb-1" style={{ color: 'var(--color-primary)' }} />
  <p className="font-black text-sm" style={{ color: 'var(--text-primary)' }}>{tenant?.name || 'BrewTracks Cafe'}</p>
  <p style={{ color: 'var(--text-muted)' }}>{tenant?.address || ''}</p>
  <p style={{ color: 'var(--text-muted)' }}>{new Date().toLocaleString('en-PH')}</p>
  <p className="mt-1" style={{ color: 'var(--text-disabled)' }}>{orderId}</p>
  </div>

  {/* Items */}
  {cart.map(({ product, quantity }) => (
  <div key={product.id} className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
  <span>{product.name} x{quantity}</span>
  <span>Php{(product.price * quantity).toFixed(2)}</span>
  </div>
  ))}

  {/* Totals */}
  <div className="border-t pt-2 mt-2 space-y-1" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex justify-between" style={{ color: 'var(--text-muted)' }}>
  <span>Subtotal</span><span>Php{subtotal.toFixed(2)}</span>
  </div>
  <div className="flex justify-between" style={{ color: 'var(--text-muted)' }}>
  <span>VAT 12%</span><span>Php{tax.toFixed(2)}</span>
  </div>
  <div className="flex justify-between font-black text-sm" style={{ color: 'var(--text-primary)' }}>
  <span>TOTAL</span><span style={{ color: 'var(--color-primary)' }}>Php{total.toFixed(2)}</span>
  </div>
  <div className="flex justify-between" style={{ color: 'var(--text-muted)' }}>
  <span>{paymentMethod === 'cash' ? 'Cash' : paymentMethod.toUpperCase()}</span>
  <span>{paymentMethod === 'cash' ? `Php ${cashAmount.toFixed(2)}` : ' Paid'}</span>
  </div>
  {paymentMethod === 'cash' && (
  <div className="flex justify-between font-bold text-emerald-400">
  <span>Change</span><span>Php{change.toFixed(2)}</span>
  </div>
  )}
  </div>

  {/* QR Code */}
  <div className="flex flex-col items-center pt-3 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <img src={getQRUrl(orderId)} alt="Order QR" className="w-24 h-24 rounded-lg bg-white p-1" onError={(e) => { e.target.style.display = 'none'; }} />
  <p className="mt-1 text-center" style={{ color: 'var(--text-muted)' }}>Scan to view digital receipt</p>
  <p className="mt-1" style={{ color: 'var(--text-disabled)' }}>Thank you! See you again </p>
  </div>
  </div>

  <div className="flex gap-3">
  <PDFDownloadLink
  document={
  <ReceiptPDF
  businessName={tenant?.name}
  orderId={orderId}
  items={cart.map(({ product, quantity }) => ({
  name: product.name,
  price: product.price,
  quantity,
  }))}
  subtotal={subtotal}
  tax={tax}
  total={total}
  paymentMethod={paymentMethod}
  cashAmount={paymentMethod === 'cash' ? cashAmount : null}
  change={paymentMethod === 'cash' ? change : null}
  cashierName={user?.name}
  orderDate={new Date().toLocaleString('en-PH')}
  />
  }
  fileName={`receipt-${orderId}.pdf`}
  className="flex-1"
  >
  {({ loading }) => (
  <Button variant="outline" size="md" fullWidth leftIcon={<Printer size={14} />} disabled={loading}>
  {loading ? 'Building...' : 'Print Receipt'}
  </Button>
  )}
  </PDFDownloadLink>
  <Button
  id="pos-new-order-btn"
  variant="brand"
  size="md"
  className="flex-1"
  onClick={handleDone}
  rightIcon={<ArrowRight size={14} />}
  >
  New Order
  </Button>
  </div>
  </div>
  )}
  </div>
  </div>
  );
};
