import { describe, expect, it } from "vitest";
import { MAX_STRETCH, MIN_STRETCH, fitStretch, shareStretch, wordWidth } from "../src/lib/stretch";

describe("fitStretch", () => {
  it("stretches short lines more than long ones", () => {
    expect(fitStretch("Short", 5)).toBeGreaterThan(fitStretch("A much longer line", 5));
  });

  it("stays inside the font's width axis", () => {
    expect(fitStretch("x", 100)).toBe(MAX_STRETCH);
    expect(fitStretch("x".repeat(200), 1)).toBe(MIN_STRETCH);
  });
});

describe("shareStretch", () => {
  const total = 4.4;

  it("keeps the word the same width wherever the focus is", () => {
    for (const focus of [-0.5, 0, 0.2, 0.5, 0.8, 1, 1.5]) {
      expect(wordWidth("Zaidana", shareStretch("Zaidana", focus, total))).toBeCloseTo(total, 1);
    }
  });

  it("gives the most stretch to the letter under the focus", () => {
    const stretch = shareStretch("Zaidana", 0.5, total);
    expect(stretch[3]).toBe(Math.max(...stretch));
    expect(Math.max(...stretch)).toBeLessThanOrEqual(MAX_STRETCH);
    expect(Math.min(...stretch)).toBeGreaterThanOrEqual(MIN_STRETCH);
  });
});
