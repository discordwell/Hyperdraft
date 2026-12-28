// The deals (deals/): a run under one starts and plays by its rule, and what it says of a card is true there (KEPT.md,
// promise 13, 2026-12-22; bugs 39 and 40). And no deal and no trophy pays for staying in a fight that is won (ruling 24, BRIEF 5.160).

import { describe, expect, it } from "vitest";
import type { CardFace, CardUid, Game, GameState, Op, RelicId } from "../../../packages/core/src/index.ts";
import { contentHash, createLog, dealsOf, deckCards, gameForRun, legalActions, newRun, observe, playsDeal, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { drawsNothing } from "../mechanics/cage/deals.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageCardText } from "../mechanics/cage/words.ts";
import { CAGE } from "../mechanics/types.ts";
import { act, cageIn, edit, endTurn, handKinds, inHand, putIn, read, won } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { foeFight, opened, playIn, press } from "./helpers/foe-fight.ts";

type Run = { readonly dealt: Game; readonly state: GameState };
const start = (tuning?: string): Run => {
  const state = newRun(game, { seed: seed(1), difficulty: "hard", ...(tuning === undefined ? {} : { tuning }) });
  return { dealt: gameForRun(game, state.run), state };
};
/** One run under each deal, begun once. */
const RUNS = Object.fromEntries(dealsOf(game).map((d) => [d.id, start(d.tuning)])) as Readonly<Record<string, Run>>;
const under = (deal: string, row: readonly ThingPut[], hand: readonly KindKey[], opts: FoeFightOpts = {}): FoeFight => foeFight(row, hand, { ...opts, game: RUNS[deal]!.dealt });
const viewIn = (s: GameState, dealt: Game): CageView => dealt.rules.mechanics.defining.observe!(read(s, dealt), cageIn(s, dealt) as never) as unknown as CageView;
const view = (f: FoeFight): CageView => viewIn(f.s, f.game);
/** The run's next fight, in this room. */
function enter(dealt: Game, from: GameState, key: string): GameState {
  const state = structuredClone(from);
  startEncounter({ game: dealt, state, log: createLog(false) }, { caseId: pieceCaseId({ key }), soured: false, street: null });
  return state;
}
const words = (g: Game, k: KindKey, tier = 0): string => cageCardText(g, g.content.cards[kindId(k)]!, tier)!;

describe.each(dealsOf(game).map((d) => [d.name, d] as const))("%s", (_name, deal) => {
  const { dealt, state } = RUNS[deal.id]!;

  it("plays the pack its file sets, and stands on the run by its name", () => {
    expect([playsDeal(dealt, deal.id), contentHash(dealt.content) === state.contentHash, contentHash(game.content) === state.contentHash]).toEqual([true, true, false]);
    expect(observe(dealt, state).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
  });

  // 2026-12-22: Encore+ under Earmuffs, and Trending+ and Down the Chute+ under Trousers, did what their plain faces do.
  it("offers no card whose better face does what the plain one does", () => {
    const same = (g: Game, draws: boolean): string[] => {
      const dead = (op: Op): boolean => (!draws && (op.op === "draw" || (op.op === "mech" && op.ev.startsWith("draw")))) || (op.op === "mech" && op.n === 0);
      const does = (f: CardFace): string => JSON.stringify({ ...f, effect: f.effect.filter((op) => !dead(op)) });
      return Object.values(g.content.cards).flatMap((d) => (d.type === "junk" || dealt.content.notOffered!.includes(d.id) || does(d.base) !== does(d.upgraded) ? [] : [d.name]));
    };
    // Some differ in more than what their faces do, as in a run with no deal.
    const plain = same(game, true);
    expect(same(dealt, !drawsNothing(dealt)).filter((name) => !plain.includes(name))).toEqual([]);
  });
});

describe("Enormous Trousers", () => {
  const { dealt, state } = RUNS["enormous-trousers"]!;
  const starters = (s: GameState): readonly string[] => handKinds(s, dealt).filter((k) => STARTER.includes(k as KindKey));

  it("the whole deck is the hand and six cards may be played; the next fight starts with all of it, in a run saved with cards still played too", () => {
    const first = enter(dealt, state, "moths");
    expect(starters(first)).toEqual(STARTER);
    let s = first;
    for (const k of ["put_up_bars", "put_up_bars", "duck", "duck", "surprise", "surprise"] as const) s = act(s, legalActions(dealt, s).find((l) => l.action.t === "play" && l.action.card === inHand(s, k, dealt)[0])!.key, dealt).state;
    expect(legalActions(dealt, s).filter((l) => l.action.t === "play")).toEqual([]);
    const over = endTurn(edit(s, (es, c) => {
      for (const e of es.enc.enemies) if (!c.inCage.includes(e.uid)) putIn(es, c, e.uid);
      c.bars = 200;
    }, dealt), "press", dealt).state;
    expect(won(over)).toBe(true);
    // 2026-12-24: what he had played stayed played, so a fight already won was best held open until his hand was played out.
    const saved = structuredClone(over);
    Object.assign(saved.run.mech![CAGE] as object, { away: deckCards(saved.run).slice(0, 5).map((c) => c.uid) });
    for (const run of [over, saved]) expect(starters(enter(dealt, run, "guards"))).toEqual(STARTER);
  });
});

describe("Same Again Porridge", () => {
  const { dealt } = RUNS["same-again-porridge"]!;

  it("the four starters do twice as much and are no louder", () => {
    const said = (g: Game, k: KindKey) => {
      const [, n, noise] = /(\d+)(?: Block| bars)?\..*?(?:Loud (\d)\.|Quiet\.)$/.exec(words(g, k))!;
      return { does: Number(n) - Number(noise ?? 0), noise };
    };
    for (const k of ["surprise", "put_up_bars", "hello", "duck"] as const) expect(said(dealt, k), k).toEqual({ does: 2 * said(game, k).does, noise: said(game, k).noise });
  });

  it("a found card says it is gone for good, and is; the next starter he plays is better from then on, and that one alone", () => {
    expect(words(dealt, "jump_scare")).toContain("Gone for good.");
    const f = under("same-again-porridge", ["monitor", "eyes"], ["jump_scare", "put_up_bars", "duck"]);
    const over = press({ ...f, s: edit(playIn(playIn(playIn(f, 0, 0), 1), 2).s, (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
      c.bars = 200;
    }, dealt) }).after.s;
    expect(won(over)).toBe(true);
    expect(f.hand.map((uid) => over.run.deck[uid as CardUid]?.tier)).toEqual([undefined, 1, 0]);
  });
});

it("Back-to-Front Earmuffs: every quiet card is Loud 3 and every loud card is quiet, on both faces", () => {
  const { dealt } = RUNS["back-to-front-earmuffs"]!;
  for (const k of KIND_KEYS)
    for (const tier of [0, 1]) {
      const quiet = KINDS[k][tier === 0 ? "base" : "upgraded"].loud === 0;
      expect([k, tier, words(dealt, k, tier)]).toEqual([k, tier, expect.stringMatching(quiet ? /Loud 3( so far)?\.$/ : /Quiet\.$/)]);
    }
});

describe("One More Crisp", () => {
  const { dealt, state } = RUNS["one-more-crisp"]!;
  const next = (s: GameState) => (viewIn(s, dealt) as unknown as { readonly next?: { readonly of: number; readonly stops: number; readonly safe: number } }).next;

  // 2026-12-23: "Safe, next 6" was read as six more safe cards, and Buffering came up sixth.
  it("he holds one card, the next comes up as it is played, and as many as its back calls safe come before Buffering", () => {
    let met = 0;
    for (let n = 1; n <= 20; n++) {
      let s = enter(dealt, { ...state, run: { ...state.run, seed: seed(n) } }, "guards");
      for (let nth = 1, safe = 1; ; nth++) {
        const back = next(s);
        // It came up, and the turn is over.
        if (back === undefined) met += 1;
        if (back === undefined) expect(nth, `seed ${n}`).toBeGreaterThan(safe);
        if (back === undefined || back.of === 0) break;
        expect([handKinds(s, dealt).length, back.safe > 0], `seed ${n}, card ${nth}`).toEqual([1, back.stops === 0]);
        safe = Math.max(safe, nth + back.safe);
        s = act(s, legalActions(dealt, s).find((l) => l.action.t === "play")!.key, dealt).state;
      }
    }
    expect(met).toBeGreaterThan(5);
  });

  // 2026-12-24: also one that takes one loose thing and not another, and one for which everyone asks too much. No next one comes up before he has played it.
  // 2026-12-25: with somebody in the cage and no bars Group Photo and Force It Shut were refused, and before SCP-3125's portal alone every card that aims.
  it("he can always play the one card he holds, whoever is loose, whatever he can pay and whoever is in the cage", () => {
    const boards = [["monitor", "eyes"], ["scp_939"], ["monitor", { key: "eyes", in: true }], [{ key: "monitor", in: true }, { key: "eyes", in: true }]] satisfies ThingPut[][];
    const stuck = [...boards.map((row) => under("one-more-crisp", row, ["duck"])), opened("a3_last_again", { game: dealt })].flatMap((f) =>
      KIND_KEYS.filter((k) => !f.game.content.notOffered!.includes(kindId(k))).flatMap((k) => {
        const s = edit(f.s, (es) => void Object.assign(es.run.deck[f.hand[0]!]!, { card: kindId(k) }), f.game);
        return legalActions(f.game, s).some((l) => l.action.t === "play") ? [] : [`${k} with ${read(s, f.game).enc.enemies.map((e) => e.enemy).join(" and ")}`];
      }));
    expect(stuck).toEqual([]);
  });
});

it("A Cell for Two: a pair pushes only its extra push, and the one left over twice as hard", () => {
  const at = (n: number, panic: number) => view(under("a-cell-for-two", Array.from({ length: n }, () => ({ key: "moth", in: true, panic })), []));
  const own = at(1, 0).push / 2;
  expect(own).toBeGreaterThan(0);
  expect([1, 2, 3].map((n) => [at(n, 0).push, at(n, 3).push])).toEqual([[2 * own, 2 * (own + 3)], [0, 6], [2 * own, 6 + 2 * (own + 3)]]);
  expect(at(3, 0).things.map((x) => x.pair)).toEqual(["paired", "paired", "leftOver"]);
});

it("Shush Storage: who is shut in sleeps in the next fight's cage, with the intern, and no longer than that", () => {
  const { dealt, state } = RUNS["shush-storage"]!;
  const heads = (s: GameState): number => (viewIn(s, dealt) as unknown as { readonly stored: { readonly heads: number } }).stored.heads;
  let s = enter(dealt, state, "moths");
  const slept = [heads(s)];
  for (const [room, next] of [["moths", "guards"], ["guards", "moths"]] as const) {
    s = endTurn(edit(room === "moths" ? s : enter(dealt, s, room), (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
      c.bars = 200;
    }, dealt), "press", dealt).state;
    expect(won(s)).toBe(true);
    slept.push(heads(enter(dealt, s, next)));
  }
  // Three were shut in, and then two.
  expect(slept).toEqual([1, 4, 3]);
});

// Where staying paid, the best play was to cover himself, play cards for nothing and go through the deck (2026-12-24). So a fight with one
// thing left in it, won at once or after turns of that, must leave the same prize money, health, deck and choice of cards, and the next
// fight must begin the same.
describe("a won fight is worth the same however long he stays", () => {
  const STAYS = 5;
  /** Cards that cover him, and cards that use cards up; never Give It Away, which gives prize money away. */
  const MORE: readonly KindKey[] = ["take_cover", "take_cover", "clear_shelves", "gift_card", "scaffolding"];
  const COVERS: ReadonlySet<string> = new Set([...MORE, "put_up_bars", "duck"].map((k) => kindId(k as KindKey)));
  /** Each found card makes one starter better whenever it is played, and is gone, so waiting brings nothing that would not come. */
  const EXCUSED = "same-again-porridge";

  const whole = (dealt: Game, s: GameState): GameState => edit(s, (es) => { es.run.hp = 50; es.enc.enemies.forEach((e) => (e.hp = e.maxHp)); }, dealt);
  /** One turn of staying: he plays all his quiet cards, his health is as it was, and nothing frightens the thing that is left. */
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

  /** What a run has once the fight is won after `turns` turns of staying, and how its next fight begins. */
  function after(turns: number, { dealt, state }: Run, relic?: RelicId): unknown {
    const fresh = structuredClone(state), first = Object.values(fresh.run.deck)[0]!;
    for (const k of MORE) {
      const uid = fresh.run.nextCardUid++ as CardUid;
      fresh.run.deck[uid] = { ...first, uid, card: kindId(k), tier: 0 };
    }
    if (relic !== undefined) fresh.run.relics.push(relic);
    // Three D-Class: two are shut in already, each in a cell, and the last one never breaks by itself.
    let s = whole(dealt, edit(enter(dealt, fresh, "moths"), (es, c) => {
      const [last, ...gone] = es.enc.enemies;
      es.enc.enemies = [last!];
      last!.hp = last!.maxHp = 9999;
      c.cells = gone.map((e) => ({ heads: 1, bars: 5, kinds: [e.enemy], classes: ["safe"] })) as unknown as typeof c.cells;
    }, dealt));
    for (let i = 0; i < turns; i++) s = stay(dealt, s);
    s = endTurn(edit(s, (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 999;
    }, dealt), "press", dealt).state;
    expect(won(s)).toBe(true);
    const next = read(enter(dealt, s, "guards"), dealt), { hand, window, unseen, discard } = next.enc.piles;
    const zone = (uids: readonly CardUid[]): readonly string[] => uids.map((u) => next.run.deck[u]!.card).sort();
    return {
      money: s.run.gold, health: s.run.hp, deck: Object.values(s.run.deck).map((c) => `${c.card} ${c.tier}`).sort(), choice: s.screen,
      nextFight: { cards: zone([...hand.map((h) => h.uid), ...window, ...unseen]), away: zone(discard), health: next.run.hp, block: next.enc.player.block, cage: next.enc.mech![CAGE], things: next.enc.enemies },
    };
  }

  it("with no trophy, and with each there is", () => {
    const run = start();
    for (const relic of [undefined, ...Object.values(game.content.relics)]) expect(after(STAYS, run, relic?.id), relic?.name).toEqual(after(0, run, relic?.id));
  });
  it("under each deal", () => {
    for (const { id, name } of dealsOf(game)) if (id !== EXCUSED) expect(after(STAYS, RUNS[id]!), name).toEqual(after(0, RUNS[id]!));
  });
});
