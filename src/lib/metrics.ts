// قياس خفيف محلي فقط: عدّادات مشاركة وتثبيت ومصدر UTM في متصفح
// الزائر نفسه، بلا أي خدمة خارجية وبلا بيانات شخصية. المفتاح يحتوي
// "user" حتى لا يمسحه تنظيف localStorage اليومي في main.tsx.
export const METRICS_KEY = "azkari_user_metrics";

export interface Metrics {
  shares: number;
  installs: number;
  utm: Record<string, number>;
}

type Store = Pick<Storage, "getItem" | "setItem">;

const empty = (): Metrics => ({ shares: 0, installs: 0, utm: {} });

function count(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

export function parseMetrics(raw: string | null): Metrics {
  try {
    const o = JSON.parse(raw ?? "") as Partial<Metrics> | null;
    if (!o || typeof o !== "object" || Array.isArray(o)) return empty();
    const utm: Record<string, number> = {};
    if (o.utm && typeof o.utm === "object" && !Array.isArray(o.utm)) {
      for (const [k, v] of Object.entries(o.utm)) {
        const n = count(v);
        if (n > 0 && k.length <= 64) utm[k] = n;
      }
    }
    return { shares: count(o.shares), installs: count(o.installs), utm };
  } catch {
    return empty();
  }
}

function update(fn: (m: Metrics) => void, store?: Store): Metrics {
  const m = empty();
  try {
    const s = store ?? localStorage;
    const cur = parseMetrics(s.getItem(METRICS_KEY));
    fn(cur);
    s.setItem(METRICS_KEY, JSON.stringify(cur));
    return cur;
  } catch {
    return m;
  }
}

export function recordShare(store?: Store): Metrics {
  return update((m) => { m.shares += 1; }, store);
}

export function recordInstall(store?: Store): Metrics {
  return update((m) => { m.installs += 1; }, store);
}

// مصدر واحد مركّب: source/medium/campaign بعد تنقيته وتقييد طوله.
export function utmKey(search: string): string | null {
  const p = new URLSearchParams(search);
  const clean = (v: string | null) =>
    (v ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  const source = clean(p.get("utm_source"));
  if (!source) return null;
  return [source, clean(p.get("utm_medium")), clean(p.get("utm_campaign"))]
    .filter(Boolean)
    .join("/");
}

export function captureUtm(search: string, store?: Store): Metrics | null {
  const key = utmKey(search);
  if (!key) return null;
  return update((m) => { m.utm[key] = (m.utm[key] ?? 0) + 1; }, store);
}

// يُستدعى مرة عند بدء التطبيق: التقاط UTM مرة في الجلسة + عدّ التثبيت.
export function initMetrics(): void {
  try {
    if (!sessionStorage.getItem("azkari_utm_counted")) {
      if (captureUtm(window.location.search)) {
        sessionStorage.setItem("azkari_utm_counted", "1");
      }
    }
  } catch { /* التخزين غير متاح */ }
  window.addEventListener("appinstalled", () => recordInstall());
}
