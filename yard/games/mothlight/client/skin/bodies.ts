export type Body = "crab" | "jelly" | "gull" | "ray" | "boss";

/** Foes with no body of their own yet, and the nearest one they wear. */
const WEARS: Readonly<Record<string, Body>> = {
  post: "crab", clam: "crab", sprat: "jelly", puff: "jelly", seal: "ray", port: "jelly", star: "jelly", snuff: "gull",
  wax: "jelly", leech: "jelly", beadle: "crab", stone: "gull", effigy: "crab", chorister: "jelly", pane: "ray", window: "ray", cantor: "gull",
  bell: "boss", organ: "boss", pipe: "jelly", organist: "ray",
  drop: "jelly", angler: "ray", gloam: "jelly", urchin: "crab", weight: "crab", lamprey: "ray", dial: "boss", mourner: "gull",
  ring: "boss", total: "boss", last: "boss", light: "crab", keeper: "crab", lit: "crab",
};

/** The body a foe is drawn with, by its id ("moth_2_beadle"), or null for a key that is no foe's. */
export function bodyOf(key: string): { readonly act: number; readonly body: Body } | null {
  const [, act, name] = /moth_([123])_(\w+)$/.exec(key) ?? [];
  if (act === undefined || name === undefined) return null;
  const own = (["crab", "jelly", "gull", "ray", "boss"] as const).find((b) => b === name);
  const body = own ?? WEARS[name];
  return body === undefined ? null : { act: Number(act), body };
}
