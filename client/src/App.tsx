import { useState } from 'react';
import BottomNav, { type TabId } from './components/BottomNav';
import RevenueFeed from './tabs/RevenueFeed';
import Analytics from './tabs/Analytics';
import CopilotChat from './tabs/Chat';
import Settings from './tabs/Settings';
import { LanguageProvider, useLanguage } from './i18n';

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

function AppShell() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabId>('feed');

  return (
    <div dir={language === 'he' ? 'rtl' : 'ltr'} className="relative flex flex-col w-full h-[100dvh] max-w-[430px] mx-auto bg-[#07090f] overflow-hidden">
      <div className="flex-1 min-h-0 overflow-hidden">
        <div className={`w-full h-full ${activeTab === 'feed' ? 'flex flex-col' : 'hidden'}`}>
          <RevenueFeed />
        </div>
        <div className={`w-full h-full ${activeTab === 'analytics' ? 'flex flex-col' : 'hidden'}`}>
          <Analytics />
        </div>
        <div className={`w-full h-full ${activeTab === 'chat' ? 'flex flex-col' : 'hidden'}`}>
          <CopilotChat />
        </div>
        <div className={`w-full h-full ${activeTab === 'settings' ? 'flex flex-col' : 'hidden'}`}>
          <Settings />
        </div>
      </div>
      <BottomNav active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
