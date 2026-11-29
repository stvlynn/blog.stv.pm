import type { Locale } from './locales';
import { zh, type MessageKey } from './dictionaries/zh';
import { en } from './dictionaries/en';

const dictionaries: Record<Locale, Record<MessageKey, string>> = { zh, en };

export type { MessageKey };

export function t(locale: Locale, key: MessageKey, vars: Record<string, string | number> = {}): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`Missing "${name}" for message "${key}"`);
    return String(vars[name]);
  });
}

/** Picks the reader's locale from a `{ zh, en }` content field. */
export function pick<T>(value: Record<Locale, T>, locale: Locale): T {
  return value[locale];
}
