import { createContext, useContext, useEffect, useState } from 'react';
import { ui } from '../i18n/ui';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'es';
    return window.localStorage.getItem('hbg-lang') === 'en' ? 'en' : 'es';
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
    window.localStorage.setItem('hbg-lang', lang);
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: ui[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLang must be used inside a LanguageProvider');
  }
  return context;
}
