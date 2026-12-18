export function PageHero({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div className="hero">
      <img src={`/img/${icon}.webp?v=3`} alt="" width="72" height="72" />
      <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
    </div>
  );
}
