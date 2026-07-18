// ─── Product & Category Store ─────────────────────────────────────────────
// Full CRUD for menu products and categories, linked to ingredients.

import { create } from "zustand";

export const PRODUCT_CATEGORIES = [
	{
		id: "cat-espresso",
		name: "Espresso Drinks",
		color: "#c45d1a",
		description: "Hot and iced espresso-based beverages",
	},
	{
		id: "cat-cold",
		name: "Cold Drinks",
		color: "#0284c7",
		description: "Cold brew, frappes, and iced refreshers",
	},
	{
		id: "cat-matcha",
		name: "Tea & Matcha",
		color: "#059669",
		description: "Premium matcha and tea selections",
	},
	{
		id: "cat-pastry",
		name: "Pastries",
		color: "#d97706",
		description: "Fresh baked goods and snacks",
	},
	{
		id: "cat-merch",
		name: "Merchandise",
		color: "#7c3aed",
		description: "Branded mugs, bags, and merchandise",
	},
];

export const MOCK_PRODUCTS_V2 = [
	// Espresso Drinks
	{
		id: "prod-001",
		name: "Latte",
		category: "cat-espresso",
		price: 155,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Smooth espresso with silky steamed milk",
		image:
			"https://images.unsplash.com/photo-1561047029-3000c68339ca?w=400&q=80",
		emoji: "☕",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-002", quantity: 200 },
		],
		costOfGoods: 45,
		preparationTime: 3,
	},
	{
		id: "prod-002",
		name: "Americano",
		category: "cat-espresso",
		price: 95,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Bold espresso diluted with hot water",
		image:
			"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",
		emoji: "⬛",
		ingredients: [{ ingredientId: "ing-001", quantity: 18 }],
		costOfGoods: 20,
		preparationTime: 2,
	},
	{
		id: "prod-003",
		name: "Cappuccino",
		category: "cat-espresso",
		price: 145,
		isAvailable: true,
		isBestSeller: false,
		isNew: false,
		description: "Equal parts espresso, steamed milk, and foam",
		image:
			"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&q=80",
		emoji: "🫧",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-002", quantity: 120 },
		],
		costOfGoods: 38,
		preparationTime: 4,
	},
	{
		id: "prod-004",
		name: "Mocha",
		category: "cat-espresso",
		price: 175,
		isAvailable: true,
		isBestSeller: false,
		isNew: true,
		description: "Espresso with chocolate and steamed milk",
		image:
			"https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=400&q=80",
		emoji: "🍫",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-002", quantity: 180 },
			{ ingredientId: "ing-005", quantity: 30 },
		],
		costOfGoods: 55,
		preparationTime: 4,
	},
	{
		id: "prod-005",
		name: "Espresso",
		category: "cat-espresso",
		price: 80,
		isAvailable: true,
		isBestSeller: false,
		isNew: false,
		description: "Pure double shot of espresso",
		image:
			"https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=400&q=80",
		emoji: "⚡",
		ingredients: [{ ingredientId: "ing-001", quantity: 18 }],
		costOfGoods: 18,
		preparationTime: 1,
	},
	{
		id: "prod-006",
		name: "Vanilla Latte",
		category: "cat-espresso",
		price: 175,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Latte sweetened with artisan vanilla syrup",
		image:
			"https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80",
		emoji: "🌿",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-002", quantity: 200 },
			{ ingredientId: "ing-006", quantity: 20 },
		],
		costOfGoods: 52,
		preparationTime: 3,
	},
	// Cold Drinks
	{
		id: "prod-007",
		name: "Cold Brew",
		category: "cat-cold",
		price: 165,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "18-hour cold-steeped coffee concentrate",
		image:
			"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80",
		emoji: "🧊",
		ingredients: [{ ingredientId: "ing-001", quantity: 30 }],
		costOfGoods: 35,
		preparationTime: 2,
	},
	{
		id: "prod-008",
		name: "Iced Americano",
		category: "cat-cold",
		price: 110,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Chilled double shot over ice",
		image:
			"https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=400&q=80",
		emoji: "🧊",
		ingredients: [{ ingredientId: "ing-001", quantity: 18 }],
		costOfGoods: 22,
		preparationTime: 2,
	},
	{
		id: "prod-009",
		name: "Oat Milk Latte",
		category: "cat-cold",
		price: 195,
		isAvailable: true,
		isBestSeller: false,
		isNew: true,
		description: "Latte with creamy oat milk — dairy-free",
		image:
			"https://images.unsplash.com/photo-1551030173-122aabc4489c?w=400&q=80",
		emoji: "🌾",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-003", quantity: 200 },
		],
		costOfGoods: 60,
		preparationTime: 3,
	},
	{
		id: "prod-010",
		name: "Caramel Frappé",
		category: "cat-cold",
		price: 215,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Blended iced espresso with caramel drizzle",
		image:
			"https://images.unsplash.com/photo-1568649929103-28ffbefaca1e?w=400&q=80",
		emoji: "🍮",
		ingredients: [
			{ ingredientId: "ing-001", quantity: 18 },
			{ ingredientId: "ing-002", quantity: 150 },
			{ ingredientId: "ing-007", quantity: 25 },
		],
		costOfGoods: 65,
		preparationTime: 5,
	},
	// Matcha
	{
		id: "prod-011",
		name: "Matcha Latte",
		category: "cat-matcha",
		price: 185,
		isAvailable: true,
		isBestSeller: true,
		isNew: false,
		description: "Ceremonial grade matcha with steamed milk",
		image:
			"https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80",
		emoji: "🍵",
		ingredients: [
			{ ingredientId: "ing-009", quantity: 8 },
			{ ingredientId: "ing-002", quantity: 200 },
		],
		costOfGoods: 55,
		preparationTime: 4,
	},
	{
		id: "prod-012",
		name: "Iced Matcha",
		category: "cat-matcha",
		price: 195,
		isAvailable: true,
		isBestSeller: false,
		isNew: false,
		description: "Chilled matcha over ice with oat milk",
		image:
			"https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80",
		emoji: "🧋",
		ingredients: [
			{ ingredientId: "ing-009", quantity: 8 },
			{ ingredientId: "ing-003", quantity: 200 },
		],
		costOfGoods: 62,
		preparationTime: 3,
	},
	// Pastries
	{
		id: "prod-013",
		name: "Butter Croissant",
		category: "cat-pastry",
		price: 85,
		isAvailable: true,
		isBestSeller: false,
		isNew: false,
		description: "Flaky, buttery French croissant",
		image:
			"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80",
		emoji: "🥐",
		ingredients: [],
		costOfGoods: 35,
		preparationTime: 0,
	},
	{
		id: "prod-014",
		name: "Banana Bread",
		category: "cat-pastry",
		price: 95,
		isAvailable: true,
		isBestSeller: false,
		isNew: false,
		description: "Moist banana bread with walnut crumble",
		image:
			"https://images.unsplash.com/photo-1605286978633-2dec93ff93a6?w=400&q=80",
		emoji: "🍌",
		ingredients: [],
		costOfGoods: 28,
		preparationTime: 0,
	},
];

export const useProductStore = create((set, get) => ({
	products: MOCK_PRODUCTS_V2,
	categories: PRODUCT_CATEGORIES,

	// ── Queries ─────────────────────────────────────────────────────────────
	getByCategory: (catId) => get().products.filter((p) => p.category === catId),
	getBestSellers: () =>
		get().products.filter((p) => p.isBestSeller && p.isAvailable),
	getNew: () => get().products.filter((p) => p.isNew && p.isAvailable),
	getAvailable: () => get().products.filter((p) => p.isAvailable),

	// ── CRUD ─────────────────────────────────────────────────────────────
	addProduct: (product) => {
		const newProduct = { ...product, id: `prod-${Date.now()}` };
		set((s) => ({ products: [...s.products, newProduct] }));
		return newProduct;
	},

	updateProduct: (id, updates) => {
		set((s) => ({
			products: s.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
		}));
	},

	deleteProduct: (id) => {
		set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
	},

	toggleAvailability: (id) => {
		set((s) => ({
			products: s.products.map((p) =>
				p.id === id ? { ...p, isAvailable: !p.isAvailable } : p,
			),
		}));
	},

	addCategory: (cat) => {
		const newCat = { ...cat, id: `cat-${Date.now()}` };
		set((s) => ({ categories: [...s.categories, newCat] }));
		return newCat;
	},

	updateCategory: (id, updates) => {
		set((s) => ({
			categories: s.categories.map((c) =>
				c.id === id ? { ...c, ...updates } : c,
			),
		}));
	},

	deleteCategory: (id) => {
		set((s) => ({
			categories: s.categories.filter((c) => c.id !== id),
			products: s.products.map((p) =>
				p.category === id ? { ...p, category: "cat-espresso" } : p,
			),
		}));
	},
}));
