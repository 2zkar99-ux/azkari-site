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

  if (!show) return null;
  const dismiss = () => { localStorage.setItem(KEY, String(Date.now())); setShow(false); };
  const install = async () => {
    if (!evt) { setHelp(true); return; }
    await evt.prompt();
    const c = await evt.userChoice;
    setEvt(null);
    if (c.outcome === "accepted") setShow(false); else dismiss();
  };
  return (
    <div style={{ position: "fixed", bottom: 112, left: 12, right: 12, zIndex: 9998, direction: "rtl" }}>
      <div style={{ background: "linear-gradient(180deg,#1d8563,#0b3d2e)", border: "1px solid #c9a227", borderRadius: 16, padding: "10px 14px", boxShadow: "0 8px 24px rgba(0,0,0,.45)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#fff", fontWeight: "bold", flex: 1, lineHeight: 1.9 }}>تقبّل الله 🌿</span>
          <button onClick={install} style={{ background: "#c9a227", color: "#0b3d2e", border: "none", borderRadius: 20, padding: "7px 16px", fontWeight: "bold", cursor: "pointer" }}>تثبيت</button>
          <button onClick={dismiss} aria-label="إغلاق" style={{ background: "transparent", color: "#fff", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
        </div>
      </div>
      <p style={{ color: "#fff", fontWeight: "bold", textAlign: "center", margin: "8px 4px 0", lineHeight: 1.9, textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>
        ثبّت أذكاري على جوالك ليذكّرك كل صباح ومساء 📱
      </p>
      {help && (
        <p style={{ color: "#fff", margin: "8px 4px 0", fontSize: 14, lineHeight: 1.9, textAlign: "center", textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>
          اضغط قائمة المتصفح ⋮ في الأعلى ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
        </p>
      )}
    </div>
  );
}
