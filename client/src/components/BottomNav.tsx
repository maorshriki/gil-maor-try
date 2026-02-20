import { FeedIcon, AnalyticsIcon, ChatIcon, SettingsIcon } from './ui/Icons';
import { useT } from '../i18n';

export type TabId = 'feed' | 'analytics' | 'chat' | 'settings';

interface BottomNavProps {
  active: TabId;
  onChange: (tab: TabId) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  const t = useT();

  const tabs: { id: TabId; icon: typeof FeedIcon; labelKey: string }[] = [
    { id: 'feed',      icon: FeedIcon,      labelKey: 'tabs.feed' },
    { id: 'analytics', icon: AnalyticsIcon, labelKey: 'tabs.analytics' },
    { id: 'chat',      icon: ChatIcon,      labelKey: 'tabs.copilot' },
    { id: 'settings',  icon: SettingsIcon,  labelKey: 'tabs.settings' },
  ];

  return (
    <nav className="w-full flex justify-around items-center h-[62px] bg-[#0a0d17]/95 backdrop-blur-xl border-t border-white/[0.07] shrink-0">
      {tabs.map(({ id, icon: Icon, labelKey }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className="relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-200"
          >
            <Icon className={`h-[22px] w-[22px] transition-colors duration-200 ${isActive ? 'text-[#00d4aa]' : 'text-zinc-500'}`} />
            <span className={`text-[10px] font-medium transition-colors duration-200 ${isActive ? 'text-[#00d4aa]' : 'text-zinc-600'}`}>
              {t(labelKey)}
            </span>
            {isActive && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-t-full bg-[#00d4aa] opacity-80" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
