/**
 * Font Awesome icons (loaded via CDN in index.html).
 * Use icon keys (e.g. "coffee") instead of emoji strings in UI state.
 */

export const DEFAULT_ICON = 'coffee';

/** Category / product picker options */
export const CATEGORY_ICON_OPTIONS = [
  { id: 'coffee', label: 'Coffee', fa: 'fa-mug-saucer' },
  { id: 'milk', label: 'Milk', fa: 'fa-glass-water' },
  { id: 'tea', label: 'Tea', fa: 'fa-mug-hot' },
  { id: 'bread', label: 'Bakery', fa: 'fa-bread-slice' },
  { id: 'bag', label: 'Retail', fa: 'fa-bag-shopping' },
  { id: 'chocolate', label: 'Chocolate', fa: 'fa-cookie' },
  { id: 'drink', label: 'Cold drink', fa: 'fa-bottle-water' },
  { id: 'cake', label: 'Dessert', fa: 'fa-cake-candles' },
  { id: 'leaf', label: 'Herbal', fa: 'fa-leaf' },
  { id: 'utensils', label: 'Food', fa: 'fa-utensils' },
];

const FA_BY_ID = Object.fromEntries(CATEGORY_ICON_OPTIONS.map((o) => [o.id, o.fa]));

/** Theme preset icons */
export const THEME_FA_ICONS = {
  brewtracks: 'fa-mug-saucer',
  amber: 'fa-sun',
  emerald: 'fa-leaf',
  sky: 'fa-water',
  rose: 'fa-heart',
  violet: 'fa-star',
  slate: 'fa-moon',
};

/** UI chrome (onboarding, empty states, warnings) */
export const UI_FA_ICONS = {
  shield: 'fa-shield-halved',
  store: 'fa-store',
  palette: 'fa-palette',
  leaf: 'fa-leaf',
  coffee: 'fa-mug-saucer',
  check: 'fa-circle-check',
  warning: 'fa-triangle-exclamation',
  chart: 'fa-chart-column',
  utensils: 'fa-utensils',
  box: 'fa-box-open',
};

/** Map legacy emoji / mojibake strings to icon keys */
const LEGACY_EMOJI_TO_ID = {
  '\u2615': 'coffee',
  '\u{1f375}': 'tea',
  '\u{1f9cb}': 'tea',
  '\u{1f95b}': 'milk',
  '\u{1f950}': 'bread',
  '\u{1f36a}': 'chocolate',
  '\u{1f36b}': 'chocolate',
  '\u{1f9c1}': 'cake',
  '\u{1f33f}': 'leaf',
  '\u{1f347}': 'rose',
  '\u{1f34c}': 'cake',
  '\u{1f9ca}': 'drink',
  '\u{1fad6}': 'milk',
  '\u{1f33e}': 'leaf',
  '\u26a1': 'amber',
  '\u2b1b': 'slate',
  '\u{1f31f}': 'amber',
  '\u{1f30a}': 'sky',
  '\u{1f353}': 'rose',
  '\u{1f49c}': 'violet',
  '\u{1f319}': 'slate',
};

export function normalizeIconKey(value) {
  if (!value || typeof value !== 'string') return DEFAULT_ICON;
  const trimmed = value.trim();
  if (FA_BY_ID[trimmed]) return trimmed;
  if (THEME_FA_ICONS[trimmed]) return trimmed;
  if (LEGACY_EMOJI_TO_ID[trimmed]) return LEGACY_EMOJI_TO_ID[trimmed];
  if (/^fa-/.test(trimmed)) {
    const hit = CATEGORY_ICON_OPTIONS.find((o) => o.fa === trimmed);
    return hit?.id ?? DEFAULT_ICON;
  }
  return DEFAULT_ICON;
}

export function faClassForIcon(iconKey) {
  const id = normalizeIconKey(iconKey);
  if (THEME_FA_ICONS[id]) return THEME_FA_ICONS[id];
  if (UI_FA_ICONS[id]) return UI_FA_ICONS[id];
  return FA_BY_ID[id] ?? FA_BY_ID[DEFAULT_ICON];
}

/** Render a Font Awesome icon */
export function FaIcon({ icon, className = '', size, style, title }) {
  const fa = faClassForIcon(icon);
  const sizeStyle = size != null ? { fontSize: typeof size === 'number' ? `${size}px` : size } : undefined;
  return (
    <i
      className={`fa-solid ${fa} ${className}`.trim()}
      style={{ ...sizeStyle, ...style }}
      aria-hidden={title ? undefined : true}
      title={title}
    />
  );
}

export function CategoryIconPicker({ value, onChange, className }) {
  const selected = normalizeIconKey(value);
  return (
    <div className={className}>
      <p className="text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Icon</p>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_ICON_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${
              selected === opt.id ? 'border-[var(--color-primary)]' : 'border-transparent'
            }`}
            style={{ background: 'var(--surface-raised)', color: 'var(--text-secondary)' }}
            title={opt.label}
          >
            <FaIcon icon={opt.id} size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}
