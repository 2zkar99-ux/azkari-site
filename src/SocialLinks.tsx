export default function SocialLinks() {
  const pageUrl = typeof window !== "undefined" ? window.location.href : "https://azkari-site-murex.vercel.app/";
  const shareText = encodeURIComponent("أذكار الصباح والمساء والنوم مع عدّاد لكل ذكر 🌿");
  const encodedUrl = encodeURIComponent(pageUrl);
  const pill = { color: "#fff", background: "#1a5c44", padding: "6px 14px", borderRadius: "20px", textDecoration: "none" } as const;
  return (
    <>
    <div aria-hidden="true" style={{ height: "96px" }} />
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 9999, background: "#0b3d2e", borderTop: "2px solid #c9a227", padding: "10px 12px", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", flexWrap: "wrap", direction: "rtl" }}>
      <span style={{ color: "#fff", fontWeight: "bold" }}>شارك الأجر</span>
      <a href={`https://wa.me/?text=${shareText}%0A${encodedUrl}`} target="_blank" rel="noreferrer" style={{ ...pill, background: "#128c4a" }}>واتساب</a>
      <a href={`https://t.me/share/url?url=${encodedUrl}&text=${shareText}`} target="_blank" rel="noreferrer" style={{ ...pill, background: "#1d7fb8" }}>تيليجرام</a>
      <span style={{ color: "#fff", fontWeight: "bold" }}>تابعنا</span>
      <a href="https://www.instagram.com/2zkar.99" target="_blank" rel="noreferrer" style={pill}>انستقرام</a>
      <a href="https://t.me/azkary777" target="_blank" rel="noreferrer" style={pill}>قناة تيليجرام</a>
    </div>
    </>
  );
}
