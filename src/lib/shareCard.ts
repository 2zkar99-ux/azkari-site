import { recordShare } from './metrics';

// بطاقة صورة قابلة للمشاركة لكل ذكر/دعاء/حديث — تُرسم في المتصفح
// (Canvas) بهوية أذكاري: أخضر داكن/ذهبي، عناوين رقعة ونص نسخ كلاسيكي
// بتباعد أسطر واسع، ورابط الموقع أسفل البطاقة. بلا أي خدمة خارجية:
// الخطوط من Google Fonts نفسه المستخدم أصلاً في الموقع، وتُحمَّل
// عند أول طلب بطاقة فقط حتى لا تثقل تحميل الصفحة.
export const CARD_W = 1080;
export const CARD_H = 1350;
const SITE = 'azkari-site-murex.vercel.app';
const TEXT_W = 840; // عرض النص داخل الإطار الذهبي
const BODY_TOP = 430; // بداية منطقة النص بعد الترويسة والعنوان
const BODY_BOTTOM = 1120; // نهاية منطقة النص قبل المصدر والتذييل
export const LINE_HEIGHT = 2; // تباعد واسع حتى لا تتشابك الأسطر العربية

type Measure = (text: string, fontSize: number) => number;

// تقسيم النص إلى أسطر تناسب العرض، مع احترام فواصل الأسطر الأصلية.
export function wrapLines(text: string, maxWidth: number, fontSize: number, measure: Measure): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let line = words[0];
    for (const word of words.slice(1)) {
      if (measure(`${line} ${word}`, fontSize) <= maxWidth) line += ` ${word}`;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}

// أكبر حجم خط (54 نزولاً إلى 32) يجعل النص كاملاً داخل منطقة البطاقة.
export function layoutCard(text: string, measure: Measure): { fontSize: number; lines: string[] } {
  const avail = BODY_BOTTOM - BODY_TOP;
  for (let size = 54; size >= 32; size -= 2) {
    const lines = wrapLines(text, TEXT_W, size, measure);
    if (lines.length * size * LINE_HEIGHT <= avail) return { fontSize: size, lines };
  }
  const lines = wrapLines(text, TEXT_W, 32, measure);
  const maxLines = Math.floor(avail / (32 * LINE_HEIGHT));
  return { fontSize: 32, lines: lines.slice(0, maxLines) };
}

let fontsRequested = false;
async function ensureFonts(): Promise<void> {
  try {
    if (!fontsRequested) {
      fontsRequested = true;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Noto+Naskh+Arabic:wght@500;700&display=swap';
      document.head.appendChild(link);
    }
    await Promise.race([
      Promise.all([
        document.fonts.load('700 64px "Aref Ruqaa"'),
        document.fonts.load('700 54px "Noto Naskh Arabic"'),
      ]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch { /* عند تعذر التحميل تُستخدم خطوط الموقع الحالية (Amiri) */ }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export interface CardContent { title: string; text: string; note?: string }

async function drawCard({ title, text, note }: CardContent): Promise<Blob | null> {
  await ensureFonts();
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#0a2e22');
  bg.addColorStop(0.55, '#04150f');
  bg.addColorStop(1, '#02120f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // إطار ذهبي مزدوج بهوية الموقع
  ctx.strokeStyle = '#C9A227';
  ctx.lineWidth = 5;
  roundRect(ctx, 36, 36, CARD_W - 72, CARD_H - 72, 48);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  roundRect(ctx, 54, 54, CARD_W - 108, CARD_H - 108, 38);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';

  // الترويسة: اسم الموقع بخط الرقعة
  ctx.fillStyle = '#f2d67a';
  ctx.font = '700 72px "Aref Ruqaa", "Amiri", serif';
  ctx.fillText('أذكاري', CARD_W / 2, 150);

  // زخرفة فاصلة: خطان ومعيّن ذهبي
  ctx.strokeStyle = '#C9A227';
  ctx.lineWidth = 2;
  for (const [x1, x2] of [[CARD_W / 2 - 220, CARD_W / 2 - 40], [CARD_W / 2 + 40, CARD_W / 2 + 220]]) {
    ctx.beginPath(); ctx.moveTo(x1, 225); ctx.lineTo(x2, 225); ctx.stroke();
  }
  ctx.fillStyle = '#C9A227';
  ctx.beginPath();
  ctx.moveTo(CARD_W / 2, 208); ctx.lineTo(CARD_W / 2 + 17, 225);
  ctx.lineTo(CARD_W / 2, 242); ctx.lineTo(CARD_W / 2 - 17, 225);
  ctx.closePath(); ctx.fill();

  // العنوان بالرقعة
  ctx.fillStyle = '#f7ecd0';
  ctx.font = '400 58px "Aref Ruqaa", "Amiri", serif';
  const titleLines = wrapLines(title, TEXT_W, 58, (t) => ctx.measureText(t).width).slice(0, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, CARD_W / 2, 300 + i * 78));

  // نص الذكر/الدعاء/الحديث بالنسخ الكلاسيكي وتباعد واسع، متمركز عمودياً
  const measure: Measure = (t, size) => {
    ctx.font = `700 ${size}px "Noto Naskh Arabic", "Amiri", serif`;
    return ctx.measureText(t).width;
  };
  const { fontSize, lines } = layoutCard(text, measure);
  ctx.font = `700 ${fontSize}px "Noto Naskh Arabic", "Amiri", serif`;
  ctx.fillStyle = '#ffffff';
  const blockH = lines.length * fontSize * LINE_HEIGHT;
  const startY = BODY_TOP + (BODY_BOTTOM - BODY_TOP - blockH) / 2 + fontSize * LINE_HEIGHT / 2;
  lines.forEach((line, i) => ctx.fillText(line, CARD_W / 2, startY + i * fontSize * LINE_HEIGHT));

  // المصدر/عدد المرات
  if (note) {
    ctx.fillStyle = '#d9c27a';
    ctx.font = '500 32px "Noto Naskh Arabic", "Amiri", serif';
    ctx.fillText(note, CARD_W / 2, 1175);
  }

  // التذييل: رابط الموقع
  ctx.direction = 'ltr';
  ctx.fillStyle = '#f2d67a';
  ctx.font = '600 34px "Cairo", sans-serif';
  ctx.fillText(SITE, CARD_W / 2, 1255);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// زر «صورة» بجانب مشاركة النص: مشاركة ملف الصورة إن دعمها الجهاز،
// وإلا تنزيلها. يُقاس recordShare عند نجاح المشاركة أو التنزيل فقط،
// ولا يُقاس عند إلغاء المستخدم.
export async function shareCardImage(content: CardContent, setBanner: (msg: string) => void): Promise<void> {
  const blob = await drawCard(content).catch(() => null);
  if (!blob) { setBanner('تعذر إنشاء الصورة'); return; }
  const file = new File([blob], 'azkari-card.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: content.title });
      recordShare();
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return; // ألغى المستخدم
      // أي فشل آخر: نكمل إلى التنزيل
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'azkari-card.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  recordShare();
  setBanner('تم تنزيل صورة البطاقة');
}
