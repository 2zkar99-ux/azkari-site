import { afterEach, describe, expect, it, vi } from 'vitest';
import { ayahAt, loadTimings, parseTimings, recitationCode, timingOf } from './ayahTiming';

const rows = [
  [0, 0, 5000], // البسملة تُستبعد
  [1, 6000, 12000],
  [2, 12500, 18000],
  [3, 18500, 24000],
];

describe('ayahTiming', () => {
  it('يستخرج كود التلاوة من رابط الخادم', () => {
    expect(recitationCode('https://cdn.mp3quran.net/audio/noreen-siddiq/r1/')).toBe('noreen-siddiq/r1');
    expect(recitationCode('https://server6.mp3quran.net/akdr/')).toBeNull();
  });

  it('يحلّل التوقيتات ويستبعد البسملة والصفوف الفاسدة', () => {
    const t = parseTimings([...rows, ['x'], [4, 30000, 29000]]);
    expect(t.map((x) => x.ayah)).toEqual([1, 2, 3]);
  });

  it('يجد الآية الجارية وبين الآيات تبقى السابقة', () => {
    const t = parseTimings(rows);
    expect(ayahAt(t, 3000)).toBeNull();
    expect(ayahAt(t, 6000)).toBe(1);
    expect(ayahAt(t, 12300)).toBe(1);
    expect(ayahAt(t, 20000)).toBe(3);
    expect(ayahAt(t, 99999)).toBe(3);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('يجلب ملف توقيت السورة وحدها للتلاوات المولّدة', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => rows }));
    vi.stubGlobal('fetch', fetchMock);
    const t = await loadTimings('yasser-mazrouei/r1', 2);
    expect(fetchMock).toHaveBeenCalledWith('/timings/yasser-mazrouei-r1/2.json');
    expect(t.map((x) => x.ayah)).toEqual([1, 2, 3]);
  });

  it('سورة بلا ملف توقيت مولّد ترجع فارغة بلا كسر المؤشر', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => null })));
    await expect(loadTimings('ahmad-masarawi/r2', 1)).resolves.toEqual([]);
  });

  it('يجد توقيت آية محددة', () => {
    expect(timingOf(parseTimings(rows), 2)?.start).toBe(12500);
    expect(timingOf(parseTimings(rows), 9)).toBeUndefined();
  });
});
