import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'EN' | 'UK';

interface LanguageContextValue {
  language: Language;
  requestSwitch: (lang: Language) => void;
  pendingLang: Language | null;
  confirmSwitch: () => void;
  cancelSwitch: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('EN');
  const [pendingLang, setPendingLang] = useState<Language | null>(null);

  const requestSwitch = (lang: Language) => {
    if (lang === language) return;
    if (lang === 'UK') {
      setPendingLang('UK');
    } else {
      setLanguage('EN');
    }
  };

  const confirmSwitch = () => {
    if (pendingLang) setLanguage(pendingLang);
    setPendingLang(null);
  };

  const cancelSwitch = () => setPendingLang(null);

  return (
    <LanguageContext.Provider value={{ language, requestSwitch, pendingLang, confirmSwitch, cancelSwitch }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
