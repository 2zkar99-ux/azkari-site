import { describe, expect, it } from 'vitest';
import authModal from '../auth/AuthModal.tsx?raw';
import pulses from '../components/PulsesSettings.tsx?raw';
import quranSection from '../sections/QuranSection.tsx?raw';
import prayerTimes from '../PrayerTimes.tsx?raw';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('accessibility contrast tokens', () => {
  it('keeps filled emerald and small gold text at WCAG AA contrast', () => {
    expect(contrast('#ffffff', '#0d6b54')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#05231a', '#33b98b')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#85620f', '#fff4c9')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#e9c45a', '#3a3319')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('accessible names and dialog focus', () => {
  it('names the main pulse switch, surah search and city selector', () => {
    expect(pulses).toContain('aria-label="الإشعار الذكي الثابت"');
    expect(quranSection).toContain('aria-label="ابحث في السور"');
    expect(prayerTimes).toContain('aria-label="اختر المدينة"');
  });

  it('traps Tab inside the auth dialog and restores focus', () => {
    expect(authModal).toContain("e.key !== 'Tab'");
    expect(authModal).toContain('previouslyFocusedRef.current?.focus()');
    expect(authModal).toContain('aria-labelledby="auth-title"');
  });
});
