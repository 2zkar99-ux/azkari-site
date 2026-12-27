// صور OG (1200×630) محفوظة نصياً base64 في assets/og/*.png.b64 لأن أداة
// الدفع الحالية لا تنقل الملفات الثنائية؛ تُفكّ هنا قبل البناء إلى
// public/og/*.png فينسخها Vite إلى dist/og/. الملفات المولّدة في .gitignore.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "assets", "og");
const out = join(root, "public", "og");
mkdirSync(out, { recursive: true });
let count = 0;
for (const name of readdirSync(src)) {
  if (!name.endsWith(".png.b64")) continue;
  const b64 = readFileSync(join(src, name), "utf8").replace(/\s+/g, "");
  writeFileSync(join(out, name.slice(0, -4)), Buffer.from(b64, "base64"));
  count++;
}
console.log(`og: decoded ${count} images`);

// صور محسّنة (أيقونات/صور أقسام) محفوظة نصياً لنفس سبب صور OG؛
// تُفكّ فوق النسخ الثقيلة في public/ قبل البناء فيصل dist بالنسخ الخفيفة.
const optSrc = join(root, "assets", "optimized");
let opt = 0;
const walk = (dir, rel) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(join(dir, e.name), r);
    else if (e.name.endsWith(".b64")) {
      const target = join(root, "public", r.slice(0, -4));
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, Buffer.from(readFileSync(join(dir, e.name), "utf8").replace(/\s+/g, ""), "base64"));
      opt++;
    }
  }
};
walk(optSrc, "");
console.log(`optimized: decoded ${opt} images`);
