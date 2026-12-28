// What a run of Mothlight is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what the wreck
// gives, what is in the dark water, and how a keeper comes back. The words and the numbers are the road's own
// (content/road.ts) and the foes' (content/foes.ts).
//
// The surprises of the game's lead, behind a press on the page (2026-12-22): what the keepers of Acts 2 and 3 turn into
// when they fall, the choices in the dark water with what each answer gives, and which dark stops are an ambush.

import type { ActNo, CaseId, EnemyId, Game, GameState } from "../../../packages/core/src/index.ts";
import { moneyWord, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { Hidden } from "../../../packages/wiki/src/plan/plan.ts";
import { foeMoves, moveDoes } from "../../../packages/wiki/src/said.ts";
import { cardKey } from "../content/cards.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import type { Change, Choice, Omen, Plan } from "../content/road.ts";
import { AMBUSH_FLAME, choices, earnedBy, wreck } from "../content/road.ts";
import type { Trait } from "../mechanics/foes.ts";
import { answersAt, choiceHere } from "../mechanics/road.ts";
import { flameOf } from "../mechanics/wick.ts";

const { cards, cases, enemies } = game.content;
const acts = game.content.acts.map((a) => a.act);
const money = moneyWord(wordsOf(game));
const wreckGold = wreck.answers.flatMap((a) => a.does).find((change) => change.do === "gold")!.n;

// ---- the dark water ------------------------------------------------------------------------------------------------

/** What a fight ahead starts with, before anyone knows which fight it is. */
function omenSays({ fights, foes = {}, you = {} }: Omen): string {
  const when = fights === "beacon" ? "At the act's beacon" : fights === 1 ? "In your next fight" : `In your next ${fights} fights`;
  const foe = [...(foes.bleeding === undefined ? [] : [`${foes.bleeding} Bleeding`]), ...(foes.flame === undefined ? [] : [`${foes.flame} Flame`])];
  const start = [...(you.flame === undefined ? [] : [`${you.flame} more Flame`]), ...(you.energy === undefined ? [] : [`${you.energy} more energy`])];
  const draw = you.draw === undefined ? [] : [`you draw ${Math.abs(you.draw)} ${Math.abs(you.draw) === 1 ? "card" : "cards"} ${you.draw < 0 ? "fewer" : "more"} on turn 1`];
  return `${when}, ${[...(foe.length === 0 ? [] : [`each foe starts with ${foe.join(" and ")}`]), ...(start.length === 0 ? [] : [`you start with ${start.join(" and ")}`]), ...draw].join(" and ")}`;
}

/** The kind of deck an answer's card is for, by the game's name for it (content/deck-kinds.ts). */
const KIND: Readonly<Record<Plan, string>> = { glow: "wick", guard: "wall", ash: "ash", brine: "brine", tide: "tide", wing: "wings" };

/** What an answer does, as it is true in every run: which card or relic it is stands on the page of the stop alone. */
export function says(change: Change): string {
  switch (change.do) {
    case "gold":
      return change.n < 0 ? `Pay ${-change.n} ${money}` : `Gain ${change.n} ${money}`;
    case "allGold":
      return `Give all your ${money}, ${change.least} or more`;
    case "health":
      return change.n === "all" ? "Heal to full" : change.n < 0 ? `Lose ${-change.n} health` : `Heal ${change.n}`;
    case "mostHealth":
      return `${change.n < 0 ? "Lose" : "Gain"} ${Math.abs(change.n)} max health`;
    case "lantern":
      return `Your lantern is lit, and your next fight starts with ${flameOf(change.n, game)} more Flame`;
    case "lanternOut":
      return `Your lantern goes out${change.least === undefined ? "" : `. It must have ${change.least} lights or more`}${change.goldEach === undefined ? "" : `. Gain ${change.goldEach} ${money} for each light it had`}`;
    case "card":
      return `Get ${change.rarity === "uncommon" ? "an uncommon" : "a rare"} card of ${DECK_KINDS.find((k) => k.id === KIND[change.plan])!.name}${change.better === true ? ", upgraded" : ""}`;
    case "relic":
      return "Get a relic";
    case "soot":
      return change.n === 1 ? "A Soot joins your deck" : `${change.n} Soot join your deck`;
    case "burn":
      return `Remove ${change.good === true ? "an uncommon or rare card" : "a card of your choice"} from your deck`;
    case "better":
      return change.n === 1 ? "Upgrade a card" : `Upgrade ${change.n} cards`;
    case "everyBetter":
      return `Upgrade every ${cards[cardKey(change.card)]!.name}`;
    case "sail":
      return "Go on to any stop of the next row";
    case "omen":
      return omenSays(change.omen);
    case "later":
      return change.says;
  }
}
/** What it takes for a choice to come, as a sentence; none where it comes by itself. */
export const comesAfter = (c: Choice): string | null => {
  const by = earnedBy(c).map(({ of, says }) => `“${says}” at ${of.name}`);
  return by.length === 0 ? null : `Comes only after ${by.length === 1 ? by[0]! : `${by.slice(0, -1).join(", ")} or ${by.at(-1)!}`}.`;
};
const waits = (act: ActNo): readonly Hidden[] => {
  const [back, all] = [true, false].map((is) => choices.filter((c) => c.act === act && (c.after !== undefined) === is)) as [Choice[], Choice[]];
  const named = (of: readonly Choice[]) => of.map((c) => ({ name: c.name, lines: [...[comesAfter(c)].filter((x) => x !== null), ...c.answers.map((a) => `${a.says}: ${a.does.map(says).join(". ")}.`)] }));
  return [
    { title: `What waits there in Act ${act}, those you never met first`, lines: [], named: named(all) },
    ...(back.length === 0 ? [] : [{ title: `Who finds you again in Act ${act}`, lines: [], named: named(back) }]),
  ];
};

// ---- the keepers ---------------------------------------------------------------------------------------------------

const traits = (id: EnemyId): readonly Trait[] => (enemies[id]!.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
const COUNT = ["", "", "two of them", "three of them", "four of them"];

/** A keeper that comes back, and each shape it comes back in, in their order, with its health and its moves. */
function shapes(kase: CaseId): NonNullable<Hidden["named"]> {
  return cases[kase]!.enemies.flatMap(({ enemy }) =>
    traits(enemy).flatMap((t) => {
      if (t.is !== "returns") return [];
      const then = t.then.flatMap((rise) => ("held" in rise ? [...rise.held, ...rise.spent] : rise));
      const next = [...new Set(then)].map((id) => {
        const many = then.filter((x) => x === id).length;
        return { name: `${enemies[id]!.name}${many === 1 ? "" : `, ${COUNT[many]!}`}, ${enemies[id]!.hp} health`, lines: foeMoves(game, enemies[id]!).map((m) => `${m.name}: ${moveDoes(m.name, m.text)}.`) };
      });
      return [{ name: enemies[enemy]!.name, lines: [t.says] }, ...next];
    }),
  );
}
const keepers = (act: ActNo): readonly Hidden[] => {
  const named = Object.values(cases).filter((c) => c.act === act && c.tier === "boss").flatMap((c) => shapes(c.id));
  return named.length === 0 ? [] : [{ title: "More about its bosses", lines: [], named }];
};

// ---- a dealt run's answers -----------------------------------------------------------------------------------------

/** The answers to the choice he stands at, each with the relic or the card it gives, or null where none. */
function answersHere({ run }: GameState): readonly { readonly payload: string; readonly relic: string | null; readonly card: boolean }[] {
  const road = run.mech?.["wick"] ?? null;
  const here = choiceHere(run, road);
  return here === null ? [] : answersAt(game, run, road, here.stop, here.choice).map((a) => ({ payload: a.id, relic: a.lines.find((l) => l.relic !== undefined)?.relic ?? null, card: a.lines.some((l) => l.card !== undefined) }));
}
const atWreck = (state: GameState): boolean => choiceHere(state.run, state.run.mech?.["wick"] ?? null)?.choice.id === wreck.id;

const { offersCard: _card, offersRelic: _relic, offerWeight: _lean, ...everyLantern } = game.rules.mechanics.defining;
/** The game with nothing kept from a Dark Lantern and no lean on a page's first card, which the odds leave out. */
const lit: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: everyLantern } } };

export const own: OwnPlan = {
  page: () => ({ note: "The first card leans to the kind your deck holds most of." }),
  from: { moth_firefly: "Other cards put it in your hand, for the fight." },
  stops: {
    wreck: { instead: true, gives: [`Or ${wreckGold} ${money} in place of a relic.`], offers: [{ how: "choose", draws: [{ pool: "found", times: 2 }] }] },
    hidden: {
      // His lead's words, 2026-12-22: until a run has met one, the page says "Dark water: something waits there".
      gives: ["Something waits there.", "A lit lantern shows what it is before you sail to it."],
      hidden: acts.flatMap(waits),
    },
    dark: { name: "A choice", instead: true, gives: ["Two or three answers, each saying what it gives and what it costs."] },
    ambush: { name: "An ambush", gives: [`Each foe starts with Flame, at least ${acts.map((act) => `${AMBUSH_FLAME[act]} in Act ${act}`).join(", ")}.`] },
  },
  hidden: Object.fromEntries(acts.map((act) => [act, keepers(act)])),
  taken: "Not all that the dark water gives is counted, nor that a page's first card leans to your kind, and you carry no Dark Lantern, which is never offered what only a light is good for.",
  deal: {
    game: lit,
    lays: (state) => (atWreck(state) ? { free: answersHere(state).flatMap((a) => (a.relic === null ? [] : [`r:${a.relic}`])), sale: [] } : null),
    takes: (state, ways, pick) => {
      const gives = new Set(answersHere(state).filter((a) => (atWreck(state) ? a.relic === null : a.relic !== null || a.card)).map((a) => a.payload));
      const may = ways.filter((w) => w.t !== "mech" || !gives.has(String(w.payload).split(":")[0]!));
      return (may.length > 0 ? may : ways)[pick(may.length > 0 ? may.length : ways.length)]!;
    },
  },
};
