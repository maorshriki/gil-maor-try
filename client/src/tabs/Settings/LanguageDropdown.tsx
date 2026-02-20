import { useLanguage, useT } from '../../i18n';

export default function LanguageDropdown() {
  const { language, setLanguage } = useLanguage();
  const t = useT();

  return (
    <div className="rounded-full border border-white/15 bg-[#0d1120] p-1 flex items-center gap-1">
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`h-7 min-w-[40px] rounded-full px-3 text-[11px] font-bold transition-all duration-200 ${
          language === 'en'
            ? 'bg-[#00d4aa] text-[#07090f] shadow-[0_0_8px_rgba(0,212,170,0.4)]'
            : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        {t('lang.en').slice(0, 2).toUpperCase()}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('he')}
        className={`h-7 min-w-[40px] rounded-full px-3 text-[11px] font-bold transition-all duration-200 ${
          language === 'he'
            ? 'bg-[#00d4aa] text-[#07090f] shadow-[0_0_8px_rgba(0,212,170,0.4)]'
            : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        עב
      </button>
    </div>
  );
}
