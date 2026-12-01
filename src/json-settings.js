export const defaults = { theme: 'auto', fontSize: 14, collapsed: false, quotes: false };

export function normalize(value = {}) {
  return {
    theme: ['auto', 'light', 'dark'].includes(value?.theme) ? value.theme : defaults.theme,
    fontSize: Number.isInteger(value?.fontSize) && value.fontSize >= 10 && value.fontSize <= 32 ? value.fontSize : defaults.fontSize,
    collapsed: value?.collapsed === true,
    quotes: value?.quotes === true,
  };
}
