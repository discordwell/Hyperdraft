// What a run of Only Skating is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): the gods'
// blessings, where they are offered and what a debt asks, and the undercity's side road. The blessings, their words and
// every number are the debt's own (mechanics/debt), and what is shown where is asked of the function that shows it.

import type { ActNo, CaseId, Game, GameState, MapState, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, initialRun, makeMap, rewardCards, seed } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { numberWord, shareWords } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanLook } from "../../../packages/wiki/src/plan/look.ts";
import type { Offer, Pool, Thing } from "../../../packages/wiki/src/plan/plan.ts";
import { gods } from "../bible/story.ts";
import { PALETTE } from "../client/skin/inks.ts";
import { STOP_SIGNS, UNDERCITY_SIGN } from "../client/skin/stop-signs.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight, part } from "../content/keys.ts";
import { MAP } from "../content/map.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { offerPlace, shownAt } from "../mechanics/debt/hub.ts";
import { PUMP_ACT, debtPrice, moreEach } from "../mechanics/debt/price.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { lineOffersCard } from "../mechanics/line/data.ts";
import { plainAtFirst } from "../mechanics/line/first-offer.ts";
import { rowOf, spotKeys } from "../mechanics/line/spots.ts";
import { debtRunOf } from "../mechanics/state.ts";
import type { BlessingId, Kind as God } from "../mechanics/types.ts";

const t = debtTuning(game);
const ACTS = game.content.acts.map((a) => a.act);
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const blessing = (id: BlessingId): string => `b:${id}`;

/** What pays a debt to a god, act by act, the acts that ask the same together. */
function asks(god: God): string {
  const by = new Map<string, ActNo[]>();
  for (const act of ACTS) by.set(askWords(god, act), [...(by.get(askWords(god, act)) ?? []), act]);
  return `What pays the debt: ${[...by].map(([says, acts]) => `${acts.length === 1 ? "Act" : "Acts"} ${acts.join(" and ")}, ${lower(says)}`).join(" ")}`;
}

const BLESSINGS: readonly Thing[] = blessingsOf(t).map((b) => ({
  id: blessing(b.id),
  kind: "blessing",
  name: b.name,
  forms: [{ text: b.says, figures: { "Debt to": gods[b.god].name } }],
  from: asks(b.god),
}));

/** A run at the one Rest of Act 4, on the map of a seed, with fights of its own behind it (the gods draw by those there). */
function atThePump(n: number): RunState {
  const act = PUMP_ACT as ActNo;
  const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act };
  const map = makeMap(game, run, act);
  const rest = map.stops.find((s) => s.kind === "rest")!;
  return { ...run, closed: [`run ${n}` as CaseId], map: { ...map, at: rest.id, taken: [rest.id] } };
}
/** What the gods show where the run stands, on the map as it is or on another (they draw by the whole of it). */
const shownTo = (run: RunState, on: MapState = run.map!): readonly string[] => {
  const place = offerPlace(game, run);
  return place === null ? [] : shownAt(game, { ...run, map: on }, debtRunOf(run) ?? debtRunInit(game, run), place).map(blessing);
};
/** What the gods show at the pump room over many runs, for health: any that gives something else, since they draw by the fights won on the way there too. */
const AT_PUMP = [...new Set(Array.from({ length: 200 }, (_, i) => shownTo(atThePump(i + 1))).flat())];

/** The first act each is shown in, where that is not Act 1: the gods keep a few back. */
const LATER = new Map(blessingsOf(t).flatMap((b) => (b.from > 1 ? [[blessing(b.id), ACTS.filter((a) => a >= b.from)] as const] : [])));
const pool = (ids: readonly string[]): Pool => ({ holds: ids.map((id) => (LATER.has(id) ? { id, acts: LATER.get(id)! } : { id })) });
const EVERY = BLESSINGS.map((b) => b.id);
/** Every card a fight pays or a shop's shelf holds, and the acts that offer it where one of them does not (line/data.ts `lineOffersCard`). */
const CARDS: Pool = { holds: rewardCards(game).map(({ id }) => ((acts) => ({ id: `c:${id}`, ...(acts.length === ACTS.length ? {} : { acts }) }))(ACTS.filter((act) => lineOffersCard(game, { act, relics: [], deck: {} }, id)))) };
const note = `Take any, or walk on: never more than ${numberWord(t.perAct)} an act and ${numberWord(t.perRun)} a run. Each works from the moment you take it, and you owe its god for it. None you hold comes again.`;
const offer = (from: string, more: Partial<Offer> = {}): Offer => ({ how: "choose", take: t.shown, draws: [{ pool: from, times: t.shown }], note, ...more });
const atRests: readonly Offer[] =
  AT_PUMP.length === EVERY.length ? [offer("blessings")] : [offer("blessings", { acts: ACTS.filter((a) => a !== PUMP_ACT) }), offer("pump", { acts: [PUMP_ACT], note: `Take any, or walk on. In Act ${PUMP_ACT} each takes ${t.atOnce.hp} health there and then, and you owe nothing. If you can still hold all ${numberWord(t.perRun)}, you owe for these too, and any of the twelve may come.` })];

/** Who stands against her until a debt is paid: his health and his first hit, act by act. */
const inActs = (of: (act: ActNo) => number): string => ACTS.map((act) => `${of(act)} in Act ${act}`).join(", ");
const size = (act: ActNo) => debtPrice(game, "grind", act, 0, []).bailiff;

const [under] = MAP.detours!;
const fights = under!.road.filter((k) => k === "door" || k === "under").length;

/** The cards a boss takes out of her deck, which core's page of a fight does not say (its case's `onClose`). */
const BOSS_TAKES = [...new Set(Object.values(game.content.cases).flatMap((c) => c.onClose.flatMap((op) => (op.op === "reward" && op.grant.grant === "deck" && op.grant.does === "remove" ? [op.grant.n] : []))))].map((n) => `Each of the others lets you take ${n === 1 ? "a card" : `${numberWord(n)} cards`} out of your deck.`);

/** The parts that a spot's own trick gives, and nothing else. */
const BY_TRICK = Object.fromEntries(spotKeys().flatMap((k) => rowOf(k)!.pays.flatMap((p) => (p.pays === "part" && p.part !== undefined ? [[String(part(p.part)), `Do the spot's trick at ${game.content.cases[fight(k)]!.name}, in Act ${FIGHTS[k]!.act}. Nothing else gives it.`]] : []))));

/**
 * The game with every part on offer whatever she holds, each as likely: who takes no debt and drafts by chance would never
 * be shown the parts that ask for one (line/data.ts `lineOffersRelic`), and which parts suit a deck (line/fit.ts
 * `lineSuits`) nobody knows before there is one. The page says both (`taken`).
 */
const { mechanics } = game.rules;
const offersAll: Game = { ...game, rules: { ...game.rules, mechanics: { ...mechanics, defining: Object.create(mechanics.defining, { offersRelic: { value: undefined }, relicSuits: { value: undefined } }) as typeof mechanics.defining } } };

const { fight: FIGHT_SIGN, hard: HARD_SIGN } = STOP_SIGNS;
const SIGNS: NonNullable<OwnPlan["signs"]> = { ...STOP_SIGNS, first: FIGHT_SIGN, again: FIGHT_SIGN, under: FIGHT_SIGN, under_hard: HARD_SIGN, door: UNDERCITY_SIGN, [LAST_STOP]: STOP_SIGNS.boss };

/** A chance is brass, as a coin and a rare card are: mint is hers alone (the owner's sheet, 2026-12-24). */
export const look: PlanLook = { bar: PALETTE.brass };

export const own: OwnPlan = {
  signs: SIGNS,
  kinds: [{ id: "blessing", one: "blessing", many: "blessings" }],
  things: BLESSINGS,
  pools: { cards: CARDS, shelf: CARDS, firstPage: { holds: rewardCards(game).filter((c) => plainAtFirst(game, c.id)).map((c) => ({ id: `c:${c.id}` })) }, blessings: pool(EVERY), ...(AT_PUMP.length === EVERY.length ? {} : { pump: pool(AT_PUMP) }) },
  // The cards after the run's very first fight (mechanics/line/first-offer.ts): every later fight's are any of the pool's.
  page: (draws, _tier, act, stop) => (act === 1 && stop === "first" ? { draws: draws.map((d) => ({ ...d, pool: "firstPage" })), note: "These do only what your first fight shows you: they put a trick or points on the line, give Block or energy, or draw a card. Every other card comes from your second fight on." } : {}),
  // Whoever comes up with her is no offer's: the hole holds one of them, and the hard fight at its end gives it.
  from: { ...Object.fromEntries(under!.holds!.map((h) => [String(h.relic), "Beat Old No, at the end of the undercity. He holds one of three, not the same one every run."])), ...BY_TRICK },
  stops: {
    // They offer after the first fight of an act alone, in Act 1 after the second (mechanics/debt/hub.ts `placeOf`), so it is a stop apart from the others.
    first: { apart: true, name: "First fight", offers: [offer("blessings", { acts: [1], note: `In Act 1 they come after your second fight. ${note}` }), offer("blessings", { acts: ACTS.filter((a) => a !== 1 && a !== PUMP_ACT) })] },
    rest: {
      offers: atRests,
      gives: [
        "Until a debt is paid, its god's Bailiff comes to every fight.",
        `His health is ${inActs((a) => size(a).hp)}.`,
        `He hits for ${inActs((a) => size(a).hit)}, and twice as hard every turn, up to ${inActs((a) => size(a).most)}. The Carver's hits harder by ${shareWords(Math.round((t.manners.cut - 1) * 10000))}, and he hits for ${moreEach(t)} for each blessing you hold as you take one.`,
        "Land what he wants and the debt is paid. He's gone for good, and you keep the blessing.",
      ],
    },
    // A road meets each fight once in an act (content/map.ts `once`), so two hard fights there are never the same one.
    hard: { once: true },
    boss: { gives: BOSS_TAKES },
    under_hard: { gives: ["And a board part nothing else in the run gives, not the same one every run."] },
    door: { gives: [`A side road in Act ${under!.act}: ${numberWord(fights)} fights and a Stash, then a ladder back up, or one hard fight first.`] },
  },
  taken: "A blessing's chance is for one you leave the others for, and a part that only works beside something else you have is counted for a run that has it. After a hard fight or a boss and in a shop, one of the parts suits your deck, so parts that do come more often than this.",
  deal: {
    game: offersAll,
    // He walks on from every one, so each offer is drawn from all the act has. The gods draw by the act's whole map, and the road
    // dealt here has one stop a row, the same in many runs: a stop named by the run stands for the rest of the map.
    lays: ({ run }: GameState) => ({ free: run.map === undefined ? [] : shownTo(run, run.act === PUMP_ACT ? run.map : { ...run.map, stops: [...run.map.stops, { ...run.map.stops[0]!, id: `run ${run.seed}` }] }), sale: [] }),
  },
};
