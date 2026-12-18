import { describe, expect, it } from 'vitest';
import { dailyTarget, DEFAULT_PULSES, inQuietHours, parsePulses, permissionMessage, pickPulse, progressPct } from './pulses';

describe('pulses', () => {
  it('parses defaults and rejects bad values', () => {
    expect(parsePulses(null)).toEqual(DEFAULT_PULSES);
    expect(parsePulses('null').intervalMinutes).toBe(15);
    expect(parsePulses('{"intervalMinutes":999,"quietStart":"x"}').quietStart).toBe('23:00');
    expect(parsePulses('{"enabled":true,"intervalMinutes":60}').intervalMinutes).toBe(60);
  });
  it('quiet hours wrap midnight', () => {
    expect(inQuietHours(23 * 60 + 30, '23:00', '06:00')).toBe(true);
    expect(inQuietHours(5 * 60, '23:00', '06:00')).toBe(true);
    expect(inQuietHours(12 * 60, '23:00', '06:00')).toBe(false);
    expect(inQuietHours(6 * 60, '23:00', '06:00')).toBe(false);
  });
  it('target and progress', () => {
    expect(dailyTarget(DEFAULT_PULSES)).toBe(29);
    expect(progressPct(4, 8)).toBe(50);
    expect(progressPct(99, 8)).toBe(100);
    expect(progressPct(1, 0)).toBe(0);
  });
  it('permission message guides when blocked, silent when granted', () => {
    expect(permissionMessage('granted')).toBe('');
    // المحظور لا تظهر له نافذة إذن، فالرسالة ترشد لإعدادات الموقع يدوياً
    expect(permissionMessage('denied')).toContain('محظورة');
    expect(permissionMessage('denied')).toContain('سماح');
    expect(permissionMessage('default')).toContain('سماح');
    expect(permissionMessage('unsupported')).toContain('لا يدعم');
  });
  it('pick respects enabled types', () => {
    const only = { adhkar: false, verses: true, facts: false, salawat: false };
    expect(pickPulse(only, 3, 0, false)?.type).toBe('verses');
    expect(pickPulse({ adhkar: false, verses: false, facts: false, salawat: false }, 3, 0, true)).toBeNull();
  });
});
