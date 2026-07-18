// --- POS Page V2 ----------------------------------------------------------
// Touch-friendly POS with product images, best seller badges, category tabs,
// kitchen display link, discount engine, and shift register UI.

import { useState } from 'react';
import { usePOSStore } from '../../../store/usePOSStore';
import { useProducts, useProductCategories, useValidatePromo } from '../../../hooks/useApi';
import { useAlertStore } from '../../../store/useAlertStore';
import { useAuditStore } from '../../../store/useAuditStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { mockProducts, CATEGORIES as MOCK_CATEGORIES } from '../../../data/mockProducts';
import { Badge, Button } from '../../../components/ui/index';
import { clsx } from 'clsx';
import {
  ShoppingCart, Plus, Minus, Trash2, ChevronRight, Zap,
  Tag, Star, Sparkles, Clock, Search, ShoppingBag, ChevronUp, X, Shield, AlertTriangle, KeyRound, LayoutGrid
} from 'lucide-react';
import { CheckoutModal } from './CheckoutModal';
import { FaIcon } from '../../../utils/faIcons';
import { getCategoryIcon } from '../../../utils/categoryIconStorage';

// --- Price Tag ------------------------------------------------------------
const PriceTag = ({ price, discountedPrice }) => (
  <div className="flex items-baseline gap-1.5">
  <span className="text-base font-black" style={{ color: 'var(--color-primary)' }}>
  Php{discountedPrice ?? price}
  </span>
  {discountedPrice && (
  <span className="text-xs line-through" style={{ color: 'var(--text-muted)' }}>Php{price}</span>
  )}
  </div>
);

// --- Product Card ---------------------------------------------------------
const ProductCard = ({ product, onAdd }) => {
  const { cart } = usePOSStore();
  const cartItem = cart.find((i) => i.product.id === product.id);
  const qty = cartItem?.quantity ?? 0;
  const [imgError, setImgError] = useState(false);

  return (
  <button
  onClick={() => product.isAvailable && onAdd(product)}
  disabled={!product.isAvailable}
  className={clsx('pos-product-card text-left w-full', qty > 0 && 'in-cart', !product.isAvailable && 'unavailable')}
  id={`pos-product-${product.id}`}
  >
  {/* Image */}
  <div className="relative">
  {!imgError && product.image ? (
  <img
  src={product.image}
  alt={product.name}
  className="w-full aspect-[4/3] object-cover"
  onError={() => setImgError(true)}
  />
  ) : (
  <div className="w-full aspect-[4/3] flex items-center justify-center text-3xl"
  style={{ background: 'var(--surface-raised)' }}>
  <FaIcon icon={product.icon} size={32} style={{ color: 'var(--color-primary)' }} />
  </div>
  )}

  {/* Badges overlay */}
  <div className="absolute top-2 left-2 flex flex-col gap-1">
  {product.isBestSeller && (
  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold text-white"
  style={{ background: 'var(--color-primary)' }}>
  <Star size={9} fill="white" /> Best
  </span>
  )}
  {product.isNew && (
  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold text-white"
  style={{ background: 'var(--color-success)' }}>
  <Sparkles size={9} /> New
  </span>
  )}
  {!product.isAvailable && (
  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-black/60 text-white">
  Unavailable
  </span>
  )}
  </div>

  {/* Cart qty badge */}
  {qty > 0 && (
  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white shadow-lg z-10"
  style={{ background: 'var(--color-primary)' }}>
  {qty}
  </div>
  )}

  {/* Prep time */}
  {product.preparationTime > 0 && (
  <div className="absolute bottom-0 right-0 flex items-center gap-1 px-2 py-1 text-xs font-semibold text-white bg-black/50 rounded-tl-lg">
  <Clock size={9} /> {product.preparationTime}m
  </div>
  )}
  </div>

  {/* Info */}
  <div className="p-3">
  <h3 className="text-sm font-bold leading-tight mb-0.5" style={{ color: 'var(--text-primary)' }}>{product.name}</h3>
  <p className="text-xs mb-2 line-clamp-1" style={{ color: 'var(--text-muted)' }}>{product.description}</p>
  <div className="flex items-center justify-between">
  <PriceTag price={product.price} />
  <div className={clsx(
  'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
  qty > 0 ? 'bg-[var(--color-primary)] text-white' : ''
  )} style={{ background: qty > 0 ? undefined : 'var(--surface-overlay)', color: qty > 0 ? undefined : 'var(--text-muted)' }}>
  <Plus size={14} />
  </div>
  </div>
  </div>
  </button>
  );
};

// --- Best Sellers Banner --------------------------------------------------
const BestSellersBanner = ({ products, onAdd }) => {
  const bestSellers = products.filter((p) => p.isBestSeller && p.isAvailable).slice(0, 5);
  if (!bestSellers.length) return null;
  return (
  <div className="mb-3">
  <p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: 'var(--color-accent)' }}>
  <Star size={12} fill="currentColor" /> TOP SELLERS TODAY
  </p>
  <div className="flex gap-2 overflow-x-auto pb-1">
  {bestSellers.map((p) => (
  <button
  key={p.id}
  onClick={() => onAdd(p)}
  className="flex items-center gap-2 rounded-xl border px-3 py-2 flex-shrink-0 transition-all hover:opacity-80"
  style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}
  >
  <FaIcon icon={p.icon} size={20} style={{ color: 'var(--color-primary)' }} />
  <div className="text-left">
  <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
  <p className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>Php{p.price}</p>
  </div>
  </button>
  ))}
  </div>
  </div>
  );
};

// --- Discount Bar ---------------------------------------------------------
const DiscountBar = ({ onApply }) => {
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);
  const { success, error } = useAlertStore();
  const validatePromo = useValidatePromo();

  const apply = async () => {
  try {
  const promo = await validatePromo.mutateAsync(code.trim());
  const pct = promo.discountType === 'percentage' ? Number(promo.value) : 0;
  if (promo.discountType === 'percentage' && pct > 0) {
  setApplied(true);
  onApply(pct);
  success('Discount Applied!', `${promo.code} — ${pct}% off your order`);
  } else {
  error('Unsupported', 'Only percentage promo codes are supported at POS.');
  }
  } catch {
  error('Invalid Code', `"${code}" is not a valid promo code.`);
  }
  };

  const remove = () => { setApplied(false); setCode(''); onApply(0); };

  return (
  <div className="px-4 py-2 border-b flex items-center gap-2" style={{ borderColor: 'var(--surface-border)' }}>
  <Tag size={12} style={{ color: 'var(--text-muted)' }} />
  {applied ? (
  <>
  <span className="text-xs font-bold flex-1" style={{ color: 'var(--color-success)' }}>
   {code.toUpperCase()} applied
  </span>
  <button onClick={remove} className="text-xs" style={{ color: 'var(--color-error)' }}>Remove</button>
  </>
  ) : (
  <>
  <input
  className="flex-1 text-xs px-2 py-1.5 rounded-lg border"
  style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}
  placeholder="Promo code"
  value={code}
  onChange={(e) => setCode(e.target.value)}
  onKeyDown={(e) => e.key === 'Enter' && apply()}
  />
  <button onClick={apply} className="text-xs font-bold px-2 py-1.5 rounded-lg" style={{ background: 'var(--color-primary)', color: '#fff' }}>
  Apply
  </button>
  </>
  )}
  </div>
  );
};

// --- Order Ticket --------------------------------------------------------
const OrderTicket = ({ onCheckout, discount, setDiscount, onRequestVoid }) => {
  const {
  cart, addItem, decrementItem,
  getSubtotal, getTax, getTotal, getItemCount,
  orderType, setOrderType, clearCart
  } = usePOSStore();

  const subtotal = getSubtotal();
  const discountAmt = subtotal * (discount / 100);
  const discountedSub = subtotal - discountAmt;
  const tax = discountedSub * 0.12;
  const total = discountedSub + tax;
  const count = getItemCount();

  return (
  <div className="flex flex-col h-full border-l" style={{ borderColor: 'var(--surface-border)', background: 'var(--surface-base)' }}>
  {/* Header */}
  <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex items-center justify-between mb-2.5">
  <div className="flex items-center gap-1.5">
  <ShoppingCart size={15} style={{ color: 'var(--color-primary)' }} />
  <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Order Ticket</span>
  {count > 0 && (
  <span className="w-5 h-5 rounded-full brand-gradient text-white text-xs font-black flex items-center justify-center">{count}</span>
  )}
  </div>
  {cart.length > 0 && (
  <button onClick={clearCart} className="text-xs" style={{ color: 'var(--text-muted)' }}>Clear</button>
  )}
  </div>
  {/* Order type */}
  <div className="flex rounded-xl p-1 gap-1" style={{ background: 'var(--surface-raised)' }}>
  {['dine-in', 'takeout', 'delivery'].map((type) => (
  <button
  key={type}
  onClick={() => setOrderType(type)}
  className={clsx('flex-1 text-xs py-1.5 rounded-lg font-semibold transition-all duration-150 capitalize')}
  style={{
  background: orderType === type ? 'var(--color-primary)' : 'transparent',
  color: orderType === type ? '#fff' : 'var(--text-muted)',
  }}
  >
  {type === 'dine-in' ? '' : type === 'takeout' ? '' : '╡'}
  <span className="hidden xl:inline ml-1 capitalize">{type}</span>
  </button>
  ))}
  </div>
  </div>

  {/* Discount bar */}
  <DiscountBar onApply={setDiscount} />

  {/* Cart items */}
  <div className="flex-1 overflow-y-auto py-1">
  {cart.length === 0 ? (
  <div className="flex flex-col items-center justify-center h-36 text-center px-4">
  <ShoppingCart size={28} className="mb-2" style={{ color: 'var(--text-disabled)' }} />
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Empty order</p>
  <p className="text-xs mt-0.5" style={{ color: 'var(--text-disabled)' }}>Tap a product to add</p>
  </div>
  ) : (
  <div className="space-y-0 px-3">
  {cart.map(({ product, quantity }) => (
  <div key={product.id} className="flex items-center gap-2 py-2.5 border-b" style={{ borderColor: 'var(--surface-border-soft)' }}>
  <span className="flex-shrink-0 hidden sm:block"><FaIcon icon={product.icon} size={18} /></span>
  <div className="flex-1 min-w-0">
  <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>{product.name}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Php{product.price}</p>
  </div>
  <div className="flex items-center gap-1 flex-shrink-0">
  <button onClick={() => decrementItem(product.id)}
  className="w-6 h-6 rounded-lg flex items-center justify-center"
  style={{ background: 'var(--surface-overlay)', color: 'var(--text-secondary)' }}>
  <Minus size={10} />
  </button>
  <span className="text-sm font-bold w-5 text-center" style={{ color: 'var(--text-primary)' }}>{quantity}</span>
  <button onClick={() => addItem(product)}
  className="w-6 h-6 rounded-lg flex items-center justify-center"
  style={{ background: 'var(--surface-overlay)', color: 'var(--text-secondary)' }}>
  <Plus size={10} />
  </button>
  </div>
  <div className="w-14 text-right flex-shrink-0">
  <p className="text-xs font-black" style={{ color: 'var(--text-primary)' }}>Php{(product.price * quantity).toLocaleString()}</p>
  </div>
  <button onClick={() => onRequestVoid(product)} style={{ color: 'var(--text-disabled)' }} className="hover:text-red-400 transition-colors">
  <Trash2 size={12} />
  </button>
  </div>
  ))}
  </div>
  )}
  </div>

  {/* Totals */}
  <div className="border-t px-4 py-3 space-y-1.5" style={{ borderColor: 'var(--surface-border)' }}>
  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
  <span>Subtotal</span><span>Php{subtotal.toFixed(2)}</span>
  </div>
  {discount > 0 && (
  <div className="flex justify-between text-sm text-emerald-400">
  <span>Discount ({discount}%)</span><span>-Php{discountAmt.toFixed(2)}</span>
  </div>
  )}
  <div className="flex justify-between text-sm" style={{ color: 'var(--text-secondary)' }}>
  <span>VAT 12%</span><span>Php{tax.toFixed(2)}</span>
  </div>
  <div className="flex justify-between text-base font-black border-t pt-2" style={{ borderColor: 'var(--surface-border)', color: 'var(--text-primary)' }}>
  <span>Total</span>
  <span style={{ color: 'var(--color-primary)' }}>Php{total.toFixed(2)}</span>
  </div>
  <Button
  variant="brand" size="lg" fullWidth
  disabled={cart.length === 0}
  onClick={() => onCheckout(total, discountAmt, tax)}
  rightIcon={<ChevronRight size={18} />}
  className="mt-2"
  id="pos-checkout-btn"
  >
  Checkout  ·  Php{total.toFixed(2)}
  </Button>
  </div>
  </div>
  );
};

// --- Mobile Cart Drawer ---------------------------------------------------
const MobileCartDrawer = ({ open, onOpen, onClose, onCheckout, onRequestVoid, discount, setDiscount }) => {
  const { getItemCount, getSubtotal } = usePOSStore();
  const count = getItemCount();
  const subtotal = getSubtotal();
  const discountAmt = subtotal * (discount / 100);
  const total = (subtotal - discountAmt) * 1.12;

  return (
  <>
  {/* Fixed bottom bar  mobile only */}
  <div
  className="sm:hidden fixed bottom-0 left-0 right-0 z-40 p-3"
  style={{ background: 'var(--surface-base)', borderTop: '1px solid var(--surface-border)' }}
  >
  {count > 0 ? (
  <button
  onClick={onOpen}
  className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-white brand-gradient"
  >
  <div className="flex items-center gap-2">
  <ShoppingBag size={16} />
  <span className="font-bold text-sm">{count} {count === 1 ? 'item' : 'items'}</span>
  </div>
  <div className="flex items-center gap-2">
  <span className="font-black">Php{total.toFixed(2)}</span>
  <ChevronUp size={16} />
  </div>
  </button>
  ) : (
  <div
  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl"
  style={{ background: 'var(--surface-raised)', color: 'var(--text-disabled)' }}
  >
  <ShoppingCart size={16} />
  <span className="text-sm">Cart is empty</span>
  </div>
  )}
  </div>

  {/* Slide-up drawer */}
  {open && (
  <div className="sm:hidden fixed inset-0 z-50 flex flex-col justify-end">
  {/* Backdrop */}
  <div className="absolute inset-0 bg-black/50" onClick={onClose} />
  {/* Sheet */}
  <div
  className="relative flex flex-col rounded-t-2xl overflow-hidden"
  style={{ height: '85vh', background: 'var(--surface-base)' }}
  >
  {/* Handle + close */}
  <div
  className="flex-shrink-0 flex items-center justify-between px-4 py-2"
  style={{ borderBottom: '1px solid var(--surface-border)' }}
  >
  <div className="flex-1" />
  <div
  className="w-10 h-1 rounded-full"
  style={{ background: 'var(--surface-overlay)' }}
  />
  <div className="flex-1 flex justify-end">
  <button
  onClick={onClose}
  className="w-7 h-7 rounded-full flex items-center justify-center"
  style={{ background: 'var(--surface-raised)', color: 'var(--text-muted)' }}
  >
  <X size={13} />
  </button>
  </div>
  </div>
  {/* Order ticket content */}
  <div className="flex-1 min-h-0 overflow-hidden">
  <OrderTicket
  onCheckout={(t, d, tx) => { onClose(); onCheckout(t, d, tx); }}
  discount={discount}
  setDiscount={setDiscount}
  onRequestVoid={onRequestVoid}
  />
  </div>
  </div>
  </div>
  )}
  </>
  );
};

// --- Main POS -------------------------------------------------------------
export const POSPage = () => {
  const { addItem, openCheckout, isCheckoutOpen } = usePOSStore();
  const { isDemoMode } = useAuthStore();
  const { data: productsRaw } = useProducts({ pageSize: 200, enabled: !isDemoMode });
  const { data: categoriesRaw } = useProductCategories();

  // Demo mode: use mock data with real images; otherwise map API shape
  const DEMO_CAT_ICONS = { 'cat-coffee': 'coffee', 'cat-cold': 'drink', 'cat-tea': 'tea', 'cat-pastry': 'bread', 'cat-merch': 'bag' };
  const products = isDemoMode
  ? mockProducts.map((p) => ({ ...p, icon: DEMO_CAT_ICONS[p.category] ?? 'coffee' }))
  : (productsRaw?.items ?? productsRaw ?? []).map(p => ({
  id: p.productId, name: p.productName, category: p.categoryId,
  price: p.price, description: p.description ?? '',
  image: p.imageUrl ?? '', icon: getCategoryIcon(p.categoryId),
  isAvailable: p.isAvailable, isBestSeller: p.isBestSeller,
  isNew: p.isNew, preparationTime: p.preparationTimeMinutes,
  }));
  const categories = isDemoMode
  ? MOCK_CATEGORIES.map(c => ({ id: c.id, name: c.label, icon: c.icon ?? 'coffee' }))
  : (categoriesRaw ?? []).map(c => ({ id: c.categoryId, name: c.categoryName, icon: getCategoryIcon(c.categoryId) }));
  const { logSystem } = useAuditStore();
  const { user } = useAuthStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [discount, setDiscount] = useState(0);
  const [checkoutData, setCheckoutData] = useState(null);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [voidTarget, setVoidTarget] = useState(null);  // product to void

  const { removeItem } = usePOSStore();

  const handleRequestVoid = (product) => setVoidTarget(product);
  const handleVoidConfirm = () => { removeItem(voidTarget.id); setVoidTarget(null); };
  const handleVoidCancel = () => setVoidTarget(null);

  const filteredProducts = products.filter((p) => {
  const matchCat = activeCategory === 'all' || p.category === activeCategory;
  const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
  return matchCat && matchSearch;
  });

  const handleAdd = (product) => {
  addItem(product);
  logSystem({ type: 'ITEM_ADDED', user: user?.email, module: 'POS', action: 'UPDATE', entity: 'Order', entityId: 'current', details: `Added ${product.name} to order` });
  };

  const handleOpenCheckout = (total, discountAmt, tax) => {
  setCheckoutData({ total, discountAmt, tax, discount });
  openCheckout();
  };

  return (
  <div className="flex overflow-hidden" style={{ height: 'calc(100vh - var(--header-height))', margin: '-28px' }}>
  {/* LEFT: Products */}
  <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
  {/* Topbar */}
  <div className="flex items-center gap-3 px-4 py-2.5 border-b flex-wrap" style={{ borderColor: 'var(--surface-border)', background: 'var(--surface-base)' }}>
  <div className="flex items-center gap-1.5">
  <Zap size={15} style={{ color: 'var(--color-primary)' }} />
  <span className="font-black text-sm" style={{ color: 'var(--text-primary)' }}>Point of Sale</span>
  </div>
  {/* Search */}
  <div className="relative flex-1 min-w-32 max-w-xs">
  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
  <input
  className="input-base py-1.5 pl-8 text-sm"
  placeholder="Search menu..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  />
  </div>
  </div>

  {/* Category Tabs */}
  <div className="flex items-center gap-1.5 px-4 py-2 border-b overflow-x-auto" style={{ borderColor: 'var(--surface-border)' }}>
  <button
  onClick={() => setActiveCategory('all')}
  className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all')}
  style={{
  background: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--surface-raised)',
  color: activeCategory === 'all' ? '#fff' : 'var(--text-muted)',
  }}
  >
  <LayoutGrid size={12} /> All Items
  </button>
  {categories.map((cat) => (
  <button
  key={cat.id}
  id={`pos-cat-${cat.id}`}
  onClick={() => setActiveCategory(cat.id)}
  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all"
  style={{
  background: activeCategory === cat.id ? 'var(--color-primary)' : 'var(--surface-raised)',
  color: activeCategory === cat.id ? '#fff' : 'var(--text-muted)',
  }}
  >
  <FaIcon icon={cat.icon} size={12} /> {cat.name}
  </button>
  ))}
  </div>

  {/* Products */}
  <div className="flex-1 overflow-y-auto p-4 pb-20 sm:pb-4">
  {/* Best sellers */}
  {activeCategory === 'all' && !search && (
  <BestSellersBanner products={products} onAdd={handleAdd} />
  )}

  {filteredProducts.length === 0 ? (
  <div className="flex flex-col items-center justify-center h-40 text-center">
  <p className="text-3xl mb-2"></p>
  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No products found</p>
  </div>
  ) : (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
  {filteredProducts.map((p) => (
  <ProductCard key={p.id} product={p} onAdd={handleAdd} />
  ))}
  </div>
  )}
  </div>
  </div>

  {/* RIGHT: Order Ticket  desktop only */}
  <div className="hidden sm:flex w-64 xl:w-72 2xl:w-80 flex-shrink-0 flex-col" style={{ maxHeight: '100%' }}>
  <OrderTicket onCheckout={handleOpenCheckout} discount={discount} setDiscount={setDiscount} onRequestVoid={handleRequestVoid} />
  </div>

  <MobileCartDrawer
  open={mobileCartOpen}
  onOpen={() => setMobileCartOpen(true)}
  onClose={() => setMobileCartOpen(false)}
  onCheckout={handleOpenCheckout}
  onRequestVoid={handleRequestVoid}
  discount={discount}
  setDiscount={setDiscount}
  />

  {isCheckoutOpen && <CheckoutModal checkoutData={checkoutData} />}
  {voidTarget && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.55)' }}>
      <div className="rounded-2xl shadow-2xl p-6 w-full max-w-sm space-y-4" style={{ background: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.12)' }}>
            <AlertTriangle size={20} style={{ color: '#ef4444' }} />
          </div>
          <div>
            <div className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Void Item</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Remove from current order</div>
          </div>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Remove <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{voidTarget.name}</span> from the cart?
          This action cannot be undone.
        </p>
        <div className="flex gap-3 pt-1">
          <button
            onClick={handleVoidCancel}
            className="flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors"
            style={{ borderColor: 'var(--surface-border)', color: 'var(--text-secondary)' }}
          >Cancel</button>
          <button
            onClick={handleVoidConfirm}
            className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-colors"
            style={{ background: '#ef4444' }}
          >Remove Item</button>
        </div>
      </div>
    </div>
  )}
  </div>
  );
};
