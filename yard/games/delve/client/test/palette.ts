// LN9 is still binding on the palette. Use the art check's CIELAB and hue
// boundaries for the actual pixels, including shadows, text and controls.
export type RGB = readonly [number, number, number];
export const rgbOf = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;

export function lab(hex: string): { readonly L: number; readonly C: number } {
  const [r, g, b] = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as RGB;
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116));
  const a = 500 * (f[0]! - f[1]!);
  const bb = 200 * (f[1]! - f[2]!);
  return { L: 116 * f[1]! - 16, C: Math.hypot(a, bb) };
}

/** HSV hue in degrees: the measure puts a saturated colour into its band by it. */
export function hue(hex: string): number {
  const [r, g, b] = rgbOf(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Saturated (C* 20 or more, L* 20 or more) and in the red or orange band (hue 345 to 45). */
export const redOrOrange = (hex: string): boolean => {
  const { L, C } = lab(hex);
  const h = hue(hex);
  return C >= 20 && L >= 20 && (h >= 345 || h < 45);
};
export const nearBlack = (hex: string): boolean => lab(hex).L < 20;

// Do not let a warm minority lead a mostly neutral frame. Compare the two
// warm bands together against the strongest individual other 30° band.
// Also cap both problem shares at 12% of the complete screen.
export function shares(histogram: Iterable<readonly [string,number]>) {
  let pixels=0, warm=0, black=0;
  const bands = new Array<number>(12).fill(0);
  for (const [ink,count] of histogram) {
    pixels += count;
    if (nearBlack(ink)) black += count;
    else if (redOrOrange(ink)) warm += count;
    else if (lab(ink).C >= 20) {
      const band = Math.floor((hue(ink)+15)/30)%12;
      bands[band] = bands[band]! + count;
    }
  }
  if (!pixels) throw new Error("No pixels measured");
  const peak = Math.max(...bands);
  const failed = warm > pixels*.12 || black > pixels*.12 || (warm > 0 && warm >= peak);
  const pct = (n:number) => (100*n/pixels).toFixed(2)+"%";
  const report = `red + orange ${pct(warm)}, near-black ${pct(black)}, strongest other band ${bands.indexOf(peak)*30}° ${pct(peak)}`;
  return { failed, report };
}
