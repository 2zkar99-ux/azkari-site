import { useEffect, useMemo, useRef, useState } from 'react';
import { ayahAt, loadTimings, recitationCode, timingOf, type AyahTiming } from './lib/ayahTiming';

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

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

type Props = {
  surahId: number;
  ayahCount: number;
  onAyahChange: (ayah: number | null) => void;
  seekAyah: { ayah: number; nonce: number } | null;
};

export default function QuranAudio({ surahId, ayahCount, onAyahChange, seekAyah }: Props) {
  const [reads, setReads] = useState<ReadOption[]>([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [repeat, setRepeat] = useState(false);
  const [repeatAyah, setRepeatAyah] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [timings, setTimings] = useState<AyahTiming[]>([]);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const repeatAyahRef = useRef(false);
  repeatAyahRef.current = repeatAyah;
  const timingsRef = useRef<AyahTiming[]>([]);
  timingsRef.current = timings;
  const currentAyahRef = useRef<number | null>(null);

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

  // توقيتات الآيات للقارئ والسورة الحاليين
  useEffect(() => {
    let active = true;
    setTimings([]);
    setCurrentAyah(null);
    currentAyahRef.current = null;
    onAyahChange(null);
    const code = current ? recitationCode(current.server) : null;
    if (!code) return;
    loadTimings(code, surahId)
      .then((t) => { if (active) setTimings(t); })
      .catch(() => { if (active) setTimings([]); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.key, surahId]);

  function goToAyah(ayah: number, play = true) {
    const t = timingOf(timingsRef.current, ayah);
    const audio = audioRef.current;
    if (!t || !audio) return;
    audio.currentTime = t.start / 1000;
    setCurrentAyah(ayah);
    currentAyahRef.current = ayah;
    onAyahChange(ayah);
    if (play) void audio.play().catch(() => {});
  }

  // ضغط آية في المصحف يشغّلها
  useEffect(() => {
    if (seekAyah) goToAyah(seekAyah.ayah);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekAyah?.nonce]);

  function onTimeUpdate() {
    const audio = audioRef.current;
    if (!audio) return;
    setTime(audio.currentTime);
    const t = timingsRef.current;
    if (!t.length) return;
    const ms = audio.currentTime * 1000;
    if (repeatAyahRef.current && currentAyahRef.current) {
      const cur = timingOf(t, currentAyahRef.current);
      if (cur && ms >= cur.end - 60) {
        audio.currentTime = cur.start / 1000;
        return;
      }
    }
    const ayah = ayahAt(t, ms);
    if (ayah !== currentAyahRef.current) {
      currentAyahRef.current = ayah;
      setCurrentAyah(ayah);
      onAyahChange(ayah);
    }
  }

  const hasTimings = timings.length > 0;
  const shownAyah = currentAyah ?? 1;

  return (
    <section className="quran-audio" style={{width:"100%",maxWidth:"100%",boxSizing:"border-box",overflow:"hidden"}} dir="rtl">
      {loading && <p className="quran-audio-note">جارٍ تحميل قائمة القراء...</p>}
      {error && <p className="quran-audio-note" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="quran-audio-head">
            <label htmlFor="quran-reader">🎧 الاستماع</label>
            <select
              id="quran-reader"
              aria-label="اختر القارئ والرواية"
              value={current?.key || ''}
              onChange={e => setSelected(e.target.value)}
            >
              {available.map(r => (
                <option key={r.key} value={r.key}>
                  {r.reciter} — {r.moshaf}
                </option>
              ))}
            </select>
          </div>

          {current && audioUrl ? (
            <>
              <audio
                ref={audioRef}
                key={audioUrl}
                preload="metadata"
                src={audioUrl}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={onTimeUpdate}
                onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)}
                onDurationChange={e => setDuration(e.currentTarget.duration || 0)}
                onEnded={e => {
                  if (repeat) {
                    e.currentTarget.currentTime = 0;
                    void e.currentTarget.play().catch(() => {});
                  }
                }}
              />


              <div className="player-bar" dir="rtl" aria-label="مشغّل المصحف">
                <div className="player-progress">
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={Math.min(time, duration || 0)}
                    aria-label={`تقدم التلاوة ${fmt(time)} من ${fmt(duration)}`}
                    onChange={e => {
                      const v = Number(e.target.value);
                      setTime(v);
                      if (audioRef.current) audioRef.current.currentTime = v;
                    }}
                  />
                </div>
                <div className="player-row">
                  <button
                    type="button"
                    className="az-btn-gold player-play"
                    aria-label={playing ? 'إيقاف' : 'تشغيل'}
                    onClick={() => {
                      const audio = audioRef.current;
                      if (!audio) return;
                      if (audio.paused) void audio.play().catch(() => {});
                      else audio.pause();
                    }}
                  >
                    {playing ? (
                      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
                    )}
                  </button>
                  <button type="button" className="az-btn-glass player-step" aria-label="الآية السابقة" disabled={!hasTimings || shownAyah <= 1} onClick={() => goToAyah(Math.max(shownAyah - 1, 1))}>
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5v14l9-7z" fill="currentColor"/><rect x="4.5" y="5" width="2.5" height="14" fill="currentColor"/></svg>
                  </button>
                  <button type="button" className="az-btn-glass player-step" aria-label="الآية التالية" disabled={!hasTimings || shownAyah >= ayahCount} onClick={() => goToAyah(Math.min(shownAyah + 1, ayahCount))}>
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5v14l-9-7z" fill="currentColor"/><rect x="17" y="5" width="2.5" height="14" fill="currentColor"/></svg>
                  </button>
                  <button type="button" className={`${repeatAyah ? 'az-btn-gold' : 'az-btn-glass'} player-repeat`} aria-pressed={repeatAyah} aria-label="تكرار الآية" title="تكرار الآية" disabled={!hasTimings} onClick={() => setRepeatAyah(!repeatAyah)}>
                    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 2.5 21 6.5l-4 4"/><path d="M3 12.5v-1a5 5 0 0 1 5-5h13"/><path d="m7 21.5-4-4 4-4"/><path d="M21 11.5v1a5 5 0 0 1-5 5H3"/></svg>
                    <span>آية</span>
                  </button>
                  <button type="button" className={`${repeat ? 'az-btn-gold' : 'az-btn-glass'} player-repeat`} aria-pressed={repeat} aria-label="تكرار السورة" title="تكرار السورة" onClick={() => setRepeat(!repeat)}>
                    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 2.5 21 6.5l-4 4"/><path d="M3 12.5v-1a5 5 0 0 1 5-5h13"/><path d="m7 21.5-4-4 4-4"/><path d="M21 11.5v1a5 5 0 0 1-5 5H3"/></svg>
                    <span>سورة</span>
                  </button>
                  <label className="player-goto">
                    <span>آية</span>
                    <select aria-label="اختيار آية محددة" disabled={!hasTimings} value={shownAyah} onChange={e => goToAyah(Number(e.target.value))}>
                      {Array.from({ length: ayahCount }, (_, i) => i + 1).map(n => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <div className="player-meta" title={`${current.reciter} — ${fmt(time)} / ${fmt(duration)}`}>
                    <span className="player-reciter">{current.reciter}</span>
                    <span className="player-ayah">{hasTimings ? `${shownAyah}/${ayahCount} · ${fmt(time)}` : fmt(time)}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p>لا تتوفر تلاوة لهذه السورة بالقارئ المحدد.</p>
          )}
        </>
      )}
    </section>
  );
}
