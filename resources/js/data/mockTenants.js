// --- Mock Tenant Data -----------------------------------------------------
// This simulates the data that would come from the DB after onboarding.

export const mockTenants = [
	{
		id: "tenant-001",
		name: "BrewTracks Cafe",
		slug: "brewtracks-cafe",
		logo: null, // Will use initials fallback
		primaryColor: "#d97706", // amber-600
		primaryLight: "#f59e0b", // amber-500
		primaryDark: "#b45309", // amber-700
		primary50: "#fffbeb",
		primary100: "#fef3c7",
		tier: "lokal", // 'popup' | 'lokal' | 'franchise'
		address: "123 Katipunan Ave, Quezon City",
		phone: "+63 917 123 4567",
		email: "hello@brewsnblooms.ph",
		currency: "Php",
		taxRate: 0.12, // 12% VAT
		createdAt: "2024-01-15",
		subscriptionRenewal: "2026-05-15",
		branches: [
			{
				id: "branch-001",
				name: "Katipunan Main",
				isMain: true,
				address: "123 Katipunan Ave, QC",
			},
			{
				id: "branch-002",
				name: "BGC Outlet",
				isMain: false,
				address: "4th Ave, BGC, Taguig",
			},
		],
		// --- Cafe landing page config ---
		landingPage: {
			enabled: true,
			heroTagline: "Where every cup tells a story.",
			heroSubtitle:
				"Artisanal coffee & floral arrangements crafted with love in Quezon City.",
			announcementText:
				"Now open in BGC! Visit our newest branch at 4th Ave, Taguig.",
			accentColor: "#d97706",
			coverGradient:
				"linear-gradient(135deg, #3B1F0E 0%, #78350f 60%, #d97706 100%)",
			hours: [
				{ day: "Mon - Fri", open: "7:00 AM", close: "9:00 PM" },
				{ day: "Saturday", open: "8:00 AM", close: "10:00 PM" },
				{ day: "Sunday", open: "9:00 AM", close: "8:00 PM" },
			],
			featuredProducts: [
				{
					name: "Signature Cold Brew",
					price: 185,
					desc: "Slow-steeped 18hrs, served over hand-chipped ice.",
					tag: "Best Seller",
				},
				{
					name: "Matcha Bloom Latte",
					price: 165,
					desc: "Premium ceremonial matcha with oat milk & rose syrup.",
					tag: "New",
				},
				{
					name: "Caramel Macchiato",
					price: 155,
					desc: "Vanilla steamed milk, bold espresso, caramel drizzle.",
					tag: null,
				},
				{
					name: "Dirty Chai",
					price: 175,
					desc: "Masala tea blend with a double shot of espresso.",
					tag: null,
				},
				{
					name: "Avocado Smoothie",
					price: 195,
					desc: "Fresh avocado, condensed milk, vanilla ice cream.",
					tag: "Seasonal",
				},
				{
					name: "Strawberry Matcha",
					price: 175,
					desc: "Layered strawberry compote with whipped matcha foam.",
					tag: "Popular",
				},
			],
			socialLinks: {
				facebook: "https://facebook.com/brewsnblooms",
				instagram: "https://instagram.com/brewsnblooms",
				viber: "+63 917 123 4567",
			},
			googleMapsEmbed: "https://maps.google.com",
			// WiFi password: Should be managed via secure tenant settings endpoint, not hardcoded
			wifiPassword: null,
			showWifi: false,
		},
	},
	{
		id: "tenant-002",
		name: "The Copper Cup",
		slug: "copper-cup",
		logo: null,
		primaryColor: "#0891b2", // cyan-600
		primaryLight: "#06b6d4",
		primaryDark: "#0e7490",
		primary50: "#ecfeff",
		primary100: "#cffafe",
		tier: "franchise",
		address: "56 Maginhawa St, Quezon City",
		phone: "+63 918 987 6543",
		email: "ops@thecoppercup.ph",
		currency: "Php",
		taxRate: 0.12,
		createdAt: "2023-08-01",
		subscriptionRenewal: "2026-08-01",
		branches: [],
	},
];

export const defaultTenant = mockTenants[0];

// --- KapeMoDiha  real-account tenant -------------------------------------
// Loaded when a user logs in with real credentials (non-demo).
export const kapeMoDihaTenant = {
	id: "tenant-kmd",
	name: "KapeMoDiha",
	slug: "kapemodiha",
	logo: null,
	primaryColor: "#d97706",
	primaryLight: "#f59e0b",
	primaryDark: "#b45309",
	primary50: "#fffbeb",
	primary100: "#fef3c7",
	tier: "franchise",
	address: "123 Maginhawa St, Quezon City",
	phone: "+63 917 555 0100",
	email: "hello@kapemodiha.ph",
	currency: "Php",
	taxRate: 0.12,
	createdAt: "2025-06-10",
	subscriptionRenewal: "2026-06-10",
	branches: [
		{
			id: "kmd-branch-001",
			name: "Maginhawa Main",
			isMain: true,
			address: "123 Maginhawa St, Quezon City",
			phone: "+63 917 555 0100",
			manager: "Maria Santos",
			openTime: "7:00 AM",
			closeTime: "9:00 PM",
		},
		{
			id: "kmd-branch-002",
			name: "Katipunan Branch",
			isMain: false,
			address: "45 Katipunan Ave, Quezon City",
			phone: "+63 917 555 0101",
			manager: "Jose Reyes",
			openTime: "7:30 AM",
			closeTime: "9:00 PM",
		},
		{
			id: "kmd-branch-003",
			name: "BGC Pop-Up",
			isMain: false,
			address: "4th Ave, BGC, Taguig City",
			phone: "+63 917 555 0102",
			manager: "Ana Cruz",
			openTime: "8:00 AM",
			closeTime: "10:00 PM",
		},
	],
	landingPage: {
		enabled: true,
		heroTagline: "Kape na. Mo diha na.",
		heroSubtitle:
			"Specialty coffee brewed fresh every day in the heart of Quezon City.",
		announcementText:
			"Try our new Ube Espresso Tonic  only available this summer!",
		accentColor: "#d97706",
		coverGradient:
			"linear-gradient(135deg, #3B1F0E 0%, #78350f 60%, #d97706 100%)",
		hours: [
			{ day: "Mon - Fri", open: "7:00 AM", close: "9:00 PM" },
			{ day: "Saturday", open: "8:00 AM", close: "10:00 PM" },
			{ day: "Sunday", open: "9:00 AM", close: "8:00 PM" },
		],
		featuredProducts: [
			{
				name: "Ube Espresso Tonic",
				price: 195,
				desc: "Ube syrup, tonic water & double espresso.",
				tag: "New",
			},
			{
				name: "Kapeng Barako",
				price: 120,
				desc: "Bold Batangas barako brewed strong.",
				tag: "Best Seller",
			},
			{
				name: "Salted Caramel Latte",
				price: 165,
				desc: "House-made salted caramel with steamed milk.",
				tag: null,
			},
			{
				name: "Calamansi Cold Brew",
				price: 175,
				desc: "Light citrus notes with 18hr cold steep.",
				tag: "Popular",
			},
		],
		socialLinks: {
			facebook: "https://facebook.com/kapemodiha",
			instagram: "https://instagram.com/kapemodiha",
			viber: "+63 917 555 0100",
		},
		googleMapsEmbed: "https://maps.google.com",
		// WiFi password: Should be managed via secure tenant settings endpoint, not hardcoded
		wifiPassword: null,
		showWifi: false,
	},
};
