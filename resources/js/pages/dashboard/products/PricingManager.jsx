// --- Product Pricing Manager -----------------------------------------------
// Shows auto-computed costs and margins for all products.

import { useState, useMemo } from 'react';
import { useProducts, useIngredients, useUpdateProduct } from '../../../hooks/useApi';
import { useAlertStore } from '../../../store/useAlertStore';
import { SectionHeader, Card, StatCard, Button, SearchInput, TabBar } from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { StatusText } from '../../../components/ui/StatusText';
import { SidePanel } from '../../../components/ui/SidePanel';
import { TrendingUp, TrendingDown, Package, DollarSign, AlertTriangle, ChevronRight, Edit2, Check } from 'lucide-react';

const fmt = (n) => `Php ${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Compute ingredient-based cost from recipe
const computeProductCost = (product, ingredients) => {
  if (!product.ingredients?.length) return null;
  return product.ingredients.reduce((total, line) => {
  const ing = ingredients.find((i) => i.id === line.ingredientId);
  return total + (ing ? ing.costPerUnit * line.quantity : 0);
  }, 0);
};

const enrichProduct = (p, ingredients) => {
  const cost = computeProductCost(p, ingredients) ?? p.directCost ?? p.costOfGoods ?? 0;
  const margin = p.price > 0 ? ((p.price - cost) / p.price) * 100 : 0;
  const marginStatus =
  margin >= 40 ? 'profitable' :
  margin >= 20 ? 'moderate' :
  margin >= 0 ? 'low_margin' : 'at_a_loss';
  return { ...p, computedCost: cost, margin, marginStatus };
};

const getMarginIcon = (margin) => {
  if (margin >= 40) return <TrendingUp size={14} className="text-success" />;
  if (margin >= 20) return null;
  return <TrendingDown size={14} className="text-error" />;
};

const FILTERS = ['All Products', 'High Margin', 'Low Margin Alert', 'At a Loss'];

export const PricingManager = () => {
  const { data: productsData } = useProducts({ pageSize: 200 });
  const { data: ingredientsData } = useIngredients();
  const updateProductMut = useUpdateProduct();
  const { success } = useAlertStore();
  const [filter, setFilter] = useState('All Products');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editingPrice, setEditingPrice] = useState(false);

  const rawProducts = (productsData?.items ?? productsData ?? []).map(p => ({
  id: p.productId ?? p.id, name: p.productName ?? p.name, price: p.price ?? 0,
  costOfGoods: p.costOfGoods ?? 0, ingredients: p.ingredients ?? [],
  category: p.categoryName ?? p.category ?? '',
  }));
  const rawIngredients = (ingredientsData?.items ?? ingredientsData ?? []).map(i => ({
  id: i.ingredientId, costPerUnit: i.costPerUnit ?? 0,
  }));

  const enriched = useMemo(
  () => rawProducts.map((p) => enrichProduct(p, rawIngredients)),
  [rawProducts, rawIngredients]
  );

  const filtered = enriched.filter((p) => {
  const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
  const matchFilter =
  filter === 'All Products' ? true :
  filter === 'High Margin' ? p.margin >= 40 :
  filter === 'Low Margin Alert' ? (p.margin >= 0 && p.margin < 20) :
  filter === 'At a Loss' ? p.margin < 0 : true;
  return matchSearch && matchFilter;
  });

  const avgMargin = enriched.length ? (enriched.reduce((s, p) => s + p.margin, 0) / enriched.length) : 0;
  const lowCount = enriched.filter((p) => p.margin < 20).length;
  const highest = [...enriched].sort((a, b) => b.margin - a.margin)[0];
  const lowest = [...enriched].sort((a, b) => a.margin - b.margin)[0];

  const openDetail = (product) => {
  setSelected(product);
  setEditPrice(product.price.toString());
  setEditingPrice(false);
  };

  const handleSavePrice = async () => {
  const newPrice = parseFloat(editPrice);
  if (!newPrice || newPrice <= 0) return;
  await updateProductMut.mutateAsync({ id: selected.id, price: newPrice });
  const updated = enrichProduct({ ...selected, price: newPrice }, rawIngredients);
  setSelected(updated);
  setEditingPrice(false);
  success('Price Updated', `${selected.name} price set to ${fmt(newPrice)}`);
  };

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Product Pricing Manager"
  subtitle="Auto-computed costs from recipes and manual entries"
  actions={
  <Button variant="outline" size="sm">Export Report</Button>
  }
  />

  {/* Summary Cards */}
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <StatCard label="Avg Gross Margin" value={`${avgMargin.toFixed(1)}%`} icon={<TrendingUp size={18} />} color="success" />
  <StatCard label="Below 20% Margin" value={lowCount} icon={<AlertTriangle size={18} />} color={lowCount > 0 ? 'warning' : 'success'} />
  <StatCard label="Highest Margin" value={highest?.name ?? ''} icon={<TrendingUp size={18} />} color="info" />
  <StatCard label="Lowest Margin" value={lowest?.name ?? ''} icon={<TrendingDown size={18} />} color="warning" />
  </div>

  {/* Filter + Search */}
  <CollapsibleFilters
  label="Filter"
  leading={
  <SearchInput
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search products..."
  className="w-full"
  />
  }
  >
  <div className="flex gap-1.5 flex-wrap">
  {FILTERS.map((f) => (
  <button
  key={f}
  onClick={() => setFilter(f)}
  className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border"
  style={{
  background: filter === f ? 'var(--color-primary)' : 'var(--surface-raised)',
  color: filter === f ? '#fff' : 'var(--text-muted)',
  borderColor: filter === f ? 'var(--color-primary)' : 'var(--surface-border)',
  }}
  >
  {f}
  </button>
  ))}
  </div>
  </CollapsibleFilters>

  {/* Table */}
  <div className="table-container">
  <table>
  <thead>
  <tr>
  <th>Product</th>
  <th>Type</th>
  <th className="hidden md:table-cell">Ingredient Cost</th>
  <th className="hidden lg:table-cell">Overhead Alloc.</th>
  <th className="hidden md:table-cell">Total Cost</th>
  <th>Selling Price</th>
  <th>Margin %</th>
  <th>Status</th>
  <th className="w-8"></th>
  </tr>
  </thead>
  <tbody>
  {filtered.map((p) => (
  <tr
  key={p.id}
  className="cursor-pointer hover:opacity-80"
  onClick={() => openDetail(p)}
  >
  <td>
  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.category?.replace('cat-', '')}</p>
  </td>
  <td className="text-xs" style={{ color: 'var(--text-muted)' }}>
  {p.ingredients?.length ? 'Ingredient-Based' : 'Direct Sale'}
  </td>
  <td className="hidden md:table-cell text-sm" style={{ color: 'var(--text-secondary)' }}>
  {fmt(p.computedCost)}
  </td>
  <td className="hidden lg:table-cell text-xs" style={{ color: 'var(--text-muted)' }}></td>
  <td className="hidden md:table-cell font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
  {fmt(p.computedCost)}
  </td>
  <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
  {fmt(p.price)}
  </td>
  <td>
  <div className="flex items-center gap-1">
  {getMarginIcon(p.margin)}
  <span className="font-semibold text-sm">{p.margin.toFixed(1)}%</span>
  </div>
  </td>
  <td><StatusText status={p.marginStatus} /></td>
  <td><ChevronRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
  </tr>
  ))}
  {filtered.length === 0 && (
  <tr>
  <td colSpan={9} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
  No products found.
  </td>
  </tr>
  )}
  </tbody>
  </table>
  </div>

  {/* Detail Side Panel */}
  <SidePanel
  isOpen={!!selected}
  onClose={() => setSelected(null)}
  title="Product Cost Breakdown"
  >
  {selected && (
  <div className="space-y-5 text-sm">
  <div>
  <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{selected.name}</h3>
  <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-0.5">
  {selected.ingredients?.length ? 'Ingredient-Based' : 'Direct Sale'}
  </p>
  </div>

  {/* Margin summary */}
  <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--surface-raised)' }}>
  <div className="text-center">
  <p className="text-2xl font-black text-success">{selected.margin.toFixed(1)}%</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Gross Margin</p>
  </div>
  <div className="flex-1 space-y-1">
  <div className="flex justify-between text-xs">
  <span style={{ color: 'var(--text-muted)' }}>Selling Price</span>
  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(selected.price)}</span>
  </div>
  <div className="flex justify-between text-xs">
  <span style={{ color: 'var(--text-muted)' }}>Total Cost</span>
  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(selected.computedCost)}</span>
  </div>
  <div className="flex justify-between text-xs">
  <span style={{ color: 'var(--text-muted)' }}>Gross Profit</span>
  <span className="font-semibold text-success">{fmt(selected.price - selected.computedCost)}</span>
  </div>
  </div>
  </div>

  {/* Recipe breakdown */}
  {selected.ingredients?.length > 0 && (
  <div>
  <p className="font-semibold text-xs mb-2" style={{ color: 'var(--text-muted)' }}>RECIPE COST BREAKDOWN</p>
  <div className="space-y-1.5">
  {selected.ingredients.map((line) => {
  const ing = rawIngredients.find((i) => i.id === line.ingredientId);
  const lineCost = ing ? ing.costPerUnit * line.quantity : 0;
  return (
  <div key={line.ingredientId} className="flex items-center justify-between py-1.5 border-b" style={{ borderColor: 'var(--surface-border)' }}>
  <div>
  <p className="font-medium text-xs" style={{ color: 'var(--text-primary)' }}>{ing?.name ?? line.ingredientId}</p>
  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
  {line.quantity}{ing?.unit} × Php{ing?.costPerUnit}/unit
  </p>
  </div>
  <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>{fmt(lineCost)}</span>
  </div>
  );
  })}
  <div className="flex justify-between pt-1">
  <span className="font-bold text-xs" style={{ color: 'var(--text-primary)' }}>Total Ingredient Cost</span>
  <span className="font-bold text-xs" style={{ color: 'var(--color-primary)' }}>{fmt(selected.computedCost)}</span>
  </div>
  </div>
  </div>
  )}

  {/* Edit Selling Price */}
  <div className="pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <p className="font-semibold text-xs mb-2" style={{ color: 'var(--text-muted)' }}>ADJUST SELLING PRICE</p>
  {editingPrice ? (
  <div className="flex gap-2">
  <input
  type="number"
  className="input-base text-sm flex-1"
  value={editPrice}
  onChange={(e) => setEditPrice(e.target.value)}
  min={0}
  onKeyDown={(e) => e.key === 'Enter' && handleSavePrice()}
  autoFocus
  />
  <Button variant="brand" size="sm" onClick={handleSavePrice}>
  <Check size={13} />
  </Button>
  <Button variant="ghost" size="sm" onClick={() => setEditingPrice(false)}>Cancel</Button>
  </div>
  ) : (
  <button
  onClick={() => setEditingPrice(true)}
  className="flex items-center gap-2 text-sm font-medium"
  style={{ color: 'var(--color-primary)' }}
  >
  <Edit2 size={13} />
  Edit price ({fmt(selected.price)})
  </button>
  )}
  </div>

  {/* Suggested price */}
  <div className="p-3 rounded-xl" style={{ background: 'var(--surface-raised)', borderColor: 'var(--surface-border)' }}>
  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>SUGGESTED PRICE (40% margin)</p>
  <p className="font-bold" style={{ color: 'var(--color-primary)' }}>
  {fmt(selected.computedCost / 0.60)}
  </p>
  </div>
  </div>
  )}
  </SidePanel>
  </div>
  );
};
