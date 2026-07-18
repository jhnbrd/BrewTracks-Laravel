import { DEFAULT_ICON, normalizeIconKey } from './faIcons';

const STORAGE_KEY = 'brewtracks_category_icons';

function readMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getCategoryIcon(categoryId) {
  if (categoryId == null) return DEFAULT_ICON;
  const map = readMap();
  return normalizeIconKey(map[String(categoryId)]);
}

export function setCategoryIcon(categoryId, iconKey) {
  if (categoryId == null) return;
  const map = readMap();
  map[String(categoryId)] = normalizeIconKey(iconKey);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}
