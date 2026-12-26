import { useEffect, useRef, useState } from 'react';
import { MushafPages, SURAH_START_PAGES } from '../MushafPages';
import QuranAudio from '../QuranAudio';
import { SURAH_NAMES, surahAyahs, type Ayah } from '../lib/quran';

// قائمة السور منسدلة في نفس الصفحة: تضغطها تطلع السور الـ114 للاختيار دون رجوع لصفحة سابقة
function SurahDropdown({ id, onNavigate }: { id: number; onNavigate: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); window.removeEventListener('keydown', onKey); };
  }, [open ]);
  const list = Array.from({ length: 114 }, (_, i) => i + 1)
    .filter((n) => !q.trim() || SURAH_NAMES[n]?.includes(q.trim()) || String(n) === q.trim());
  return (
    <div className="surah-dropdown" ref={box}>
      <button type="button" className="surah-dropdown-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>قائمة السور</span>
        <span className="surah-dropdown-current">{id}. {SURAH_NAMES[id]}</span>
        <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="surah-dropdown-panel">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم السورة أو رقمها..." aria-label="ابحث في السور" />
          <div className="surah-dropdown-grid">
            {list.map((n) => (
              <button key={n} type="button" className={n === id ? 'active' : ''} aria-current={n === id || undefined}
                onClick={() => { setOpen(false); setQ(''); if (n !== id) onNavigate(n); }}>
                <span>{n}</span><span>{SURAH_NAMES[n]}</span>
              </button>
            ))}
            {!list.length && <p className="surah-dropdown-empty">لا توجد سورة بهذا الاسم.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function SurahPage({ id, onNavigate, initialPage }: { id: number; onNavigate: (id: number, page?: number) => void; initialPage?: number }) {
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

  if (loading) return <div className="surah-page"><SurahDropdown id={id} onNavigate={onNavigate} /><p>جارٍ تحميل السورة...</p></div>;
  if (!ayahs.length) return <div className="surah-page"><SurahDropdown id={id} onNavigate={onNavigate} /><p>السورة غير متوفرة.</p></div>;

  return (
    <div ref={root} className={`surah-page${fallback ? ' full-fallback' : ''}`}>
      <SurahDropdown id={id} onNavigate={onNavigate} />
      <div className="surah-header">
        <div className="surah-title">
          <h2>{SURAH_NAMES[id] ?? `سورة ${id}`}</h2>
          <span>{ayahs.length} آية</span>
        </div>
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
      />
    </div>
  );
}
