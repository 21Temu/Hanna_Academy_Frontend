import { createContext } from 'react';

export type Language = 'en' | 'am';

export type LanguageContextValue = {
  language: Language;
  toggleLanguage: () => void;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);
