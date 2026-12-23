// Who of the foes has a body out of a file (skin/figures/<file>.glb) in place of the one drawn in code, by the art key he
// stands under, and how that body goes and falls. Files come one by one: a foe that stands in no row here is drawn as he
// always was. The page asks it who is ahead, before any 3D is here, so nothing of the 3D library's is imported.

import type { Falls, GoesBy } from "../../../packages/shell/src/cinema/figure/index.ts";
import { game } from "../content/index.ts";
import type { SpotId } from "./spots.ts";
import { spotOf } from "./spots.ts";

/** One that moves by itself: by the clips in its file, and by its bones where it has no clip. */
type ByItself = {
  readonly posed?: never;
  /** How it goes down (the shell's cinema/figure/falls.ts) and how it goes on its feet (steps.ts beside it). */
  readonly falls: Falls;
  readonly goes: GoesBy;
  /** Its foot on the stones, as it is heard (audio/patches.ts). */
  readonly foot: "foe.step.man" | "foe.step.heavy";
  /** The part that comes to pieces as he lands, by its name in the file. */
  readonly breaks?: string;
};
/**
 * One that the figure drawn in code poses, unseen, by the names of its joints (the shell's cinema/figure/follow.ts), as she
 * is through every trick of hers. `keeps`: what of that figure is still seen, her board.
 */
type Posed = { readonly posed: true; readonly keeps: readonly string[] };
export type Body = (ByItself | Posed) & {
  /** What the file's own colours are taken down by, so that he stands in the same dirt and the same night as the place and she do. */
  readonly tint?: number;
};

export const BODIES = {
  brute: { falls: "tree", goes: "stamps", foot: "foe.step.heavy", breaks: "weapon-crate" },
  trooper: { falls: "fold", goes: "runs", foot: "foe.step.man", tint: 0x9ca8af },
} as const satisfies Readonly<Record<string, Body>>;
export type BodyId = keyof typeof BODIES;

/** Who stands in it, and what of him is his own. */
export type Wears = {
  readonly body: BodyId;
  /** How high its crown stands, as a share of the height the foe is drawn at (his weapon may stand over it), so that his plate and his number stay where they are. */
  readonly tall: number;
  /** The parts of the file he goes without, and a tint of his own: he has to be told from the others in the same body. */
  readonly without?: readonly string[];
  readonly tint?: number;
};
/** Whose body each foe has, and she (`player`) once she has one. */
export const WHOSE: Readonly<Partial<Record<string, Wears>>> = {
  brute: { body: "brute", tall: 0.966 },
  trooper: { body: "trooper", tall: 0.98 },
  unpaid: { body: "trooper", tall: 0.98 },
  // He carries nothing on his back; his men do. His coat is the better one.
  sergeant: { body: "trooper", tall: 1.03, without: ["pack"], tint: 0x95767e },
  front_trooper: { body: "trooper", tall: 0.98 },
  deep_trooper: { body: "trooper", tall: 0.98 },
};

/** The row of whoever is drawn under a key (`enemy/brute`, `player~spin`), or null. */
export const whoseBody = (key: string): Wears | null => WHOSE[key.slice(key.lastIndexOf("/") + 1).split("~")[0]!] ?? null;

/** The bodies the fight on the stage stands its foes in: those that were here as it began. */
let standing: ReadonlySet<BodyId> = new Set();
export const standsIn = (now: Iterable<BodyId>): void => void (standing = new Set(now));
/** Whether a foe of this fight stands in a body out of a file, so that it goes on legs of its own. */
export const hasLegs = (foe: string): boolean => {
  const body = WHOSE[foe]?.body;
  return body !== undefined && standing.has(body);
};

type Fights = Readonly<Record<string, { readonly act: number; readonly tier: string; readonly name: string }>>;
const CASES = game.content.cases as Fights;
const FOES = game.content.enemies as Readonly<Record<string, unknown>>;

/** Every foe named in it: those who stand there as it begins, who come in later, and whom one of them calls. */
function foesOf(fight: string): ReadonlySet<string> {
  const met = new Set<string>();
  const read = (node: unknown): void => {
    if (Array.isArray(node)) node.forEach(read);
    if (node === null || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (key !== "enemy" || typeof value !== "string" || !(value in FOES)) read(value);
      else if (!met.has(value)) {
        met.add(value);
        read(FOES[value]);
      }
    }
  };
  read(CASES[fight]);
  return met;
}

const KNOWN = new Map<string, readonly BodyId[]>();
/** The files a fight stands her and its foes in, each once: whoever stands there first, first. */
export function bodiesIn(fight: string): readonly BodyId[] {
  const known = KNOWN.get(fight);
  if (known !== undefined) return known;
  const all = [...new Set(["player", ...foesOf(fight)].flatMap((f) => whoseBody(f)?.body ?? []))];
  KNOWN.set(fight, all);
  return all;
}

/** Those of the fights at a spot. */
export const bodiesAt = (spot: SpotId): readonly BodyId[] => [...new Set(spotOf(spot).fights.flatMap((f) => bodiesIn(f.replace(/-/g, "_"))))];

/** Those of a whole act, in the order its fights are written. */
export const bodiesInAct = (act: number): readonly BodyId[] => [...new Set(Object.keys(CASES).filter((c) => CASES[c]!.act === act).flatMap(bodiesIn))];
