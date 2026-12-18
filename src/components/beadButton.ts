import type { CSSProperties } from 'react';

// أزرار سبّح/إعادة على هيئة خرزة سبحة: نفس تدرّج ولمعة خرزات Tasbeeh.tsx
export const beadBtn = (bright: boolean, size = 56): CSSProperties => ({
  width: size, height: size, borderRadius: '50%', padding: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  background: bright
    ? 'radial-gradient(ellipse 42% 26% at 32% 22%, rgba(255,255,255,.75), rgba(255,255,255,0) 70%), radial-gradient(circle at 35% 30%, #3E9A7A, #12805C 45%, #0B5A3A 75%, #07231A)'
    : 'radial-gradient(ellipse 42% 26% at 32% 22%, rgba(255,255,255,.55), rgba(255,255,255,0) 70%), radial-gradient(circle at 35% 30%, #3E7A63, #14532D 55%, #07231A)',
  color: 'white', border: '2px solid #C9A227',
  outline: '3px dotted #C9A227', outlineOffset: 3,
  fontSize: 15, fontWeight: 'bold', cursor: 'pointer',
  textShadow: '0 1px 3px rgba(0,0,0,.55)',
  boxShadow: 'inset 0 -8px 14px rgba(0,0,0,.45), inset 0 6px 10px rgba(255,255,255,.18), 0 6px 14px rgba(0,0,0,.4)',
});
