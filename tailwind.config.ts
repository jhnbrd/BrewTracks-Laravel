import type { Config } from "tailwindcss";

const config: Config = {
	darkMode: "class",
	content: [
		"./resources/**/*.blade.php",
		"./resources/**/*.js",
		"./resources/**/*.jsx",
		"./resources/**/*.ts",
		"./resources/**/*.tsx",
	],
	theme: {
		extend: {
			colors: {
				bg: "var(--color-bg)",
				"bg-subtle": "var(--color-bg-subtle)",
				surface: "var(--color-surface)",
				"surface-raised": "var(--color-surface-raised)",
				border: "var(--color-border)",
				"border-strong": "var(--color-border-strong)",
				text: "var(--color-text)",
				"text-muted": "var(--color-text-muted)",
				"text-subtle": "var(--color-text-subtle)",
				primary: "var(--color-primary)",
				"primary-hover": "var(--color-primary-hover)",
				"primary-text": "var(--color-primary-text)",
				accent: "var(--color-accent)",
				"accent-hover": "var(--color-accent-hover)",
				success: "var(--color-success)",
				warning: "var(--color-warning)",
				error: "var(--color-error)",
				info: "var(--color-info)",
				"chart-1": "var(--color-chart-1)",
				"chart-2": "var(--color-chart-2)",
				"chart-3": "var(--color-chart-3)",
				"chart-4": "var(--color-chart-4)",
				"chart-5": "var(--color-chart-5)",
			},
			fontFamily: {
				sans: ["Inter", "system-ui", "sans-serif"],
			},
			animation: {
				"fade-in": "fadeIn 0.3s ease-in-out",
				"slide-up": "slideUp 0.3s ease-out",
				"slide-down": "slideDown 0.3s ease-out",
				"pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
			},
			keyframes: {
				fadeIn: {
					"0%": { opacity: "0" },
					"100%": { opacity: "1" },
				},
				slideUp: {
					"0%": { transform: "translateY(100%)", opacity: "0" },
					"100%": { transform: "translateY(0)", opacity: "1" },
				},
				slideDown: {
					"0%": { transform: "translateY(-10px)", opacity: "0" },
					"100%": { transform: "translateY(0)", opacity: "1" },
				},
			},
			boxShadow: {
				card: "0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)",
				elevated:
					"0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
				modal:
					"0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
			},
		},
	},
	plugins: [],
};

export default config;
