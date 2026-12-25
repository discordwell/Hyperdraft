// A ruling of the owner, 24 December 2026, of a card that waited beside a finished case: "this leads to optimal play being unfun
// where people cycle through their decks to pick the right card" (ADDENDUM-487; docs/yard/only-skating/staying.md). A won fight
// leaves her the same whether she ends it now or three turns later: coin, points for good and whose they are, the deck, the bar
// of the next fight, the card held. What a new part, card or board leaves behind gets a row here.

import { expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { gameForRun, observe } from "../../../packages/core/src/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { lineRunOf } from "../mechanics/state.ts";
import type { LineState } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

type Row = { readonly part?: PartKey; readonly card?: CardKey; readonly fixed?: true; readonly deal?: string; /** The card waits in her hand till the line that wins. */ readonly waits?: true };
const ROWS: readonly Row[] = [{ part: "long_ride_home" }, { part: "stamp_of_approval" }, { part: "notched_deck" }, { part: "hat_on_the_ground" }, { part: "finders_keepers" }, { part: "finders_keepers", card: "lunch_money", waits: true }, { part: "finders_keepers", card: "high_five", waits: true },
  { card: "cover_shot" }, { card: "cover_shot", fixed: true }, { card: "whiplash_claim" }, { card: "whiplash_claim", fixed: true }, { deal: "the-same-ten" }];

const DECK: readonly CardKey[] = ["ollie", "fifty_fifty", "five_forty", "five_forty", "kickflip", "triple_flip", "brace"];
/** The line that wins: a 720. */
const WINS: readonly CardKey[] = ["kickflip", "five_forty", "five_forty"];

/** Plays each of these and leaves the Triple Flip in her hand, or the card that waits. */
const does = (g: Game, s: GameState, keys: readonly CardKey[], left: CardKey = "triple_flip"): GameState => keys.reduce((x, k) => play(g, x, inHand(g, x, k)[0]!).state, plantHand(g, s, keys.includes(left) ? keys : [...keys, left]));
const first = (g: Game, s: GameState): string => `land:${read(g, s).enc.enemies.find((e) => e.hp > 0)!.uid as number}`;
/** Their health from here on, and the Block she has against them. */
const foes = (g: Game, s: GameState, hp: number, block: number): GameState => edit(g, s, (es) => (es.enc.enemies.forEach((e) => void Object.assign(e, { hp: Math.min(e.hp, hp), block: 0 })), void (es.enc.player.block = block)));

/** Turn 1 fells one of them, and a blow of the rest gets through; from turn 2 on the line `wins` ends the fight. */
function begun(g: Game, row: Row): { readonly s: GameState; readonly wins: readonly CardKey[]; readonly left?: CardKey } {
  const card = row.card === undefined ? [] : [row.card], style = game.content.cards[row.card as never] as { readonly type: string } | undefined;
  const first1 = style?.type === "habit" ? card : [];
  let s = fightOf(g, fight("a1-first-bell"), [...card, ...DECK], { parts: row.part === undefined ? [] : [row.part], fixed: row.fixed === true ? [0] : [] });
  // She has landed longer lines than any of these, so no golden hand comes.
  s = edit(g, s, (es) => (void ((es.enc.mech!["line"] as unknown as { longest: number }).longest = 99), void (es.enc.enemies[0]!.hp = 1)));
  const left = row.waits === true ? row.card : undefined;
  s = does(g, s, [...first1, "ollie", "fifty_fifty"], left);
  s = edit(g, s, (es) => void (es.enc.player.block = 0));
  return { s: endTurn(g, s, first(g, s)).state, wins: first1.length > 0 ? WINS : left === undefined ? [...card, ...WINS] : [...WINS, left], ...(left === undefined ? {} : { left }) };
}

const ENDS: Readonly<Record<string, (g: Game, s: GameState, wins: readonly CardKey[], left?: CardKey) => GameState>> = {
  "at once": (g, s, wins) => does(g, s, wins),
  "after three rides with the line that wins": (g, s, wins) =>
    (["fifty_fifty", "ollie", "fifty_fifty"] as const).reduce((x, k) => does(g, endTurn(g, foes(g, x, 1, 900), "ride").state, [k]), does(g, foes(g, s, 1, 900), wins)),
  "after three turns of something else": (g, s, wins, left) => does(g, [1, 2, 3].reduce((x) => { const y = does(g, x, ["fifty_fifty"], left); return endTurn(g, edit(g, y, (es) => es.enc.enemies.forEach((e) => void (e.hp = 9000))), first(g, y)).state; }, foes(g, s, 1, 900)), wins),
  "after three landings that leave them standing": (g, s, wins) => does(g, [1, 2, 3].reduce((x) => { const y = does(g, x, wins); return endTurn(g, edit(g, y, (es) => es.enc.enemies.forEach((e) => void (e.hp = 9000))), first(g, y)).state; }, s), wins),
};

/** What the run holds once the fight is won. */
function leaves(g: Game, row: Row, end: keyof typeof ENDS): unknown {
  const { s, wins, left } = begun(g, row);
  const lined = foes(g, ENDS[end]!(g, s, wins, left), 1, 900);
  const { run, screen } = endTurn(g, lined, first(g, lined)).state, line = lineRunOf(run);
  expect(screen.screen).not.toBe("encounter");
  const name = (uid: string): string => { const c = run.deck[uid as never]!; return `${c.card}${c.tier > 0 ? "+" : ""}`; };
  return { coin: run.gold, deck: Object.keys(run.deck).map(name).sort(), points: Object.entries(line?.notches ?? {}).map(([uid, n]) => `${name(uid)} ${n}`).sort(), bar: line?.bar ?? null, held: line?.company?.waits ?? null, free: line?.company?.stamped ?? [] };
}

it.each(ROWS.map((row) => [[row.part, row.card, row.deal].filter((x) => x !== undefined).join(" and ") + (row.fixed === true ? "+" : ""), row] as const))("%s leaves her the same however long she stays in a won fight", (_, row) => {
  const g = row.deal === undefined ? game : gameForRun(game, { tuning: `deal-${row.deal}` });
  const now = leaves(g, row, "at once");
  // A card that waits is in the line that wins and in none before it.
  for (const end of row.waits === true ? ["after three turns of something else"] : Object.keys(ENDS)) expect(leaves(g, row, end), end).toEqual(now);
});

// Regression (2026-12-25): a Lunch Money that had waited three turns said "gain 80 coin" in her hand, and paid it once.
it.each(["lunch_money", "salad_grind"] as const)("%s says the same coin and health in her hand however long it waited", (key) => {
  const says = (turns: number): string => {
    const s = edit(game, plantHand(game, fightOf(game, fight("a1-first-bell"), [key], { parts: ["finders_keepers"] }), [key]), (es) => {
      const line = es.enc.mech!["line"] as unknown as LineState;
      line.company = { ...line.company, waits: { uid: inHand(game, es.state, key)[0]! as number, turns } };
    });
    const { screen } = observe(game, s) as unknown as { readonly screen: { readonly hand: readonly { readonly text: string }[] } };
    return /(Heal|gain) \d+/.exec(screen.hand[0]!.text)![0];
  };
  expect(says(3)).toBe(says(0));
});
