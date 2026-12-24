// What stands over a foe (does.tsx), in every fight of the game: every sign of it answers in words under the pointer, and on
// a phone the words of the whole row have each sign's; none of them goes for being pointed at; and what he says of a blow
// that riding changes has both prices. Regression (2026-12-24, somebody who had read every sign): the struck-out splash had its words
// and never showed them, since pointing at him asked for the landing on him, and the splash went from under the pointer.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { OverHim, overSays } from "../does.tsx";
import { engine } from "../engine.tsx";
import { endsOn, overHead } from "../fight.tsx";
import client from "../index.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { encounterOf } from "../table.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
type At = { readonly ride: boolean; readonly foe: number | null };
const REST: At = { ride: false, foe: null };

/** What stands over him while she points there, as markup, and in a phone's words. */
function over(o: SkateObs, e: EnemyView, at: At): { readonly html: string; readonly says: string } {
  const enc = encounterOf(o)!, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...at }), uid = e.uid as number;
  const intent = overHead(e, enc, ends), stops = ends.stops.has(uid);
  const him = createElement(OverHim, { figure: `foe:${uid}` as never, uid, intent, over: ends.costs.blows.get(uid), stops, h: 68, deed: 42 });
  return { html: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, him)), says: overSays(intent, stops) };
}
const text = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
/** Each sign of the row: what it is, and what it says for itself. */
const signs = (html: string): readonly { readonly is: string; readonly line: string }[] =>
  [...html.matchAll(/<[a-z]+[^>]*role="img"[^>]*>/g)].map(([tag]) => ({
    is: /data-blow-does="(\w+)"/.exec(tag!)?.[1] ?? (/data-blow="/.test(tag!) ? "blow" : (/data-chip-glyph="(\w+)"/.exec(tag!)?.[1] ?? tag!)),
    line: text(/data-tip-line="([^"]*)"/.exec(tag!)?.[1] ?? ""),
  }));

/** The moments of a fight: played by turns nobody chose. */
function* moments(f: (typeof FIGHT_KEYS)[number], turns: number): Generator<SkateObs> {
  const r = rand(4001 + FIGHT_KEYS.indexOf(f)), pick = <T,>(xs: readonly T[]): T => xs[r.below(xs.length)]!;
  let s: GameState = fightOf(game, fight(f), [...STARTER, ...Array.from({ length: 6 }, () => pick(CARD_KEYS))], { seed: 7, hp: 200, act: Number(f[1]) as 1 | 2 | 3 | 4, difficulty: r.chance(0.5) ? "hard" : "regular" });
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 40 && s.screen.screen === "encounter" && s.screen.enc.turn <= turns; i++) {
    const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
    if (i % 3 === 0 || go.length === 0) yield engine.observe(s) as SkateObs;
    const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(0.7)) ? pick(go) : pick(stop)).action, { events: false });
    if (!x.ok) throw new Error("a legal action was refused");
    s = x.state;
  }
}

describe("what stands over a foe", () => {
  it("answers in words, every sign of it, in every fight, and stands while he or an end is pointed at", { timeout: 120_000 }, () => {
    const wrong = new Set<string>();
    let seen = 0;
    for (const f of FIGHT_KEYS) {
      for (const o of moments(f, 4)) {
        for (const e of encounterOf(o)?.enemies ?? []) {
          const rest = over(o, e, REST), here = `${f}, ${e.name}`, row = signs(rest.html);
          seen += row.length;
          for (const x of row) {
            if (x.line === "") wrong.add(`${here}: ${x.is} says nothing`);
            else if (!text(rest.says).includes(x.line)) wrong.add(`${here}: ${x.is} says "${x.line}", and a phone's row "${rest.says}"`);
          }
          for (const g of new Set(row.map((x) => x.is))) if (row.filter((x) => x.is === g).length > 1) wrong.add(`${here}: ${g} stands twice, ${rest.says}`);
          // What comes to nothing has no number (a brute at full health "mends 0").
          if (/(^|\s)[+−]?0(\s|$)/.test(rest.html.replace(/<[^>]*>/g, " "))) wrong.add(`${here}: a sign with a 0 beside it, ${rest.says}`);
          for (const at of [{ ride: true, foe: null }, { ride: false, foe: e.uid as number }]) {
            const then = signs(over(o, e, at).html);
            // What riding makes of his blow is the blow itself while she points at the way on.
            for (const x of row) if (!(at.ride && x.is === "ride") && !then.some((y) => y.is === x.is)) wrong.add(`${here}: ${x.is} goes when ${at.ride ? "the way on" : "he"} is pointed at`);
            for (const x of then) if (x.line === "") wrong.add(`${here}: ${x.is} says nothing while pointed at`);
          }
        }
      }
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
    expect(seen).toBeGreaterThan(1000);
  });

  it("has the Mummer's cue as the blow of a landing, with twice it beside that for riding, and the words of both", () => {
    const cues = [...moments("a3-rewrite" as (typeof FIGHT_KEYS)[number], 6)].flatMap((o) => (encounterOf(o)?.enemies ?? []).map((e) => over(o, e, REST)).filter((x) => /data-blow-does="ride"/.test(x.html) && x.says.includes("if you ride")));
    expect(cues.length).toBeGreaterThan(0);
    for (const { html, says } of cues) {
      const n = Number(/data-blow="(\d+)"/.exec(html)![1]);
      expect(html).toContain('data-blow-does-n="×2"');
      expect(says).toContain(`${n} damage, ${2 * n} if you ride`);
    }
  });
});
