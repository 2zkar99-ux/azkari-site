import type { PointerEvent } from 'react';

/**
 * Hairline mosque: thin-line isometric SVG that leans with touch/mouse.
 * Pure SVG + CSS variables — no animation loop, no image download.
 * Decorative only (aria-hidden); motion stops for prefers-reduced-motion.
 */
export function HairlineMosque() {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    e.currentTarget.style.setProperty('--mx', x.toFixed(3));
    e.currentTarget.style.setProperty('--my', y.toFixed(3));
  };
  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--mx', '0');
    e.currentTarget.style.setProperty('--my', '0');
  };
  return (
    <div className="hairline-mosque" aria-hidden="true" onPointerMove={move} onPointerLeave={reset} onPointerUp={reset}>
      <svg viewBox="0 0 320 172" role="presentation" focusable="false">
        <g className="hm-back">
          <circle cx="42" cy="34" r="1.6" /><circle cx="278" cy="28" r="1.6" />
          <circle cx="250" cy="52" r="1.2" /><circle cx="66" cy="58" r="1.2" />
          <path d="M28 142 A142 142 0 0 1 292 142" />
          <path d="M48 142 A122 122 0 0 1 272 142" />
        </g>
        <g className="hm-mid">
          {/* minarets */}
          <path d="M74 142 V62 M86 142 V62 M74 62 h12 M70 84 h20 M70 108 h20" />
          <path d="M68 62 L80 38 L92 62 Z M80 38 V30" />
          <path d="M234 142 V62 M246 142 V62 M234 62 h12 M230 84 h20 M230 108 h20" />
          <path d="M228 62 L240 38 L252 62 Z M240 38 V30" />
          {/* side wings */}
          <path d="M92 142 V112 L118 100 V142 M202 142 V100 L228 112 V142" />
          <path d="M100 142 v-16 a6 6 0 0 1 12 0 v16 M208 142 v-16 a6 6 0 0 1 12 0 v16" />
          {/* main block, isometric side */}
          <path d="M118 142 V96 h84 v46 Z" />
          <path d="M202 96 l18 -10 v46 l-18 10 M118 96 l18 -10 h84" />
          {/* drum + dome + crescent */}
          <path d="M132 96 v-8 h56 v8 M138 88 v-6 M150 88 v-6 M162 88 v-6 M174 88 v-6 M186 88 v-6" />
          <path d="M128 82 C128 58 144 46 160 34 C176 46 192 58 192 82 Z" />
          <path d="M160 34 V22" />
          <path d="M166 12 a8 8 0 1 0 4 12 a6.5 6.5 0 1 1 -4 -12 Z" />
          {/* door + windows */}
          <path d="M148 142 v-26 a12 12 0 0 1 24 0 v26 M160 104 v38" />
          <path d="M128 142 v-18 a5 5 0 0 1 10 0 v18 M182 142 v-18 a5 5 0 0 1 10 0 v18" />
        </g>
        <g className="hm-front">
          {/* isometric platform */}
          <path d="M52 142 L160 160 L268 142 L160 126 Z" />
          <path d="M52 142 v8 L160 168 L268 150 v-8" />
          {/* tasbeeh beads */}
          <circle cx="118" cy="156" r="3" /><circle cx="134" cy="160" r="3" />
          <circle cx="152" cy="162" r="3" /><circle cx="170" cy="162" r="3" />
          <circle cx="188" cy="160" r="3" /><circle cx="204" cy="156" r="3" />
        </g>
      </svg>
    </div>
  );
}
