// The twenty fights (T4 unit hunts, 2026-12-19): content/keys.ts `FIGHTS`, each a hunt of its hunter and the kin that
// stand as it opens (docs/yard/pelagic/mechanic/synthesis.md 10 and 14.5; the T3 simulation's cases where the page
// leaves a number open), named by the story's title of its scene (bible/story.ts), marked on the map with its family's
// mark (story synthesis 6.2, "The families"), with its `mech.fall`:
//
// - `fall`: Carmine's fight opens on the whale's 20 (12, 11.5); every other on an empty fall.
// - `kit`: Carmine's alone, where who comes to the whale stands on Maren's side (11.4, content/kit.ts).
// - `deeds` (draft-2 11.3, kept by 12; LN2042): Bring everyone through and Don't get touched in every fight, Win in a
//   crowd only in the Blue Shark's, where the story places it. Glim's fight reads Don't get touched alone: Whisk is gone
//   there, and the run's rule reads Bosun and Whisk both. Carmine's reads none: a deed pays catch, and his fight ends
//   the run.
//
// A hunt has no steps: it is won when its hunter falls and the kin flee (fall-hunt). Its opening line and its people
// are the story's to place: none stands here yet.

import type { CaseDef, Json } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import type { Family, FallCase, FightDeed } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import type { FightKey, Kin } from "./foes.ts";
import { foeId } from "./foes.ts";
import { FIGHTS, hunterOf } from "./keys.ts";

/** The whale's fall (12): the food Carmine's fight opens on. */
export const WHALE = 20;

/** Each family's mark on its stop (story synthesis 6.2, "The families"): what the player reads before choosing a fight. */
export const FAMILY_MARK: Readonly<Record<Family, string>> = {
  flashes: "Carmine's pack",
  threads: "stingers",
  teeth: "long teeth",
  lure: "hunters with lights",
  jaws: "big mouths",
  slime: "scavengers",
  legs: "shell and legs",
  eye: "an eye",
};

/** The acts' places, as the act cards name them (bible/story.ts). */
const PLACE = { 1: "The Blue", 2: "The Sparks", 3: "The Bottom" } as const;

type FightSpec = { readonly name: string; readonly kin: readonly Kin[]; readonly fall?: FallCase };

const two = (k: Kin): readonly Kin[] => [k, k];
const EVERY: readonly FightDeed[] = ["together", "untouched"];

/** Each fight: the story's title, the kin standing as it opens (left to right), and its `mech.fall`. */
export const FIGHT_SPECS: Readonly<Record<FightKey, FightSpec>> = {
  "a1-first-stragglers": { name: "Stragglers", kin: two("kin-squid") },
  "a1-first-threads": { name: "A Curtain of Threads", kin: two("kin-thread") },
  "a1-first-fangs": { name: "A Mouthful of Fangs", kin: [] },
  "a1-long": { name: "The Long One", kin: ["kin-thread", "kin-thread", "kin-thread"] },
  "a1-shark": { name: "Blue Shark", kin: [], fall: { deeds: [...EVERY, "crowd"] } },
  "a1-biggest": { name: "Carmine's Biggest", kin: two("kin-squid") },
  "a2-first-lamp": { name: "A Little Lamp", kin: ["kin-light"] },
  "a2-first-teeth": { name: "Teeth That Don't Fit", kin: [] },
  "a2-first-cold": { name: "Cold Squid", kin: two("kin-squid") },
  "a2-fangtooth": { name: "Fangtooth", kin: [] },
  "a2-red": { name: "A Red Light", kin: ["kin-light"] },
  "a2-giant": { name: "The Long Arms", kin: [] },
  "a3-first-slime": { name: "Hagfish", kin: two("kin-hagfish") },
  "a3-first-shells": { name: "Shell and Legs", kin: two("kin-isopod") },
  "a3-first-frozen": { name: "Frozen Squid", kin: two("kin-squid") },
  "a3-unfed": { name: "The One That Hasn't Eaten", kin: [] },
  "a3-spider": { name: "Long Legs", kin: two("kin-isopod") },
  "boss-1": { name: "Broadbill", kin: [] },
  "boss-2": { name: "Auntie Glim", kin: [], fall: { deeds: ["untouched"] } },
  // On the whale: his ring of four squid, the whale's 20, and the kit.
  "boss-3": { name: "Carmine", kin: ["kin-squid", "kin-squid", "kin-squid", "kin-squid"], fall: { fall: WHALE, kit: true } },
};

/** A fight's id in the content tables: its key as a content id. */
export const fightId = (key: string) => caseId(idOf(key));

function fightDef(f: (typeof FIGHTS)[number]): CaseDef {
  const spec = FIGHT_SPECS[f.key];
  if (spec === undefined) throw new Error(`no fight for the key ${f.key}`);
  const data: FallCase = spec.fall ?? { deeds: EVERY };
  const slot = (key: string) => ({ enemy: foeId(key), cast: null, ownStep: null });
  return {
    id: fightId(f.key),
    name: spec.name,
    mech: { [FALL]: data as unknown as Json },
    act: f.act,
    tier: f.tier,
    street: false,
    place: { plate: `bg/case/${idOf(f.key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(hunterOf(f.key)), ...spec.kin.map(slot)],
    waves: [],
    scene: { name: PLACE[f.act], pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(f.tier === "boss" ? {} : { marks: [FAMILY_MARK[f.family]] }),
  };
}

/** The twenty fights (14.5), in content/keys.ts's order. */
export const FIGHT_DEFS: readonly CaseDef[] = FIGHTS.map(fightDef);
