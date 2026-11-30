import { describe, expect, it } from 'vitest';
import { seedDemoData } from '../demoSeed';
import {
  applyMultiTurnVoiceEdit,
  canCommitVoiceIntent,
  cleanAndNormalizeSpeech,
  isSpokenConfirmPhrase,
  parseLocalVoiceIntent,
  transliterateIndicWordToEnglish,
} from '../localVoiceParser';
import { buildUpiUri, buildWhatsAppReminderUrl } from '../whatsappService';

describe('Sol Local 6-Language Voice Parser, Multi-Turn Edits & CLARIFY Guards', () => {
  const demo = seedDemoData();

  it('cleans phonetic STT errors ("cyan" -> "iron", "shart" -> "shirts") and regional number words', () => {
    const res = cleanAndNormalizeSpeech(
      'Lakshmi Amma Flat 3B anju shart cyan pachaas rupees pending'
    );
    expect(res.cleaned.toLowerCase()).toContain('5');
    expect(res.cleaned.toLowerCase()).toContain('shirts');
    expect(res.cleaned.toLowerCase()).toContain('iron');
    expect(res.cleaned.toLowerCase()).toContain('50');
    expect(res.phoneticFixes.some((f) => f.includes('iron'))).toBe(true);
  });

  it('disambiguates teen vs ten numbers (15 vs 50) and extracts new customer names before flat codes', () => {
    const hi15 = parseLocalVoiceIntent('Ramesh Flat 4C pandra shirts 150 rupees', demo);
    expect(hi15.data.customerName).toBe('Ramesh');
    expect(hi15.data.flat).toBe('Flat 4C');
    expect(hi15.data.items[0].quantity).toBe(15);

    const teOrder = parseLocalVoiceIntent(
      'Ramesh Flat 4C moodu cheera 120 rupaayalu pending',
      demo
    );
    expect(teOrder.data.customerName).toBe('Ramesh');
    expect(teOrder.data.flat).toBe('Flat 4C');
    expect(teOrder.data.items[0].quantity).toBe(3);
    expect(teOrder.data.amount).toBe(120);

    const te50 = parseLocalVoiceIntent('Anitha Teacher moodu cheera yabhai rupaayalu', demo);
    expect(te50.data.items[0].quantity).toBe(3);
    expect(te50.data.amount).toBe(50);

    const kn10 = parseLocalVoiceIntent('Sundaram Brother hattu angai 100 roopayi', demo);
    expect(kn10.data.items[0].quantity).toBe(10);
  });

  it('parses native Tamil script (ta-IN) across Order, Payment, Complete, Briefing, Reminder, Query & Multi-Turn Edit', () => {
    const taOrder = parseLocalVoiceIntent(
      'லட்சுமி அம்மா பிளாட் 3B ஐந்து சட்டை 50 ரூபாய் அயர்ன் நாளைக்கு மாலை',
      demo
    );
    expect(taOrder.intent).toBe('CREATE_ORDER');
    expect(taOrder.data.customerName).toBe('Lakshmi Amma');
    expect(taOrder.data.flat).toBe('Flat 3B');
    expect(taOrder.data.items[0]).toMatchObject({ name: 'Shirts', quantity: 5, service: 'Iron' });
    expect(taOrder.data.amount).toBe(50);
    expect(taOrder.data.dueDate).toBe('tomorrow');
    expect(canCommitVoiceIntent(taOrder)).toBe(true);

    // Multi-garment Tamil order (Saree, Churidar, Veshti) + new customer Ramesh
    const taMultiGarment = parseLocalVoiceIntent(
      'ரமேஷ் பிளாட் 4C இரண்டு புடவை ஒரு சுடிதார் மூன்று வேஷ்டி 150 ரூபாய் இஸ்திரி பாக்கி',
      demo
    );
    expect(taMultiGarment.intent).toBe('CREATE_ORDER');
    expect(taMultiGarment.data.customerName).toBe('Ramesh');
    expect(taMultiGarment.data.flat).toBe('Flat 4C');
    expect(taMultiGarment.data.amount).toBe(150);
    expect(taMultiGarment.data.items.map((i) => i.name)).toEqual(
      expect.arrayContaining(['Sarees', 'Churidar', 'Veshtis'])
    );

    // Tamil multi-turn edit onto staged card
    const taEdited = applyMultiTurnVoiceEdit(
      taOrder,
      'இன்னும் ஒரு சேலை சேர்த்து 90 ரூபாய் ஆக்கு',
      demo
    );
    expect(taEdited).not.toBeNull();
    expect(taEdited!.isMultiTurnUpdate).toBe(true);
    expect(taEdited!.data.items).toHaveLength(2);
    expect(taEdited!.data.amount).toBe(90);

    // Tamil UPI payment
    const taPayment = parseLocalVoiceIntent(
      'டாக்டர் சுரேஷ் இருநூறு ரூபாய் யூபிஐ கொடுத்தாங்க',
      demo
    );
    expect(taPayment.intent).toBe('RECORD_PAYMENT');
    expect(taPayment.data.customerName).toBe('Dr. Suresh Varma');
    expect(taPayment.data.amount).toBe(200);
    expect(taPayment.data.paymentMethod).toBe('UPI');

    // Tamil Cash / பணம் payment
    const taCash = parseLocalVoiceIntent('லட்சுமி அம்மா அம்பது ரூபாய் பணம்', demo);
    expect(taCash.intent).toBe('RECORD_PAYMENT');
    expect(taCash.data.customerName).toBe('Lakshmi Amma');
    expect(taCash.data.amount).toBe(50);

    // Tamil Mark Complete (delivered & ready)
    const taDelivered = parseLocalVoiceIntent('லட்சுமி அம்மா ஆர்டர் முடிஞ்சது', demo);
    expect(taDelivered.intent).toBe('MARK_COMPLETE');
    expect(taDelivered.data.targetOrderStatus).toBe('delivered');

    const taReady = parseLocalVoiceIntent('அனிதா டீச்சர் துணி ரெடி', demo);
    expect(taReady.intent).toBe('MARK_COMPLETE');
    expect(taReady.data.targetOrderStatus).toBe('ready');

    // Tamil Daily Briefing
    expect(parseLocalVoiceIntent('இன்னைக்கு வேலை', demo).intent).toBe('DAILY_BRIEFING');
    expect(parseLocalVoiceIntent('இன்னைக்கு', demo).intent).toBe('DAILY_BRIEFING');

    // Tamil WhatsApp Reminder (with agglutinated -க்கு suffix)
    const taRemind = parseLocalVoiceIntent('அனிதா டீச்சருக்கு வாட்ஸ்அப் ரிமைண்டர் அனுப்பு', demo);
    expect(taRemind.intent).toBe('SEND_REMINDER');
    expect(taRemind.data.customerName).toBe('Anitha Teacher');

    // Tamil Balance Query
    const taQuery = parseLocalVoiceIntent('லட்சுமி அம்மா எவ்வளவு பாக்கி', demo);
    expect(taQuery.intent).toBe('QUERY_BUSINESS');
    expect(taQuery.data.customerName).toBe('Lakshmi Amma');
    expect(taQuery.data.amount).toBe(50);
  });

  it('parses native Devanagari Hindi script (hi-IN) across Order, Payment, Complete, Briefing, Reminder, Query & Multi-Turn Edit', () => {
    const hiOrder = parseLocalVoiceIntent(
      'लक्ष्मी अम्मा फ्लैट 3B पांच शर्ट पचास रुपये इस्त्री कल शाम 6 बजे',
      demo
    );
    expect(hiOrder.intent).toBe('CREATE_ORDER');
    expect(hiOrder.data.customerName).toBe('Lakshmi Amma');
    expect(hiOrder.data.flat).toBe('Flat 3B');
    expect(hiOrder.data.items[0]).toMatchObject({ name: 'Shirts', quantity: 5, service: 'Iron' });
    expect(hiOrder.data.amount).toBe(50);
    expect(hiOrder.data.dueTimeLabel).toBe('Tomorrow, 6:00 PM');

    // Compound Hindi numbers ("एक सौ बीस" = 120) + Kurta/Saree/Pant/Clothes + Ramesh
    const hiCompound = parseLocalVoiceIntent(
      'रमेश फ्लैट 4C दो साड़ी एक पैंट तीन कुर्ता एक सौ बीस रुपये प्रेस',
      demo
    );
    expect(hiCompound.intent).toBe('CREATE_ORDER');
    expect(hiCompound.data.customerName).toBe('Ramesh');
    expect(hiCompound.data.flat).toBe('Flat 4C');
    expect(hiCompound.data.amount).toBe(120);
    expect(hiCompound.data.items.map((i) => i.name)).toEqual(
      expect.arrayContaining(['Sarees', 'Pant', 'Kurtas'])
    );

    const hiClothes = parseLocalVoiceIntent('लक्ष्मी के दस कपड़े सौ रुपये इस्त्री', demo);
    expect(hiClothes.intent).toBe('CREATE_ORDER');
    expect(hiClothes.data.items[0]).toMatchObject({ name: 'Clothes', quantity: 10 });
    expect(hiClothes.data.amount).toBe(100);

    // Hindi multi-turn edit onto staged card
    const hiEdited = applyMultiTurnVoiceEdit(
      hiOrder,
      'एक साड़ी और जोड़ो नब्बे रुपये कर दो',
      demo
    );
    expect(hiEdited).not.toBeNull();
    expect(hiEdited!.isMultiTurnUpdate).toBe(true);
    expect(hiEdited!.data.items).toHaveLength(2);
    expect(hiEdited!.data.amount).toBe(90);

    // Hindi UPI & Cash payments
    const hiUpi = parseLocalVoiceIntent('सुरेश सर ने दो सौ रुपये यूपीआई दिए', demo);
    expect(hiUpi.intent).toBe('RECORD_PAYMENT');
    expect(hiUpi.data.customerName).toBe('Dr. Suresh Varma');
    expect(hiUpi.data.amount).toBe(200);
    expect(hiUpi.data.paymentMethod).toBe('UPI');

    const hiCash = parseLocalVoiceIntent('लक्ष्मी ने पचास रुपये कैश पेमेंट किया', demo);
    expect(hiCash.intent).toBe('RECORD_PAYMENT');
    expect(hiCash.data.customerName).toBe('Lakshmi Amma');
    expect(hiCash.data.amount).toBe(50);
    expect(hiCash.data.paymentMethod).toBe('Cash');

    // Hindi Mark Complete (delivered & ready)
    const hiDone = parseLocalVoiceIntent('लक्ष्मी का आर्डर हो गया', demo);
    expect(hiDone.intent).toBe('MARK_COMPLETE');
    expect(hiDone.data.targetOrderStatus).toBe('delivered');

    const hiReady = parseLocalVoiceIntent('अनीता टीचर का आर्डर तैयार है', demo);
    expect(hiReady.intent).toBe('MARK_COMPLETE');
    expect(hiReady.data.targetOrderStatus).toBe('ready');

    // Hindi Daily Briefing, Reminder & Query
    expect(parseLocalVoiceIntent('आज का काम बताओ', demo).intent).toBe('DAILY_BRIEFING');

    const hiRemind = parseLocalVoiceIntent('अनीता टीचर को व्हाट्सएप रिमाइंडर भेजो', demo);
    expect(hiRemind.intent).toBe('SEND_REMINDER');
    expect(hiRemind.data.customerName).toBe('Anitha Teacher');

    const hiQuery = parseLocalVoiceIntent('सुरेश सर का कितना बाकी है', demo);
    expect(hiQuery.intent).toBe('QUERY_BUSINESS');
    expect(hiQuery.data.customerName).toBe('Dr. Suresh Varma');
    expect(hiQuery.data.amount).toBe(420);
  });

  it('parses Tanglish and Hinglish commands across Create Order, Payment, Daily Briefing & WhatsApp Reminder', () => {
    // Tanglish
    const tanglishOrder = parseLocalVoiceIntent(
      'Lakshmi Amma Flat 3B anju sattai 50 ruba iron naalaiku',
      demo
    );
    expect(tanglishOrder.intent).toBe('CREATE_ORDER');
    expect(tanglishOrder.data.customerName).toBe('Lakshmi Amma');
    expect(tanglishOrder.data.amount).toBe(50);

    const tanglishPay = parseLocalVoiceIntent(
      'Dr Suresh 200 ruba UPI koduthaanga',
      demo
    );
    expect(tanglishPay.intent).toBe('RECORD_PAYMENT');
    expect(tanglishPay.data.amount).toBe(200);
    expect(tanglishPay.data.paymentMethod).toBe('UPI');

    expect(parseLocalVoiceIntent('Inniku velai sollunga', demo).intent).toBe('DAILY_BRIEFING');
    expect(
      parseLocalVoiceIntent('Anitha Teacher ku WhatsApp reminder anuppu', demo).intent
    ).toBe('SEND_REMINDER');

    // Hinglish
    const hinglishOrder = parseLocalVoiceIntent(
      'Ramesh Flat 4C teen saadi 120 rupaye press kal shaam 6 baje',
      demo
    );
    expect(hinglishOrder.intent).toBe('CREATE_ORDER');
    expect(hinglishOrder.data.customerName).toBe('Ramesh');
    expect(hinglishOrder.data.amount).toBe(120);

    const hinglishPay = parseLocalVoiceIntent(
      'Suresh sir ne 200 rupaye UPI diye',
      demo
    );
    expect(hinglishPay.intent).toBe('RECORD_PAYMENT');
    expect(hinglishPay.data.customerName).toBe('Dr. Suresh Varma');
    expect(hinglishPay.data.amount).toBe(200);
    expect(hinglishPay.data.paymentMethod).toBe('UPI');

    expect(parseLocalVoiceIntent('Aaj ka kaam batao', demo).intent).toBe('DAILY_BRIEFING');
    expect(
      parseLocalVoiceIntent('Anitha Teacher ko WhatsApp reminder bhejo', demo).intent
    ).toBe('SEND_REMINDER');

    const userTa = parseLocalVoiceIntent('Lakshmi Amma anju shirt aymbadhu rooba', demo);
    expect(userTa.intent).toBe('CREATE_ORDER');
    expect(userTa.data.customerName).toBe('Lakshmi Amma');
    expect(userTa.data.items[0]).toMatchObject({ name: 'Shirts', quantity: 5 });
    expect(userTa.data.amount).toBe(50);
    expect(canCommitVoiceIntent(userTa)).toBe(true);

    const userHi = parseLocalVoiceIntent('Lakshmi Amma paanch shirt pachaas rupaye', demo);
    expect(userHi.intent).toBe('CREATE_ORDER');
    expect(userHi.data.customerName).toBe('Lakshmi Amma');
    expect(userHi.data.items[0]).toMatchObject({ name: 'Shirts', quantity: 5 });
    expect(userHi.data.amount).toBe(50);
    expect(canCommitVoiceIntent(userHi)).toBe(true);

    // What Chrome typically returns in ta-IN / hi-IN mode (native script, sometimes mixed with digits / ₹)
    expect(parseLocalVoiceIntent('லட்சுமி அம்மா அஞ்சு ஷர்ட் ஐம்பது ரூபா', demo).data.amount).toBe(50);
    expect(parseLocalVoiceIntent('लक्ष्मी अम्मा 5 शर्ट ₹50', demo).data.amount).toBe(50);
    expect(isSpokenConfirmPhrase('Haan save')).toBe(true);
    expect(isSpokenConfirmPhrase('हां सेव')).toBe(true);
  });

  it('parses native Telugu, Malayalam & Kannada scripts and transliterates brand-new Indic customer names into English', () => {
    expect(transliterateIndicWordToEnglish('கார்த்திக்')).toBe('Karthik');
    expect(transliterateIndicWordToEnglish('प्रिया')).toBe('Priya');
    expect(transliterateIndicWordToEnglish('వెంకట్')).toBe('Venkat');
    expect(transliterateIndicWordToEnglish('അരുൺ')).toBe('Arun');
    expect(transliterateIndicWordToEnglish('ಕಿರಣ್')).toBe('Kiran');

    const newTamilCust = parseLocalVoiceIntent(
      'கார்த்திக் பிளாட் 6A நாலு சட்டை நாற்பது ரூபாய் அயர்ன்',
      demo
    );
    expect(newTamilCust.intent).toBe('CREATE_ORDER');
    expect(newTamilCust.data.customerName).toBe('Karthik');
    expect(newTamilCust.data.flat).toBe('Flat 6A');
    expect(newTamilCust.data.amount).toBe(40);

    const teNative = parseLocalVoiceIntent(
      'లక్ష్మి అమ్మ ఫ్లాట్ 3B ఐదు షర్ట్ యాభై రూపాయలు ఇస్త్రీ',
      demo
    );
    expect(teNative.intent).toBe('CREATE_ORDER');
    expect(teNative.data.customerName).toBe('Lakshmi Amma');
    expect(teNative.data.amount).toBe(50);

    const mlNative = parseLocalVoiceIntent(
      'ലക്ഷ്മി അമ്മ ഫ്ലാറ്റ് 3B അഞ്ച് ഷർട്ട് അമ്പത് രൂപ ഇസ്തിരി',
      demo
    );
    expect(mlNative.intent).toBe('CREATE_ORDER');
    expect(mlNative.data.customerName).toBe('Lakshmi Amma');
    expect(mlNative.data.amount).toBe(50);

    const knNative = parseLocalVoiceIntent(
      'ಲಕ್ಷ್ಮಿ ಅಮ್ಮ ಫ್ಲ್ಯಾಟ್ 3B ಐದು ಶರ್ಟ್ ಐವತ್ತು ರೂಪಾಯಿ ಇಸ್ತ್ರಿ',
      demo
    );
    expect(knNative.intent).toBe('CREATE_ORDER');
    expect(knNative.data.customerName).toBe('Lakshmi Amma');
    expect(knNative.data.amount).toBe(50);
  });

  it('distinguishes override ("added a saree, make it 80") vs additive ("add 2 saree 80") updates', () => {
    const overrideEdit = parseLocalVoiceIntent(
      'Actually Lakshmi Amma added a saree, make it 80 rupees',
      demo
    );
    expect(overrideEdit.intent).toBe('UPDATE_ORDER');
    expect(overrideEdit.data.amount).toBe(80);
    expect(overrideEdit.data.amountMode).toBe('override');
    expect(overrideEdit.data.items[0].quantity).toBe(1);
    expect(overrideEdit.data.items[0].name).toBe('Saree');

    const additiveEdit = parseLocalVoiceIntent(
      'Lakshmi Amma Flat 3B add pannunga 2 saree 80 rupees',
      demo
    );
    expect(additiveEdit.intent).toBe('UPDATE_ORDER');
    expect(additiveEdit.data.amount).toBe(80);
    expect(additiveEdit.data.amountMode).toBe('additive');
  });

  it('applies stateful multi-turn spoken edits onto a staged Confirmation Card', () => {
    const staged = parseLocalVoiceIntent(
      'Lakshmi Amma Flat 3B 5 shirts iron 50 rupees pending deliver tomorrow 6 PM',
      demo
    );
    const updated = applyMultiTurnVoiceEdit(
      staged,
      'Actually she added a saree, make it 90 rupees',
      demo
    );

    expect(updated).not.toBeNull();
    expect(updated!.isMultiTurnUpdate).toBe(true);
    expect(updated!.data.items).toHaveLength(2);
    expect(updated!.data.amount).toBe(90);
  });

  it('recognizes hands-free spoken confirmation phrases across all 6 languages & scripts', () => {
    expect(isSpokenConfirmPhrase('Save')).toBe(true);
    expect(isSpokenConfirmPhrase('Confirm order')).toBe(true);
    expect(isSpokenConfirmPhrase('Haan')).toBe(true);
    expect(isSpokenConfirmPhrase('Sari')).toBe(true);
    expect(isSpokenConfirmPhrase('சரி')).toBe(true);
    expect(isSpokenConfirmPhrase('சேவ்')).toBe(true);
    expect(isSpokenConfirmPhrase('சரி சேவ்')).toBe(true);
    expect(isSpokenConfirmPhrase('हाँ')).toBe(true);
    expect(isSpokenConfirmPhrase('सेव')).toBe(true);
    expect(isSpokenConfirmPhrase('सेव करो')).toBe(true);
    expect(isSpokenConfirmPhrase('సరే')).toBe(true);
    expect(isSpokenConfirmPhrase('ശരി')).toBe(true);
    expect(isSpokenConfirmPhrase('ಸರಿ')).toBe(true);
    expect(isSpokenConfirmPhrase('Lakshmi 5 shirts')).toBe(false);
  });

  it('blocks CLARIFY and missing-amount intents from committing until resolved', () => {
    const noisy = parseLocalVoiceIntent(' ', demo);
    expect(noisy.intent).toBe('CLARIFY');
    expect(noisy.spokenReply).toBe('Too much noise, please repeat.');
    expect(canCommitVoiceIntent(noisy)).toBe(false);

    const missingAmt = parseLocalVoiceIntent('Ramesh Flat 4C 3 shirts iron', demo);
    expect(missingAmt.missingFields).toContain('amount');
    expect(canCommitVoiceIntent(missingAmt)).toBe(false);

    const completeOrder = parseLocalVoiceIntent(
      'Lakshmi Amma Flat 3B 5 shirts 50 rupees pending',
      demo
    );
    expect(canCommitVoiceIntent(completeOrder)).toBe(true);
  });

  it('builds polite English WhatsApp click-to-chat URLs with worker UPI ID', () => {
    const upi = buildUpiUri({
      upiId: 'murugan@okaxis',
      businessName: 'Murugan Iron Works',
      amount: 420,
    });
    expect(upi).toContain('upi://pay?pa=murugan%40okaxis');
    expect(upi).toContain('am=420.00');

    const wa = buildWhatsAppReminderUrl({
      customerName: 'Dr. Suresh Varma',
      phone: '9840234567',
      flat: 'Flat 5A',
      pendingAmount: 420,
      profile: demo.profile,
    });
    expect(wa.startsWith('https://wa.me/919840234567?text=')).toBe(true);
  });
});
