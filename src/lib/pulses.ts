// نبضات اليوم — منطق نقي: إعدادات، ساعات هدوء، محتوى، تقدم يومي.
export type PulseType = 'adhkar' | 'verses' | 'facts' | 'salawat';
export type PulseSettings = {
  enabled: boolean;
  intervalMinutes: 15 | 30 | 60 | 120;
  quietStart: string; // "23:00"
  quietEnd: string; // "06:00"
  types: Record<PulseType, boolean>;
};
export const PULSE_TYPES: { key: PulseType; label: string; desc: string; count: number }[] = [
  { key: 'adhkar', label: 'أذكار الصباح والمساء', desc: 'تُرسل في أوقات الصباح والمساء', count: 8 },
  { key: 'verses', label: 'آيات الطمأنينة والطاقة الإيجابية', desc: 'آيات قصيرة مريحة وسط اليوم', count: 8 },
  { key: 'facts', label: 'ومضات دينية (هل تعلم؟)', desc: 'معلومات حياتية مبسطة وعملية', count: 10 },
  { key: 'salawat', label: 'الصلاة على النبي ﷺ', desc: 'تذكير خفيف خاصة يوم الجمعة', count: 3 },
];
export const DEFAULT_PULSES: PulseSettings = {
  enabled: false, intervalMinutes: 15, quietStart: '23:00', quietEnd: '06:00',
  types: { adhkar: true, verses: true, facts: true, salawat: true },
};
export function parsePulses(raw: string | null): PulseSettings {
  try {
    const p = JSON.parse(raw || '{}');
    const s = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const interval = [15, 30, 60, 120].includes(s.intervalMinutes) ? s.intervalMinutes : 15;
    const time = (v: unknown, d: string) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : d);
    const types = { ...DEFAULT_PULSES.types };
    if (s.types && typeof s.types === 'object') for (const t of PULSE_TYPES) if (typeof s.types[t.key] === 'boolean') types[t.key] = s.types[t.key];
    return { enabled: s.enabled === true, intervalMinutes: interval, quietStart: time(s.quietStart, '23:00'), quietEnd: time(s.quietEnd, '06:00'), types };
  } catch { return { ...DEFAULT_PULSES, types: { ...DEFAULT_PULSES.types } }; }
}
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
// ساعات الهدوء قد تعبر منتصف الليل (23:00–06:00)
export function inQuietHours(nowMin: number, start: string, end: string): boolean {
  const s = toMin(start), e = toMin(end);
  return s <= e ? nowMin >= s && nowMin < e : nowMin >= s || nowMin < e;
}
export const dailyTarget = (s: PulseSettings) =>
  PULSE_TYPES.filter((t) => s.types[t.key]).reduce((n, t) => n + t.count, 0);
export const progressPct = (read: number, target: number) =>
  target <= 0 ? 0 : Math.min(100, Math.round((read / target) * 100));

export const PULSE_CONTENT: Record<PulseType, string[]> = {
  adhkar: ['سبحان الله وبحمده', 'لا إله إلا الله وحده لا شريك له', 'أستغفر الله العظيم وأتوب إليه', 'اللهم بك أصبحنا وبك أمسينا', 'حسبي الله لا إله إلا هو عليه توكلت', 'رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً', 'يا حي يا قيوم برحمتك أستغيث', 'اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً'],
  verses: ['﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾', '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾', '﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾', '﴿فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾', '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾', '﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾', '﴿وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ﴾', '﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾'],
  facts: ['هل تعلم؟ كلمة «السلام عليكم» تحية أهل الجنة.', 'هل تعلم؟ أول ما يُحاسب عليه العبد يوم القيامة الصلاة.', 'هل تعلم؟ سورة الإخلاص تعدل ثلث القرآن.', 'هل تعلم؟ الدعاء بين الأذان والإقامة لا يُرد.', 'هل تعلم؟ من قال سبحان الله وبحمده مئة مرة حُطت خطاياه وإن كانت مثل زبد البحر.', 'هل تعلم؟ آية الكرسي أعظم آية في كتاب الله.', 'هل تعلم؟ الصدقة تطفئ الخطيئة كما يطفئ الماء النار.', 'هل تعلم؟ أحب الأعمال إلى الله أدومها وإن قل.', 'هل تعلم؟ من صلى البردين دخل الجنة.', 'هل تعلم؟ كلمتان خفيفتان على اللسان ثقيلتان في الميزان: سبحان الله وبحمده، سبحان الله العظيم.'],
  salawat: ['اللهم صلِّ وسلم على نبينا محمد ﷺ', 'اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم', 'من صلى عليّ صلاة صلى الله عليه بها عشراً ﷺ'],
};
// اختيار حتمي حسب اليوم ورقم النبضة — نفس النتيجة على الجهاز والخادم
export function pickPulse(types: Record<PulseType, boolean>, daySeed: number, index: number, isFriday: boolean): { type: PulseType; text: string } | null {
  const enabled = PULSE_TYPES.map((t) => t.key).filter((k) => types[k] && (k !== 'salawat' || isFriday || index % 4 === 3));
  if (!enabled.length) return null;
  const type = enabled[(daySeed + index) % enabled.length];
  const pool = PULSE_CONTENT[type];
  return { type, text: pool[(daySeed * 7 + index) % pool.length] };
}
// عند «denied» لا يعرض المتصفح نافذة إذن أبداً، فالرسالة يجب أن ترشد للإعدادات يدوياً
export function permissionMessage(perm: NotificationPermission | 'unsupported'): string {
  if (perm === 'granted') return '';
  if (perm === 'denied') return 'الإشعارات محظورة من المتصفح، ولن تظهر نافذة طلب إذن. اضغط أيقونة القفل أو إعدادات الموقع بجانب رابط أذكاري ← الإشعارات ← سماح، ثم ارجع واضغط الزر مرة أخرى.';
  if (perm === 'unsupported') return 'هذا المتصفح لا يدعم الإشعارات — ثبّت أذكاري كتطبيق أو جرّب متصفحاً آخر.';
  return 'لم يتم السماح بالإشعارات بعد — اضغط «سماح» في نافذة المتصفح عند ظهورها، ثم جرّب مرة أخرى.';
}
export const urlBase64ToUint8Array = (b64: string) => {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};
