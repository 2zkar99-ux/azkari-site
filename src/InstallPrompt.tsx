import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const KEY = "azkari_user_install_dismissed";

export default function InstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(KEY)) return;
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); setShow(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!show || !evt) return null;
  const dismiss = () => { localStorage.setItem(KEY, "1"); setShow(false); };
  const install = async () => { await evt.prompt(); const c = await evt.userChoice; if (c.outcome === "accepted") setShow(false); else dismiss(); };
  return (
    <div style={{ position: "fixed", bottom: 76, left: 12, right: 12, zIndex: 9998, background: "linear-gradient(180deg,#1d8563,#0b3d2e)", border: "1px solid #c9a227", borderRadius: 16, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, direction: "rtl", boxShadow: "0 8px 24px rgba(0,0,0,.45)" }}>
      <span style={{ color: "#fff", fontWeight: "bold", flex: 1 }}>ثبّت تطبيق أذكاري على جوالك 📱</span>
      <button onClick={install} style={{ background: "#c9a227", color: "#0b3d2e", border: "none", borderRadius: 20, padding: "7px 16px", fontWeight: "bold", cursor: "pointer" }}>تثبيت</button>
      <button onClick={dismiss} aria-label="إغلاق" style={{ background: "transparent", color: "#fff", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
    </div>
  );
}
