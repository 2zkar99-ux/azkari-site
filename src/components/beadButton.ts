import type { CSSProperties } from 'react';

// أزرار سبّح/إعادة/تشغيل: دوائر شفافة زجاجية بخط ذهبي رفيع (معتمدة 2026-12-25)
export const beadBtn = (bright: boolean, size = 56): CSSProperties => ({
  width: size, height: size, borderRadius: '50%', padding: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  background: bright
    ? 'linear-gradient(180deg, rgba(255,255,255,.20), rgba(255,255,255,.04)), rgba(18,128,92,.22)'
    : 'linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.03)), rgba(11,61,46,.16)',
  backdropFilter: 'blur(8px) saturate(1.3)',
  WebkitBackdropFilter: 'blur(8px) saturate(1.3)',
  color: 'var(--ink)', border: '1px solid rgba(201,162,39,.85)',
  fontSize: 15, fontWeight: 'bold', cursor: 'pointer',
  boxShadow: 'inset 0 0 0 5px rgba(255,255,255,0), inset 0 0 0 6px rgba(201,162,39,.45), inset 0 1px 0 rgba(255,255,255,.28), 0 6px 14px rgba(11,61,46,.16)',
});
