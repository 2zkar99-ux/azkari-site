// أنواع التنقل المشتركة بين App والمكونات — مصدر واحد، لا تكرار.
export type TabKey = 'adhkar' | 'duas' | 'hadith' | 'tasbeeh' | 'quran' | 'prayer';
export type DhikrType = 'morning' | 'evening' | 'sleep' | 'prayer';

export function initialTab(): TabKey {
  const q = new URLSearchParams(location.search).get('tab');
  return q === 'duas' || q === 'hadith' || q === 'tasbeeh' || q === 'quran' || q === 'prayer' ? q : 'adhkar';
}

export function initialDhikrType(): DhikrType {
  const q = new URLSearchParams(location.search).get('dhikr');
  return q === 'evening' || q === 'sleep' || q === 'prayer' ? q : 'morning';
}
