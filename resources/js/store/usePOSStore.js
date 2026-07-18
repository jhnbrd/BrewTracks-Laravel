// ─── POS Store ────────────────────────────────────────────────────────────
// Manages the active POS cart state and order ticket.

import { create } from 'zustand';

export const usePOSStore = create((set, get) => ({
  // State
  cart: [],                      // Array of { product, quantity, notes }
  activeCategory: 'cat-coffee',  // Selected category tab
  orderType: 'dine-in',          // 'dine-in' | 'takeout'
  discount: 0,                   // Flat discount amount (legacy % in POSPage)
  discountType: null,            // null | 'scpwd' for VAT-inclusive SC/PWD
  isCheckoutOpen: false,
  lastOrder: null,               // Completed order for receipt

  // Actions
  setActiveCategory: (categoryId) => set({ activeCategory: categoryId }),

  setOrderType: (type) => set({ orderType: type }),

  /** Add a product to the cart, or increment qty if already there */
  addItem: (product) => {
    const cart = get().cart;
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      set({
        cart: cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      });
    } else {
      set({ cart: [...cart, { product, quantity: 1, notes: '' }] });
    }
  },

  /** Decrease quantity or remove item if qty reaches 0 */
  decrementItem: (productId) => {
    const cart = get().cart;
    set({
      cart: cart
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0),
    });
  },

  removeItem: (productId) => {
    set({ cart: get().cart.filter((item) => item.product.id !== productId) });
  },

  updateNotes: (productId, notes) => {
    set({
      cart: get().cart.map((item) =>
        item.product.id === productId ? { ...item, notes } : item
      ),
    });
  },

  setDiscount: (amount) => set({ discount: amount }),

  setDiscountType: (discountType) => set({ discountType }),

  clearCart: () => set({ cart: [], discount: 0, discountType: null, lastOrder: null }),

  openCheckout: () => set({ isCheckoutOpen: true }),
  closeCheckout: () => set({ isCheckoutOpen: false }),
  setLastOrder: (order) => set({ lastOrder: order, isCheckoutOpen: false }),

  // Computed totals
  getSubtotal: () => {
    return get().cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  },

  getTax: () => {
    const subtotal = get().getSubtotal();
    const { discountType } = get();
    if (discountType === 'scpwd') return 0;
    // VAT-inclusive: extract 12% VAT from price
    return Math.round((subtotal / 1.12) * 0.12 * 100) / 100;
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const { discountType } = get();
    if (discountType === 'scpwd') {
      return Math.round(subtotal * 0.8 * 100) / 100;
    }
    return subtotal;
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    const { discountType } = get();
    if (discountType === 'scpwd') {
      return Math.round(subtotal * 0.2 * 100) / 100;
    }
    return get().discount;
  },

  getItemCount: () => {
    return get().cart.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
