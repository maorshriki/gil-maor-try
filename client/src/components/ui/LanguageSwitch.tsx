import { useLanguage } from '../../i18n';

export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="rounded-full border border-white/15 bg-[#0d1120]/90 p-1 backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={`h-7 min-w-[40px] rounded-full px-3 text-[11px] font-bold transition-colors ${
            language === 'en'
              ? 'bg-[#00d4aa] text-[#07090f]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLanguage('he')}
          className={`h-7 min-w-[40px] rounded-full px-3 text-[11px] font-bold transition-colors ${
            language === 'he'
              ? 'bg-[#00d4aa] text-[#07090f]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          עב
        </button>
      </div>
    </div>
  );
}
