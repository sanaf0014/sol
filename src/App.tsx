import React from 'react';
import { BottomNavBar } from './components/BottomNavBar';
import { ConfirmationBanner } from './components/ConfirmationBanner';
import { TopAppBar } from './components/TopAppBar';
import { VoiceOverlaySheet } from './components/VoiceOverlaySheet';
import { WhatsAppPreviewSheet } from './components/WhatsAppPreviewSheet';
import { useSolApp } from './hooks/useSolApp';
import { CustomersScreen } from './screens/CustomersScreen';
import { HisabScreen } from './screens/HisabScreen';
import { HomeScreen } from './screens/HomeScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { QuickSetupScreen } from './screens/QuickSetupScreen';
import { SettingsScreen } from './screens/SettingsScreen';

export function App() {
  const {
    profile,
    customers,
    orders,
    payments,
    kpis,
    kpiPulseKey,
    briefing,
    activeTab,
    setActiveTab,
    overlayScreen,
    setOverlayScreen,
    isVoiceSheetOpen,
    setIsVoiceSheetOpen,
    openVoiceSheet,
    voicePrefillCustomer,
    selectedCustomerId,
    setSelectedCustomerId,
    banner,
    dismissBanner,
    handleUndoLastAction,
    whatsAppDraft,
    openWhatsAppPreview,
    closeWhatsAppPreview,
    isSpeaking,
    speakEnglish,
    playDailyBriefing,
    updateProfile,
    updateCustomerPhone,
    setSpokenLanguage,
    cycleOrderStatus,
    recordCustomerPayment,
    commitVoiceIntent,
    handleResetDemoData,
    handleClearAllData,
    showConfirmationBanner,
  } = useSolApp();

  return (
    <div className="min-h-[100dvh] w-full bg-[#F1F0ED] flex justify-center">
      {/* Minimal Mobile Viewport Frame on Desktop, Full-Screen on Mobile */}
      <div className="w-full max-w-[420px] min-h-[100dvh] bg-[#FAF9F7] sm:border-x sm:border-[#E6E4E0] relative flex flex-col">
        <ConfirmationBanner
          banner={banner}
          language={profile.defaultLanguage}
          onUndo={handleUndoLastAction}
          onDismiss={dismissBanner}
          onReplay={(msg) => speakEnglish(msg, true)}
        />

        {overlayScreen === 'settings' ? (
          <SettingsScreen
            profile={profile}
            onUpdateProfile={updateProfile}
            onSelectLanguage={setSpokenLanguage}
            onResetDemoData={handleResetDemoData}
            onClearAllData={handleClearAllData}
            onOpenQuickSetup={() => setOverlayScreen('quick-setup')}
            onClose={() => setOverlayScreen('none')}
          />
        ) : overlayScreen === 'quick-setup' ? (
          <QuickSetupScreen
            profile={profile}
            onSelectLanguage={setSpokenLanguage}
            onSaveAndContinue={(patch) => {
              updateProfile(patch);
              showConfirmationBanner('Business profile saved.', { speak: true });
            }}
            onStartWithDemoData={handleResetDemoData}
            onClose={() => setOverlayScreen('none')}
          />
        ) : (
          <>
            <TopAppBar
              activeTab={activeTab}
              selectedLanguage={profile.defaultLanguage}
              onSelectLanguage={setSpokenLanguage}
              onOpenSettings={() => setOverlayScreen('settings')}
              onOpenQuickSetup={() => setOverlayScreen('quick-setup')}
            />

            <main className="flex-1 flex flex-col w-full">
              {activeTab === 'home' && (
                <HomeScreen
                  profile={profile}
                  orders={orders}
                  kpis={kpis}
                  kpiPulseKey={kpiPulseKey}
                  briefing={briefing}
                  isSpeaking={isSpeaking}
                  onPlayBriefing={playDailyBriefing}
                  onCycleOrderStatus={cycleOrderStatus}
                  onViewAllOrders={() => setActiveTab('orders')}
                  onOpenVoiceSheet={() => openVoiceSheet()}
                  onOpenWhatsAppPreview={openWhatsAppPreview}
                />
              )}

              {activeTab === 'orders' && (
                <OrdersScreen
                  orders={orders}
                  language={profile.defaultLanguage}
                  onCycleOrderStatus={cycleOrderStatus}
                  onPlayRouteBriefing={playDailyBriefing}
                  onOpenWhatsAppPreview={openWhatsAppPreview}
                />
              )}

              {activeTab === 'customers' && (
                <CustomersScreen
                  customers={customers}
                  orders={orders}
                  payments={payments}
                  language={profile.defaultLanguage}
                  selectedCustomerId={selectedCustomerId}
                  onSelectCustomer={setSelectedCustomerId}
                  onUpdateCustomerPhone={updateCustomerPhone}
                  onOpenVoiceOrderForCustomer={(custName) =>
                    openVoiceSheet(custName || undefined)
                  }
                  onOpenHisabTab={() => setActiveTab('hisab')}
                  onOpenWhatsAppPreview={openWhatsAppPreview}
                  onNotify={(msg) => showConfirmationBanner(msg, { speak: false })}
                />
              )}

              {activeTab === 'hisab' && (
                <HisabScreen
                  customers={customers}
                  orders={orders}
                  payments={payments}
                  profile={profile}
                  kpis={kpis}
                  kpiPulseKey={kpiPulseKey}
                  onRecordPayment={recordCustomerPayment}
                  onOpenVoiceSheet={() => openVoiceSheet()}
                  onOpenWhatsAppPreview={openWhatsAppPreview}
                  onNotify={(msg) => showConfirmationBanner(msg, { speak: false })}
                />
              )}
            </main>

            <BottomNavBar
              activeTab={activeTab}
              language={profile.defaultLanguage}
              onSelectTab={setActiveTab}
              onOpenVoiceSheet={() => openVoiceSheet()}
            />
          </>
        )}

        <VoiceOverlaySheet
          isOpen={isVoiceSheetOpen}
          onClose={() => setIsVoiceSheetOpen(false)}
          profile={profile}
          customers={customers}
          orders={orders}
          prefillCustomer={voicePrefillCustomer}
          onSelectLanguage={setSpokenLanguage}
          onCommitIntent={commitVoiceIntent}
          onSpeakEnglish={speakEnglish}
        />

        <WhatsAppPreviewSheet
          draft={whatsAppDraft}
          profile={profile}
          onClose={closeWhatsAppPreview}
        />
      </div>
    </div>
  );
}

export default App;
