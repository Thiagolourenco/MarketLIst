import React, { createContext, useContext, useMemo } from "react";
import { translateLiteralByLanguage } from "./literalTranslations";
import { translations, type SupportedLanguage, type TranslationKey } from "./translations";

interface I18nContextValue {
  language: SupportedLanguage;
  locale: string;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  tr: (value: string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function resolveDeviceLocale() {
  return Intl.DateTimeFormat().resolvedOptions().locale ?? "en-US";
}

function resolveSupportedLanguage(locale: string): SupportedLanguage {
  const normalizedLocale = locale.toLowerCase();
  if (normalizedLocale.startsWith("pt")) return "pt";
  return "en";
}

function interpolateParams(
  message: string,
  params?: Record<string, string | number>,
) {
  if (!params) return message;
  return Object.entries(params).reduce((acc, [key, value]) => {
    return acc.replaceAll(`{{${key}}}`, String(value));
  }, message);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = resolveDeviceLocale();
  const language = resolveSupportedLanguage(locale);

  const value = useMemo<I18nContextValue>(() => {
    const t = (
      key: TranslationKey,
      params?: Record<string, string | number>,
    ) => {
      const baseMessage = translations[language][key] ?? translations.en[key] ?? key;
      return interpolateParams(baseMessage, params);
    };

    return {
      language,
      locale,
      t,
      tr: (value: string) => translateLiteralByLanguage(language, value),
    };
  }, [language, locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
