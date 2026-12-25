// What a foe does after the move over its head, as its card shows it (client/coming.tsx): the signs of each move in their
// order, held to the signs that then stand over the foe as the turns come. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/coming.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CardId, EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ExplainContext } from "../../../../packages/shell/src/ui/explain.ts";
import { chipNumber } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import type { TipOpts, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHT_KEYS, card, fight } from "../../content/keys.ts";
import type { FightKey } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { layPayload } from "../../mechanics/train/lays.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { comingExtra, orderOf } from "../coming.tsx";
import { client } from "../index.tsx";
import type { FightObs, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { encounterOf, enemyPlate, holdsFor, strengthOf } from "../table.tsx";
import { PHONES, boxAt, drawnAt } from "./page-at.tsx";

/** Every card a pointer can open on the page as it is drawn. */
const tips = vi.hoisted(() => [] as TipWords[]);
vi.mock("../../../../packages/shell/src/ui/Tip.tsx", async (real) => {
  const own = await real<typeof import("../../../../packages/shell/src/ui/Tip.tsx")>();
  return { ...own, useTip: (words: TipWords, opts?: TipOpts) => (tips.push(words), own.useTip(words, opts)) };
});

type Move = readonly (readonly [string, string])[];
const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });

/** The moves a foe's card shows, by their signs and numbers: those that come once, and the round. Null where it shows none. */
function told(e: EnemyView, f: FightObs): { readonly once: readonly Move[]; readonly round: readonly Move[]; readonly said: string } | null {
  const extra = comingExtra(e, f.coming[String(e.uid)], true);
  if (extra === undefined) return null;
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt({ w: 1728, h: 934 }, "desk") }, extra.node)));
  const moves = (of: string): readonly Move[] => of.split("data-coming-move").slice(1).map((m) => [...m.matchAll(/data-coming-sign="([^"]*)" data-coming-n="([^"]*)"/g)].map((x) => [x[1]!, x[2]!] as const));
  const [once, round] = html.split("data-coming-round") as [string, string];
  return { once: moves(once), round: moves(round), said: /aria-label="([^"]*)"/.exec(html)![1]! };
}
/** What each sign of a foe's moves to come says, a list a move, in their order. */
const says = (e: EnemyView, f: FightObs): readonly (readonly string[])[] => {
  const o = orderOf(e, f.coming[String(e.uid)], true);
  return [...(o?.once ?? []), ...(o?.round ?? [])].map((m) => m.map((x) => x.says));
};
/** The signs over a foe's head. */
const over = (e: EnemyView): Move => enemyPlate(e, null, false).intent!.chips.map((c) => [c.glyph, chipNumber(c)] as const);
/** A sign's number less the Strength in it. */
const without = (strength: number) => ([glyph, n]: readonly [string, string]): readonly [string, string] => {
  if (glyph === "grit") return [glyph, ""];
  if (glyph !== "hit" && glyph !== "car-hit") return [glyph, n];
  const [each, times] = n.split("×").reverse();
  return [glyph, `${times === undefined ? "" : `${times}×`}${Number(each) - strength}`];
};

const started = (key: FightKey, first?: { readonly card: CardId; readonly tier: number }): GameState => edit(fightStart(game, { caseId: fight(key), deck: Array.from({ length: 8 }, (_, i) => (i > 3 && first !== undefined ? first : { card: card("brace"), tier: 0 })), relics: [], hp: 70, maxHp: 80, flatcars: 4, seed: 5 }), (es) => void (es.run.hp = es.run.maxHp = 1e6), game);
const seen = (s: GameState): { readonly foes: readonly EnemyView[]; readonly fight: FightObs } | null => {
  const o = client.engine.observe({ inner: s, seam: [] });
  return o.inner.screen.view !== "encounter" || o.fight == null ? null : { foes: o.inner.screen.enemies, fight: o.fight };
};
/** The turn ended with nothing played, and whatever it asks answered with the first there is. */
function ended(s: GameState): GameState {
  let r = step(game, s, { t: "endTurn", payload: "" });
  for (;;) {
    if (!r.ok) throw new Error(JSON.stringify(r));
    if (r.state.screen.screen !== "encounter" || r.state.screen.enc.pending === null) return r.state;
    r = step(game, r.state, legalActions(game, r.state)[0]!.action);
  }
}

describe("a foe's moves to come", () => {
  // Regression (a stranger's look, 2026-12-24): with the Strength it had as they were read, a Fence Rider was said to hit for
  // 14 next and hit for 16, and the Milk Train for 20 and hit for 22. And three hits of 4 stood over a foe as 3×4 and on its
  // card as 4×3.
  it("are the signs that stand over it when their turns come, number for number, turn after turn in every fight", () => {
    let held = 0;
    const words: string[] = [];
    for (const key of FIGHT_KEYS) {
      let s = started(key);
      const turns: { readonly foes: readonly EnemyView[]; readonly fight: FightObs }[] = [];
      for (let now = seen(s); turns.length < 8 && now !== null; now = seen(s)) {
        turns.push(now);
        s = ended(s);
      }
      for (const [t, now] of turns.entries())
        for (const e of now.foes) {
          const row = told(e, now.fight);
          const line = enemyPlate(e, null, false, [], null, undefined, [], now.fight.coming[String(e.uid)]).tip!;
          // One with one move says so; no name of a move stands on a card whose row shows it.
          if (row === null) words.push(line.split("\n")[1]!);
          else expect(line, `${key}: ${e.name}`).toMatch(/^Health \d+ of \d+\.$/);
          const own = now.fight.foes[String(e.enemy)], said = says(e, now.fight);
          for (const [i, move] of [...(row?.once ?? []), ...(row?.round ?? [])].filter((_, n) => own?.twice !== true || n % 2 === 0).entries()) {
            const then = turns[t + 1 + i + (e.justIn ? 1 : 0)]?.foes.find((x) => x.uid === e.uid);
            // What it calls in stands there by then, and it hits in the place of the call.
            if (then?.intent == null || move.some(([glyph]) => glyph === "arrive")) continue;
            const at = `${key}, turn ${t + 1}: ${e.name}, ${i + 1} on`, came = over(then);
            expect(move.map(([glyph]) => glyph), at).toEqual(came.map(([glyph]) => glyph));
            // How much for each of what it counts is no number of the whole, nor does anybody know what the bottles left will give him, or the Cinders in the pan.
            const known = own?.bursts === undefined && !move.some(([glyph]) => glyph === "bottle");
            const tipsThen = enemyPlate(then, null, false, [], null, holdsFor(String(then.enemy))).intent!.chips.map((c) => c.tip);
            for (const [k, sign] of move.entries())
              if (known && /^[\d×]*$/.test(sign[1])) {
                expect(sign, at).toEqual(came[k]);
                expect(tipsThen[k], at).toContain(said[i * (own?.twice === true ? 2 : 1)]![k]);
              }
            held++;
          }
        }
    }
    expect(held).toBeGreaterThan(900);
    for (const w of new Set(words)) expect(w).toMatch(/^(It does the same every turn\.|When (this|your next) turn ends you run into it, )/);
  });

  // Regression (a stranger's look at Model Two, 2026-12-24): the hit on a carriage two turns on said nothing of which one it
  // is, and pointing at its sign on the held card told nothing.
  it("each open their own words on a card that is held, as over its head", () => {
    const { foes, fight: f } = seen(started("a2_second"))!;
    const { node } = comingExtra(foes[0]!, f.coming[String(foes[0]!.uid)], true)!;
    const drawn = (held: boolean): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt({ w: 1728, h: 934 }, "desk") }, createElement(ExplainContext.Provider, { value: { depth: 1, held } }, node))));
    const count = (html: string, what: string): number => html.split(what).length - 1;
    const signs = count(drawn(true), "data-coming-sign");
    expect(signs).toBeGreaterThan(4);
    expect([count(drawn(true), "data-in-word"), count(drawn(false), "data-in-word")]).toEqual([signs, 0]);
    expect(says(foes[0]!, f).flat().filter((x) => x.includes("carriage"))).toEqual([expect.stringMatching(/^Roll Out: \d+ damage to your front carriage\./)]);
  });

  it("say of what counts something how much it is for each, and nothing of how many there are now", () => {
    const sulfur = seen(started("a1_show"))!, moon = seen(started("a3_devil_moon"))!;
    expect(says(sulfur.foes[0]!, sulfur.fight).flat().filter((x) => x.includes("bottle"))).toEqual(Array.from({ length: 3 }, () => expect.stringMatching(/: drinks the bottles you leave, for 1 Strength each\.$/)));
    expect(says(moon.foes[0]!, moon.fight)[0]![0]).toMatch(/: 27 damage\.\nHe hits 4 harder for each card you keep\.$/);
  });

  it("count nothing that a foe would give the others once this turn has felled it", () => {
    const up = game.content.enemies[seen(started("a1_gap"))!.foes[0]!.enemy]!.pattern.actions.find((a) => a.name === "Pick Up the Tempo")!.id;
    // The first of the two makes both stronger this turn, and has 1 health left.
    const both = edit(started("a1_gap", { card: card("headbutt"), tier: 0 }), (es) => {
      es.enc.enemies[0]!.intent = { action: up, hesitate: false };
      es.enc.enemies[0]!.hp = 1;
    }, game);
    const uid = seen(both)!.foes[1]!.uid;
    const second = (s: GameState): EnemyView => seen(s)!.foes.find((e) => e.uid === uid)!;
    const hits = (s: GameState): readonly number[] => { const { once, round } = told(second(s), seen(s)!.fight)!; return [...once, ...round].flat().flatMap(([glyph, n]) => (glyph === "hit" ? [Number(n)] : [])); };
    const headbutt = Object.values(both.run.deck).find((c) => c.card === card("headbutt") && both.screen.screen === "encounter" && both.screen.enc.piles.hand.some((h) => h.uid === c.uid))!.uid as unknown as number;
    const r = client.engine.step({ inner: both, seam: [] }, `mech:train:${layPayload({ card: headbutt, flatcar: 1 })}` as never);
    if (!r.ok) throw new Error(r.reason);
    const alone = r.state.inner;
    // It would have made them stronger as this turn ends, and once more two turns on.
    expect(hits(both).map((n, i) => n - hits(alone)[i]!)).toEqual([2, 2]);
    const there = second(ended(ended(alone)));
    expect(over(there)).toContainEqual(["hit", String(hits(alone)[0])]);
  });

  // Regression (a stranger's look, 2026-12-24): the body of the foe her carriages aim at said its name and its health, and
  // its moves stood at its health bar alone; a foe that stands by itself is always that one.
  it("stand on its card wherever on it the pointer rests, on the foe her carriages aim at too", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [PHONES[1]!, "phone"]] as const)
      for (const frame of ["fight-three-places", "fight-2"]) {
        tips.length = 0;
        const { model } = drawnAt(frame, size, form);
        const o = pageObs(model)!;
        for (const e of encounterOf(o)!.enemies) {
          const cards = tips.filter((w) => w.title === e.name && /\bHealth \d+ of \d+/.test(w.line));
          expect(cards.length, `${form}, ${e.name}: its body and its bar`).toBeGreaterThan(1);
          // Two of one name can have the same signs for other moves.
          const named = encounterOf(o)!.enemies.filter((x) => x.name === e.name);
          expect(new Set(cards.map((w) => w.extra?.key)), `${form}, ${e.name}`).toEqual(new Set(named.map((x) => comingExtra(x, o.fight!.coming[String(x.uid)], o.inner.run.difficulty === "hard")?.key)));
        }
      }
  });

  // Regression (a stranger's 32 minutes, 2026-12-24): the card named them, "Swing the Lantern, then Shut the Gate, then Bull
  // Rush", and nobody can know what those are.
  it("stand in their order from the next on, and round again", () => {
    const now = seen(started("a1_gate"))!;
    const bull = now.foes[0]!, { once, round, said } = told(bull, now.fight)!;
    const base = 11 + strengthOf(bull);
    expect(over(bull)[0]).toEqual(["hit", String(base)]);
    expect(once).toEqual([]);
    expect(round.map((m) => m.filter(([glyph]) => glyph !== "grit"))).toEqual([[["drag", "1"], ["hit", String(base)]], [["hit", String(base + 8)]], [["hit", String(base + 3)]]]);
    expect(said).toMatch(/^Next: Drag 1, Hit \d+, Strength 1\. Then .* Then round again\.$/);
  });

  // Regression (a player's look, 2026-12-22): the front Heeler's card said "It opens with Snap, then Catch Up" as its
  // first move was Catch Up, and went on saying what it opens with after it had.
  it("give what comes once more before the round, and only while it is still to come", () => {
    const s = started("a1_heelers");
    const signs = (x: GameState): readonly (readonly [number, readonly string[]])[] => {
      const now = seen(x)!;
      return now.foes.map((e) => { const { once, round } = told(e, now.fight)!; return [once.length, round.map((m) => m[0]![0])] as const; });
    };
    expect(signs(s)).toEqual([[0, ["car-hit", "hit"]], [1, ["car-hit", "hit"]]]);
    // One of them always goes for Daisy and one for the back carriage: what the first does now the second does next.
    expect(signs(ended(ended(s)))).toEqual([[0, ["car-hit", "hit"]], [0, ["hit", "car-hit"]]]);
  });

  it("begin with what it was made to do again, one that moves twice a turn with both", () => {
    for (const [key, tier, turns] of [["a1_gate", 1, 2], ["a1_gate", 0, 1], ["a3_devil", 1, 2]] as const) {
      const s = started(key, { card: card("deja_moo"), tier });
      const foe = seen(s)!.foes[0]!;
      const play = legalActions(game, s).find((l) => l.action.t === "play" && l.action.target === foe.uid && String(s.run.deck[l.action.card]!.card) === String(card("deja_moo")))!;
      const r = step(game, s, play.action);
      if (!r.ok) throw new Error(JSON.stringify(r.rejected));
      const plain = (e: EnemyView): Move => over(e).map(without(strengthOf(e)));
      const at = seen(r.state)!, here = at.foes[0]!, { once } = told(here, at.fight)!;
      const each = once.length / turns;
      expect([key, each]).toEqual([key, key === "a3_devil" ? 2 : 1]);
      let next = r.state;
      for (let i = 0; i < turns; i++) {
        next = ended(next);
        const e = seen(next)!.foes[0]!;
        expect(once[i * each], `${key}: turn ${i + 1}`).toEqual(over(e));
        expect(plain(e)).toEqual(plain(here));
        if (i === 0) expect(told(e, seen(next)!.fight)!.once.length, `${key}: once made, one less`).toBe(once.length - each);
      }
    }
  });

  it("take in the Strength it has and gains, and say of a hit that counts your carriages how much it is for each", () => {
    const s = started("a1_gate");
    const strong = seen(edit(s, (es) => void es.enc.enemies.forEach((e) => ((e.statuses as Record<string, number>)["grit"] = 4)), game))!;
    expect(told(strong.foes[0]!, strong.fight)!.round.flat().filter(([glyph]) => glyph === "hit").map(([, n]) => n)).toEqual(["15", "23", "19"]);
    const papers = FIGHT_KEYS.map((k) => seen(started(k))!).find((x) => x.foes.some((e) => String(e.enemy) === "notice_imp"))!;
    const man = papers.foes.find((e) => String(e.enemy) === "notice_imp")!;
    expect(told(man, papers.fight)!.round.flat().map(([, n]) => n)).toContain("3 a carriage");
  });

  // Found as his fight was joined with these signs (2026-12-24): a bottle drunk made every later act of his say double.
  it("count no encore of this turn's in a later one, and say of the bottles left how much each gives", () => {
    const s = started("a1_show"), at = seen(s)!, sulfur = at.foes[0]!;
    const row = told(sulfur, at.fight)!;
    expect(row.round.flat().filter(([glyph]) => glyph === "bottle").map(([, n]) => n)).toEqual(["1 a bottle", "1 a bottle", "1 a bottle"]);
    const bottle = legalActions(game, s).find((l) => l.action.t === "play" && ["horsepower", "eye_opener"].includes(String(s.run.deck[l.action.card]!.card)))!;
    const r = step(game, s, bottle.action);
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    const drunk = seen(r.state)!;
    expect(over(drunk.foes[0]!)).not.toEqual(over(sulfur));
    expect(told(drunk.foes[0]!, drunk.fight)).toEqual(row);
  });

  it("say of the Devil's hits in the moon how much each card she keeps adds, for how many she will keep then nobody knows", () => {
    const s = started("a3_devil_moon");
    const hits = (x: GameState): readonly string[] => told(seen(x)!.foes[0]!, seen(x)!.fight)!.round.flat().filter(([glyph]) => glyph !== "grit").map(([, n]) => n);
    // On Hard, with what each of his moves before it brings him: three Strength, three, then four.
    expect([hits(s), hits(ended(s))]).toEqual([["27 + 4 a card", "42 + 4 a card", "24 + 4 a card"], ["42 + 4 a card", "24 + 4 a card", "38 + 4 a card"]]);
  });

  it("say of a foe in the smoke its whole order from the top, so where it stands in it stays hidden", () => {
    const s = started("a3_drovers"), now = seen(s)!, later = seen(ended(s))!;
    expect(enemyPlate(now.foes[0]!, null, true).intent).toEqual({ chips: [], unread: true });
    const glyphs = (x: typeof now): readonly string[] => told(x.foes[0]!, x.fight)!.round.map((m) => m.map(([glyph]) => glyph).filter((g) => g !== "grit").join(" "));
    expect(glyphs(now)).toEqual(["hit", "drag hit", "car-hit"]);
    expect(glyphs(later)).toEqual(glyphs(now));
  });
});
