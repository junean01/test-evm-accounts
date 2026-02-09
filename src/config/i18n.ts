import { i18n } from "@lingui/core";

export const locales = {
  en: "English",
  zh: "中文",
};

export type ILocale = keyof typeof locales;

export const defaultLocale: ILocale = "en";

/**
 * Load and activate a locale's message catalog
 */
export async function loadCatalog(locale: ILocale) {
  const { messages } = await import(`@/locales/${locale}/messages`);
  i18n.load(locale, messages);
  i18n.activate(locale);
}
