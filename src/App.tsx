import { useState } from 'react';
import { AppProvider, useAppData } from './AppContext';
import { BottomNav } from './components/BottomNav';
import { PaymentsPanel } from './components/PaymentsPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { HomeScreen } from './screens/HomeScreen';
import { MonthScreen } from './screens/MonthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PetScreen } from './screens/PetScreen';
import { PurchasesScreen } from './screens/PurchasesScreen';
import { SavingsScreen } from './screens/SavingsScreen';
import type { TabId } from './types';
import { periodKeyFromDate } from './lib/model';

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

function AppContent() {
  const { data, ready, setSelectedPeriodKey } = useAppData();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paymentsOpen, setPaymentsOpen] = useState(false);

  const handleTabChange = (tab: TabId) => {
    if (tab === 'home' && data) setSelectedPeriodKey(periodKeyFromDate(new Date(), data.profile.payday));
    setActiveTab(tab);
  };

  if (!ready || !data) {
    return <div className="app-loading"><div className="loading-dot" /><span>Загрузка…</span></div>;
  }

  if (!data.profile.onboardingDone) return <OnboardingScreen />;

  return (
    <div className="app-shell">
      <main className="app-main">
        {activeTab === 'home' && <HomeScreen onNavigate={handleTabChange} onOpenSettings={() => setSettingsOpen(true)} onOpenPayments={() => setPaymentsOpen(true)} />}
        {activeTab === 'month' && <MonthScreen />}
        {activeTab === 'savings' && <SavingsScreen />}
        {activeTab === 'pet' && <PetScreen />}
        {activeTab === 'purchases' && <PurchasesScreen />}
      </main>
      <BottomNav active={activeTab} onChange={handleTabChange} petName={data.profile.petName} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <PaymentsPanel open={paymentsOpen} onClose={() => setPaymentsOpen(false)} />
    </div>
  );
}
