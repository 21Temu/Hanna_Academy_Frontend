import { Languages } from 'lucide-react';
import useLanguage from '../i18n/useLanguage';

export default function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={language === 'en' ? 'Switch to Amharic' : 'Switch to English'}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
    >
      <Languages size={15} />
      <span>EN-አማ</span>
    </button>
  );
}
