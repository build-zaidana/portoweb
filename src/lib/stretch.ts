/**
 * Width math for the display face (Anybody, weight 750–800).
 * Its glyph widths grow linearly along the width axis, so "how far must this line stretch
 * to fill the row?" is plain arithmetic instead of trial and error.
 * Pure functions only: used at build time, in the browser, and in tests.
 */

/** Width in em at stretch 50%, and em added per 100% of stretch (measured, weight 800, -0.02em tracking). */
const wordmarkGlyphs: Record<string, { base: number; slope: number }> = {
  Z: { base: 0.21, slope: 0.76 },
  a: { base: 0.33, slope: 0.7 },
  i: { base: 0.15, slope: 0.28 },
  d: { base: 0.32, slope: 0.73 },
  n: { base: 0.32, slope: 0.7 },
};
const average = { base: 0.3, slope: 0.64 };

export const MIN_STRETCH = 50;
export const MAX_STRETCH = 150;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Stretch (in %) that makes a line of running text about `widthEm` wide. Errs on the narrow side. */
export function fitStretch(text: string, widthEm: number, min = MIN_STRETCH, max = MAX_STRETCH): number {
  const perGlyph = (widthEm * 0.92) / Math.max(1, text.length);
  return Math.round(clamp(50 + ((perGlyph - average.base) / average.slope) * 100, min, max));
}

/**
 * Shares a fixed amount of stretch between the letters of a word. Letters near `focus`
 * (0 = left edge, 1 = right edge) get more, the others give theirs up, so the word keeps
 * the same total width wherever the focus is.
 */
export function shareStretch(word: string, focus: number, totalEm: number): number[] {
  const glyphs = [...word].map((char) => wordmarkGlyphs[char] ?? average);
  const spare = totalEm - glyphs.reduce((sum, g) => sum + g.base, 0);
  const pull = glyphs.map((_, i) => {
    const distance = (i + 0.5) / glyphs.length - focus;
    return 0.16 + Math.exp(-(distance * distance) / 0.06);
  });
  // Letters that hit the axis limit hand the rest back to the others (settles in a few passes).
  const stretch = glyphs.map(() => 0);
  const open = new Set(glyphs.keys());
  let left = spare;
  while (open.size > 0) {
    const weight = [...open].reduce((sum, i) => sum + pull[i]! * glyphs[i]!.slope, 0);
    const k = left / weight;
    const full = [...open].filter((i) => pull[i]! * k >= 1);
    if (full.length === 0) {
      for (const i of open) stretch[i] = pull[i]! * k;
      break;
    }
    for (const i of full) {
      stretch[i] = 1;
      left -= glyphs[i]!.slope;
      open.delete(i);
    }
  }
  return stretch.map((s) => Math.round((50 + clamp(s, 0, 1) * 100) * 10) / 10);
}

/** Total width of a word in em when its letters have the given stretches. */
export function wordWidth(word: string, stretch: readonly number[]): number {
  return [...word].reduce((sum, char, i) => {
    const glyph = wordmarkGlyphs[char] ?? average;
    return sum + glyph.base + (glyph.slope * ((stretch[i] ?? 100) - 50)) / 100;
  }, 0);
}
