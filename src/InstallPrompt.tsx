import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const KEY = "azkari_user_install_dismissed";
const WEEK = 7 * 24 * 60 * 60 * 1000;

const standalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as unknown as { standalone?: boolean }).standalone === true;

// Old dismissals stored "1" forever; only a recent timestamp hides the button.
const recentlyDismissed = () => {
  const t = Number(localStorage.getItem(KEY));
  return Number.isFinite(t) && t > 0 && Date.now() - t < WEEK;
};

export default function InstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (standalone() || recentlyDismissed()) return;
    // لا يظهر عند الدخول: يظهر بعد إكمال الأذكار فقط (لحظة الرضا).
    const complete = () => { if (!standalone() && !recentlyDismissed()) setShow(true); };
    window.addEventListener("azkari-adhkar-complete", complete);
    const w = window as unknown as { __azkariInstallPrompt?: BIPEvent };
    if (w.__azkariInstallPrompt) setEvt(w.__azkariInstallPrompt);
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    const ready = () => { if (w.__azkariInstallPrompt) setEvt(w.__azkariInstallPrompt); };
    const installed = () => setShow(false);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("azkari-install-ready", ready);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("azkari-adhkar-complete", complete);
      window.removeEventListener("beforeinstallprompt", on);
      window.removeEventListener("azkari-install-ready", ready);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(KEY, String(Date.now()));
    setShow(false);
  };

  const install = async () => {
    if (!evt) { setHelp(true); return; }
    await evt.prompt();
    const choice = await evt.userChoice;
    if (choice.outcome === "accepted") setShow(false);
    else setHelp(true);
  };

  if (!show) return null;
  const cut = "polygon(24px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 24px)";
  return (
    <div style={{ position: "fixed", bottom: "calc(104px + env(safe-area-inset-bottom))", left: 12, right: 12, zIndex: 9998, direction: "rtl", maxWidth: 520, marginInline: "auto", fontFamily: "'Cairo', sans-serif" }}>
      <style>{`@keyframes azkari-install-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){.azkari-install{animation:none!important}}`}</style>
      <div className="azkari-install" style={{ animation: "azkari-install-in .45s ease both", filter: "drop-shadow(0 14px 28px rgba(0,0,0,.5))" }}>
        <div style={{ clipPath: cut, background: "linear-gradient(135deg,#f3d27a,#c9a227 45%,#8a6d14)", padding: 1.5 }}>
          <div style={{ clipPath: cut, position: "relative", overflow: "hidden", background: "radial-gradient(120% 160% at 85% 0%, #1d8563 0%, #0b3d2e 55%, #06231b 100%)", padding: "14px 16px" }}>
            <svg aria-hidden="true" width="150" height="150" viewBox="0 0 150 150" style={{ position: "absolute", left: -38, top: -52, opacity: 0.16, pointerEvents: "none" }}>
              <g fill="none" stroke="#f3d27a" strokeWidth="5" strokeLinecap="round">
                <path d="M20 130 A110 110 0 0 1 130 20" />
                <path d="M20 102 A82 82 0 0 1 102 20" />
                <path d="M20 74 A54 54 0 0 1 74 20" />
              </g>
              <circle cx="20" cy="130" r="7" fill="#f3d27a" />
            </svg>
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
              <span aria-hidden="true" style={{ flexShrink: 0, width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(145deg,#f7e08a,#c9a227)", display: "grid", placeItems: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,.65), 0 4px 10px rgba(0,0,0,.35)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0b3d2e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5 9.5 18 20 6" /></svg>
              </span>
              <span style={{ flex: 1, fontFamily: "'Amiri', serif", fontSize: 27, fontWeight: 700, lineHeight: 1.5, color: "#f7e8b0", textShadow: "0 1px 8px rgba(0,0,0,.45)" }}>تقبّل الله</span>
              <button onClick={install} style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 7, background: "linear-gradient(180deg,#f7e08a,#d9b23a)", color: "#0b3d2e", border: "none", clipPath: "polygon(12px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 12px)", padding: "10px 20px", fontFamily: "'Cairo', sans-serif", fontSize: 16, fontWeight: 800, cursor: "pointer", boxShadow: "0 6px 14px rgba(0,0,0,.35)" }}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16" /></svg>
                تثبيت
              </button>
              <button onClick={dismiss} aria-label="إغلاق" style={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,.08)", color: "#e9e2c8", border: "1px solid rgba(243,210,122,.45)", fontSize: 15, lineHeight: 1, cursor: "pointer" }}>✕</button>
            </div>
          </div>
        </div>
      </div>
      <p style={{ margin: "10px auto 0", width: "fit-content", maxWidth: "100%", color: "#fff", fontWeight: 700, fontSize: 15, textAlign: "center", lineHeight: 1.9, background: "rgba(4,26,20,.78)", border: "1px solid rgba(201,162,39,.4)", borderRadius: 999, padding: "4px 18px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}>
        ثبّت أذكاري على جوالك ليذكّرك كل صباح ومساء
      </p>
      {help && (
        <p style={{ margin: "8px auto 0", width: "fit-content", maxWidth: "100%", color: "#f3ecd2", fontSize: 14, lineHeight: 1.9, textAlign: "center", background: "rgba(4,26,20,.85)", border: "1px solid rgba(201,162,39,.35)", borderRadius: 18, padding: "6px 16px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}>
          اضغط قائمة المتصفح ⋮ في الأعلى ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
        </p>
      )}
    </div>
  );
}
