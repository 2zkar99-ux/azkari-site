const KAABA = { lat: 21.4225, lon: 39.8262 };
const rad = (d: number) => (d * Math.PI) / 180;
/** اتجاه القبلة بالدرجات من الشمال (0-360) */
export function qiblaBearing(lat: number, lon: number): number {
  const dLon = rad(KAABA.lon - lon);
  const y = Math.sin(dLon);
  const x = Math.cos(rad(lat)) * Math.tan(rad(KAABA.lat)) - Math.sin(rad(lat)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
export function directionName(deg: number): string {
  const names = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
  return names[Math.round(deg / 45) % 8];
}
/** الفرق الأقصر بين اتجاهين (-180..180) */
export function angleDiff(a: number, b: number): number {
  return ((a - b + 540) % 360) - 180;
}
