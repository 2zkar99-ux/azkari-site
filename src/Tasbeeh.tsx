import { useState } from "react";

// سبحة إلكترونية على هيئة سبحة حقيقية: حلقة خرزات وخرزة إمام وشرابة.
// الخرزات المضيئة تتناسب مع التقدم نحو الهدف مهما كان الهدف.
const BEADS = 33;
const CX = 170, CY = 168, R = 128;

export default function Tasbeeh() {
  const [n, setN] = useState(0);
  const [g, setG] = useState(33);
  const lit = Math.round((Math.min(n, g) / g) * BEADS);
  const done = n >= g;

  return (
    <div style={{ maxWidth: 400, margin: "0 auto", padding: "10px 16px 104px", direction: "rtl", textAlign: "center", background: "var(--tasbeeh-bg)", border: "1px solid rgba(201,162,39,.55)", borderRadius: 28, boxShadow: "0 18px 44px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.14)", color: "var(--ink)" }}>
      <style>{`
        .tasbeeh-counter { display:flex; direction:ltr; font-weight:800; line-height:1; }
        .tasbeeh-digit { width:.62em; height:.95em; overflow:hidden; animation: tasbeeh-digit-in .45s cubic-bezier(.22,1.36,.36,1); }
        @keyframes tasbeeh-digit-in { from { width:0; opacity:0; } to { width:.62em; opacity:1; } }
        .tasbeeh-digit-col { display:flex; flex-direction:column; transition:transform .65s cubic-bezier(.22,1.36,.36,1); }
        .tasbeeh-digit-col span { display:block; height:1em; line-height:1; text-align:center; }
        @media (prefers-reduced-motion: reduce) {
          .tasbeeh-digit { animation:none; }
          .tasbeeh-digit-col, .tasbeeh-loop { transition:none; }
        }
        .tasbeeh-loop:active { transform: scale(.985); }
        .tasbeeh-loop { transition: transform .12s ease-out; -webkit-tap-highlight-color: transparent; }
      `}</style>
      <h2 style={{ color: "var(--emerald)", margin: "6px 0 2px" }}>السبحة الإلكترونية</h2>

      <button
        type="button"
        className="tasbeeh-loop"
        aria-label="سبّح"
        onClick={() => setN(n + 1)}
        style={{
          display: "block", margin: "4px auto 0", padding: 0, border: 0,
          background: "transparent", cursor: "pointer",
          width: "min(80vw, 308px)", position: "relative", containerType: "inline-size",
        }}
      >
        <svg viewBox="0 0 340 402" width="100%" role="img" aria-label={`العدد ${n} من الهدف ${g}`}>
          <defs>
            <radialGradient id="bead-off" cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#3E7A63" />
              <stop offset="55%" stopColor="#14532D" />
              <stop offset="100%" stopColor="#07231A" />
            </radialGradient>
            <radialGradient id="bead-on" cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#FFF3C4" />
              <stop offset="45%" stopColor="#F5D67A" />
              <stop offset="100%" stopColor="#B8860B" />
            </radialGradient>
            <radialGradient id="bead-imam" cx="35%" cy="28%" r="85%">
              <stop offset="0%" stopColor="#FFE9A8" />
              <stop offset="50%" stopColor="#D9A92C" />
              <stop offset="100%" stopColor="#8A6408" />
            </radialGradient>
            <filter id="bead-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* خيط السبحة */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#C9A227" strokeWidth="2.5" opacity="0.55" />
          <circle cx={CX} cy={CY} r={R - 34} style={{ fill: "var(--card)" }} stroke="#C9A227" strokeWidth="2" opacity="0.95" />

          {/* الخرزات: تبدأ من الأعلى وتدور مع اتجاه عقارب الساعة */}
          {Array.from({ length: BEADS }, (_, i) => {
            const a = (-90 + (i * 360) / BEADS) * (Math.PI / 180);
            const x = CX + R * Math.cos(a);
            const y = CY + R * Math.sin(a);
            const on = i < lit;
            return (
              <g key={i}>
                <circle
                  cx={x} cy={y} r={13.5}
                  fill={on ? "url(#bead-on)" : "url(#bead-off)"}
                  stroke={on ? "#8A6408" : "#C9A227"}
                  strokeWidth="1.2"
                  filter={on ? "url(#bead-glow)" : undefined}
                />
                <ellipse cx={x - 4.5} cy={y - 5} rx={4} ry={2.6} fill="#FFFFFF" opacity={on ? 0.85 : 0.45} transform={`rotate(-30 ${x - 4.5} ${y - 5})`} />
              </g>
            );
          })}

          {/* العدد والهدف داخل الحلقة */}
          <text x={CX} y={CY + 48} textAnchor="middle" fontSize="21" style={{ fill: "var(--ink)" }}>
            الهدف: {g}
          </text>
          {done && (
            <text x={CX} y={CY - 52} textAnchor="middle" fontSize="20" fontWeight="700" style={{ fill: "var(--gold)" }}>
              تقبل الله 🌿
            </text>
          )}

          {/* خرزة الإمام والشرابة */}
          <line x1={CX} y1={CY + R + 10} x2={CX} y2={CY + R + 26} stroke="#C9A227" strokeWidth="2.5" />
          <path
            d={`M ${CX} ${CY + R + 24}
                C ${CX + 13} ${CY + R + 38}, ${CX + 11} ${CY + R + 52}, ${CX} ${CY + R + 60}
                C ${CX - 11} ${CY + R + 52}, ${CX - 13} ${CY + R + 38}, ${CX} ${CY + R + 24} Z`}
            fill="url(#bead-imam)" stroke="#8A6408" strokeWidth="1.2"
          />
          <ellipse cx={CX - 4} cy={CY + R + 38} rx={3.6} ry={6} fill="#FFFFFF" opacity="0.7" transform={`rotate(-18 ${CX - 4} ${CY + R + 38})`} />
          {[-16, -8, 0, 8, 16].map((dx) => (
            <g key={dx}>
              <path
                d={`M ${CX} ${CY + R + 60} Q ${CX + dx * 1.4} ${CY + R + 78}, ${CX + dx} ${CY + R + 92}`}
                fill="none" stroke="#C9A227" strokeWidth="2" strokeLinecap="round"
              />
              <circle cx={CX + dx} cy={CY + R + 95} r={3.2} fill="url(#bead-on)" stroke="#8A6408" strokeWidth="0.8" />
            </g>
          ))}
        </svg>
        <div aria-hidden="true" style={{ position:"absolute", left:"50%", top:"41.8%", transform:"translate(-50%,-58%)", pointerEvents:"none" }}>
          <div className="tasbeeh-counter" style={{ fontSize: n >= 1000 ? "20cqw" : "26cqw", color: done ? "var(--gold)" : "var(--emerald)" }}>
            {String(n).split("").map((d, i, arr) => (
              <div key={arr.length - i} className="tasbeeh-digit">
                <div className="tasbeeh-digit-col" style={{ transform: `translateY(-${d}em)` }}>
                  {[0,1,2,3,4,5,6,7,8,9].map((x) => <span key={x}>{x}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </button>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "stretch", gap: 10, maxWidth: 308, margin: "4px auto 0" }}>
        <button
          onClick={() => setN(n + 1)}
          style={{
            flex: 1, height: 62, borderRadius: 999,
            background: "linear-gradient(160deg,#F7E08A,#D9A92C 55%,#B8860B)",
            color: "#123524", border: "1px solid #F5D67A",
            boxShadow: "0 10px 26px rgba(217,169,44,.35), inset 0 1px 0 rgba(255,255,255,.65)",
            fontSize: 26, fontWeight: 800, cursor: "pointer",
          }}
        >
          سبّح
        </button>
        <button
          onClick={() => setN(0)}
          style={{
            width: 104, height: 62, borderRadius: 999,
            background: "rgba(11,61,46,.35)", color: "var(--ink)",
            border: "1px solid rgba(201,162,39,.75)", backdropFilter: "blur(8px)",
            fontSize: 18, fontWeight: 700, cursor: "pointer",
          }}
        >
          تصفير
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, maxWidth: 308, margin: "12px auto 0" }}>
        {[33, 100, 500, 1000].map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={g === x}
            aria-label={`هدف ${x}`}
            onClick={() => { setG(x); setN(0); }}
            style={{
              height: 48, padding: 0, borderRadius: 14,
              background: g === x ? "linear-gradient(160deg,#F7E08A,#D9A92C)" : "rgba(11,61,46,.35)",
              color: g === x ? "#123524" : "var(--ink)", border: "1px solid rgba(201,162,39,.75)",
              fontSize: 17, fontWeight: g === x ? 800 : 600, cursor: "pointer",
            }}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
