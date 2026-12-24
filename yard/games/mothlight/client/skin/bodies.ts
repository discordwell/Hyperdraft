export type Body = "crab" | "jelly" | "gull" | "ray" | "boss";

/** The later foes have bodies of their own (foes/) and drawings (drawings/); one of these five stands in where either is missing. */
const STAND_IN: Readonly<Record<string, Body>> = {
  post: "ray", clam: "crab", sprat: "jelly", puff: "ray", seal: "ray", port: "jelly", star: "crab", snuff: "gull", master: "boss", wright: "ray", catfish: "ray",
  horse: "ray", nest: "gull", egg: "jelly",
  wax: "jelly", leech: "ray", beadle: "gull", stone: "gull", effigy: "crab", chorister: "jelly", pane: "ray", window: "ray", cantor: "gull", verger: "gull",
  bell: "boss", organ: "boss", pipe: "jelly", organist: "ray", ebb: "gull", flow: "gull", abbot: "crab", candle: "boss", sexton: "crab",
  drop: "jelly", angler: "ray", gloam: "jelly", urchin: "jelly", weight: "crab", lamprey: "ray", dial: "boss", mourner: "gull", nautilus: "crab", fallen: "boss",
  albatross: "gull",
  ring: "boss", total: "boss", last: "boss", light: "crab", keeper: "crab", lit: "crab",
  whale: "ray", rib: "crab", heart: "jelly",
};

/** Which of the five a foe goes by, by its id ("moth_2_beadle"), or null for a key that is no foe's. */
export function bodyOf(key: string): { readonly act: number; readonly body: Body } | null {
  const [, act, name] = /moth_([123])_(\w+)$/.exec(key) ?? [];
  if (act === undefined || name === undefined) return null;
  const own = (["crab", "jelly", "gull", "ray", "boss"] as const).find((b) => b === name);
  const body = own ?? STAND_IN[name];
  return body === undefined ? null : { act: Number(act), body };
}
