// Nothing that is kept past a fight gets better by staying in one that is won (2026-12-24, the owner's word for every game,
// BRIEF 5.160): where it did, the best play was to cover himself, play cards for nothing and go through the deck. So a
// fight with one thing left in it, won at once or won after ten turns of covering and giving cards away, must leave the
// same prize money, health, deck and choice of cards, and the next fight must begin the same: for each trophy, and for each
// deal. From yard/: node_modules/.bin/vitest run --project game games/beast/test/staying.test.ts

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { createLog, dealsOf, gameForRun, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { edit, endTurn, putIn, read, won } from "./helpers/cage-fixture.ts";

const STAYS = 10;
/** What he adds to his first deck: cards that cover him, and cards that use cards up. */
const MORE: readonly KindKey[] = ["take_cover", "take_cover", "clear_shelves", "give_away", "gift_card", "scaffolding"];
/** The quiet cards aimed at nobody: what he plays while he stays, all he holds of them. */
const COVERS: ReadonlySet<string> = new Set([...MORE, "put_up_bars", "duck"].map((k) => kindId(k as KindKey)));

/** What may be better or worse after ten turns more, each with why. Whoever mends one takes it off, and this test holds it from then on. */
const EXCUSED: Readonly<Record<string, string>> = {
  "enormous-trousers": "What he has played stays played in the next fight, so he plays his hand out first to have it all there.",
  "same-again-porridge": "Each found card makes one starter better whenever it is played, and is gone, so waiting brings nothing that would not come.",
};

/** One turn of staying: he covers himself and gives cards away, his health is as it was, and nothing frightens the thing that is left. */
function stay(dealt: Game, from: GameState): GameState {
  let s = from;
  for (let n = 0; n < 60 && s.screen.screen === "encounter"; n++) {
    const legal = legalActions(dealt, s).map((l) => l.action);
    const next = legal.find((a) => a.t === "chooseCard") ?? legal.find((a) => a.t !== "endTurn" && (a.t !== "play" || COVERS.has(s.run.deck[a.card]!.card)));
    if (next === undefined) break;
    const r = step(dealt, s, next, { events: false });
    if (!r.ok) throw new Error(`${JSON.stringify(next)} was refused`);
    s = r.state;
  }
  return whole(dealt, endTurn(s, "press", dealt).state);
}
const whole = (dealt: Game, s: GameState): GameState => edit(s, (es) => { es.run.hp = 50; es.enc.enemies.forEach((e) => (e.hp = e.maxHp)); }, dealt);

/** What a run has once the fight is won after `turns` turns of staying, and how its next fight begins. */
function after(turns: number, { deal, relic }: { readonly deal?: string; readonly relic?: RelicId }): Readonly<Record<string, unknown>> {
  const fresh = newRun(game, { seed: seed(1), difficulty: "regular", ...(deal === undefined ? {} : { tuning: deal }) });
  const dealt = gameForRun(game, fresh.run);
  const first = Object.values(fresh.run.deck)[0]!;
  for (const k of MORE) {
    const uid = fresh.run.nextCardUid++ as CardUid;
    fresh.run.deck[uid] = { ...first, uid, card: kindId(k), tier: 0 };
  }
  if (relic !== undefined) fresh.run.relics.push(relic);
  const enter = (from: GameState, key: string): GameState => {
    const state = structuredClone(from);
    startEncounter({ game: dealt, state, log: createLog(false) }, { caseId: pieceCaseId({ key }), soured: false, street: null });
    return state;
  };
  // Three D-Class: two are shut in already, each in a cell, and the last one never breaks by itself.
  let s = edit(enter(fresh, "moths"), (es, c) => {
    const [last, ...gone] = es.enc.enemies;
    es.enc.enemies = [last!];
    last!.hp = last!.maxHp = 9999;
    c.cells = gone.map((e) => ({ heads: 1, bars: 5, kinds: [e.enemy], classes: ["safe"] })) as unknown as typeof c.cells;
  }, dealt);
  s = whole(dealt, s);
  for (let i = 0; i < turns; i++) s = stay(dealt, s);
  expect(read(s, dealt).enc.turn).toBe(turns + 1);
  s = edit(s, (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid);
    c.bars = 999;
  }, dealt);
  s = endTurn(s, "press", dealt).state;
  expect(won(s)).toBe(true);
  const deck = (x: GameState): readonly string[] => Object.values(x.run.deck).map((c) => `${c.card} ${c.tier}`).sort();
  const next = read(enter(s, "guards"), dealt);
  const zone = (uids: readonly CardUid[]): readonly string[] => uids.map((u) => next.run.deck[u]!.card).sort();
  const { hand, window, unseen, discard } = next.enc.piles;
  return {
    money: s.run.gold, health: s.run.hp, deck: deck(s), choice: s.screen,
    nextFight: { cards: zone([...hand.map((h) => h.uid), ...window, ...unseen]), away: zone(discard), health: next.run.hp, block: next.enc.player.block, cage: next.enc.mech!["cage"], things: next.enc.enemies },
  };
}

const same = (id: string, of: Parameters<typeof after>[1]): void => {
  const now = after(0, of), late = after(STAYS, of);
  if (EXCUSED[id] === undefined) expect(late).toEqual(now);
  // Taken off the list once it is mended.
  else expect(late).not.toEqual(now);
};

describe("a won fight is worth the same however long he stays", () => {
  it("with no trophy and no deal", () => same("", {}));
  it.each(Object.values(game.content.relics).map((r) => [r.name, r.id] as const))("with %s", (name, relic) => same(name, { relic }));
  it.each(dealsOf(game).map((d) => [d.name, d.id, d.tuning] as const))("under %s", (_, id, deal) => same(id, { deal }));
});
