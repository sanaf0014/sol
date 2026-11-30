import { OrderStatus, PaymentMethod, SpokenLanguageCode } from '../types/sol';

export type UiLanguageCode = 'en-IN' | 'ta-IN' | 'hi-IN';

export function toUiLanguage(lang: SpokenLanguageCode | string | undefined): UiLanguageCode {
  if (lang === 'ta-IN') return 'ta-IN';
  if (lang === 'hi-IN') return 'hi-IN';
  return 'en-IN';
}

export interface AppTranslations {
  tabs: {
    home: string;
    orders: string;
    customers: string;
    hisab: string;
    speak: string;
  };
  topBar: {
    languageMenuTitle: string;
    settings: string;
    quickSetup: string;
  };
  home: {
    collectedToday: string;
    todaysOrders: string;
    active: string;
    completed: string;
    pendingHisab: string;
    nextDeliveries: string;
    due: string;
    dailyBriefing: string;
    playBriefing: string;
    stopBriefing: string;
    priorityDeliveries: string;
    viewAll: string;
    allCompletedTitle: string;
    allCompletedSub: string;
    paid: string;
    remind: string;
    deliver: string;
    ready: string;
    trySaying: string;
    trySayingExample: string;
  };
  orders: {
    title: string;
    open: string;
    due: string;
    searchPlaceholder: string;
    all: string;
    pending: string;
    ready: string;
    delivered: string;
    noMatchesTitle: string;
    noMatchesSub: string;
    resetFilters: string;
    settled: string;
    deliver: string;
    readyBtn: string;
    routeAudioPrompt: string;
    playRouteAudio: string;
  };
  customers: {
    title: string;
    accounts: string;
    due: string;
    searchPlaceholder: string;
    all: string;
    dueFilter: string;
    apartment: string;
    frequent: string;
    noPhone: string;
    edit: string;
    add: string;
    save: string;
    phonePlaceholder: string;
    balance: string;
    call: string;
    whatsapp: string;
    order: string;
    history: string;
    openHisab: string;
    received: string;
    settled: string;
    overdue: string;
  };
  hisab: {
    title: string;
    cash: string;
    upi: string;
    csv: string;
    csvExported: string;
    totalPendingBalance: string;
    overdue: string;
    collectedToday: string;
    cashVsUpi: string;
    all: string;
    pending: string;
    partial: string;
    settled: string;
    billed: string;
    paid: string;
    overdueDays: (days: number) => string;
    whatsappUpi: string;
    markPaid: (methodLabel: string) => string;
    recentPaymentLog: string;
  };
  voice: {
    title: string;
    listeningIn: (langName: string, locale: string) => string;
    parsingIn: (langName: string, locale: string) => string;
    readyIn: (langName: string, locale: string) => string;
    localMode: string;
    tapToFinish: (langName: string, locale: string) => string;
    tapToSpeak: (langName: string, locale: string) => string;
    emptyTranscript: string;
    normalized: string;
    confirmation: string;
    updatedConfirmation: string;
    edit: string;
    done: string;
    customer: string;
    selectCustomer: string;
    selectFlat: string;
    items: string;
    method: string;
    action: string;
    selectItemsBelow: string;
    amount: string;
    confirmAmount: string;
    due: string;
    paid: string;
    received: string;
    delivery: string;
    trySample: string;
    missingAmount: string;
    streetNoise: string;
    customPlaceholder: string;
    run: string;
    twoTriesReached: string;
    quickTapFallback: string;
    tryOfTwo: (n: number) => string;
    quickFiveShirts: string;
    quickTwoSarees: string;
    quickTodayEvening: string;
    quickTomorrowMorning: string;
    cashPaid: string;
    markUdhar: string;
    pad: string;
    willSpeak: string;
    completeFields: string;
    previewWhatsApp: string;
    playDailyBriefing: string;
    confirmAndSave: string;
    respeak: string;
    cancel: string;
    paymentLabel: (methodLabel: string) => string;
    whatsappUpiQr: string;
    retry: string;
  };
  settings: {
    title: string;
    geminiConnected: string;
    geminiLocal: string;
    firestoreStorage: string;
    localStorage: string;
    quickSetup: string;
    businessProfile: string;
    edit: string;
    done: string;
    workerName: string;
    businessName: string;
    upiId: string;
    mobileNumber: string;
    workerAndShop: string;
    upiSettlementId: string;
    notSet: string;
    appAndVoiceLanguage: string;
    spokenConfirmation: string;
    spokenConfirmationDesc: string;
    dailyTargetAndRates: string;
    editRates: string;
    dailyTarget: string;
    perDay: string;
    shirts: string;
    pantsKurtas: string;
    sarees: string;
    suits: string;
    demoData: string;
    resetDemoData: string;
    clearLocalData: string;
  };
  quickSetup: {
    title: string;
    welcome: string;
    subtitle: string;
    instantDemoData: string;
    noLogin: string;
    instantDemoDesc: string;
    startWithDemo: string;
    workerName: string;
    businessName: string;
    upiIdForSettlements: string;
    appLanguage: string;
    dailyTarget: string;
    saveAndOpen: string;
  };
  whatsapp: {
    previewTitle: string;
    upiCollectAmount: string;
    scannableQr: string;
    messageHeader: string;
    opensContactPicker: string;
    copyMessage: string;
    copiedText: string;
    openWhatsApp: string;
  };
  common: {
    undo: string;
  };
}

const EN_TRANSLATIONS: AppTranslations = {
  tabs: {
    home: 'Home',
    orders: 'Orders',
    customers: 'Customers',
    hisab: 'Hisab',
    speak: 'Speak',
  },
  topBar: {
    languageMenuTitle: 'App & Voice Language',
    settings: 'Settings',
    quickSetup: 'Quick Setup & Profile',
  },
  home: {
    collectedToday: 'Collected today:',
    todaysOrders: "Today's Orders",
    active: 'active',
    completed: 'Completed',
    pendingHisab: 'Pending Hisab',
    nextDeliveries: 'Next Deliveries',
    due: 'due',
    dailyBriefing: 'Daily Briefing',
    playBriefing: 'Play Daily Briefing',
    stopBriefing: 'Stop Briefing',
    priorityDeliveries: 'Priority Deliveries',
    viewAll: 'View all',
    allCompletedTitle: 'All scheduled deliveries completed',
    allCompletedSub: 'Tap Speak below to record a new neighborhood order.',
    paid: 'Paid',
    remind: 'Remind',
    deliver: 'Deliver',
    ready: 'Ready',
    trySaying: 'Try saying:',
    trySayingExample: '“Lakshmi Amma, 5 shirts, ₹50”',
  },
  orders: {
    title: 'Orders',
    open: 'open',
    due: 'due',
    searchPlaceholder: 'Search customer, flat, or item...',
    all: 'All',
    pending: 'Pending',
    ready: 'Ready',
    delivered: 'Delivered',
    noMatchesTitle: 'No orders matched',
    noMatchesSub: 'Try searching by flat number or clear your active filter.',
    resetFilters: 'Reset Filters',
    settled: 'Settled',
    deliver: 'Deliver',
    readyBtn: 'Ready',
    routeAudioPrompt: 'Need a spoken delivery rundown?',
    playRouteAudio: 'Play Route Audio →',
  },
  customers: {
    title: 'Customers',
    accounts: 'accounts',
    due: 'due',
    searchPlaceholder: 'Search flat, name, or phone...',
    all: 'All',
    dueFilter: 'Due',
    apartment: 'Apartment',
    frequent: 'Frequent',
    noPhone: 'No phone',
    edit: 'Edit',
    add: 'Add',
    save: 'Save',
    phonePlaceholder: '10-digit mobile e.g. 9840123456',
    balance: 'Balance',
    call: 'Call',
    whatsapp: 'WhatsApp',
    order: 'Order',
    history: 'History',
    openHisab: 'Open Hisab →',
    received: 'received',
    settled: 'Settled',
    overdue: 'Overdue',
  },
  hisab: {
    title: 'Hisab',
    cash: 'Cash',
    upi: 'UPI',
    csv: 'CSV',
    csvExported: 'Hisab CSV ledger exported.',
    totalPendingBalance: 'Total Pending Balance',
    overdue: 'overdue',
    collectedToday: 'Collected Today',
    cashVsUpi: 'Cash vs. UPI',
    all: 'All',
    pending: 'Pending',
    partial: 'Partial',
    settled: 'Settled',
    billed: 'Billed',
    paid: 'Paid',
    overdueDays: (days) => `Overdue ${days}d`,
    whatsappUpi: 'WhatsApp UPI',
    markPaid: (methodLabel) => `Mark ${methodLabel} Paid`,
    recentPaymentLog: 'Recent Payment Log',
  },
  voice: {
    title: 'Voice Assistant',
    listeningIn: (langName, locale) => `Listening in ${langName} (${locale})`,
    parsingIn: (langName, locale) => `Parsing ${langName} (${locale})…`,
    readyIn: (langName, locale) => `Listening in ${langName} (${locale}) → English`,
    localMode: ' · Local Mode',
    tapToFinish: (langName, locale) => `Listening in ${langName} (${locale}) · Tap to finish`,
    tapToSpeak: (langName, locale) => `Tap to speak in ${langName} (${locale})`,
    emptyTranscript: 'Tap mic or select a sample voice command…',
    normalized: 'Normalized:',
    confirmation: 'Confirmation',
    updatedConfirmation: 'Updated Confirmation Card',
    edit: 'Edit',
    done: 'Done',
    customer: 'Customer',
    selectCustomer: 'Select customer',
    selectFlat: 'Select flat',
    items: 'Items',
    method: 'Method',
    action: 'Action',
    selectItemsBelow: 'Select items below',
    amount: 'Amount',
    confirmAmount: 'Confirm Amount',
    due: 'Due',
    paid: 'Paid',
    received: 'Rec’d',
    delivery: 'Delivery',
    trySample: 'Try Sample Voice Command',
    missingAmount: 'Missing ₹',
    streetNoise: 'Street Noise',
    customPlaceholder: "Type a phrase (or 'Save') to test…",
    run: 'Run',
    twoTriesReached: '2 voice tries reached — tap to complete:',
    quickTapFallback: 'Quick-tap fallback:',
    tryOfTwo: (n) => `Try ${n} of 2`,
    quickFiveShirts: '+ 5 Shirts',
    quickTwoSarees: '+ 2 Sarees',
    quickTodayEvening: 'Today Evening',
    quickTomorrowMorning: 'Tomorrow Morning',
    cashPaid: 'Cash Paid',
    markUdhar: 'Mark Udhar',
    pad: 'Pad',
    willSpeak: 'Will speak:',
    completeFields: 'Complete Highlighted Fields to Save',
    previewWhatsApp: 'Preview WhatsApp & UPI QR',
    playDailyBriefing: 'Play Daily Briefing',
    confirmAndSave: "Confirm & Save (or say 'Save')",
    respeak: 'Re-speak',
    cancel: 'Cancel',
    paymentLabel: (methodLabel) => `${methodLabel} Payment`,
    whatsappUpiQr: 'WhatsApp + UPI QR',
    retry: 'Retry',
  },
  settings: {
    title: 'Settings',
    geminiConnected: 'Gemini Developer API Connected',
    geminiLocal: 'Gemini API key not set — running in Local Voice Mode',
    firestoreStorage: 'Cloud Firestore + localStorage',
    localStorage: 'Local-first localStorage',
    quickSetup: 'Quick Setup',
    businessProfile: 'Business Profile',
    edit: 'Edit',
    done: 'Done',
    workerName: 'Worker Name',
    businessName: 'Business Name',
    upiId: 'UPI ID',
    mobileNumber: 'Mobile Number',
    workerAndShop: 'Worker & Shop',
    upiSettlementId: 'UPI Settlement ID',
    notSet: 'Not set',
    appAndVoiceLanguage: 'App & Voice Language (EN / TA / HI)',
    spokenConfirmation: 'Spoken Confirmation',
    spokenConfirmationDesc: 'Reads saved confirmations & briefings aloud (0.95x)',
    dailyTargetAndRates: 'Daily Target & Rate Card',
    editRates: 'Edit Rates',
    dailyTarget: 'Daily Target',
    perDay: 'day',
    shirts: 'Shirts',
    pantsKurtas: 'Pants / Kurtas',
    sarees: 'Sarees',
    suits: 'Suits',
    demoData: 'Demo Data',
    resetDemoData: 'Reset Demo Data',
    clearLocalData: 'Clear Local Data',
  },
  quickSetup: {
    title: 'Quick Setup',
    welcome: 'Welcome to Sol',
    subtitle: 'Switch between English, Tamil, and Hindi anytime — checklists and Hisab stay synced.',
    instantDemoData: 'Instant Demo Data',
    noLogin: 'No login',
    instantDemoDesc: 'Pre-populate 5 regular ironing customers, 6 orders, and 2 overdue balances.',
    startWithDemo: 'Start with Demo Data (Murugan Iron Works)',
    workerName: 'Worker Name',
    businessName: 'Business Name',
    upiIdForSettlements: 'UPI ID for Settlements',
    appLanguage: 'App & Spoken Language',
    dailyTarget: 'Daily Target (₹)',
    saveAndOpen: 'Save & Open Sol',
  },
  whatsapp: {
    previewTitle: 'Payment Reminder Preview',
    upiCollectAmount: 'UPI Collect Amount',
    scannableQr: 'Scannable BHIM / GPay QR',
    messageHeader: 'WhatsApp Message',
    opensContactPicker: 'Opens Contact Picker',
    copyMessage: 'Copy Message',
    copiedText: 'Copied Text',
    openWhatsApp: 'Open WhatsApp',
  },
  common: {
    undo: 'Undo',
  },
};

const TA_TRANSLATIONS: AppTranslations = {
  tabs: {
    home: 'முகப்பு',
    orders: 'ஆர்டர்',
    customers: 'நபர்கள்',
    hisab: 'கணக்கு',
    speak: 'பேசு',
  },
  topBar: {
    languageMenuTitle: 'செயலி & குரல் மொழி',
    settings: 'அமைப்புகள்',
    quickSetup: 'விரைவு அமைப்பு',
  },
  home: {
    collectedToday: 'இன்றைய வசூல்:',
    todaysOrders: 'இன்றைய ஆர்டர்கள்',
    active: 'செயலில்',
    completed: 'முடிந்தது',
    pendingHisab: 'பாக்கி கணக்கு',
    nextDeliveries: 'அடுத்த டெலிவரி',
    due: 'பாக்கி',
    dailyBriefing: 'தினசரி சுருக்கம்',
    playBriefing: 'தினசரி சுருக்கம் கேள்',
    stopBriefing: 'சுருக்கத்தை நிறுத்து',
    priorityDeliveries: 'முக்கிய டெலிவரிகள்',
    viewAll: 'அனைத்தும்',
    allCompletedTitle: 'இன்றைய டெலிவரிகள் அனைத்தும் முடிந்தன',
    allCompletedSub: 'புதிய ஆர்டர் சேர்க்க கீழே உள்ள பேசு பட்டனைத் தட்டவும்.',
    paid: 'செலுத்தப்பட்டது',
    remind: 'நினைவூட்டு',
    deliver: 'டெலிவரி',
    ready: 'ரெடி',
    trySaying: 'இப்படிப் பேசுங்கள்:',
    trySayingExample: '“லட்சுமி அம்மா, 5 சட்டை, ₹50”',
  },
  orders: {
    title: 'ஆர்டர்கள்',
    open: 'நிலுவை',
    due: 'பாக்கி',
    searchPlaceholder: 'பெயர், பிளாட் அல்லது துணி தேடு...',
    all: 'எல்லா',
    pending: 'பாக்கி',
    ready: 'ரெடி',
    delivered: 'முடிந்த',
    noMatchesTitle: 'ஆர்டர்கள் எதுவும் இல்லை',
    noMatchesSub: 'பிளாட் எண் மூலம் தேடவும் அல்லது வடிகட்டியை மாற்றவும்.',
    resetFilters: 'வடிகட்டியை மீட்டமை',
    settled: 'தீர்ந்தது',
    deliver: 'டெலிவரி',
    readyBtn: 'ரெடி',
    routeAudioPrompt: 'இன்றைய ரூட் விவரம் கேட்க வேண்டுமா?',
    playRouteAudio: 'ரூட் ஆடியோ கேள் →',
  },
  customers: {
    title: 'நபர்கள்',
    accounts: 'பேர்',
    due: 'பாக்கி',
    searchPlaceholder: 'பிளாட், பெயர், போன் தேடு...',
    all: 'எல்லா',
    dueFilter: 'பாக்கி',
    apartment: 'பிளாட்',
    frequent: 'அடிக்கடி',
    noPhone: 'போன் இல்லை',
    edit: 'மாற்று',
    add: 'சேர்',
    save: 'சேமி',
    phonePlaceholder: '10 இலக்க எண் எ.கா. 9840123456',
    balance: 'பாக்கி',
    call: 'அழைப்பு',
    whatsapp: 'செய்தி',
    order: 'ஆர்டர்',
    history: 'வரலாறு',
    openHisab: 'கணக்கு திற →',
    received: 'பெற்றது',
    settled: 'தீர்ந்தது',
    overdue: 'தாமதம்',
  },
  hisab: {
    title: 'கணக்கு',
    cash: 'கேஷ்',
    upi: 'UPI',
    csv: 'CSV',
    csvExported: 'கணக்கு CSV கோப்பு ஏற்றுமதி செய்யப்பட்டது.',
    totalPendingBalance: 'மொத்த பாக்கி தொகை',
    overdue: 'தாமதம்',
    collectedToday: 'இன்றைய வசூல்',
    cashVsUpi: 'கேஷ் / UPI',
    all: 'எல்லா',
    pending: 'பாக்கி',
    partial: 'பகுதி',
    settled: 'தீர்ந்த',
    billed: 'பில்',
    paid: 'பெற்றது',
    overdueDays: (days) => `${days} நா. தாமதம்`,
    whatsappUpi: 'வாட்ஸ்அப் UPI',
    markPaid: (methodLabel) => `${methodLabel} பெற்றது`,
    recentPaymentLog: 'சமீபத்திய வரவு பதிவுகள்',
  },
  voice: {
    title: 'குரல் உதவியாளர்',
    listeningIn: (langName, locale) => `${langName} (${locale}) கேட்கிறது`,
    parsingIn: (langName, locale) => `${langName} (${locale}) பிரிக்கிறது…`,
    readyIn: (langName, locale) => `${langName} (${locale}) → தமிழ்`,
    localMode: ' · ஆஃப்லைன்',
    tapToFinish: (langName, locale) => `${langName} (${locale}) · முடிக்கத் தட்டவும்`,
    tapToSpeak: (langName, locale) => `${langName} (${locale}) பேசத் தட்டவும்`,
    emptyTranscript: 'மைக்கைத் தட்டவும் அல்லது மாதிரி கட்டளையைத் தேர்ந்தெடுக்கவும்…',
    normalized: 'சரிபார்க்கப்பட்டது:',
    confirmation: 'உறுதிப்படுத்தல்',
    updatedConfirmation: 'புதுப்பிக்கப்பட்ட உறுதி அட்டை',
    edit: 'மாற்று',
    done: 'முடிந்தது',
    customer: 'வாடிக்கையாளர்',
    selectCustomer: 'வாடிக்கையாளர் தேர்வு',
    selectFlat: 'பிளாட் தேர்வு',
    items: 'துணிகள்',
    method: 'முறை',
    action: 'செயல்',
    selectItemsBelow: 'கீழே துணி சேர்க்கவும்',
    amount: 'தொகை',
    confirmAmount: 'தொகையை உறுதிசெய்',
    due: 'பாக்கி',
    paid: 'பெற்றது',
    received: 'பெற்றது',
    delivery: 'டெலிவரி',
    trySample: 'மாதிரி குரல் கட்டளைகள்',
    missingAmount: '₹ இல்லை',
    streetNoise: 'இரைச்சல்',
    customPlaceholder: 'தமிழ் / ஆங்கிலம் / இந்தியில் தட்டச்சு செய்…',
    run: 'இயக்கு',
    twoTriesReached: '2 முயற்சி முடிந்தது — கீழே தட்டி முடிக்கவும்:',
    quickTapFallback: 'விரைவுத் தேர்வு:',
    tryOfTwo: (n) => `முயற்சி ${n} / 2`,
    quickFiveShirts: '+ 5 சட்டை',
    quickTwoSarees: '+ 2 புடவை',
    quickTodayEvening: 'இன்று மாலை',
    quickTomorrowMorning: 'நாளை காலை',
    cashPaid: 'கேஷ் பெற்றது',
    markUdhar: 'பாக்கி வை',
    pad: 'எண்',
    willSpeak: 'பதில்:',
    completeFields: 'மஞ்சள் கட்டங்களை நிரப்பவும்',
    previewWhatsApp: 'வாட்ஸ்அப் & UPI QR பார்',
    playDailyBriefing: 'தினசரி சுருக்கம் கேள்',
    confirmAndSave: "உறுதி & சேமி (அல்லது 'சரி')",
    respeak: 'மீண்டும் பேசு',
    cancel: 'ரத்து',
    paymentLabel: (methodLabel) => `${methodLabel} வரவு`,
    whatsappUpiQr: 'வாட்ஸ்அப் + UPI QR',
    retry: 'மீண்டும்',
  },
  settings: {
    title: 'அமைப்புகள்',
    geminiConnected: 'Gemini API இணைக்கப்பட்டது',
    geminiLocal: 'API key இல்லை — உள்ளூர் குரல் முறை',
    firestoreStorage: 'Cloud Firestore + localStorage',
    localStorage: 'உள்ளூர் localStorage சேமிப்பு',
    quickSetup: 'விரைவு அமைப்பு',
    businessProfile: 'கடை விவரம்',
    edit: 'மாற்று',
    done: 'முடிந்தது',
    workerName: 'உரிமையாளர் பெயர்',
    businessName: 'கடை பெயர்',
    upiId: 'UPI ஐடி',
    mobileNumber: 'கைபேசி எண்',
    workerAndShop: 'உரிமையாளர் & கடை',
    upiSettlementId: 'UPI ஐடி',
    notSet: 'சேர்க்கவில்லை',
    appAndVoiceLanguage: 'செயலி & குரல் மொழி (EN / தமிழ் / हिंदी)',
    spokenConfirmation: 'குரல் உறுதிப்படுத்தல்',
    spokenConfirmationDesc: 'சேமிப்பு & சுருக்கத்தை சத்தமாகப் படிக்கும் (0.95x)',
    dailyTargetAndRates: 'தினசரி இலக்கு & கட்டணப் பட்டியல்',
    editRates: 'கட்டணம் மாற்று',
    dailyTarget: 'தினசரி இலக்கு',
    perDay: 'நாள்',
    shirts: 'சட்டைகள்',
    pantsKurtas: 'பேண்ட் / குர்தா',
    sarees: 'புடவைகள்',
    suits: 'சூட்கள்',
    demoData: 'மாதிரி தரவு',
    resetDemoData: 'மாதிரி தரவை மீட்டமை',
    clearLocalData: 'உள்ளூர் தரவை அழி',
  },
  quickSetup: {
    title: 'விரைவு அமைப்பு',
    welcome: 'Sol-க்கு வரவேற்கிறோம்',
    subtitle: 'ஆங்கிலம், தமிழ் அல்லது இந்திக்கு எந்நேரமும் மாற்றலாம் — பட்டியல் உடனே மாறும்.',
    instantDemoData: 'உடனடி மாதிரி தரவு',
    noLogin: 'உள்நுழைவு இல்லை',
    instantDemoDesc: '5 வாடிக்கையாளர்கள், 6 ஆர்டர்கள் & 2 பாக்கி கணக்குகளைச் சேர்க்கும்.',
    startWithDemo: 'மாதிரி தரவுடன் தொடங்கு (Murugan Iron Works)',
    workerName: 'உரிமையாளர் பெயர்',
    businessName: 'கடை பெயர்',
    upiIdForSettlements: 'UPI ஐடி',
    appLanguage: 'செயலி & குரல் மொழி',
    dailyTarget: 'தினசரி இலக்கு (₹)',
    saveAndOpen: 'சேமி & Sol திற',
  },
  whatsapp: {
    previewTitle: 'கட்டண நினைவூட்டல் முன்னோட்டம்',
    upiCollectAmount: 'UPI வசூல் தொகை',
    scannableQr: 'BHIM / GPay QR குறியீடு',
    messageHeader: 'வாட்ஸ்அப் செய்தி',
    opensContactPicker: 'தொடர்புப் பட்டியல் திறக்கும்',
    copyMessage: 'செய்தியை நகலெடு',
    copiedText: 'நகலெடுக்கப்பட்டது',
    openWhatsApp: 'வாட்ஸ்அப் திற',
  },
  common: {
    undo: 'மீளமை',
  },
};

const HI_TRANSLATIONS: AppTranslations = {
  tabs: {
    home: 'होम',
    orders: 'ऑर्डर',
    customers: 'ग्राहक',
    hisab: 'हिसाब',
    speak: 'बोलें',
  },
  topBar: {
    languageMenuTitle: 'ऐप और आवाज़ की भाषा',
    settings: 'सेटिंग्स',
    quickSetup: 'त्वरित सेटअप',
  },
  home: {
    collectedToday: 'आज की वसूली:',
    todaysOrders: 'आज के ऑर्डर',
    active: 'सक्रिय',
    completed: 'पूरे हुए',
    pendingHisab: 'बाकी हिसाब',
    nextDeliveries: 'अगली डिलीवरी',
    due: 'बाकी',
    dailyBriefing: 'दैनिक सारांश',
    playBriefing: 'दैनिक सारांश सुनें',
    stopBriefing: 'सारांश रोकें',
    priorityDeliveries: 'प्राथमिकता डिलीवरी',
    viewAll: 'सभी देखें',
    allCompletedTitle: 'आज की सभी डिलीवरी पूरी हो गईं',
    allCompletedSub: 'नया ऑर्डर जोड़ने के लिए नीचे बोलें बटन दबाएं।',
    paid: 'चुकता',
    remind: 'याद दिलाएं',
    deliver: 'डिलीवर',
    ready: 'तैयार',
    trySaying: 'बोलकर देखें:',
    trySayingExample: '“लक्ष्मी अम्मा, 5 शर्ट, ₹50”',
  },
  orders: {
    title: 'ऑर्डर',
    open: 'बाकी',
    due: 'देय',
    searchPlaceholder: 'ग्राहक, फ्लैट या कपड़ा खोजें...',
    all: 'सभी',
    pending: 'बाकी',
    ready: 'तैयार',
    delivered: 'डिलीवर',
    noMatchesTitle: 'कोई ऑर्डर नहीं मिला',
    noMatchesSub: 'फ्लैट नंबर से खोजें या फ़िल्टर हटाएं।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    settled: 'चुकता',
    deliver: 'डिलीवर',
    readyBtn: 'तैयार',
    routeAudioPrompt: 'डिलीवरी रूट सुनना चाहते हैं?',
    playRouteAudio: 'रूट ऑडियो सुनें →',
  },
  customers: {
    title: 'ग्राहक',
    accounts: 'खाते',
    due: 'बाकी',
    searchPlaceholder: 'फ्लैट, नाम या फोन खोजें...',
    all: 'सभी',
    dueFilter: 'बाकी',
    apartment: 'अपार्टमेंट',
    frequent: 'नियमित',
    noPhone: 'फोन नहीं',
    edit: 'बदलें',
    add: 'जोड़ें',
    save: 'सेव',
    phonePlaceholder: '10 अंकों का नंबर जैसे 9840123456',
    balance: 'बाकी राशि',
    call: 'कॉल',
    whatsapp: 'व्हाट्सएप',
    order: 'ऑर्डर',
    history: 'इतिहास',
    openHisab: 'हिसाब खोलें →',
    received: 'प्राप्त',
    settled: 'चुकता',
    overdue: 'बकाया',
  },
  hisab: {
    title: 'हिसाब',
    cash: 'कैश',
    upi: 'UPI',
    csv: 'CSV',
    csvExported: 'हिसाब CSV फ़ाइल डाउनलोड हो गई।',
    totalPendingBalance: 'कुल बाकी हिसाब',
    overdue: 'बकाया',
    collectedToday: 'आज की वसूली',
    cashVsUpi: 'कैश / UPI',
    all: 'सभी',
    pending: 'बाकी',
    partial: 'आंशिक',
    settled: 'चुकता',
    billed: 'बिल',
    paid: 'प्राप्त',
    overdueDays: (days) => `${days} दि. बकाया`,
    whatsappUpi: 'व्हाट्सएप UPI',
    markPaid: (methodLabel) => `${methodLabel} प्राप्त`,
    recentPaymentLog: 'हाल के भुगतान',
  },
  voice: {
    title: 'वॉयस असिस्टेंट',
    listeningIn: (langName, locale) => `${langName} (${locale}) में सुन रहा है`,
    parsingIn: (langName, locale) => `${langName} (${locale}) समझ रहा है…`,
    readyIn: (langName, locale) => `${langName} (${locale}) → हिंदी`,
    localMode: ' · लोकल मोड',
    tapToFinish: (langName, locale) => `${langName} (${locale}) · रोकने के लिए टैप करें`,
    tapToSpeak: (langName, locale) => `${langName} (${locale}) में बोलने को टैप करें`,
    emptyTranscript: 'माइक दबाएं या नीचे से सैंपल चुनें…',
    normalized: 'सुधारा गया:',
    confirmation: 'पुष्टि कार्ड',
    updatedConfirmation: 'अपडेटेड पुष्टि कार्ड',
    edit: 'बदलें',
    done: 'हो गया',
    customer: 'ग्राहक',
    selectCustomer: 'ग्राहक चुनें',
    selectFlat: 'फ्लैट चुनें',
    items: 'कपड़े',
    method: 'माध्यम',
    action: 'कार्रवाई',
    selectItemsBelow: 'नीचे से कपड़े चुनें',
    amount: 'राशि',
    confirmAmount: 'राशि चुनें',
    due: 'बाकी',
    paid: 'चुकता',
    received: 'प्राप्त',
    delivery: 'डिलीवरी',
    trySample: 'सैंपल बोलकर आज़माएं',
    missingAmount: '₹ बाकी',
    streetNoise: 'शोर',
    customPlaceholder: 'टेस्ट के लिए वाक्य लिखें (या "सेव")…',
    run: 'चलाएं',
    twoTriesReached: '2 प्रयास पूरे — नीचे टैप करके पूरा करें:',
    quickTapFallback: 'त्वरित विकल्प:',
    tryOfTwo: (n) => `प्रयास ${n} / 2`,
    quickFiveShirts: '+ 5 शर्ट',
    quickTwoSarees: '+ 2 साड़ी',
    quickTodayEvening: 'आज शाम',
    quickTomorrowMorning: 'कल सुबह',
    cashPaid: 'कैश प्राप्त',
    markUdhar: 'उधार रखें',
    pad: 'पैड',
    willSpeak: 'बोलकर बताएगा:',
    completeFields: 'पीले बॉक्स भरकर सेव करें',
    previewWhatsApp: 'व्हाट्सएप और UPI QR देखें',
    playDailyBriefing: 'दैनिक सारांश सुनें',
    confirmAndSave: "कन्फर्म और सेव (या 'हाँ सेव' बोलें)",
    respeak: 'फिर बोलें',
    cancel: 'रद्द करें',
    paymentLabel: (methodLabel) => `${methodLabel} भुगतान`,
    whatsappUpiQr: 'व्हाट्सएप + UPI QR',
    retry: 'फिर से',
  },
  settings: {
    title: 'सेटिंग्स',
    geminiConnected: 'Gemini API जुड़ा हुआ है',
    geminiLocal: 'API key नहीं है — लोकल वॉयस मोड चालू',
    firestoreStorage: 'Cloud Firestore + localStorage',
    localStorage: 'लोकल localStorage स्टोरेज',
    quickSetup: 'त्वरित सेटअप',
    businessProfile: 'दुकान प्रोफ़ाइल',
    edit: 'बदलें',
    done: 'हो गया',
    workerName: 'मालिक का नाम',
    businessName: 'दुकान का नाम',
    upiId: 'UPI आईडी',
    mobileNumber: 'मोबाइल नंबर',
    workerAndShop: 'मालिक और दुकान',
    upiSettlementId: 'UPI आईडी',
    notSet: 'सेट नहीं',
    appAndVoiceLanguage: 'ऐप और आवाज़ की भाषा (EN / தமிழ் / हिंदी)',
    spokenConfirmation: 'बोलकर पुष्टि',
    spokenConfirmationDesc: 'सेव संदेश और सारांश पढ़कर सुनाएगा (0.95x)',
    dailyTargetAndRates: 'दैनिक लक्ष्य और रेट कार्ड',
    editRates: 'रेट बदलें',
    dailyTarget: 'दैनिक लक्ष्य',
    perDay: 'दिन',
    shirts: 'शर्ट',
    pantsKurtas: 'पैंट / कुर्ता',
    sarees: 'साड़ी',
    suits: 'सूट',
    demoData: 'डेमो डेटा',
    resetDemoData: 'डेमो डेटा रीसेट करें',
    clearLocalData: 'लोकल डेटा साफ़ करें',
  },
  quickSetup: {
    title: 'त्वरित सेटअप',
    welcome: 'Sol में स्वागत है',
    subtitle: 'अंग्रेज़ी, तमिल या हिंदी चुनें — पूरा ऐप और हिसाब तुरंत उस भाषा में दिखेगा।',
    instantDemoData: 'तुरंत डेमो डेटा',
    noLogin: 'लॉगिन नहीं',
    instantDemoDesc: '5 नियमित ग्राहक, 6 ऑर्डर और 2 बकाया खाते तुरंत लोड करें।',
    startWithDemo: 'डेमो डेटा से शुरू करें (Murugan Iron Works)',
    workerName: 'मालिक का नाम',
    businessName: 'दुकान का नाम',
    upiIdForSettlements: 'UPI आईडी',
    appLanguage: 'ऐप और बोलने की भाषा',
    dailyTarget: 'दैनिक लक्ष्य (₹)',
    saveAndOpen: 'सेव करें और Sol खोलें',
  },
  whatsapp: {
    previewTitle: 'भुगतान रिमाइंडर प्रीव्यू',
    upiCollectAmount: 'UPI संग्रह राशि',
    scannableQr: 'BHIM / GPay QR कोड',
    messageHeader: 'व्हाट्सएप संदेश',
    opensContactPicker: 'कॉन्टैक्ट लिस्ट खुलेगी',
    copyMessage: 'संदेश कॉपी करें',
    copiedText: 'कॉपी हो गया',
    openWhatsApp: 'व्हाट्सएप खोलें',
  },
  common: {
    undo: 'वापस लें',
  },
};

const DICTIONARIES: Record<UiLanguageCode, AppTranslations> = {
  'en-IN': EN_TRANSLATIONS,
  'ta-IN': TA_TRANSLATIONS,
  'hi-IN': HI_TRANSLATIONS,
};

export function getTranslations(lang: SpokenLanguageCode | string | undefined): AppTranslations {
  return DICTIONARIES[toUiLanguage(lang)];
}

export function formatLocalizedDate(lang: SpokenLanguageCode | string | undefined): string {
  const uiLang = toUiLanguage(lang);
  try {
    return new Date().toLocaleDateString(uiLang, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }
}

export function translateOrderStatus(
  status: OrderStatus,
  lang: SpokenLanguageCode | string | undefined
): string {
  const uiLang = toUiLanguage(lang);
  if (uiLang === 'en-IN') return status;
  if (uiLang === 'ta-IN') {
    return status === 'delivered' ? 'வழங்கியது' : status === 'ready' ? 'ரெடி' : 'பாக்கி';
  }
  return status === 'delivered' ? 'डिलीवर' : status === 'ready' ? 'तैयार' : 'बाकी';
}

export function translatePaymentMethod(
  method: PaymentMethod,
  lang: SpokenLanguageCode | string | undefined
): string {
  const uiLang = toUiLanguage(lang);
  if (method === 'UPI') return 'UPI';
  if (uiLang === 'ta-IN') return 'கேஷ்';
  if (uiLang === 'hi-IN') return 'कैश';
  return 'Cash';
}

const GARMENT_NAME_MAP: Record<string, { ta: string; hi: string }> = {
  shirt: { ta: 'சட்டை', hi: 'शर्ट' },
  shirts: { ta: 'சட்டைகள்', hi: 'शर्ट' },
  'cotton shirt': { ta: 'காட்டன் சட்டை', hi: 'कॉटन शर्ट' },
  'cotton shirts': { ta: 'காட்டன் சட்டைகள்', hi: 'कॉटन शर्ट' },
  pant: { ta: 'பேண்ட்', hi: 'पैंट' },
  pants: { ta: 'பேண்ட்கள்', hi: 'पैंट' },
  saree: { ta: 'புடவை', hi: 'साड़ी' },
  sarees: { ta: 'புடவைகள்', hi: 'साड़ी' },
  'silk saree': { ta: 'பட்டு புடவை', hi: 'सिल्क साड़ी' },
  'silk sarees': { ta: 'பட்டு புடவைகள்', hi: 'सिल्क साड़ियां' },
  suit: { ta: 'சூட்', hi: 'सूट' },
  suits: { ta: 'சூட்கள்', hi: 'सूट' },
  kurta: { ta: 'குர்தா', hi: 'कुर्ता' },
  kurtas: { ta: 'குர்தாக்கள்', hi: 'कुर्ता' },
  'cotton kurta': { ta: 'காட்டன் குர்தா', hi: 'कॉटन कुर्ता' },
  'cotton kurtas': { ta: 'காட்டன் குர்தாக்கள்', hi: 'कॉटन कुर्ते' },
  curtain: { ta: 'திரைச்சீலை', hi: 'पर्दा' },
  curtains: { ta: 'திரைச்சீலைகள்', hi: 'पर्दे' },
  'heavy curtains': { ta: 'கன திரைச்சீலைகள்', hi: 'भारी पर्दे' },
  veshti: { ta: 'வேஷ்டி', hi: 'धोती' },
  veshtis: { ta: 'வேஷ்டிகள்', hi: 'धोती' },
  churidar: { ta: 'சுடிதார்', hi: 'चूड़ीदार' },
  churidars: { ta: 'சுடிதார்', hi: 'चूड़ीदार' },
  clothes: { ta: 'துணிகள்', hi: 'कपड़े' },
  garments: { ta: 'துணிகள்', hi: 'कपड़े' },
};

export function translateGarmentName(
  name: string,
  lang: SpokenLanguageCode | string | undefined
): string {
  const uiLang = toUiLanguage(lang);
  if (uiLang === 'en-IN') return name;
  const entry = GARMENT_NAME_MAP[name.trim().toLowerCase()];
  if (!entry) return name;
  return uiLang === 'ta-IN' ? entry.ta : entry.hi;
}

export function translateDueTimeLabel(
  label: string,
  lang: SpokenLanguageCode | string | undefined
): string {
  const uiLang = toUiLanguage(lang);
  if (uiLang === 'en-IN' || !label) return label;

  let out = label;
  if (uiLang === 'ta-IN') {
    out = out
      .replace(/\bOverdue\s+(\d+)d\b/gi, '$1 நா. தாமதம்')
      .replace(/\bleft\b/gi, 'பாக்கி')
      .replace(/\bDelivered Today\b/gi, 'இன்று வழங்கியது')
      .replace(/\bDue Today\b/gi, 'இன்று')
      .replace(/\bToday Morning\b/gi, 'இன்று காலை')
      .replace(/\bToday Evening\b/gi, 'இன்று மாலை')
      .replace(/\bTomorrow Morning\b/gi, 'நாளை காலை')
      .replace(/\bTomorrow\b/gi, 'நாளை')
      .replace(/\bToday\b/gi, 'இன்று');
    return out;
  }

  out = out
    .replace(/\bOverdue\s+(\d+)d\b/gi, '$1 दि. बकाया')
    .replace(/\bleft\b/gi, 'बाकी')
    .replace(/\bDelivered Today\b/gi, 'आज डिलीवर')
    .replace(/\bDue Today\b/gi, 'आज')
    .replace(/\bToday Morning\b/gi, 'आज सुबह')
    .replace(/\bToday Evening\b/gi, 'आज शाम')
    .replace(/\bTomorrow Morning\b/gi, 'कल सुबह')
    .replace(/\bTomorrow\b/gi, 'कल')
    .replace(/\bToday\b/gi, 'आज');
  return out;
}
