// What the road brings to a fight, and what a fight leaves on the road.
//
// `fightStarts`, before the foes show a move: who joins them for what she did, the share of their health they start with, and what
// the riders aboard, or left behind, have done to this one, kept as notes the foes' words read (types.ts `FightTally.notes`):
// - `idle`: the turns the Company Town builds nothing. `lighter`: how much less health each of its models has.
// - `answers`: the pulls of the Devil's that Mabel answers. `sitting`: the brakes he throws that the cow is sitting on.
//
// `fightCloses`, once it is over: what each card's carriage did, for the Devil to go by, and where it stood; and, won, what is paid on top (a common
// fitting; both of a hard fight's; what a stop's own fight was for) and what is owed no more.

import type { CaseTier, EncSim, EnemyId, RelicId, RewardGrant } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, relicPool, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import { CAST_FIGHTS, CAST_FOES, isItself } from "../../content/events/cast.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import { fight, foe } from "../../content/keys.ts";
import type { RiderKey } from "../../content/riders.ts";
import { OWED, isOwed } from "../../content/riders.ts";
import type { TrainRun, TrainState } from "../types.ts";
import { inForce } from "../train/bolted.ts";
import { rehang } from "./bills.ts";
import { laidHere, putBack } from "./chart.ts";
import { fittingsOf } from "./steps.ts";
import { offRoad, onRoad, roadOf } from "./state.ts";
import { afterFight, owing } from "./terms.ts";

/** What is owed that holds in this fight. */
const owedHere = (r: TrainRun, act: number, tier: CaseTier) => Object.entries(r.owed ?? {}).flatMap(([key, term]) => (isOwed(key) && inForce(term, act, tier) ? [OWED[key]] : []));

/** The health each model of the Town has less of, where the night shift rides with her. */
const SHIFT = 4;

export function fightStarts(es: EncSim, s: TrainState, r: TrainRun): void {
  const { enc, run } = es;
  const owed = owedHere(r, run.act, enc.tier);
  for (const { joins } of owed) {
    if (joins === undefined) continue;
    const id: EnemyId = foe(CAST_FOES[joins].foe);
    addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  }
  for (const { foes } of owed) if (foes !== undefined) for (const e of enc.enemies) e.hp = Math.max(1, Math.ceil((e.maxHp * foes) / 10000));
  const { notes } = s.fight;
  for (const { idle } of owed) if (idle !== undefined) notes["idle"] = idle;
  const rides = (key: RiderKey): boolean => (r.riders ?? []).includes(key);
  if (rides("night_shift")) notes["lighter"] = SHIFT;
  if (rides("mabel")) notes["answers"] = 1;
  if (rides("cow_on_the_line")) notes["sitting"] = 1;
  // The Trestle Gang had a head start on a train that left the Lookout behind.
  if (isItself("trestle_gang") && enc.caseId === fight(CAST_FIGHTS.trestle_gang.fight) && (roadOf(r).left ?? []).includes("lookout")) s.drag += 1;
}

/** n fittings of these rarities, by the seed. */
function some(es: EncSim, rarities: readonly ("common" | "uncommon" | "rare")[], n: number, what: string): RelicId[] {
  const left = [...relicPool(es.game, es.run, rarities)];
  const out: RelicId[] = [];
  while (out.length < n && left.length > 0) out.push(...left.splice(rollBelow(es.run.seed, rngKeys.event(es.run.act, `day-${es.run.day}`, what), out.length, left.length), 1));
  return out;
}

/** What a stop's own fight was for, won. */
function stake(es: EncSim, r: TrainRun, pays: (g: RewardGrant) => void): TrainRun {
  const mine = roadOf(r).fight;
  const step = mine === undefined ? undefined : EVENT_KEYS.flatMap((k) => EVENTS[k].choices).flatMap((c) => (c.key === mine.won ? c.steps : [])).find((x) => x.do === "fight" && x.who === mine.key);
  if (step === undefined || step.do !== "fight") return r;
  let out = r;
  for (const w of step.won) {
    if (w.do === "owe" && typeof w.for !== "string") out = owing(out, w.what, w.for);
    else if (w.do === "fitting") pays({ grant: "relicOffer", relics: fittingsOf({ game: es.game, run: es.run, r: out, stop: es.run.map?.at ?? "", choice: mine!.won }, w) });
    else throw new Error(`mechanics/road/fights.ts: a fight is won for no ${w.do} yet`);
  }
  return out;
}

/** The run once a fight is over. `before`: the run it was fought with; `r`: as the train's own close leaves it. */
export function fightCloses(es: EncSim, s: TrainState | null, before: TrainRun, r: TrainRun): TrainRun {
  const { enc, run } = es;
  const won = enc.outcome === "victory";
  let out = r;
  const did = Object.entries(s?.fight.worked ?? {}).filter(([uid]) => run.deck[Number(uid) as never] !== undefined);
  if (did.length > 0) {
    const worked: Record<string, number> = { ...roadOf(out).worked };
    for (const [uid, n] of did) worked[uid] = (worked[uid] ?? 0) + n;
    out = onRoad(out, { worked });
  }
  const on = Object.entries(s?.cars ?? {}).filter(([, uid]) => run.deck[uid as never] !== undefined);
  if (on.length > 0) {
    const stood: Record<string, readonly [number, number]> = { ...roadOf(out).stood };
    for (const [place, uid] of on) {
      const [fights, places] = stood[uid] ?? [0, 0];
      stood[uid] = [fights + 1, places + Number(place)];
    }
    out = onRoad(out, { stood });
  }
  if (!won) return offRoad(out, "fight");
  const pays = (g: RewardGrant): void => void enc.bonusRewards.push(g);
  const owed = owedHere(before, run.act, enc.tier);
  if (owed.some((o) => o.pays === "common")) for (const relic of some(es, ["common"], 1, "pays")) pays({ grant: "namedRelic", relic });
  // Asked for at the counter, it pays both its fittings.
  if (laidHere(run, out, "asked")) {
    enc.noRelic = true;
    for (const relic of some(es, ["common", "uncommon", "rare"], 2, "both")) pays({ grant: "namedRelic", relic });
    out = putBack(run, out, "asked");
  }
  // Late, and it has been fought; what was owing at the end of the line, and they have been met.
  if (enc.tier === "elite" && roadOf(out).late === true) out = offRoad(putBack(run, out, "late"), "late");
  if (laidHere(run, out, "tab")) out = offRoad(out, "tab");
  // What this fight counted down first, then what it was for, which runs from the next one.
  if (out.owed !== undefined) out = { ...out, owed: afterFight(out.owed, enc.tier) };
  out = offRoad(stake(es, out, pays), "fight");
  // At the head of the Night Herd, the cow she left brings one more aboard with those spared.
  const spared = s?.fight.notes["spared"] ?? 0;
  if (spared > 0 && (roadOf(out).left ?? []).includes("cow_on_the_line")) out = { ...out, cows: (out.cows ?? 0) + 1 };
  return rehang(es.game, run, out);
}
