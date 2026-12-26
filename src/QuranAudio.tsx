import { useEffect, useMemo, useState } from 'react';

type Moshaf = {
  id: number;
  name: string;
  server: string;
  surah_list?: string;
  suras?: string;
};

type Reciter = {
  id: number;
  name: string;
  moshaf: Moshaf[];
};

type ReadOption = {
  key: string;
  reciterId: number;
  reciter: string;
  moshaf: string;
  server: string;
  surahs: number[];
};

// Sudanese reciters first, in this order; all other reciters follow unchanged.
const SUDANESE_IDS = [138, 13, 211, 115];

export default function QuranAudio({ surahId }: { surahId: number }) {
  const [reads, setReads] = useState<ReadOption[]>([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [repeat, setRepeat] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        const response = await fetch(
          'https://www.mp3quran.net/api/v3/reciters?language=ar'
        );
        if (!response.ok) throw new Error('تعذر الاتصال بمكتبة القراء');

        const json = await response.json();
        const options: ReadOption[] = [];

        (json.reciters as Reciter[]).forEach((reciter) => {
          (reciter.moshaf || []).forEach((moshaf) => {
            if (!moshaf.server) return;

            const list = moshaf.surah_list || moshaf.suras || '';
            const surahs = list.split(',')
              .map(Number).filter(Boolean);

            options.push({
              key: `${reciter.id}-${moshaf.id}`,
              reciterId: reciter.id,
              reciter: reciter.name,
              moshaf: moshaf.name,
              server: moshaf.server.endsWith('/')
                ? moshaf.server
                : `${moshaf.server}/`,
              surahs
            });
          });
        });

        options.sort((a, b) => {
          const ai = SUDANESE_IDS.indexOf(a.reciterId);
          const bi = SUDANESE_IDS.indexOf(b.reciterId);
          if (ai === -1 && bi === -1) return 0;
          if (ai === -1) return 1;
          if (bi === -1) return -1;
          return ai - bi;
        });

        if (active) {
          setReads(options);
          const saved = localStorage.getItem('azkari_audio_read');
          setSelected(
            options.some(r => r.key === saved)
              ? saved!
              : options[0]?.key || ''
          );
        }
      } catch (e) {
        if (active) setError(
          e instanceof Error ? e.message : 'حدث خطأ في تحميل القراء'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, []);

  const available = useMemo(
    () => reads.filter(r => r.surahs.includes(surahId)),
    [reads, surahId]
  );

  const current = available.find(r => r.key === selected) || available[0];

  useEffect(() => {
    if (current) {
      setSelected(current.key);
      localStorage.setItem('azkari_audio_read', current.key);
    }
  }, [current?.key]);

  const audioUrl = current
    ? `${current.server}${String(surahId).padStart(3, '0')}.mp3`
    : '';

  return (
    <section className="quran-audio" style={{width:"100%",maxWidth:"100%",boxSizing:"border-box",overflow:"hidden"}} dir="rtl">
      <h3>الاستماع إلى القرآن الكريم</h3>

      {loading && <p>جارٍ تحميل قائمة القراء...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <label htmlFor="quran-reader">اختر القارئ والرواية</label>
          <select
            id="quran-reader"
            value={current?.key || ''}
            onChange={e => setSelected(e.target.value)}
          >
            {available.map(r => (
              <option key={r.key} value={r.key}>
                {r.reciter} — {r.moshaf}
              </option>
            ))}
          </select>

          {current && audioUrl ? (
            <>
              <p>{current.reciter}</p>

              <audio
                key={audioUrl}
                controls
                preload="none"
                src={audioUrl}
                onEnded={e => {
                  if (repeat) {
                    e.currentTarget.currentTime = 0;
                    void e.currentTarget.play();
                  }
                }}
              >
                متصفحك لا يدعم تشغيل الصوت.
              </audio>

              <label className="quran-audio-repeat">
                <input
                  type="checkbox"
                  checked={repeat}
                  onChange={e => setRepeat(e.target.checked)}
                />
                تكرار السورة
              </label>
            </>
          ) : (
            <p>لا تتوفر تلاوة لهذه السورة بالقارئ المحدد.</p>
          )}
        </>
      )}
    </section>
  );
}
