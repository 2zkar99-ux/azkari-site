// حارس حجم الحزم: يمنع رجوع تضخم الحزمة الأولى أو حزمة المصحف بصمت.
// الحدود بهامش فوق قياس 28 ديسمبر 2026 (أولى ~125KB gzip، مصحف ~287KB).
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = new URL('../dist/assets/', import.meta.url).pathname;
const files = readdirSync(dir);
const limits = [
  { label: 'initial JS', match: /^index-.*\.js$/, maxGzip: 150_000 },
  { label: 'initial CSS', match: /^index-.*\.css$/, maxGzip: 15_000 },
  { label: 'Quran section JS (lazy)', match: /^QuranSection-.*\.js$/, maxGzip: 360_000 },
];

let failed = false;
for (const { label, match, maxGzip } of limits) {
  const name = files.find((f) => match.test(f));
  if (!name) {
    console.error(`missing bundle: ${label}`);
    failed = true;
    continue;
  }
  const gzip = gzipSync(readFileSync(join(dir, name))).length;
  const ok = gzip <= maxGzip;
  console.log(`${ok ? 'ok' : 'OVER'} ${label}: ${name} gzip=${gzip} limit=${maxGzip}`);
  if (!ok) failed = true;
}
process.exit(failed ? 1 : 0);
