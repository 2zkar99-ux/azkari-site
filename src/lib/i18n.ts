// تبديل لغة الواجهة (عربي/English) لأهم عناصر الواجهة فقط:
// الترويسة والتنقل وأزرار قسم الأذكار. نصوص الأذكار والمصحف تبقى عربية كما هي،
// فهذه ليست ترجمة كاملة للموقع.
export type Lang = 'ar' | 'en';

const PRAYER_EN: Record<string, string> = {
  'الفجر': 'Fajr', 'الشروق': 'Sunrise', 'الظهر': 'Dhuhr',
  'العصر': 'Asr', 'المغرب': 'Maghrib', 'العشاء': 'Isha',
};
export const prayerName = (name: string, lang: Lang) => (lang === 'en' ? PRAYER_EN[name] ?? name : name);

export const STR = {
  ar: {
    brandSub: 'أذكار وأدعية',
    nextPrayer: (name: string, time: string) => `الدوادمي — الصلاة القادمة: ${name} ${time}`,
    remainingTo: (name: string) => `المتبقي على ${name}:`,
    login: 'دخول', account: 'حسابي',
    lightMode: 'الوضع الفاتح', darkMode: 'الوضع المظلم',
    langBtn: 'EN', langAria: 'Switch to English',
    nav: { adhkar: 'أذكار', duas: 'أدعية', hadith: 'أحاديث', tasbeeh: 'سبحة', quran: 'مصحف', prayer: 'صلاة' },
    tabs: { adhkar: 'الأذكار', duas: 'الأدعية', hadith: 'الأحاديث', tasbeeh: 'التسبيح', quran: 'المصحف', prayer: 'الصلاة' },
    navAria: 'التنقل الرئيسي',
    footer: 'أذكاري — الدوادمي',
    loading: 'جارٍ التحميل…',
    pulses: 'نبضات اليوم', pulsesOn: '· مفعّلة',
    hero: { morning: 'أذكار الصباح', evening: 'أذكار المساء', sleep: 'أذكار النوم', prayer: 'أذكار الصلاة' },
    heroSub: 'حصن المسلم اليومي',
    reminders: 'تفعيل تذكيرات الأذكار',
    remindersDesc: 'تذكير بأذكار الصباح بعد الفجر بـ30 دقيقة، وبأذكار المساء بعد العصر بـ30 دقيقة. تعمل التذكيرات والموقع مفتوح في المتصفح فقط.',
    progress: (done: number, total: number) => `تقدمك اليوم — ${done} من ${total}`,
    fontSize: 'حجم الخط أ', fontAria: 'تكبير خط الأذكار', resetAll: 'إعادة الكل',
    remaining: 'المتبقي', done: '✓ اكتمل',
    tasbeeh: 'سبّح', reset: 'إعادة', share: 'مشاركة', image: 'صورة',
    stopAudio: 'إيقاف الصوت', listen: 'استمع للذكر',
  },
  en: {
    brandSub: 'Adhkar & Duas',
    nextPrayer: (name: string, time: string) => `Dawadmi — Next prayer: ${name} ${time}`,
    remainingTo: (name: string) => `Time to ${name}:`,
    login: 'Sign in', account: 'My account',
    lightMode: 'Light mode', darkMode: 'Dark mode',
    langBtn: 'عربي', langAria: 'التبديل إلى العربية',
    nav: { adhkar: 'Adhkar', duas: 'Duas', hadith: 'Hadith', tasbeeh: 'Tasbeeh', quran: 'Quran', prayer: 'Prayer' },
    tabs: { adhkar: 'Adhkar', duas: 'Duas', hadith: 'Hadith', tasbeeh: 'Tasbeeh', quran: 'Quran', prayer: 'Prayer' },
    navAria: 'Main navigation',
    footer: 'Azkari — Dawadmi',
    loading: 'Loading…',
    pulses: "Today's pulses", pulsesOn: '· On',
    hero: { morning: 'Morning Adhkar', evening: 'Evening Adhkar', sleep: 'Sleep Adhkar', prayer: 'Prayer Adhkar' },
    heroSub: 'Hisnul Muslim — daily fortress',
    reminders: 'Enable adhkar reminders',
    remindersDesc: 'Morning adhkar reminder 30 minutes after Fajr, evening adhkar 30 minutes after Asr. Reminders work only while the site is open in the browser.',
    progress: (done: number, total: number) => `Today's progress — ${done} of ${total}`,
    fontSize: 'Font A', fontAria: 'Enlarge adhkar font', resetAll: 'Reset all',
    remaining: 'Remaining', done: '✓ Done',
    tasbeeh: 'Count', reset: 'Reset', share: 'Share', image: 'Image',
    stopAudio: 'Stop audio', listen: 'Listen to dhikr',
  },
} as const;

export type Strings = (typeof STR)['ar'];
