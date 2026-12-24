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
