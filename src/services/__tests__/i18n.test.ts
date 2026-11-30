import { describe, expect, it } from 'vitest';
import { generateDailyBriefing } from '../briefingService';
import { SUPPORTED_LANGUAGES, seedDemoData } from '../demoSeed';
import { getTranslations, toUiLanguage, translateGarmentName } from '../i18n';

describe('Sol 3-language UI localization (English / Tamil / Hindi)', () => {
  const demo = seedDemoData();

  it('restricts SUPPORTED_LANGUAGES strictly to English, Tamil, and Hindi', () => {
    expect(SUPPORTED_LANGUAGES.map((l) => l.code)).toEqual(['en-IN', 'ta-IN', 'hi-IN']);
  });

  it('normalizes legacy regional language codes safely to en-IN while keeping ta-IN and hi-IN', () => {
    expect(toUiLanguage('ta-IN')).toBe('ta-IN');
    expect(toUiLanguage('hi-IN')).toBe('hi-IN');
    expect(toUiLanguage('ml-IN')).toBe('en-IN');
    expect(toUiLanguage('te-IN')).toBe('en-IN');
    expect(toUiLanguage('kn-IN')).toBe('en-IN');
    expect(toUiLanguage(undefined)).toBe('en-IN');
  });

  it('returns localized UI labels in Tamil and Hindi across tabs, KPIs, and CTAs', () => {
    const ta = getTranslations('ta-IN');
    expect(ta.tabs.home).toBe('முகப்பு');
    expect(ta.home.todaysOrders).toBe('இன்றைய ஆர்டர்கள்');
    expect(ta.home.playBriefing).toBe('தினசரி சுருக்கம் கேள்');
    expect(ta.hisab.title).toBe('கணக்கு');

    const hi = getTranslations('hi-IN');
    expect(hi.tabs.home).toBe('होम');
    expect(hi.home.todaysOrders).toBe('आज के ऑर्डर');
    expect(hi.home.playBriefing).toBe('दैनिक सारांश सुनें');
    expect(hi.hisab.title).toBe('हिसाब');
  });

  it('localizes Daily Briefing headlineQuote into Tamil and Hindi', () => {
    const taBriefing = generateDailyBriefing(demo.orders, demo.customers, 'ta-IN');
    expect(taBriefing.headlineQuote).toContain('டெலிவரி');
    expect(taBriefing.headlineQuote).toContain('பாக்கி');

    const hiBriefing = generateDailyBriefing(demo.orders, demo.customers, 'hi-IN');
    expect(hiBriefing.headlineQuote).toContain('डिलीवरी');
    expect(hiBriefing.headlineQuote).toContain('हिसाब');
  });

  it('translates garment names cleanly into Tamil and Hindi', () => {
    expect(translateGarmentName('Cotton Shirts', 'ta-IN')).toBe('காட்டன் சட்டைகள்');
    expect(translateGarmentName('Sarees', 'ta-IN')).toBe('புடவைகள்');
    expect(translateGarmentName('Cotton Shirts', 'hi-IN')).toBe('कॉटन शर्ट');
    expect(translateGarmentName('Sarees', 'hi-IN')).toBe('साड़ी');
  });
});
