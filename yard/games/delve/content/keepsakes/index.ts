// The pool's keepsakes (A3 r1; part P-keepsakes): each a core `RelicDef` keyed `delve_<key>` by its skeleton entry
// (content/pool/skeleton.ts `KEEPSAKE_POOL`), at its name and rarity. What it does is either core's passives (core.ts),
// built from the numbers the course keeps (mechanics/course/keepsakes.ts `KEEP`), or the course's own reading of it by its
// id at a point (`atPoint`); its words are `says`, built from the same numbers (T10), until ask A3-relic-words lets a
// module render them. test/pool/keepsakes.test.ts plays each and reads its words.
//
// The noise's eight keepsakes are P-noise's (mechanics/noise/keepsakes.ts), joined here in the skeleton's order. Seven
// keepsakes wait on what the run or Keld's bench cannot read yet (`WAITING`): each is written, and held out of the pack
// so that no offer shows a keepsake that does nothing, until its ask lands.

import type { RelicDef } from "../../../../packages/core/src/index.ts";
import { relicId } from "../../../../packages/core/src/index.ts";
import type { CourseKeepsake } from "../../mechanics/course/keepsakes.ts";
import { KEEPSAKE_WORDS, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { NOISE_KEEPSAKES } from "../../mechanics/noise/keepsakes.ts";
import { KEEPSAKE_POOL } from "../pool/skeleton.ts";
import type { KeepsakeSkeleton } from "../pool/skeleton.ts";
import { CORE_PASSIVES } from "./core.ts";

/** A keepsake as the pack holds it: its skeleton's name and rarity, core's passives where it has any, and its words. */
function keepsake(key: CourseKeepsake): RelicDef {
  const k = KEEPSAKE_POOL[key];
  const { acts } = k as KeepsakeSkeleton;
  return { id: relicId(keepsakeId(key)), name: k.name, rarity: k.rarity, passives: CORE_PASSIVES[key] ?? { triggers: [], statics: [] }, says: KEEPSAKE_WORDS[key], ...(acts === undefined ? {} : { acts }) };
}

/**
 * The keepsakes that wait on a reader the game lacks, each with the ask it waits on: the run's (a bread count, a card
 * offer, the trader's prices, a rest) and Keld's bench, an event of the course's since A4 r3 (events.ts) that reads no
 * keepsake yet.
 */
export const WAITS: Readonly<Partial<Record<CourseKeepsake, string>>> = {
  stick: "A1-bread",
  luckystone: "A3-run-keepsakes",
  ledger: "A3-run-keepsakes",
  ration: "A3-run-keepsakes",
  scale: "A3-run-keepsakes",
  tongs: "A3-bench-keepsakes",
  goodstone: "A3-bench-keepsakes",
};

/** Every keepsake of the skeleton, in its order: this part's, and the noise's by id. */
const ALL: readonly RelicDef[] = (Object.keys(KEEPSAKE_POOL) as (keyof typeof KEEPSAKE_POOL)[]).flatMap((k) =>
  KEEPSAKE_POOL[k].part === "P-keepsakes" ? [keepsake(k as CourseKeepsake)] : NOISE_KEEPSAKES.filter((r) => r.id === keepsakeId(k)),
);

const waits = (r: RelicDef): boolean => WAITS[r.id.replace(/^delve_/, "") as CourseKeepsake] !== undefined;

/** The keepsakes written and held out of the pack until their asks land. */
export const WAITING: readonly RelicDef[] = ALL.filter(waits);

/** Every keepsake the pack offers. */
export const KEEPSAKES: readonly RelicDef[] = ALL.filter((r) => !waits(r));
