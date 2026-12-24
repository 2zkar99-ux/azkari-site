import { describe, expect, it } from 'vitest';
import { METRICS_KEY, captureUtm, parseMetrics, recordInstall, recordShare, utmKey } from './metrics';

function fakeStore() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    map,
  };
}

describe('parseMetrics', () => {
  it('يرجع للصفر عند الغياب أو التلف', () => {
    const zero = { shares: 0, installs: 0, utm: {} };
    expect(parseMetrics(null)).toEqual(zero);
    expect(parseMetrics('not json')).toEqual(zero);
    expect(parseMetrics('[1]')).toEqual(zero);
    expect(parseMetrics('{"shares":-2,"installs":"x","utm":{"a":0,"b":3}}'))
      .toEqual({ shares: 0, installs: 0, utm: { b: 3 } });
  });
});

describe('counters', () => {
  it('يعدّ المشاركة والتثبيت ويحفظهما', () => {
    const s = fakeStore();
    recordShare(s);
    recordShare(s);
    recordInstall(s);
    expect(parseMetrics(s.map.get(METRICS_KEY) ?? null))
      .toEqual({ shares: 2, installs: 1, utm: {} });
  });
  it('المفتاح ينجو من تنظيف main.tsx اليومي', () => {
    const kl = METRICS_KEY.toLowerCase();
    expect(kl.includes('user')).toBe(true);
  });
});

describe('utm', () => {
  it('يبني مفتاحاً منقّى من المصدر والوسيط والحملة', () => {
    expect(utmKey('?utm_source=Telegram&utm_medium=channel&utm_campaign=ramadan!'))
      .toBe('telegram/channel/ramadan');
    expect(utmKey('?utm_source=bot')).toBe('bot');
    expect(utmKey('?x=1')).toBeNull();
    expect(utmKey('?utm_source=!!!')).toBeNull();
  });
  it('يعدّ المصدر عند الالتقاط', () => {
    const s = fakeStore();
    captureUtm('?utm_source=telegram', s);
    captureUtm('?utm_source=telegram', s);
    expect(captureUtm('?x=1', s)).toBeNull();
    expect(parseMetrics(s.map.get(METRICS_KEY) ?? null).utm).toEqual({ telegram: 2 });
  });
});
