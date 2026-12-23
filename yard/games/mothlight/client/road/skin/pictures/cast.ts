// Who stands in a picture of the road, and what light falls on them there. `Paint` notes them as it draws and the picture
// carries them; skin/figures.ts draws each once for its picture, from the bodies the fights are fought with, and
// road/figure.ts lays them over the painting, where they can move.

/** `stands` and looks; `lifts` the lantern; `reaches` with the free hand; `sits`; `perches` on an edge, his feet over what is below, that edge at his y; `turns` his back on us, the lantern held up; `sleeps` on his side, or `dozes` so in a small bed; `fallen`, his lantern out beside him; `sails`, his wings drawn up to be small on a chart. For an eye that is not across the water from him: `lands` with his wings spread flat; `warms` both hands at a fire between us, his lantern put down; `leans` over an edge, what is under it hidden, the lantern let down on a long arm; `gropes` toward us with an open hand. From straight above he `lies` on his back and looks up, or is `abed`. */
export type Stance = "stands" | "lifts" | "sails" | "reaches" | "sits" | "turns" | "sleeps" | "dozes" | "fallen" | "perches" | "lands" | "warms" | "leans" | "gropes" | "lies" | "abed";
/** A light of the painting: where, how far it reaches, and how strong it is, 0 to 1; warm, but where it says its color. */
export type Light = { readonly x: number; readonly y: number; readonly r: number; readonly a: number; readonly color?: string };
/** Where he is seen from, if not from across the water: how many degrees we look down on him (90 from straight above, below 0 from under him); how near the eye is, in his heights, and how high up him it looks, so that what he holds out to us is large; how far he is turned on the page, in degrees to the left. */
export type Eye = { readonly down?: number; readonly near?: number; readonly at?: number; readonly roll?: number };

export type Figure = {
  /** `pip`, or a foe by its body's name. */
  readonly who: string;
  readonly stance: Stance;
  /** Where the feet are, and how high it stands, in the picture's px. */
  readonly x: number; readonly y: number; readonly h: number;
  /** It looks to the left. */
  readonly flip?: true;
  /** Toward what it looks, in degrees: away from us (0 straight at us, 90 across the picture), and up. */
  readonly look: readonly [turn: number, up: number];
  readonly eye?: Eye;
  /** How far its lantern's light goes, as one of this height would throw it: his own height as a rule. */
  readonly shines?: number;
  /** Where still water under it gives it back. */
  readonly mirror?: number;
  /** Only while the night of a cove goes by, or only while it does not. */
  readonly when?: "asleep" | "awake";
  /** The file it shares with other pictures; else it has one of its own, by its picture's name. */
  readonly as?: string;
};
/** What a picture carries of them: whose night it is, where its moon stands, and its lights. */
export type Cast = { readonly act: 1 | 2 | 3; readonly moon: readonly [x: number, y: number] | null; readonly lights: readonly Light[]; readonly figures: readonly Figure[] };

/** What is inside the Whale is met inside it, and nowhere else. */
export const WHOLE: Readonly<Record<string, string>> = { moth_3_rib: "moth_3_whale", moth_3_heart: "moth_3_whale" };
export const wholeOf = (foe: string): string => WHOLE[foe] ?? foe;
/** The file of a foe that stands over Pip on the last page. */
export const overPip = (foe: string): string => `foe-${wholeOf(foe)}`;

/** Pip as he goes over the chart, small: his lantern up, and nothing but it to light him. */
export const MARK: Figure = { who: "pip", stance: "sails", look: [24, 4], x: 200, y: 200, h: 104, as: "mark" };

/** About where the lantern's flame is, in his heights from his feet: across the way he looks, and up. */
const FLAMES: Readonly<Record<Stance, readonly [number, number]>> = { stands: [0.38, 0.2], lifts: [0.43, 0.36], sails: [0.4, 0.3], reaches: [0.02, 0.2], sits: [0.34, 0.04], turns: [0.24, 0.34], sleeps: [0.3, 0.1], dozes: [-0.8, 0.1], fallen: [0, 0], perches: [0.38, 0.03], lands: [0.11, 0.27], warms: [0.463, 0.265], leans: [0.16, -0.04], gropes: [0.41, 0.14], lies: [0.57, 0.22], abed: [-0.2, -0.32] };
export const flameOf = (f: Pick<Figure, "stance" | "x" | "y" | "h" | "flip">): { readonly x: number; readonly y: number } => ({ x: f.x + (f.flip === true ? -1 : 1) * FLAMES[f.stance][0] * f.h, y: f.y - FLAMES[f.stance][1] * f.h });

const short = (_: string, v: unknown): unknown => (typeof v === "number" ? Math.round(v * 10) / 10 : v);
export const castSaid = (cast: Cast): string => (cast.figures.length === 0 ? "" : `<metadata id="cast">${JSON.stringify(cast, short)}</metadata>`);
export function castIn(svg: string): Cast | null {
  const said = /<metadata id="cast">(.*?)<\/metadata>/.exec(svg)?.[1];
  return said === undefined ? null : (JSON.parse(said) as Cast);
}
/** The file of a picture's `i`th figure, and its entry in pictures/cast.json. */
export const fileOf = (picture: string, figure: Figure, i: number): string => figure.as ?? (i === 0 ? picture : `${picture}-${i}`);

/** Where in a picture's drawing its `i`th figure stands: what is drawn after it stands before it. */
export const placeMark = (i: number): string => `<!--cast ${i}-->`;
/** What of `svg` stands before its `i`th figure, cut to the box `x y w h` around it; null where nothing does. */
export function before(svg: string, i: number, box: readonly [number, number, number, number]): string | null {
  const mark = placeMark(i), at = svg.indexOf(mark), defs = svg.indexOf("</defs>");
  if (at < 0 || defs < 0) return null;
  const rest = svg.slice(at + mark.length).replace(/<!--cast \d+-->/g, "");
  if (rest === "</svg>") return null;
  return svg.slice(0, defs + 7).replace(/viewBox="[^"]*"/, `width="${Math.ceil(box[2])}" height="${Math.ceil(box[3])}" viewBox="${box.map((n) => n.toFixed(1)).join(" ")}"`).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="none"') + rest;
}
