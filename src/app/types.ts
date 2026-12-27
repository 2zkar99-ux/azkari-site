// أنواع التنقل المشتركة بين App والمكونات — مصدر واحد، لا تكرار.
import { parseKhatmaCode } from '../lib/khatma';

export type TabKey = 'adhkar' | 'duas' | 'hadith' | 'tasbeeh' | 'quran' | 'prayer';
export type DhikrType = 'morning' | 'evening' | 'sleep' | 'prayer';

export function initialTab(): TabKey {
  const params = new URLSearchParams(location.search);
  // رابط دعوة الختمة الجماعية يفتح المصحف مباشرة ولو بلا tab.
  // parseKhatmaCode يقبل الرمز الجديد 16 خانة والقديم 8 خانات.
  if (parseKhatmaCode(location.search)) return 'quran';
  const q = params.get('tab');
  return q === 'duas' || q === 'hadith' || q === 'tasbeeh' || q === 'quran' || q === 'prayer' ? q : 'adhkar';
}

export function initialDhikrType(): DhikrType {
  const q = new URLSearchParams(location.search).get('dhikr');
  return q === 'evening' || q === 'sleep' || q === 'prayer' ? q : 'morning';
}
