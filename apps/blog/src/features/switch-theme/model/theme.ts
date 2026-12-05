/**
 * The reader's choice of theme, stored under THEME_STORAGE_KEY. Nothing
 * stored means the theme follows the system; a stored 'system' (written by
 * an earlier version of the switch) means the same.
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';
