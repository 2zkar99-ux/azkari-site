import { describe, expect, it } from 'vitest';
import { authCallbackError, cleanAuthCallbackUrl } from './authCallback';

describe('authCallbackError', () => {
  it('يقرأ خطأ OAuth من hash', () => {
    const url = new URL('https://azkari.example/?tab=quran#error=access_denied&error_description=denied');
    expect(authCallbackError(url)).toBe('access_denied');
  });

  it('يقرأ خطأ OAuth من query', () => {
    const url = new URL('https://azkari.example/?error_description=provider%20is%20not%20enabled');
    expect(authCallbackError(url)).toBe('provider is not enabled');
  });

  it('لا خطأ في رابط عادي أو رابط كود PKCE', () => {
    expect(authCallbackError(new URL('https://azkari.example/?tab=quran'))).toBeNull();
    expect(authCallbackError(new URL('https://azkari.example/?code=abc'))).toBeNull();
  });
});

describe('cleanAuthCallbackUrl', () => {
  it('يحذف معاملات الخطأ ويحفظ حالة الصفحة', () => {
    const url = new URL('https://azkari.example/?tab=quran&khatma=ABC123#error=access_denied&error_description=denied');
    expect(cleanAuthCallbackUrl(url)).toBe('/?tab=quran&khatma=ABC123');
  });

  it('يحذف خطأ query ويحفظ بقية المعاملات', () => {
    const url = new URL('https://azkari.example/?error=server_error&tab=adhkar');
    expect(cleanAuthCallbackUrl(url)).toBe('/?tab=adhkar');
  });

  it('لا يمس رابطاً بلا خطأ', () => {
    const url = new URL('https://azkari.example/?tab=prayer');
    expect(cleanAuthCallbackUrl(url)).toBe('/?tab=prayer');
  });
});
