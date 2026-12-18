// وقت الدوادمي دائماً بتوقيت Asia/Riyadh، لا بتوقيت جهاز الزائر.
export function riyadhParts(offsetDays = 0): { ds: string; min: number; sec: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const v: Record<string, string> = {};
  parts.forEach((x) => { v[x.type] = x.value; });
  const d = new Date(Date.UTC(Number(v.year), Number(v.month) - 1, Number(v.day) + offsetDays));
  const ds = String(d.getUTCDate()).padStart(2, '0') + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + d.getUTCFullYear();
  return { ds, min: Number(v.hour) * 60 + Number(v.minute), sec: Number(v.hour) * 3600 + Number(v.minute) * 60 + Number(v.second) };
}

// مواقيت الدوادمي من Aladhan — تقويم أم القرى (method=4).
export const aladhanUrl = (ds: string) =>
  'https://api.aladhan.com/v1/timings/' + ds + '?latitude=24.51&longitude=44.39&method=4';
