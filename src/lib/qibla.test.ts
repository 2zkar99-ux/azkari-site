import { describe, expect, it } from "vitest";
import { angleDiff, directionName, qiblaBearing } from "./qibla";
describe("qibla", () => {
  it("الدوادمي نحو 235 جنوب غرب", () => {
    const b = qiblaBearing(24.51, 44.39);
    expect(b).toBeGreaterThan(230); expect(b).toBeLessThan(240);
    expect(directionName(b)).toBe("جنوب غرب");
  });
  it("الرياض نحو 244", () => { const b = qiblaBearing(24.71, 46.67); expect(b).toBeGreaterThan(240); expect(b).toBeLessThan(248); });
  it("شمال مكة تقريباً جنوب", () => { expect(directionName(qiblaBearing(30, 39.83))).toBe("جنوب"); });
  it("angleDiff", () => { expect(angleDiff(10, 350)).toBe(20); expect(angleDiff(350, 10)).toBe(-20); });
});
