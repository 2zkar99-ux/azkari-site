import { useMemo, type Dispatch, type SetStateAction } from 'react';
import { SURAH_START_PAGES } from '../MushafPages';
import { Wird } from '../Wird';
import { GroupKhatma } from '../GroupKhatma';
import { PageHero } from '../components/PageHero';
import { SurahPage } from '../components/SurahPage';
import { SURAH_NAMES } from '../lib/quran';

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
      {!selectedSurahId && <PageHero icon="ayat" title="المصحف" />}
      {selectedSurahId ? (
        <SurahPage key={selectedSurahId} id={selectedSurahId} initialPage={wirdPage} onNavigate={(id, page) => { setWirdPage(page); loadAyahs(id); }} />
      ) : (
        <>
          <Wird onRead={(page) => { const id = SURAH_START_PAGES.reduce((acc, p, i) => (p <= page ? i + 1 : acc), 1); setWirdPage(page); loadAyahs(id); }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            aria-label="ابحث في السور"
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
          {!filteredSurahs.length && (
            <div className="surah-empty" role="status">
              <p>لا توجد سورة بهذا الاسم — جرّب اسماً آخر</p>
              <button type="button" onClick={() => setSearch('')}>مسح البحث</button>
            </div>
          )}
          <GroupKhatma />
        </>
      )}
    </main>
  );
}
