import { useEffect, useRef, useState } from "react";
import { angleDiff, directionName, qiblaBearing } from "./lib/qibla";

/** بوصلة اتجاه القبلة — حساب محلي، تدور مع الجوال إن توفرت البوصلة */
export default function QiblaCompass({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const bearing = qiblaBearing(lat, lon);
  const [heading, setHeading] = useState<number | null>(null);
  const [state, setState] = useState<"idle" | "on" | "denied" | "unsupported">("idle");
  const smooth = useRef<number | null>(null);

  useEffect(() => {
    if (state !== "on") return;
    const on = (e: DeviceOrientationEvent) => {
      const wk = (e as any).webkitCompassHeading as number | undefined;
      let h: number | null = null;
      if (typeof wk === "number" && !Number.isNaN(wk)) h = wk;
      else if (e.absolute && e.alpha !== null) h = (360 - e.alpha) % 360;
      if (h === null) return;
      // تنعيم الحركة
      if (smooth.current === null) smooth.current = h;
      else smooth.current = (smooth.current + angleDiff(h, smooth.current) * 0.25 + 360) % 360;
      setHeading(smooth.current);
    };
    window.addEventListener("deviceorientationabsolute", on as EventListener);
    window.addEventListener("deviceorientation", on);
    return () => {
      window.removeEventListener("deviceorientationabsolute", on as EventListener);
      window.removeEventListener("deviceorientation", on);
    };
  }, [state]);

  const enable = async () => {
    const DOE = window.DeviceOrientationEvent as any;
    if (!DOE) { setState("unsupported"); return; }
    try {
      if (typeof DOE.requestPermission === "function") {
        const r = await DOE.requestPermission();
        if (r !== "granted") { setState("denied"); return; }
      }
      setState("on");
    } catch { setState("denied"); }
  };

  const needle = heading === null ? bearing : angleDiff(bearing, heading);
  const aligned = heading !== null && Math.abs(angleDiff(bearing, heading)) <= 5;
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  return (
    <section aria-label="اتجاه القبلة" style={{ margin: "0 auto 18px", marginInline: "auto", padding: "22px 16px 18px", borderRadius: 24, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", maxWidth: 560, boxSizing: "border-box", color: "#F8F3E1", background: "radial-gradient(circle at 50% 38%, #14532d 0%, #0B3D2E 55%, #052e22 100%)", border: "2px solid #D4AF37", boxShadow: "0 18px 40px rgba(0,0,0,.45), inset 0 0 0 6px rgba(212,175,55,.12)" }}>
      <div aria-hidden style={{ color: "#D4AF37", fontSize: 26, lineHeight: 1.4 }}>☾</div>
      <h2 style={{ margin: 0, fontFamily: "'Amiri',serif", fontSize: "2rem", lineHeight: 1.6, color: "#F6DE96" }}>اتجاه القبلة</h2>
      <p style={{ margin: "4px 0 0", fontSize: 16, lineHeight: 1.9 }}>بوصلة حيّة تدور مع جوالك</p>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.9, color: "#CDE4D3" }}>حتى تستقيم الإبرة على الكعبة</p>

      <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}><svg viewBox="0 0 320 320" role="img" aria-label={`القبلة ${Math.round(bearing)} درجة ${directionName(bearing)} من ${place}`} style={{ width: "min(78vw,320px)", height: "auto", margin: "14px 0 4px", display: "block", flex: "0 0 auto", filter: "drop-shadow(0 0 18px rgba(212,175,55,.35))" }}>
        <defs>
          <radialGradient id="qiblaDial" cx="50%" cy="42%"><stop offset="0%" stopColor="#0E4A35" /><stop offset="100%" stopColor="#052E22" /></radialGradient>
          <linearGradient id="qiblaNeedle" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#B88C1C" /><stop offset="100%" stopColor="#FFE9A8" /></linearGradient>
        </defs>
        <circle cx="160" cy="160" r="152" fill="url(#qiblaDial)" stroke="#D4AF37" strokeWidth="4" />
        <circle cx="160" cy="160" r="140" fill="none" stroke="rgba(246,222,150,.55)" strokeWidth="1.5" />
        <circle cx="160" cy="160" r="108" fill="none" stroke="rgba(212,175,55,.35)" strokeWidth="1" />
        {/* نجمة ثمانية */}
        {[0, 45].map((r) => (
          <rect key={r} x="78" y="78" width="164" height="164" fill="none" stroke="rgba(212,175,55,.20)" strokeWidth="2" transform={`rotate(${r} 160 160)`} />
        ))}
        <g style={{ transform: `rotate(${heading === null ? 0 : -heading}deg)`, transformOrigin: "160px 160px", transition: "transform .18s linear" }}>
          {ticks.map((d) => (
            <line key={d} x1="160" y1="24" x2="160" y2={d % 30 === 0 ? 44 : 34} stroke={d % 30 === 0 ? "#F6DE96" : "rgba(205,228,211,.6)"} strokeWidth={d % 30 === 0 ? 3 : 1.5} transform={`rotate(${d} 160 160)`} />
          ))}
          {[["شمال", 0], ["شرق", 90], ["جنوب", 180], ["غرب", 270]].map(([t, d]) => {
            const a = ((d as number) - 90) * Math.PI / 180;
            return <text key={t as string} x={160 + 88 * Math.cos(a)} y={160 + 88 * Math.sin(a)} textAnchor="middle" dominantBaseline="middle" fill="#F8F3E1" fontSize="17" fontWeight="700">{t}</text>;
          })}
        </g>
        <g style={{ transform: `rotate(${needle}deg)`, transformOrigin: "160px 160px", transition: "transform .18s linear" }}>
          <polygon points="160,34 174,160 146,160" fill="url(#qiblaNeedle)" />
          <polygon points="160,286 172,160 148,160" fill="rgba(160,190,175,.75)" />
          {/* وسام الكعبة */}
          <circle cx="160" cy="30" r="24" fill="#111" stroke="#D4AF37" strokeWidth="3" />
          <rect x="146" y="20" width="28" height="22" fill="#1c1c1c" stroke="#F6DE96" strokeWidth="1.5" />
          <rect x="146" y="20" width="28" height="7" fill="#D4AF37" />
        </g>
        <circle cx="160" cy="160" r="17" fill="#0E4A35" stroke="#D4AF37" strokeWidth="3" />
        <circle cx="160" cy="160" r="5" fill="#F6DE96" />
      </svg></div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", alignSelf: "center", width: "100%", margin: "0 auto", padding: "6px 8px", borderRadius: 999, border: "1.5px solid #D4AF37", background: "rgba(0,0,0,.28)", fontSize: "clamp(12px, 3.4vw, 16px)", fontWeight: 800, lineHeight: 1.9, letterSpacing: "normal", color: "#F6DE96", whiteSpace: "nowrap", textAlign: "center", maxWidth: "100%", boxSizing: "border-box", overflow: "hidden" }}>
        {Math.round(bearing)}° {directionName(bearing)} — من {place}
      </div>

      {aligned && (
        <p role="status" style={{ margin: "12px auto 0", width: "fit-content", padding: "4px 20px", borderRadius: 999, background: "#D4AF37", color: "#06281E", fontWeight: 800, fontSize: 17, lineHeight: 1.9 }}>أنت متجه للقبلة ✓</p>
      )}

      {state !== "on" ? (
        <button className="az-btn-gold" onClick={enable} style={{ display: "block", width: "100%", marginTop: 16, padding: 13, borderRadius: 14, border: "none", background: "linear-gradient(180deg,#F0D67C,#C9A227)", color: "#06281E", fontWeight: 800, fontSize: 17, lineHeight: 1.8, cursor: "pointer" }}>
          فعّل البوصلة الحيّة
        </button>
      ) : heading === null ? (
        <p style={{ margin: "14px 0 0", fontSize: 15, lineHeight: 1.9, color: "#CDE4D3" }}>حرّك جوالك على شكل رقم 8 لمعايرة البوصلة، أو اعتمد الدرجة أعلاه</p>
      ) : (
        <p style={{ margin: "14px 0 0", fontSize: 15, lineHeight: 1.9, color: "#CDE4D3" }}>أدر جوالك حتى تستقيم الإبرة الذهبية على الكعبة</p>
      )}
      {state === "denied" && <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.9, color: "#F6DE96" }}>لم يُمنح إذن البوصلة — الدرجة أعلاه تكفيك: وجّه جوالك {Math.round(bearing)}° من الشمال</p>}
      {state === "unsupported" && <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.9, color: "#F6DE96" }}>جهازك لا يدعم البوصلة — اعتمد الدرجة أعلاه</p>}
    </section>
  );
}
