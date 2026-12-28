// The road: what an act's map is made of, and what things cost. An act is fourteen rows and then its boss, all of it in
// sight from the first step. The tracks between the stops are tracks.ts's; the harness's own page (width, spacing and
// counts here) stands only where a test asks for one without a run. Fights are read from the pack by act and tier, so one added there is on the road without a
// word here.

import type { ActNo, CaseDef, CaseId, Economy, EnemyDef, MapRules, StopKind } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";

/** Stops before the boss. */
const ROWS = 14;
/** The first row a fight of the act's heavier half may stand on: the first three find a deck of ten weak cards. */
const HEAVY_FROM = 3;
/**
 * Not before a day, whatever they weigh: what a deck of ten cards has no answer to yet. 72 starts on Hard, 2026-12-24: the Slater took 32
 * health at stops 5 and 6 and ended 8 of 27, and 12 later. The Ant-lion stood here in its place until then, and asks less of a small deck.
 * At stop 8 it still ended 9 of 44 of 160 starts, in fights of ten turns, and 5 of 97 from stop 9 on.
 */
const LATE: Readonly<Record<CaseId, number>> = { [caseId("a1_slater")]: 8, [caseId("a1_tempers")]: 6, [caseId("a1_longface")]: 5 };

/** The heavier half of each act's ordinary fights, by the health that waits there. */
function heavyRows(fights: readonly CaseDef[], foes: readonly EnemyDef[]): Readonly<Record<CaseId, number>> {
  const hp = new Map(foes.map((f) => [f.id, f.hardBaseHp ?? f.hp]));
  const weight = (c: CaseDef): number => c.enemies.reduce((n, slot) => n + (hp.get(slot.enemy) ?? 0), 0);
  return Object.fromEntries(([1, 2, 3] as ActNo[]).flatMap((act) => {
    const plain = fights.filter((c) => c.act === act && c.tier === "normal").sort((a, b) => weight(a) - weight(b));
    return plain.slice(Math.ceil(plain.length / 2)).map((c) => [c.id, HEAVY_FROM] as const);
  }));
}

export function road(fights: readonly CaseDef[], foes: readonly EnemyDef[]): MapRules {
  const hard = [1, 2, 3].filter((act) => fights.some((c) => c.act === act && c.tier === "elite")) as ActNo[];
  const from: Record<StopKind, number> = { hard: 3, event: 1, shop: 2, rest: 4, chest: 5 };
  return {
    kinds: {
      fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 44, dealt: "entered" },
      hard: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 15, acts: hard, dealt: "entered" },
      event: { does: { does: "event", says: "somebody there, and a choice" }, word: "Event", weight: 22 },
      shop: { does: { does: "fence" }, word: "Shop", weight: 9 },
      rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 9 },
      chest: { does: { does: "prize", relics: 3 }, word: "Oyster", weight: 5 },
    },
    last: { word: "Boss" },
    rows: ROWS,
    width: [3, 4],
    spacing: { first: ["fight"], beforeLast: ["rest"], from, notTwice: ["hard", "shop", "rest", "chest"] },
    // A hard fight and a shop each stand where more than one road reaches them, and a chest is worth going out of the way for.
    counts: { ...(hard.length === 0 ? {} : { hard: { least: 3, most: 5, ways: 2, acts: hard } }), shop: { least: 3, most: 4 }, chest: { least: 2, most: 2 }, rest: { most: 8 }, event: { least: 6, most: 10 } },
    // A fight is dealt as she comes to it: one this road has not met while there is one, and never two alike in a row.
    apart: true,
    caseRows: { ...heavyRows(fights, foes), ...LATE },
    // The map is shown before every stop, the boss too.
    waits: ["rooms", "last"],
  };
}

/** She plays as many cards in a turn as she can pay for. Until 2026-12-28 it was 30, and no turn of a whole run ever came near: 15 was the longest. */
const NO_TOP = Number.MAX_SAFE_INTEGER;

export const economy: Economy = {
  maxHp: 68, startGold: 10, energy: 3, handCap: 10, playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // On Regular 6 and not 4 since 2026-12-25: 6 of 98 first runs were won there, and the aim is about 30.
  healAfterCase: { regular: 6, hard: 0 }, bossHealMissing: { regular: 10000, hard: 7500 }, restHeal: 3000,
  // Pearls (`gold` to the core), out of the oysters and out of what the beasts have eaten: a fifth of what the gold was that they stand for since 2026-12-23.
  // A boss pays little more than a hard fight: it only fills the first shop of the next act, and that one is full (2026-12-23).
  gold: { normal: { min: 5, max: 7 }, elite: { min: 10, max: 12 }, boss: { min: 12, max: 14 } },
  cardPrice: { common: 10, uncommon: 14, rare: 28 }, relicPrice: { common: 28, uncommon: 42, rare: 56 },
  removal: { base: 14, step: 5 }, fence: { cards: 5, relics: 3, halfPrice: 1, stays: "open" },
  offerOdds: { normal: { common: 5700, uncommon: 3500, rare: 800 }, elite: { common: 3500, uncommon: 4500, rare: 2000 } },
  rarePity: { start: -400, perCommon: 100 }, upgradedOfferByAct: [0, 2000, 4000], offerSize: 3,
  // A hard fight gives one relic, whichever the beast had on it. A chest is an oyster (2026-12-23, the lead): it shuts on her hand, so she has one thing out of three.
  eliteRelicOffer: 1, studyUpgrades: 1,
  daysPerAct: ROWS + 1, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: ROWS, largestStepExtra: 0, waveEarlier: 0 },
};
