import { useState } from 'react';
import { SparkleIcon, InstagramIcon, WhatsAppIcon, CheckIcon } from '../../components/ui/Icons';
import { useT } from '../../i18n';
import Toggle from './Toggle';
import SettingRow, { Section } from './SettingRow';
import LanguageDropdown from './LanguageDropdown';

export default function Settings() {
  const t = useT();
  const [notifyHighIntent, setNotifyHighIntent] = useState(true);
  const [notifyDeposit, setNotifyDeposit] = useState(true);
  const [notifyRisk, setNotifyRisk] = useState(false);
  const [aiSummaries, setAiSummaries] = useState(true);
  const [smartSuggestions, setSmartSuggestions] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [compactView, setCompactView] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#07090f]">
      <header className="px-5 pt-5 pb-4 shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <SparkleIcon className="h-5 w-5 text-[#00d4aa]" />
          <h1 className="text-[18px] font-bold text-white tracking-tight">{t('settings.title')}</h1>
        </div>
        <p className="text-[12px] text-zinc-500">{t('settings.subtitle')}</p>
      </header>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[80px]">
        {/* Product identity card */}
        <div className="flex items-center gap-4 bg-[#0e1220] rounded-2xl border border-white/[0.08] p-4 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center shrink-0">
            <SparkleIcon className="h-7 w-7 text-[#07090f]" />
          </div>
          <div>
            <p className="text-[15px] font-bold text-white">{t('settings.productTitle')}</p>
            <p className="text-[12px] text-zinc-500">{t('settings.productSub')}</p>
          </div>
          <span className="ml-auto px-2 py-0.5 rounded-full bg-[#00d4aa]/15 border border-[#00d4aa]/25 text-[10px] font-bold text-[#00d4aa]">PRO</span>
        </div>

        <Section title={t('settings.notifications')}>
          <SettingRow
            label={t('settings.highIntentAlerts')}
            description={t('settings.highIntentDesc')}
            right={<Toggle value={notifyHighIntent} onChange={setNotifyHighIntent} />}
          />
          <SettingRow
            label={t('settings.depositReceived')}
            description={t('settings.depositDesc')}
            right={<Toggle value={notifyDeposit} onChange={setNotifyDeposit} />}
          />
          <SettingRow
            label={t('settings.noResponseRisk')}
            description={t('settings.noResponseDesc')}
            right={<Toggle value={notifyRisk} onChange={setNotifyRisk} />}
          />
        </Section>

        <Section title={t('settings.aiFeatures')}>
          <SettingRow
            label={t('settings.aiSummaries')}
            description={t('settings.aiSummariesDesc')}
            right={<Toggle value={aiSummaries} onChange={setAiSummaries} />}
          />
          <SettingRow
            label={t('settings.smartSuggestions')}
            description={t('settings.smartSugDesc')}
            right={<Toggle value={smartSuggestions} onChange={setSmartSuggestions} />}
          />
        </Section>

        <Section title={t('settings.display')}>
          <SettingRow
            label={t('settings.darkMode')}
            description={t('settings.darkModeDesc')}
            right={<Toggle value={darkMode} onChange={setDarkMode} />}
          />
          <SettingRow
            label={t('settings.compactView')}
            description={t('settings.compactViewDesc')}
            right={<Toggle value={compactView} onChange={setCompactView} />}
          />
        </Section>

        <Section title={t('settings.connectedSources')}>
          <SettingRow
            label="Instagram Direct"
            description={t('settings.connected')}
            right={
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <InstagramIcon className="h-4 w-4 text-pink-400" />
              </div>
            }
          />
          <SettingRow
            label="WhatsApp Business"
            description={t('settings.connected')}
            right={
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
              </div>
            }
          />
          <SettingRow
            label={t('settings.addSource')}
            description={t('settings.addSourceDesc')}
            onClick={() => {}}
          />
        </Section>

        <Section title={t('lang.title')}>
          <SettingRow
            label={t('lang.label')}
            description={t('lang.description')}
            right={<LanguageDropdown />}
          />
        </Section>

        <Section title={t('settings.support')}>
          <SettingRow label={t('settings.privacy')} onClick={() => {}} />
          <SettingRow label={t('settings.terms')} onClick={() => {}} />
          <SettingRow label={t('settings.contactSupport')} onClick={() => {}} />
        </Section>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-4 rounded-2xl bg-[#00d4aa] text-[#07090f] font-bold text-[15px] flex items-center justify-center gap-2 hover:bg-[#00f5c8] transition-colors active:scale-[0.98] mb-4"
        >
          {saved ? (
            <>
              <CheckIcon className="h-4 w-4" />
              {t('common.saved')}
            </>
          ) : (
            t('common.save')
          )}
        </button>

        <p className="text-center text-[11px] text-zinc-600 pb-2">{t('settings.footer')}</p>
      </div>
    </div>
  );
}
