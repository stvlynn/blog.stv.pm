export const themePreferences = ['light', 'system', 'dark'] as const;
export type ThemePreference = (typeof themePreferences)[number];

export const THEME_STORAGE_KEY = 'theme';
