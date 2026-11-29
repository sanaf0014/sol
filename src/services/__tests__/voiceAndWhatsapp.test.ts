import { describe, expect, it } from 'vitest';
import { seedDemoData } from '../demoSeed';
import {
  applyMultiTurnVoiceEdit,
  canCommitVoiceIntent,
  cleanAndNormalizeSpeech,
  isSpokenConfirmPhrase,
  parseLocalVoiceIntent,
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

  it('disambiguates teen vs ten numbers (15 vs 50) across Indian languages', () => {
    const hi15 = parseLocalVoiceIntent('Ramesh Flat 4C pandra shirts 150 rupees', demo);
    expect(hi15.data.items[0].quantity).toBe(15);

    const te50 = parseLocalVoiceIntent('Anitha Teacher moodu cheera yabhai rupaayalu', demo);
    expect(te50.data.items[0].quantity).toBe(3);
    expect(te50.data.amount).toBe(50);

    const kn10 = parseLocalVoiceIntent('Sundaram Brother hattu angai 100 roopayi', demo);
    expect(kn10.data.items[0].quantity).toBe(10);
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

  it('recognizes hands-free spoken confirmation phrases across languages', () => {
    expect(isSpokenConfirmPhrase('Save')).toBe(true);
    expect(isSpokenConfirmPhrase('Confirm order')).toBe(true);
    expect(isSpokenConfirmPhrase('Haan')).toBe(true);
    expect(isSpokenConfirmPhrase('Sari')).toBe(true);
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
