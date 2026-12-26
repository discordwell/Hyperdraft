// The three inks and the paper, and what each colour of the look before is in them. All that is written or drawn as a sign is in
// one of the three: black, brick red for blood and danger, blue for what is hers and what the player may do.

export const INKS = { black: "#26212c", red: "#942418", blue: "#134b82", paper: "#fbf0da", /** What is spent, gone or not yet there; never words. */ grey: "#9a929c" } as const;
type Ink = keyof typeof INKS;
type Rgb = readonly [r: number, g: number, b: number];
const rgbOf = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
const OWN = new Set(Object.values(INKS).map((hex) => rgbOf(hex).join()));

/** The parts of a colour as style sheets and canvases write one; null where it is another word. */
export function parts(css: string): { readonly rgb: Rgb; readonly alpha: number } | null {
  if (css[0] === "#") { const long = css.length < 7 ? `#${[...css.slice(1)].map((c) => c + c).join("")}` : css; return /^#[\da-f]{6}([\da-f]{2})?$/i.test(long) ? { rgb: rgbOf(long), alpha: long.length === 9 ? parseInt(long.slice(7), 16) / 255 : 1 } : null; }
  const is = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/.exec(css);
  return is === null ? null : { rgb: [+is[1]!, +is[2]!, +is[3]!], alpha: is[4] === undefined ? 1 : +is[4] / (is[5] === "%" ? 100 : 1) };
}
export const mixed = (ink: Ink, alpha = 1): string => (alpha >= 1 ? INKS[ink] : `rgba(${rgbOf(INKS[ink]).join()},${Math.round(alpha * 1000) / 1000})`);
/** Which ink a colour of the look before is: light and plain is black, dark and plain is the paper, the rest goes by its hue. */
export function inkFor([r, g, b]: Rgb): Ink {
  const top = Math.max(r, g, b), low = Math.min(r, g, b), much = top - low;
  if (much < 48) return top + low > 168 ? "black" : "paper";
  const hue = ((top === r ? (g - b) / much : top === g ? 2 + (b - r) / much : 4 + (r - g) / much) * 60 + 360) % 360;
  return hue < 28 || hue > 318 ? "red" : hue > 262 ? "black" : "blue";
}
const had = new Map<string, string>();
/** A colour of the look before in ink; one that is ink already stays. What lies under words is paper and covers more than the dark did. */
export function inkOf(css: string): string {
  let is = had.get(css);
  if (is !== undefined) return is;
  const of = parts(css);
  if (of === null || of.alpha === 0 || OWN.has(of.rgb.map(Math.round).join())) is = css;
  else { const ink = inkFor(of.rgb); is = mixed(ink, ink === "paper" && of.alpha > 0.35 ? Math.max(0.96, of.alpha) : of.alpha); }
  if (had.size > 2000) had.clear();
  had.set(css, is);
  return is;
}
