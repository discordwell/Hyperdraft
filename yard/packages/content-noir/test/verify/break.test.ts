// What a card's hits land on, whatever falls in between, and what the rules refuse.

import { expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { cardUid, enemyUid, legalActions, observe, opsIn, spendAction } from "@yard/core";
import { accepted, act, attackCard, caseOf, DUMMY, edit, enc, end, flatEvents, gameWith, noir, play, POST, scryKeep, scryShows, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

const g = gameWith({
  cards: [sym("v_none"), skill("v_draw3", ["lens"], [{ op: "draw", n: 3 }]), skill("v_scry2_draw", ["lens"], [{ op: "scry", n: 2 }, { op: "draw", n: 1 }])],
  cases: [caseOf("b_dummy_post", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] })],
});
const deck = (...first: string[]) => [...first, ...Array<string>(12 - first.length).fill("v_none")];

// The owner, 2026-12-18 (LN447): "Things that promise firing twice should, if the first fire would mine the ore out, fire
// after that as well". Regression (a player, 2026-12-25): Kick Him When He's Down asked after its first hit whether the
// man was hurt, a man it had felled was not, and its two other hits were lost.
it("no card at one man loses a hit because an earlier one felled him", () => {
  const short: string[] = [];
  let many = 0;
  for (const c of Object.values(g.content.cards))
    for (const upgraded of [false, true]) {
      if (c.type === "junk") continue;
      const blows = opsIn((upgraded ? c.upgraded : c.base).effect).filter((op) => op.op === "damage");
      if (blows.length === 0 || blows.some((op) => op.op === "damage" && op.target.sel !== "chosen")) continue;
      /** How often it hits, with so much of his health left the man it is for. */
      const hits = (hp: number): number => {
        let r = act(g, edit(start(g, { case: "b_dummy_post", deck: deck() }), (x) => {
          x.run.deck[cardUid(1)] = { ...x.run.deck[cardUid(1)]!, card: c.id, tier: upgraded ? 1 : 0 };
          Object.assign(enc(x).enemies[0]!, { hp, maxHp: 1000 });
          enc(x).player.energy = 9;
        }), { t: "play", card: cardUid(1), target: enemyUid(1) });
        let n = 0;
        for (;;) {
          n += flatEvents(r.events).filter((e) => e.e === "hit").length;
          if (r.state.screen.screen !== "encounter" || enc(r.state).pending === null) return n;
          r = act(g, r.state, legalActions(g, r.state)[0]!.action);
        }
      };
      const stands = hits(400), falls = hits(1);
      if (stands > 1) many++;
      if (falls < stands) short.push(`${c.name}${upgraded ? "+" : ""}: ${falls} of ${stands}`);
    }
  expect(short).toEqual([]);
  expect(many).toBeGreaterThan(5);
});

// A hit is an attack's, as the wiki has it under Attack, and in every fight that speaks of one. Regression (a player,
// 2026-12-25): a relic's damage was Soldier Dace's one hit of the turn, and the Tall Men never minded it.
it("damage of yours that is no attack is nobody's hit, in any fight, and lands whole", () => {
  const twice = [{ op: "damage", amount: 4, times: 2, target: { sel: "allEnemies" } }] as const;
  const game = gameWith({ cards: [skill("v_stings", [], [...twice]), attackCard("v_blow", [], [...twice]), skill("v_nothing", [], [])] });
  /** What a case makes of it: who is there, what each shows and has on him, what the room says and what the steps ask, now and a turn later. Nobody is near falling. */
  const seen = (s: GameState): string => {
    const v = observe(game, s).screen;
    if (v.view !== "encounter") return v.view;
    const room = (v.mech?.["case"] ?? {}) as { readonly says?: { readonly short?: string } };
    return JSON.stringify([v.enemies.map((e) => [e.enemy, e.intent?.action, e.intent?.hesitate, e.statuses, (e.traits ?? []).map((t) => t.id)]), room.says?.short, v.beats.map((b) => b.steps.map((x) => x.size))]);
  };
  const health = (s: GameState) => new Map(enc(s).enemies.map((e) => [e.uid, e.hp + e.block]));
  const minded: string[] = [], less: string[] = [];
  const blows = new Set<string>();
  for (const id of Object.keys(noir.content.cases))
    for (let s = start(game, { case: id, deck: ["v_stings", "v_blow", ...Array<string>(12).fill("v_nothing")], hp: 9000 }), turn = 1; turn <= 2 && s.screen.screen === "encounter" && enc(s).pending === null; turn++, s = end(game, s)) {
      const fresh = edit(setHand(s, [1, 2, 3, 4]), (x) => { for (const e of enc(x).enemies) if (e.hp > 1) e.hp = e.maxHp = 900; });
      // Nobody your hands can reach now.
      if (![1, 2, 3].every((card) => accepted(game, fresh, { t: "play", card: cardUid(card), target: null }))) continue;
      // The turn's first card is the same: a mirror plays it back.
      const stands = play(game, fresh, 4);
      const [stings, blow, nothing] = [1, 2, 3].map((card) => play(game, stands, card)) as [GameState, GameState, GameState];
      const asWell = (a: GameState, b: GameState) => seen(a) === seen(b) && seen(end(game, a)) === seen(end(game, b));
      if (!asWell(stings, nothing)) minded.push(`${id}, turn ${turn}`);
      if (!asWell(blow, nothing)) blows.add(id);
      for (const [uid, was] of health(stands)) for (const lost of [was - (health(stings).get(uid) ?? was)]) if (lost > 0 && lost < 8) less.push(`${id}, turn ${turn}: ${lost} of 8`);
    }

  expect([minded, less]).toEqual([[], []]);
  expect(blows.size).toBeGreaterThan(10);
});

it("an action at the wrong time is refused: a card you do not hold or cannot pay, nobody to hit, one spent twice or too many, anything but an answer to a scry", () => {
  const s = start(g, { case: "b_dummy_post", deck: deck("jab", "haymaker", "v_scry2_draw", "shot_of_rye", "bruise", "jab") });
  const hit = (card: number, target: number | null): Action => ({ t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) });
  const refused = (x: GameState, ...actions: Action[]) => { for (const a of actions) expect(accepted(g, x, a), JSON.stringify(a)).toBe(false); };
  refused(s, hit(6, 1), hit(1, 9), hit(1, null), hit(5, null), { t: "scryPlace", window: [] });
  refused(edit(s, (c) => { enc(c).player.energy = 1; }), hit(2, 1));
  refused(s, ...[[1, 2, 4], [1, 1], [6], [5]].map((cards) => spendAction(cards.map(cardUid))), spendAction([], true));
  const looking = play(g, s, 3), [a, b] = scryShows(looking).map(cardUid);
  refused(looking, spendAction([]), hit(4, null), { t: "scryPlace", window: [cardUid(4)] }, { t: "scryPlace", window: [a!, a!] });
  expect(accepted(g, looking, { t: "scryPlace", window: [b!, a!] })).toBe(true);
});

it("a draw takes what there is: the discard pile once the draw pile is empty, nothing with both empty, and no card into a full hand (rules 18-20)", () => {
  const begin = (n: number) => start(g, { case: "b_dummy_post", deck: ["v_draw3", ...Array<string>(n - 1).fill("v_none")] });
  const hand = (s: GameState) => enc(play(g, s, 1)).piles.hand.length;
  const swept = (s: GameState) => edit(s, (c) => { const p = enc(c).piles; p.discard = p.unseen.splice(0) as never; });
  expect([hand(begin(5)), hand(swept(begin(7))), hand(setHand(begin(14), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))]).toEqual([4, 6, 10]);
});

// A promise of the game: a saved run opens, in the middle of a choice too.
it("saved in the middle of a scry and opened again, it goes on as it would have", () => {
  const s = play(noir, start(noir, { case: "wine_cellar", deck: ["snoop", "jab", "duck", "case_file", "gumshoe", "sweet_talk", "rough_up", "jab"], relics: ["pocket_loupe"] }), 1);
  const [first, , third] = scryShows(s);
  const [a, b] = [s, JSON.parse(JSON.stringify(s)) as GameState].map((x) => scryKeep(noir, x, [third!, first!]));
  expect(b).toEqual(a);
  expect(observe(noir, b!)).toEqual(observe(noir, a!));
});
