import { useEffect, useRef, useState } from 'react';
import { MushafPages, SURAH_START_PAGES } from '../MushafPages';
import QuranAudio from '../QuranAudio';
import { SURAH_NAMES, surahAyahs, type Ayah } from '../lib/quran';

export function SurahPage({ id, onBack, onNavigate, initialPage }: { id: number; onBack: () => void; onNavigate: (id: number, page?: number) => void; initialPage?: number }) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [seekAyah, setSeekAyah] = useState<{ ayah: number; nonce: number } | null>(null);
  const [full, setFull] = useState(false);
  const [fallback, setFallback] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // التكبير يشمل صفحة المصحف وأزرار الصوت فقط؛ بقية العناصر تُخفى بـ CSS في وضع ملء الشاشة
  async function toggleFull() {
    const el = root.current;
    if (!el) return;
    if (full) {
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch { /* الخروج اليدوي متاح */ } }
      setFallback(false); setFull(false);
      return;
    }
    try {
      if (!el.requestFullscreen) throw new Error('unsupported');
      await el.requestFullscreen();
      setFull(true);
    } catch {
      setFallback(true); setFull(true);
    }
  }

  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement && !fallback) setFull(false); };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [fallback]);

  useEffect(() => {
    if (!fallback) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFallback(false); setFull(false); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [fallback]);

  useEffect(() => {
    setLoading(true);
    setAyahs(surahAyahs(id));
    setLoading(false);
  }, [id]);

  if (loading) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>جارٍ تحميل السورة...</p></div>;
  if (!ayahs.length) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>السورة غير متوفرة.</p></div>;

  return (
    <div ref={root} className={`surah-page${fallback ? ' full-fallback' : ''}`}>
      <button onClick={onBack}>← قائمة السور</button>
      <div className="surah-header">
        <button type="button" className="surah-nav-btn" disabled={id <= 1} onClick={() => onNavigate(id - 1)} aria-label="السورة السابقة">› {SURAH_NAMES[id - 1] ?? 'السابقة'}</button>
        <div className="surah-title">
          <h2>{SURAH_NAMES[id] ?? `سورة ${id}`}</h2>
          <span>{ayahs.length} آية</span>
        </div>
        <button type="button" className="surah-nav-btn" disabled={id >= 114} onClick={() => onNavigate(id + 1)} aria-label="السورة التالية">{SURAH_NAMES[id + 1] ?? 'التالية'} ‹</button>
      </div>
      <QuranAudio
        surahId={id}
        ayahCount={ayahs.length}
        onAyahChange={setCurrentAyah}
        seekAyah={seekAyah}
      />
      <MushafPages
        id={id}
        initialPage={initialPage}
        currentAyah={currentAyah}
        full={full}
        onToggleFull={toggleFull}
        onAyahClick={(ayah) => setSeekAyah({ ayah, nonce: Date.now() })}
        onNextSurah={id < 114 ? () => onNavigate(id + 1) : undefined}
        onPrevSurah={id > 1 ? () => onNavigate(id - 1, SURAH_START_PAGES[id - 1]) : undefined}
        nextSurahName={SURAH_NAMES[id + 1]}
        prevSurahName={SURAH_NAMES[id - 1]}
      />
    </div>
  );
}
