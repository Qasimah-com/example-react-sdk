import { useQasimha, type Language } from '@qasimha/react-sdk';
import { useCallback } from 'react';

const KEY = 'demo-store-language';

export function savedLanguage(): Language | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'ar' || value === 'en' ? value : null;
  } catch {
    return null;
  }
}

/** The store's language drives the SDK's language too, through useQasimha().setLanguage. */
export function useLanguage() {
  const { language, setLanguage } = useQasimha();
  const toggle = useCallback(() => {
    const next: Language = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }, [language, setLanguage]);
  const t = useCallback((ar: string, en: string) => (language === 'ar' ? ar : en), [language]);
  return { lang: language, isAr: language === 'ar', toggle, t };
}
