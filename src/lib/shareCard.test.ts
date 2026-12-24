import { describe, expect, it } from 'vitest';
import { CARD_H, CARD_W, LINE_HEIGHT, layoutCard, wrapLines } from './shareCard';

// قياس وهمي: عرض كل حرف = نصف حجم الخط
const measure = (t: string, size: number) => t.length * size * 0.5;

describe('wrapLines', () => {
  it('يقسم النص الطويل إلى أسطر ضمن العرض', () => {
    const lines = wrapLines('سبحان الله وبحمده سبحان الله العظيم', 200, 40, measure);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(measure(line, 40)).toBeLessThanOrEqual(200);
    expect(lines.join(' ')).toBe('سبحان الله وبحمده سبحان الله العظيم');
  });
  it('يحترم فواصل الأسطر ويتجاهل الفارغة', () => {
    expect(wrapLines('الأول\n\nالثاني', 1000, 40, measure)).toEqual(['الأول', 'الثاني']);
  });
});

describe('layoutCard', () => {
  it('النص القصير يأخذ أكبر حجم خط', () => {
    const { fontSize, lines } = layoutCard('سبحان الله', measure);
    expect(fontSize).toBe(54);
    expect(lines).toEqual(['سبحان الله']);
  });
  it('النص الطويل يصغر خطه وتبقى أسطره داخل منطقة البطاقة', () => {
    const long = 'اللهم إني أسألك من الخير كله عاجله وآجله ما علمت منه وما لم أعلم '.repeat(4).trim();
    const { fontSize, lines } = layoutCard(long, measure);
    expect(fontSize).toBeLessThan(54);
    expect(lines.length * fontSize * LINE_HEIGHT).toBeLessThanOrEqual(1120 - 430);
  });
  it('أبعاد البطاقة ثابتة 1080×1350', () => {
    expect([CARD_W, CARD_H]).toEqual([1080, 1350]);
  });
});
