// Who of the foes has a body out of a file (skin/figures/<file>.glb) in place of the one drawn in code, by the art key he
// stands under, and how that body goes and falls. Files come one by one: a foe that stands in no row here is drawn as he
// always was. The page asks it who is ahead, before any 3D is here, so nothing of the 3D library's is imported.

import type { Falls, GoesBy } from "../../../packages/shell/src/cinema/figure/index.ts";
import { game } from "../content/index.ts";

export type Body = {
  /** How it goes down (the shell's cinema/figure/falls.ts) and how it goes on its feet (steps.ts beside it). */
  readonly falls: Falls;
  readonly goes: GoesBy;
  /** The part that comes to pieces as he lands, by its name in the file. */
  readonly breaks?: string;
};

export const BODIES = {
  brute: { falls: "tree", goes: "stamps", breaks: "weapon-crate" },
  trooper: { falls: "fold", goes: "runs" },
} as const satisfies Readonly<Record<string, Body>>;
export type BodyId = keyof typeof BODIES;

/**
 * Whose body each foe has. `tall`: how high its crown stands, as a share of the height the foe is drawn at (his weapon may
 * stand over it), so that his plate and his number stay where they are.
 */
export const WHOSE: Readonly<Partial<Record<string, { readonly body: BodyId; readonly tall: number }>>> = {
  brute: { body: "brute", tall: 0.966 },
  trooper: { body: "trooper", tall: 0.98 },
  unpaid: { body: "trooper", tall: 0.98 },
  sergeant: { body: "trooper", tall: 0.98 },
  front_trooper: { body: "trooper", tall: 0.98 },
  deep_trooper: { body: "trooper", tall: 0.98 },
};

/** The row of a foe by the key he is drawn under (`enemy/brute`), or null. */
export const whoseBody = (key: string) => WHOSE[key.slice(key.lastIndexOf("/") + 1)] ?? null;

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
/** The files a fight stands its foes in, each once: whoever stands there first, first. */
export function bodiesIn(fight: string): readonly BodyId[] {
  const known = KNOWN.get(fight);
  if (known !== undefined) return known;
  const all = [...new Set([...foesOf(fight)].flatMap((f) => whoseBody(f)?.body ?? []))];
  KNOWN.set(fight, all);
  return all;
}

/** Those of a whole act, in the order its fights are written. */
export const bodiesInAct = (act: number): readonly BodyId[] => [...new Set(Object.keys(CASES).filter((c) => CASES[c]!.act === act).flatMap(bodiesIn))];
