import { useEffect, useState } from 'react';

// الشريط العلوي للتنبيهات — يختفي تلقائياً بعد 6 ثوانٍ.
export function useBanner() {
  const [banner, setBanner] = useState('');
  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(''), 6000);
    return () => clearTimeout(t);
  }, [banner]);
  return { banner, setBanner };
}
