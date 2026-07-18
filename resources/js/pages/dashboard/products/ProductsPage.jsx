// â”€â”€â”€ Products & Categories Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { useMemo, useState } from 'react';
import { useRealtimeInvalidation } from '../../../hooks/useRealtimeInvalidation';
import {
  useIngredients,
  useProducts, useProductCategories,
  useCreateProduct, useUpdateProduct, useDeleteProduct,
  useCreateCategory, useUpdateCategory, useDeleteCategory,
} from '../../../hooks/useApi';
import {
  SectionHeader, Button, Badge, Card, Input, Select, Toggle,
  Modal, ConfirmModal, SearchInput, EmptyState, TabBar
} from '../../../components/ui/index';
import { CollapsibleFilters } from '../../../components/shared/CollapsibleFilters';
import { usePagination, Pagination } from '../../../components/shared/Pagination';
import { Plus, Edit2, Trash2, LinkIcon, Star, Sparkles, Circle, CircleDot } from 'lucide-react';
import { ImageUploadField } from '../../../components/shared/ImageUploadField';
import { FaIcon, CategoryIconPicker, DEFAULT_ICON } from '../../../utils/faIcons';
import { getCategoryIcon, setCategoryIcon } from '../../../utils/categoryIconStorage';

// â”€â”€â”€ Adapters: API DTO â†’ UI shape â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const toUiProduct = (p) => p ? ({
  id: p.productId, name: p.productName, category: p.categoryId,
  price: p.price, costOfGoods: p.directCostPrice ?? '',
  description: p.description ?? '', image: p.imageUrl ?? '',
  icon: getCategoryIcon(p.categoryId), isAvailable: p.isAvailable, isBestSeller: p.isBestSeller,
  isNew: p.isNew, preparationTime: p.preparationTimeMinutes,
  ingredients: [],
}) : null;

const toUiCategory = (c) => c ? ({
  id: c.categoryId, name: c.categoryName, icon: getCategoryIcon(c.categoryId),
  color: '#c45d1a', description: '', displayOrder: c.displayOrder,
}) : null;

const toApiProduct = (form) => ({
  categoryId: form.category,
  productName: form.name,
  description: form.description,
  productType: 'Beverage',
  price: Number(form.price),
  directCostPrice: form.costOfGoods ? Number(form.costOfGoods) : null,
  imageUrl: form.image,
  isAvailable: form.isAvailable,
  isBestSeller: form.isBestSeller,
  isNew: form.isNew,
  isQrOrderable: true,
  preparationTimeMinutes: form.preparationTime ?? 3,
});


// â”€â”€â”€ Product Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ProductModal = ({ product, categories, ingredients, onSave, onClose }) => {
  const isEdit = !!product?.id;
  const [form, setForm] = useState(product ?? {
  name: '', category: categories[0]?.id ?? '', price: '', costOfGoods: '',
  description: '', image: '', isAvailable: true,
  isBestSeller: false, isNew: false, preparationTime: 3, ingredients: [],
  });
  const [error, setError] = useState('');
  const [ingMap, setIngMap] = useState(
  product?.ingredients?.reduce((a, i) => { a[i.ingredientId] = i.quantity; return a; }, {}) ?? {}
  );
  const upd = (f, v) => {
  setError('');
  setForm((p) => ({ ...p, [f]: v }));
  };

  const handleSave = () => {
  if (!form.name?.trim()) {
  setError('Product name is required.');
  return;
  }
  if (!form.category) {
  setError('Category is required.');
  return;
  }
  if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
  setError('Selling price must be greater than 0.');
  return;
  }
  if (form.costOfGoods !== '' && (!Number.isFinite(Number(form.costOfGoods)) || Number(form.costOfGoods) < 0)) {
  setError('Cost of goods cannot be negative.');
  return;
  }
  if (!Number.isFinite(Number(form.preparationTime)) || Number(form.preparationTime) < 1) {
  setError('Preparation time must be at least 1 minute.');
  return;
  }

  const ingList = Object.entries(ingMap)
  .filter(([, qty]) => Number(qty) > 0)
  .map(([ingredientId, quantity]) => ({ ingredientId, quantity: Number(quantity) }));
  onSave({ ...form, ingredients: ingList });
  };

  return (
  <Modal isOpen onClose={onClose} title={isEdit ? 'Edit Product' : 'Add Product'} size="lg">
  <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
  <div className="grid grid-cols-2 gap-4">
  <Input label="Product Name *" value={form.name} onChange={(e) => upd('name', e.target.value)} />
  <Select label="Category *" value={form.category} onChange={(e) => upd('category', e.target.value)}>
  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
  </Select>
  </div>
  <div className="grid grid-cols-3 gap-4">
  <Input label="Selling Price (Php) *" type="number" min="0" step="0.01" value={form.price} onChange={(e) => upd('price', e.target.value)} />
  <Input label="Cost of Goods (Php)" type="number" min="0" step="0.01" value={form.costOfGoods} onChange={(e) => upd('costOfGoods', e.target.value)} />
  <Input label="Prep Time (min)" type="number" min="1" step="1" value={form.preparationTime} onChange={(e) => upd('preparationTime', e.target.value)} />
  </div>
  <Input label="Description" value={form.description} onChange={(e) => upd('description', e.target.value)} />
  <ImageUploadField
  label="Product image"
  value={form.image}
  onChange={(url) => upd('image', url)}
  folder="brewtracks/products"
  />
  <div className="flex gap-6 flex-wrap">
  <Toggle label="Available for sale" checked={form.isAvailable} onChange={(v) => upd('isAvailable', v)} />
  <Toggle label="Best Seller badge" checked={form.isBestSeller} onChange={(v) => upd('isBestSeller', v)} />
  <Toggle label="New badge" checked={form.isNew} onChange={(v) => upd('isNew', v)} />
  </div>

  {/* Ingredient mapping */}
  <div>
  <div className="flex items-center gap-2 mb-2">
  <LinkIcon size={14} style={{ color: 'var(--color-primary)' }} />
  <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Ingredient Mapping (per order)</p>
  </div>
  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
  {ingredients.map((ing) => (
  <div key={ing.id} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: 'var(--surface-raised)' }}>
  <span className="text-sm flex-1" style={{ color: 'var(--text-secondary)' }}>{ing.name}</span>
  <input
  type="number"
  min="0"
  step="0.01"
  placeholder="0"
  value={ingMap[ing.id] ?? ''}
  onChange={(e) => setIngMap({ ...ingMap, [ing.id]: e.target.value })}
  className="input-base w-20 text-center text-sm py-1.5"
  />
  <span className="text-xs w-6" style={{ color: 'var(--text-muted)' }}>{ing.unit}</span>
  </div>
  ))}
  </div>
  {ingredients.length === 0 && (
  <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>No ingredients yet. Add them in the Inventory module.</p>
  )}
  </div>
  {error && (
  <p className="text-xs font-medium" style={{ color: 'var(--color-error)' }}>{error}</p>
  )}

  <div className="flex gap-3 pt-2 border-t" style={{ borderColor: 'var(--surface-border)' }}>
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={handleSave} className="flex-1">
  {isEdit ? 'Save Changes' : 'Add Product'}
  </Button>
  </div>
  </div>
  </Modal>
  );
};

// â”€â”€â”€ Category Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const CategoryModal = ({ cat, onSave, onClose }) => {
  const [form, setForm] = useState(cat ?? { name: '', icon: DEFAULT_ICON, color: '#c45d1a', description: '' });
  const [error, setError] = useState('');
  const upd = (f, v) => {
  setError('');
  setForm((p) => ({ ...p, [f]: v }));
  };

  const handleSave = () => {
  if (!form.name?.trim()) {
  setError('Category name is required.');
  return;
  }
  onSave(form);
  };

  return (
  <Modal isOpen onClose={onClose} title={cat ? 'Edit Category' : 'Add Category'} size="sm">
  <div className="p-5 space-y-4">
  <Input label="Category Name *" value={form.name} onChange={(e) => upd('name', e.target.value)} />
  <Input label="Description" value={form.description} onChange={(e) => upd('description', e.target.value)} />
  <CategoryIconPicker value={form.icon} onChange={(icon) => upd('icon', icon)} />
  {error && (
  <p className="text-xs font-medium" style={{ color: 'var(--color-error)' }}>{error}</p>
  )}
  <div className="flex gap-3 pt-2">
  <Button variant="outline" size="md" onClick={onClose} className="flex-1">Cancel</Button>
  <Button variant="brand" size="md" onClick={handleSave} className="flex-1">Save</Button>
  </div>
  </div>
  </Modal>
  );
};

// â”€â”€â”€ Main Products Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const ProductsPage = () => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [tab, setTab] = useState('products');
  const [productModal, setProductModal] = useState(null);
  const [catModal, setCatModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const { data: productsData, isLoading: loadingProducts } = useProducts({ search, categoryId: filterCat || undefined });
  const { data: categoriesData, isLoading: loadingCats } = useProductCategories();
  const { data: ingredientsData } = useIngredients();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const rawProducts = productsData?.items ?? productsData ?? [];
  const rawCategories = categoriesData ?? [];
  const rawIngredients = ingredientsData?.items ?? ingredientsData ?? [];

  const products = rawProducts.map(toUiProduct);
  const categories = rawCategories.map(toUiCategory);
  const ingredients = rawIngredients.map(i => ({ id: i.ingredientId, name: i.ingredientName, unit: i.unit }));

  const realtimeEvents = useMemo(() => ({
  ProductsChanged: [['products'], ['dashboard']],
  }), []);
  const { isLive } = useRealtimeInvalidation({
  hubPath: '/hubs/operations',
  eventsToInvalidate: realtimeEvents,
  });

  const { page, setPage, pageSize, setPageSize, totalPages, paged: pagedProducts, total } = usePagination(products);

  const handleSaveProduct = async (form) => {
  const payload = toApiProduct(form);
  if (form.id) {
  await updateProduct.mutateAsync({ id: form.id, ...payload });
  } else {
  await createProduct.mutateAsync(payload);
  }
  setProductModal(null);
  };

  const handleDeleteProduct = async (p) => {
  await deleteProduct.mutateAsync(p.id);
  setConfirmDelete(null);
  };

  const handleSaveCategory = async (form) => {
  const payload = { categoryName: form.name, displayOrder: form.displayOrder ?? 0 };
  if (catModal?.id) {
  await updateCategory.mutateAsync({ id: catModal.id, ...payload });
  setCategoryIcon(catModal.id, form.icon);
  } else {
  const created = await createCategory.mutateAsync(payload);
  const newId = created?.categoryId ?? created?.id;
  if (newId) setCategoryIcon(newId, form.icon);
  }
  setCatModal(null);
  };

  const margin = (p) => p.costOfGoods ? Math.round(((p.price - p.costOfGoods) / p.price) * 100) : null;
  const getMarginColor = (mPct) => {
  if (mPct >= 50) return 'var(--color-success)';
  if (mPct >= 30) return 'var(--color-warning)';
  return 'var(--color-error)';
  };

  const productsContent = (() => {
  if (loadingProducts) {
  return <div className="text-center py-12 text-sm" style={{ color: 'var(--text-muted)' }}>Loading products...</div>;
  }
  if (products.length === 0) {
  return <EmptyState icon={<FaIcon icon="utensils" size={40} style={{ color: 'var(--text-muted)' }} />} title="No products found" description="Add your first menu item." action={<Button variant="brand" size="sm" onClick={() => setProductModal({})}>Add Product</Button>} />;
  }

  return (
  <>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
  {pagedProducts.map((p) => {
  const cat = categories.find((c) => c.id === p.category);
  const mPct = margin(p);
  return (
  <Card key={p.id} className="overflow-hidden p-0">
  <div className="relative">
  {p.image ? (
  <img src={p.image} alt={p.name} className="w-full aspect-[4/3] object-cover" onError={(e) => e.target.style.display = 'none'} />
  ) : (
  <div className="w-full aspect-[4/3] flex items-center justify-center" style={{ background: 'var(--surface-raised)', color: 'var(--color-primary)' }}>
  <FaIcon icon={cat?.icon ?? p.icon} size={40} />
  </div>
  )}
  <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-2 py-1.5 bg-gradient-to-t from-black/60">
  <div className="flex gap-1">
  {p.isBestSeller && <Badge variant="primary" size="xs"><Star size={10} className="inline mr-0.5" /> Best</Badge>}
  {p.isNew && <Badge variant="success" size="xs"><Sparkles size={10} className="inline mr-0.5" /> New</Badge>}
  </div>
  <span className="text-xs font-bold" style={{ color: p.isAvailable ? '#4ade80' : '#f87171' }}>
  {p.isAvailable ? <><CircleDot size={10} className="inline mr-0.5" /> Live</> : <><Circle size={10} className="inline mr-0.5" /> Off</>}
  </span>
  </div>
  </div>
  <div className="p-3">
  <div className="flex items-start justify-between mb-1">
  <h3 className="font-bold text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>{p.name}</h3>
  <span className="text-sm font-black ml-2 flex-shrink-0" style={{ color: 'var(--color-primary)' }}>Php {p.price}</span>
  </div>
  <p className="text-xs mb-2 line-clamp-1 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}><FaIcon icon={cat?.icon} size={12} /> {cat?.name}</p>
  {mPct !== null && (
  <div className="text-xs mb-2" style={{ color: getMarginColor(mPct) }}>
  {mPct}% margin · COGS Php {p.costOfGoods}
  </div>
  )}
  <div className="flex gap-2">
  <Button variant="outline" size="xs" leftIcon={<Edit2 size={11} />} onClick={() => setProductModal(p)} className="flex-1">Edit</Button>
  <Button variant="ghost" size="xs" leftIcon={<Trash2 size={11} />} onClick={() => setConfirmDelete(p)} className="text-red-400 hover:text-red-300">Delete</Button>
  </div>
  </div>
  </Card>
  );
  })}
  </div>
  {total > 0 && (
  <Pagination page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize} total={total} totalPages={totalPages} />
  )}
  </>
  );
  })();

  return (
  <div className="space-y-5 page-enter">
  <SectionHeader
  title="Products & Categories"
  subtitle={`${products.length} products across ${categories.length} categories`}
  actions={
  <div className="flex gap-2">
  {isLive && (
  <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
  style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' }}>
  LIVE
  </span>
  )}
  {tab === 'products' && (
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setProductModal({})}>
  Add Product
  </Button>
  )}
  {tab === 'categories' && (
  <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setCatModal({})}>
  Add Category
  </Button>
  )}
  </div>
  }
  />

  <TabBar
  active={tab}
  onChange={setTab}
  tabs={[
  { id: 'products', label: 'Menu Products', badge: products.length },
  { id: 'categories', label: 'Categories', badge: categories.length },
  ]}
  />

  {/* Products Tab */}
  {tab === 'products' && (
  <div className="space-y-4">
  <CollapsibleFilters
  label="Category"
  leading={
  <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="w-full" />
  }
  >
  <Select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="w-48">
  <option value="">All Categories</option>
  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
  </Select>
  </CollapsibleFilters>

  {productsContent}
  </div>
  )}

  {/* Categories Tab */}
  {tab === 'categories' && (
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {loadingCats ? (
  <div className="text-center py-8 text-sm col-span-full" style={{ color: 'var(--text-muted)' }}>Loading...</div>
  ) : categories.map((c) => {
  const count = products.filter((p) => p.category === c.id).length;
  return (
  <Card key={c.id} hover>
  <div className="flex items-start gap-3">
  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--surface-raised)', color: 'var(--color-primary)' }}>
  <FaIcon icon={c.icon} size={22} />
  </div>
  <div className="flex-1 min-w-0">
  <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{c.name}</h3>
  <Badge variant="default" size="xs" className="mt-2">{count} product{count === 1 ? '' : 's'}</Badge>
  </div>
  </div>
  <div className="flex gap-2 mt-3">
  <Button variant="outline" size="xs" leftIcon={<Edit2 size={11} />} onClick={() => setCatModal(c)}>Edit</Button>
  <Button variant="ghost" size="xs" leftIcon={<Trash2 size={11} />} onClick={() => deleteCategory.mutate(c.id)} className="text-red-400">Delete</Button>
  </div>
  </Card>
  );
  })}
  </div>
  )}

  {/* Modals */}
  {productModal !== null && (
  <ProductModal
  product={productModal?.id ? productModal : undefined}
  categories={categories}
  ingredients={ingredients}
  onSave={handleSaveProduct}
  onClose={() => setProductModal(null)}
  />
  )}
  {catModal !== null && (
  <CategoryModal
  cat={catModal?.id ? catModal : undefined}
  onSave={handleSaveCategory}
  onClose={() => setCatModal(null)}
  />
  )}
  <ConfirmModal
  isOpen={!!confirmDelete}
  onClose={() => setConfirmDelete(null)}
  onConfirm={() => handleDeleteProduct(confirmDelete)}
  title="Delete Product"
  message={`Are you sure you want to remove "${confirmDelete?.name}" from the menu?`}
  confirmLabel="Delete"
  danger
  />
  </div>
  );
};
