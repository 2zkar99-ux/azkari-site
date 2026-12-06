import { useEffect, useState } from 'react';
import { TajweedLegend, loadSurahTajweed, stripTajweed, tajweedNodes, toArabicDigits, type TjAyah } from './tajweed';

type Ayah = { numberInSurah: number; text: string };

// نص آيات السورة: بألوان التجويد (الافتراضي) أو نصاً عادياً
export function AyahsView({ id, ayahs }: { id: number; ayahs: Ayah[] }) {
  const [on, setOn] = useState(() => {
    try { return localStorage.getItem('azkari_tajweed_on') !== '0'; } catch { return true; }
  });
  const [tj, setTj] = useState<TjAyah[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!on) return;
    let alive = true;
    setTj(null);
    setFailed(false);
    loadSurahTajweed(id).then((d) => { if (alive) setTj(d); }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [id, on]);

  function toggle() {
    const next = !on;
    setOn(next);
    try { localStorage.setItem('azkari_tajweed_on', next ? '1' : '0'); } catch { /* التخزين غير متاح */ }
  }

  const list = on ? tj : null;
  // قد تأتي البسملة داخل نص أول آية من الواجهة، فلا نكررها
  const basmalaInText = !!list && id !== 1 && stripTajweed(list[0].text).trim().startsWith('بِسْمِ');
  const showBasmala = id !== 1 && id !== 9 && !basmalaInText;

  return (
    <>
      <div className="tj-toggle">
        <button className={on ? 'active' : ''} onClick={toggle} aria-pressed={on}>
          ألوان التجويد: {on ? 'مفعّلة' : 'معطّلة'}
        </button>
        {on && !tj && !failed && <span>جارٍ تحميل الألوان…</span>}
        {on && failed && <span>تعذّر تحميل الألوان — يُعرض النص العادي.</span>}
      </div>
      {showBasmala && <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>}
      <div className={list ? 'ayahs tj' : 'ayahs'}>
        {list
          ? list.map((a) => (
              <span key={a.numberInSurah} className="ayah">
                {tajweedNodes(a.text)} <span className="ayah-num">﴿{toArabicDigits(a.numberInSurah)}﴾</span>{' '}
              </span>
            ))
          : ayahs.map((a) => (
              <span key={a.numberInSurah} className="ayah">
                {a.text} <span className="ayah-num">﴿{toArabicDigits(a.numberInSurah)}﴾</span>{' '}
              </span>
            ))}
      </div>
      {list && <TajweedLegend />}
    </>
  );
}
