import { useEffect, useState } from 'react';
import { MushafPages } from '../MushafPages';
import QuranAudio from '../QuranAudio';
import { SURAH_NAMES, surahAyahs, type Ayah } from '../lib/quran';

export function SurahPage({ id, onBack, initialPage }: { id: number; onBack: () => void; initialPage?: number }) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [seekAyah, setSeekAyah] = useState<{ ayah: number; nonce: number } | null>(null);

  useEffect(() => {
    setLoading(true);
    setAyahs(surahAyahs(id));
    setLoading(false);
  }, [id]);

  if (loading) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>جارٍ تحميل السورة...</p></div>;
  if (!ayahs.length) return <div className="surah-page"><button onClick={onBack}>← قائمة السور</button><p>السورة غير متوفرة.</p></div>;

  return (
    <div className="surah-page">
      <button onClick={onBack}>← قائمة السور</button>
      <div className="surah-header">
        <h2>{SURAH_NAMES[id] ?? `سورة ${id}`}</h2>
        <span>{ayahs.length} آية</span>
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
        onAyahClick={(ayah) => setSeekAyah({ ayah, nonce: Date.now() })}
      />
    </div>
  );
}
