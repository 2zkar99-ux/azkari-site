import { useMemo, type Dispatch, type SetStateAction } from 'react';
import { SURAH_START_PAGES } from '../MushafPages';
import { Wird } from '../Wird';
import { GroupKhatma } from '../GroupKhatma';
import { PageHero } from '../components/PageHero';
import { SurahPage } from '../components/SurahPage';
import { QURAN_STATS, SURAH_NAMES } from '../lib/quran';

// حالة المصحف تعيش في App كما كانت، فتبقى السورة المفتوحة والبحث عند تبديل التبويبات.
type Props = {
  selectedSurahId: number | null;
  setSelectedSurahId: Dispatch<SetStateAction<number | null>>;
  wirdPage: number | undefined;
  setWirdPage: Dispatch<SetStateAction<number | undefined>>;
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
};

export function QuranSection({ selectedSurahId, setSelectedSurahId, wirdPage, setWirdPage, search, setSearch }: Props) {

  function loadAyahs(surahNumber: number) {
    setSelectedSurahId(surahNumber);
    window.scrollTo({ top: 0 });
  }

  const filteredSurahs = useMemo(() => {
    const q = search.trim();
    const list = Array.from({ length: 114 }, (_, i) => i + 1);
    if (!q) return list;
    return list.filter((id) => SURAH_NAMES[id]?.includes(q) || String(id) === q);
  }, [search]);

  return (
    <main>
      {!selectedSurahId && <PageHero icon="ayat" title="المصحف" sub="وردك اليومي و114 سورة" />}
      <p className="quran-stats">
        الآيات الحقيقية المضمّنة: {QURAN_STATS.total} آية من {QURAN_STATS.totalAyahs}
        {' - '}
        السور الكاملة: {QURAN_STATS.complete} من {QURAN_STATS.totalSurahs}
      </p>
      {QURAN_STATS.verified && <p className="verified">✅ القرآن كامل وموثّق</p>}
      {selectedSurahId ? (
        <SurahPage key={selectedSurahId} id={selectedSurahId} initialPage={wirdPage} onBack={() => { setSelectedSurahId(null); setWirdPage(undefined); }} onNavigate={(id, page) => { setWirdPage(page); loadAyahs(id); }} />
      ) : (
        <>
          <Wird onRead={(page) => { const id = SURAH_START_PAGES.reduce((acc, p, i) => (p <= page ? i + 1 : acc), 1); setWirdPage(page); loadAyahs(id); }} />
          <GroupKhatma />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            className="search"
          />
          <div className="surah-list">
            {filteredSurahs.map((id) => (
              <button key={id} className="surah-item" onClick={() => loadAyahs(id)}>
                <span>{id}</span>
                <span>{SURAH_NAMES[id]}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
