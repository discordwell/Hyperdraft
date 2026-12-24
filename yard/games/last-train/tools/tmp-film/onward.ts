// The moments of this unit, beside the film unit's.
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Moment, Place } from "./moments.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { atBoss, beforeBoss, bossPaid, fightAt } from "./states.ts";
/** The Devil on foot, at 4 health. */
const lastDevil = (): GameState => {
  const s = atBoss(3, { hand: ["headbutt", "headbutt", "brace"], cars: ["brace"], foes: [4] });
  return edit(take(s, observe(game, s).legal.find((l) => l.key.startsWith("play"))!.key).state, (es) => { for (const e of es.enc.enemies) e.hp = 4; }, game);
};
const act = (key: string, nth = 0): Place => ({ on: `[data-action-key^="${key}"]`, nth });
const control = (c: string): string => `[data-control="${c}"]`;
const card = (nth: number): Place => ({ on: '[data-zone="hand"] [data-card-uid]', nth, at: [0.5, 0.4] });
const foe = (nth: number): Place => ({ on: '[data-drop^="e"]', nth });
const END = control("end-turn"), ON = control("scene-continue");
/** The last foe at 3 health, a train of three behind her: END TURN fells it. */
const lastBlow = (o: Partial<Parameters<typeof fightAt>[0]> = {}) => (): GameState => fightAt({ fight: "a1_gate", hand: ["headbutt", "brace", "brace"], cars: ["headbutt", "headbutt", "coal_shovel"], foes: [1], ...o });
const hooks = (options: string[]) => (): GameState => { const s = structuredClone(winFight(atBoss(1, { hand: ["headbutt", "headbutt", "brace"] })).state) as any; s.screen.queue = [{ choice: "relic", options }]; return s; };
export const MINE: readonly Moment[] = [
  { id: "k-shop-left", says: "The lever pulled by hand at the shop", from: { frame: "shop" }, acts: [{ drag: { on: '[data-lever-grip]', nth: 0, at: [0.2, 0.5] }, to: { on: '[data-notch="on"]', nth: 0, at: [0.6, 0.2] }, ms: 260, stay: 60 }], lead: 1, most: 4000 },
  { id: "k-stop-left", says: "The lever pulled by hand at a stop", from: { frame: "run-unknown" }, acts: [{ drag: { on: '[data-lever-grip]', nth: 0, at: [0.2, 0.5] }, to: { on: '[data-notch="on"]', nth: 0, at: [0.6, 0.2] }, ms: 260, stay: 60 }], lead: 1, most: 4000 },
  { id: "k-stop-press", says: "The lever pressed at a stop", from: { frame: "run-stop" }, acts: [{ press: '[data-region="lever"] [data-move-on]', ms: 100 }], lead: 1, most: 4000 },
  { id: "k-gift-left", says: "The lever pressed before Buck", from: { frame: "run-buck" }, acts: [{ press: '[data-region="lever"] [data-move-on]', ms: 100 }], lead: 1, most: 7000 },
  { id: "k-stop-comes", says: "An Unknown is pressed", from: { frame: "run-travel" }, acts: [{ press: '[data-stop="2a"]', ms: 100 }], lead: 1, most: 7000 },
  { id: "k-bench", says: "Her deck is opened at the shop and shut again", from: { frame: "shop" }, acts: [{ press: control("take-out-open"), ms: 100 }, { rest: 1500 }, { press: control("back"), ms: 100 }], lead: 1, most: 4500 },
  { id: "w-second", says: "A fitting is taken and the cards come", from: { state: lastBlow({ fight: "a1_inspector", foes: [4] }) }, first: [{ drag: card(0), to: foe(0) }, { rest: 9000 }], acts: [{ press: act("takeRelic:", 1), ms: 100 }], lead: 1, most: 5000 },
  { id: "w-heeler", says: "A Headbutt fells the last dog", from: { state: lastBlow({ fight: "a1_heelers", foes: [4, 0] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 60 }], lead: 1, most: 6000 },
  { id: "w-rolls", says: "KEEP ROLLING pulled by hand", from: { state: lastBlow({ foes: [4] }) }, first: [{ drag: card(0), to: foe(0) }, { rest: 9000 }], acts: [{ drag: { on: '[data-lever-grip]', nth: 0, at: [0.2, 0.5] }, to: { on: '[data-action-key="skipCard"]', nth: 0, at: [0.6, 0.2] }, ms: 260, stay: 60 }], lead: 1, most: 5000 },
  { id: "o-hook2", says: "two", from: { state: hooks(["salvage_hook", "ash_pan"]) }, acts: [] },
  { id: "o-hook3", says: "three", from: { state: hooks(["salvage_hook", "superheater", "clinkers_cap"]) }, acts: [] },
  // 1, 2, 3: the last blow by a card, and by the train
  { id: "o-card-fells", says: "A Headbutt fells the last foe", from: { state: lastBlow({ foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 60 }], lead: 1, most: 6000 },
  { id: "o-train-fells", says: "END TURN fells the last foe", from: { state: lastBlow() }, acts: [{ press: END, ms: 100 }], lead: 1, most: 9000 },
  // 4: a card taken, the offer skipped
  { id: "o-card-taken", says: "The second card of the offer is taken", from: { state: lastBlow({ foes: [4] }) }, first: [{ drag: card(0), to: foe(0) }, { rest: 9000 }], acts: [{ press: act("takeCard:", 1), ms: 100 }], lead: 1, most: 5000 },
  { id: "o-skipped", says: "SKIP", from: { state: lastBlow({ foes: [4] }) }, first: [{ drag: card(0), to: foe(0) }, { rest: 9000 }], acts: [{ press: act("skipCard", 0), ms: 100 }], lead: 1, most: 5000 },
  { id: "o-fitting-taken", says: "A fitting of a hard fight's is taken", from: { frame: "reward-relic" }, acts: [{ press: act("takeRelic:", 1), ms: 100 }], lead: 1, most: 5000 },
  { id: "o-buys-card", says: "A card is bought", from: { frame: "shop" }, acts: [{ press: act("buyCard:", 1), ms: 100 }], lead: 1, most: 4000 },
  { id: "o-buys-fitting", says: "A fitting is bought", from: { frame: "shop" }, acts: [{ press: act("buyRelic:", 0), ms: 100 }], lead: 1, most: 4000 },
  { id: "o-removes", says: "A card is taken out at the shop", from: { frame: "shop" }, first: [{ press: control("take-out-open") }, { rest: 3000 }, { press: { on: '[data-control^="pick-out"]', nth: 0 } }, { rest: 3000 }], acts: [{ press: act("removeCard:", 0), ms: 100 }], lead: 1, most: 4000 },
  { id: "o-upgrades", says: "A card is upgraded", from: { frame: "run-offDuty" }, first: [{ press: act("offDuty:study") }, { rest: 3000 }], acts: [{ press: act("upgrade:", 1), ms: 100 }], lead: 1, most: 4000 },
  { id: "o-rider", says: "A rider with a carriage is taken", from: { frame: "run-pickup" }, acts: [{ press: act("mech:train:road:", 0), ms: 100 }], lead: 1, most: 5000 },
  // 5: the chart, she rolls, a stop, a fight
  { id: "o-rolls-fight", says: "A fight's stop is pressed", from: { frame: "run-travel" }, acts: [{ press: '[data-stop="2b"]', ms: 100 }], lead: 1, most: 9000 },
  { id: "o-rolls-stop", says: "An Unknown is pressed", from: { frame: "run-travel" }, acts: [{ press: '[data-stop="2a"]', ms: 100 }], lead: 1, most: 9000 },
  { id: "o-stop-left", says: "An Unknown is answered and the chart comes back", from: { frame: "run-unknown" }, acts: [{ press: act("mech:train:road:", 0), ms: 100 }], lead: 1, most: 6000 },
  { id: "o-shop-left", says: "LEAVE at the shop", from: { frame: "shop" }, acts: [{ press: act("leaveFence", 0), ms: 100 }], lead: 1, most: 5000 },
  // 6: an act's end and beginning, the opening into the first fight, a run's last page
  { id: "o-act-ends", says: "A boss's last pay is taken, and the act ends", from: { state: () => bossPaid(1) }, acts: [{ press: act("takeCard:", 0), ms: 100 }], lead: 1, most: 7000 },
  { id: "o-next-act", says: "The last picture between the acts is gone on from", from: { frame: "seam-1-5" }, acts: [{ press: ON, ms: 100 }], lead: 1, most: 7000 },
  { id: "o-act-over", says: "A boss's last pay is taken and both pictures are gone on from", from: { state: () => bossPaid(1) }, first: [{ press: act("takeCard:", 0) }, { rest: 3000 }, { press: ON }, { rest: 3000 }], acts: [{ press: ON, ms: 100 }], lead: 1, most: 7000 },
  { id: "o-won", says: "A Headbutt fells the Devil", from: { state: () => atBoss(3, { hand: ["headbutt", "brace"], cars: ["brace"], foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 60 }], lead: 1, most: 12000 },
  { id: "o-buck-taken", says: "One of Buck's three cards is taken, and the run's first fight opens", from: "title", first: [{ press: control("new-run") }, { rest: 4000 }, { press: control("start") }, { rest: 6000 }, ...Array.from({ length: 4 }, () => [{ press: control("intro-continue") }, { rest: 5000 }] as const).flat()], acts: [{ press: act("mech:train:buck:", 0), ms: 100 }], lead: 1, most: 12000 },
  { id: "o-wins-run", says: "A Headbutt fells the Devil on foot: the run is won", from: { state: lastDevil }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 60 }], lead: 1, most: 12000 },
  { id: "o-lost", says: "END TURN with 3 health left", from: { state: lastBlow({ health: 3, foes: [90], cars: [] }) }, acts: [{ press: END, ms: 100 }], lead: 1, most: 9000 },
  { id: "o-boss-opens", says: "The boss's stop is pressed", from: { state: () => beforeBoss(1) }, acts: [{ press: '[data-stop-state="open"]', ms: 100 }], lead: 1, most: 9000 },
];
