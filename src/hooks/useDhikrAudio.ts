import { useRef, useState } from 'react';
import { DHIKR_AUDIO } from '../data';

// تشغيل صوت الذكر — مشغّل واحد: تشغيل ذكر يوقف غيره، والضغط ثانية يوقف.
export function useDhikrAudio(setBanner: (msg: string) => void) {
  const [playingId, setPlayingId] = useState('');
  const [loadingId, setLoadingId] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function toggleDhikrAudio(id: string) {
    const url = DHIKR_AUDIO[id];
    if (!url) return;
    const cur = audioRef.current;
    if (playingId === id && cur) { cur.pause(); setPlayingId(''); return; }
    cur?.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    setLoadingId(id);
    audio.onplaying = () => { setLoadingId(''); setPlayingId(id); };
    audio.onended = () => setPlayingId('');
    audio.onerror = () => { setLoadingId(''); setPlayingId(''); setBanner('تعذر تشغيل الصوت — تأكد من الاتصال وحاول ثانية.'); };
    audio.play().catch(() => { setLoadingId(''); setBanner('تعذر تشغيل الصوت — تأكد من الاتصال وحاول ثانية.'); });
  }

  return { playingId, loadingId, toggleDhikrAudio };
}
