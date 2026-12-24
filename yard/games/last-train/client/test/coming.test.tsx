// What a foe does after the move over its head, as its card shows it (client/coming.tsx): the signs of each move in their
// order, held to the signs that then stand over the foe as the turns come. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/coming.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardId, EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHT_KEYS, card, fight } from "../../content/keys.ts";
import type { FightKey } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { comingExtra } from "../coming.tsx";
import { client } from "../index.tsx";
import type { FightObs, Shape } from "../shape.tsx";
import { enemyPlate, strengthOf } from "../table.tsx";
import { boxAt } from "./page-at.tsx";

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
/** The signs over a foe's head. */
const over = (e: EnemyView): Move => enemyPlate(e, null, false).intent!.chips.map((c) => [c.glyph, c.n === null ? "" : c.times > 1 ? `${c.n}×${c.times}` : String(c.n)] as const);
/** A sign's number less the Strength in it. */
const without = (strength: number) => ([glyph, n]: readonly [string, string]): readonly [string, string] => {
  if (glyph === "grit") return [glyph, ""];
  if (glyph !== "hit" && glyph !== "car-hit") return [glyph, n];
  const [each, times] = n.split("×");
  return [glyph, `${Number(each) - strength}${times === undefined ? "" : `×${times}`}`];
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
  it("are the signs that stand over it when their turns come, in every fight, with the Strength it has now in each hit", () => {
    let held = 0;
    const words: string[] = [];
    for (const key of FIGHT_KEYS) {
      let s = started(key);
      for (let turn = 1; turn < 8; turn++) {
        const now = seen(s);
        if (now === null) break;
        const next = ended(s), after = seen(next);
        for (const e of now.foes) {
          const row = told(e, now.fight);
          const line = enemyPlate(e, null, false, [], null, undefined, [], now.fight.coming[String(e.uid)]).tip!;
          // One with one move says so; no name of a move stands on a card whose row shows it.
          if (row === null) words.push(line.split("\n")[1]!);
          else expect(line, `${key}: ${e.name}`).toMatch(/^Health \d+ of \d+\.$/);
          const then = after?.foes.find((x) => x.uid === e.uid);
          if (row === null || then === undefined || then.intent === null) continue;
          const first = [...row.once, ...row.round][0]!;
          // One that gains Strength from another's move before its own comes has it in its number already.
          const by = then.intent.parts.flatMap((p) => (p.part === "hit" ? p.byThen.filter((x) => x.status === "grit").map((x) => x.stacks) : []));
          const shown = over(then).map(without(Math.max(strengthOf(then), ...by)));
          expect(first.map(([glyph]) => glyph), `${key}, turn ${turn}: ${e.name}`).toEqual(shown.map(([glyph]) => glyph));
          // How much for each of what it counts is no number of the whole.
          for (const [i, sign] of first.entries()) if (/^[\d×]*$/.test(sign[1])) expect(without(strengthOf(e))(sign), `${key}, turn ${turn}: ${e.name}`).toEqual(shown[i]);
          held++;
        }
        s = next;
      }
    }
    expect(held).toBeGreaterThan(200);
    for (const w of new Set(words)) expect(w).toMatch(/^(It does the same every turn\.|When (this|your next) turn ends you run into it, )/);
  });

  // Regression (a stranger's 32 minutes, 2026-12-24): the card named them, "Swing the Lantern, then Shut the Gate, then Bull
  // Rush", and nobody can know what those are.
  it("stand in their order from the next on, and round again", () => {
    const now = seen(started("a1_gate"))!;
    const bull = now.foes[0]!, { once, round, said } = told(bull, now.fight)!;
    const base = 11 + strengthOf(bull);
    expect(over(bull)[0]).toEqual(["hit", String(base)]);
    expect(once).toEqual([]);
    expect(round.map((m) => m.filter(([glyph]) => glyph !== "grit"))).toEqual([[["drag", "1"], ["hit", String(base - 1)]], [["hit", String(base + 6)]], [["hit", String(base)]]]);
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
        expect(once[i * each]!.map(without(strengthOf(here))), `${key}: turn ${i + 1}`).toEqual(plain(e));
        expect(plain(e)).toEqual(plain(here));
        if (i === 0) expect(told(e, seen(next)!.fight)!.once.length, `${key}: once made, one less`).toBe(once.length - each);
      }
    }
  });

  it("take in the Strength it gains, and say of a hit that counts your carriages how much it is for each", () => {
    const s = started("a1_gate");
    const strong = seen(edit(s, (es) => void es.enc.enemies.forEach((e) => ((e.statuses as Record<string, number>)["grit"] = 4)), game))!;
    expect(told(strong.foes[0]!, strong.fight)!.round.flat().filter(([glyph]) => glyph === "hit").map(([, n]) => n)).toEqual(["14", "21", "15"]);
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
    // On Hard; the three Strength of his first move are in the numbers a turn later.
    expect([hits(s), hits(ended(s))]).toEqual([["24 + 4 a card", "36 + 4 a card", "14 + 4 a card"], ["39 + 4 a card", "17 + 4 a card", "27 + 4 a card"]]);
  });

  it("say of a foe in the smoke its whole order from the top, so where it stands in it stays hidden", () => {
    const s = started("a3_drovers"), now = seen(s)!, later = seen(ended(s))!;
    expect(enemyPlate(now.foes[0]!, null, true).intent).toEqual({ chips: [], unread: true });
    const glyphs = (x: typeof now): readonly string[] => told(x.foes[0]!, x.fight)!.round.map((m) => m.map(([glyph]) => glyph).filter((g) => g !== "grit").join(" "));
    expect(glyphs(now)).toEqual(["hit", "drag hit", "car-hit"]);
    expect(glyphs(later)).toEqual(glyphs(now));
  });
});
