// ─── Inventory Store ──────────────────────────────────────────────────────
// Manages ingredient stock levels and stock health.

import { create } from 'zustand';
import { mockIngredients } from '../data/mockIngredients';

export const useInventoryStore = create((set, get) => ({
  // State
  ingredients: mockIngredients,

  // Actions
  addIngredient: (ingredient) => {
    set({ ingredients: [...get().ingredients, { ...ingredient, id: `ing-${Date.now()}` }] });
  },

  updateIngredient: (id, updates) => {
    set({
      ingredients: get().ingredients.map((ing) =>
        ing.id === id ? { ...ing, ...updates } : ing
      ),
    });
  },

  deleteIngredient: (id) => {
    set({ ingredients: get().ingredients.filter((ing) => ing.id !== id) });
  },

  /**
   * Deduct stock after a completed order.
   * Called with the cart items; each product has an ingredients array.
   */
  deductStock: (cartItems, products) => {
    const deductions = {}; // { ingredientId: totalQtyDeducted }

    cartItems.forEach(({ product, quantity }) => {
      const productData = products.find((p) => p.id === product.id);
      if (!productData?.ingredients) return;
      productData.ingredients.forEach(({ ingredientId, quantity: qtyPerUnit }) => {
        deductions[ingredientId] = (deductions[ingredientId] ?? 0) + qtyPerUnit * quantity;
      });
    });

    set({
      ingredients: get().ingredients.map((ing) =>
        deductions[ing.id] !== undefined
          ? { ...ing, stock: Math.max(0, ing.stock - deductions[ing.id]) }
          : ing
      ),
    });
  },

  // Computed helpers
  /** 'critical' | 'warning' | 'ok' */
  getStockStatus: (ingredient) => {
    if (ingredient.stock <= ingredient.criticalThreshold) return 'critical';
    if (ingredient.stock <= ingredient.warningThreshold) return 'warning';
    return 'ok';
  },

  getLowStockItems: () => {
    return get().ingredients.filter(
      (ing) => ing.stock <= ing.warningThreshold
    );
  },

  getCriticalItems: () => {
    return get().ingredients.filter(
      (ing) => ing.stock <= ing.criticalThreshold
    );
  },
}));
