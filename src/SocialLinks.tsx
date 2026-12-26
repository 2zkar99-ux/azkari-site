export default function SocialLinks() {
  return (
    <>
      <section className="telegram-card" dir="rtl" aria-label="أذكاري على تيليجرام">
        <h2>أذكاري على تيليجرام</h2>
        <p>بوت أذكاري يذكّرك كل صباح ومساء، وتابع الأذكار والآيات في القناة</p>
        <a className="telegram-card-btn telegram-card-btn-primary" href="https://t.me/Azkary77bot" target="_blank" rel="noreferrer">
          ابدأ بوت أذكاري <span dir="ltr">@Azkary77bot</span>
        </a>
        <a className="telegram-card-btn telegram-card-btn-outline" href="https://t.me/azkary777" target="_blank" rel="noreferrer">
          قناة أذكاري <span dir="ltr">@azkary777</span>
        </a>
      </section>
      <div className="social-links" style={{ margin: "24px 12px 24px", borderRadius: "20px", border: "2px solid #c9a227", background: "linear-gradient(180deg, rgba(255,255,255,.32), rgba(255,255,255,.08) 38%, rgba(255,255,255,0) 58%, rgba(0,0,0,.22)), linear-gradient(135deg, #1d8563, #0b3d2e 55%, #05231a)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.45), inset 0 -14px 22px rgba(0,0,0,.28), 0 -8px 20px rgba(5,35,26,.35)", borderTop: "2px solid #c9a227", padding: "10px 12px", display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", flexWrap: "wrap", direction: "rtl" }}>
        <span style={{ color: "#fff", fontWeight: "bold" }}>تابعنا</span>
        <a href="https://www.instagram.com/2zkar.99" target="_blank" rel="noreferrer" style={{ color: "#fff", background: "linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,.05) 55%, rgba(0,0,0,.18)), linear-gradient(135deg, #2a9a72, #145c44)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), 0 4px 10px rgba(0,0,0,.3)", padding: "6px 10px", fontSize: ".92rem", borderRadius: "20px", textDecoration: "none" }}>انستقرام</a>
        <a href="https://t.me/azkary777" target="_blank" rel="noreferrer" style={{ color: "#fff", background: "linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,.05) 55%, rgba(0,0,0,.18)), linear-gradient(135deg, #2a9a72, #145c44)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), 0 4px 10px rgba(0,0,0,.3)", padding: "6px 10px", fontSize: ".92rem", borderRadius: "20px", textDecoration: "none" }}>تيليجرام</a>
        <a href="https://whatsapp.com/channel/0029VbAQwCn3bbV4BjmM6R00" target="_blank" rel="noreferrer" style={{ color: "#fff", background: "linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,.05) 55%, rgba(0,0,0,.18)), linear-gradient(135deg, #2a9a72, #145c44)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), 0 4px 10px rgba(0,0,0,.3)", padding: "6px 10px", fontSize: ".92rem", borderRadius: "20px", textDecoration: "none" }}>واتساب</a>
      </div>
    </>
  );
}
