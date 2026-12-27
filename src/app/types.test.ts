import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialTab } from './types';

describe('initialTab', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('يفتح المصحف برابط ختمة جديد 16 خانة ولو بلا tab', () => {
    vi.stubGlobal('location', { search: '?khatma=ab12cd34ef56ab78' });
    expect(initialTab()).toBe('quran');
  });

  it('يفتح المصحف برابط ختمة قديم 8 خانات', () => {
    vi.stubGlobal('location', { search: '?khatma=ab12cd34' });
    expect(initialTab()).toBe('quran');
  });

  it('لا يفتح المصحف برمز ختمة غير صالح', () => {
    vi.stubGlobal('location', { search: '?khatma=abc' });
    expect(initialTab()).toBe('adhkar');
  });
});
