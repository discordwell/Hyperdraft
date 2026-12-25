// Whoever reads the game as text is told what the page's signs tell (the owner, BRIEF 5.174, 25 December 2026: balance is judged by players at the text).
// A sign the page gets later, on a foe or under his health, has to be told there too.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { FIGHTS, LAST_FIGHTS } from "../../content/fights.ts";
import { homeOf, laterOf, outOf, partsShown, paysFor, presentsIn } from "../../content/signs.ts";
import { krampusTold, sackTold } from "../../content/stops.ts";
import { type Tried, engine } from "../engine.tsx";
import { deedChips } from "../kept.tsx";
import { nightOf } from "../people.ts";
import { enemyPlate } from "../table.tsx";
import { END, after, game, into } from "../../test/fight.ts";

const DECK = ["alarm", "lights", "meeting", "shift", "trial", "split", "build", "stash", "night", "allhands", "friday", "delegate", "squash", "fix"];

/** What the page says at its signs in this state, as the text has to say it. */
function signs(o: Tried): readonly string[] {
  if (o.screen.view !== "encounter") return [];
  const [now, ...later] = o.ahead ?? [], bare = (says: string): string => says.replace(/\.$/, "");
  return [
    ...o.screen.enemies.flatMap((e) => [
      ...enemyPlate(e, null, false, o.counts, now?.also[e.uid]).statuses.flatMap((c) => (c.title === undefined ? [] : [c.shown === "none" ? c.title : `${c.title} ${c.n}`])),
      ...(e.enemy === "fork" ? [] : later.flatMap((t, i) => { const does = t.foes[e.uid]; return does == null || partsShown(does).length === 0 ? [] : [((s) => `${s.title} (${bare(s.line)})`)(laterOf(i + 1, does, t.also[e.uid]))]; })),
    ]),
    ...deedChips(o.rule?.deeds).map((c) => `${c.title}: ${c.tip}`),
    ...[...(o.told?.marks ?? []).map((m) => paysFor(m.by, m.n)), ...outOf(o.away ?? []).map(homeOf), presentsIn(o.counts!.find((c) => c.id === "sack")!.n as number)].map((s) => `${s.title}: ${s.line}`),
  ];
}

it("the page's signs are told in the text", () => {
  for (const [k, f] of [...FIGHTS, ...LAST_FIGHTS].entries()) {
    let s: GameState = into(f.id, [...DECK.slice(k % DECK.length), ...DECK.slice(0, k % DECK.length)], ["haiku", "candle"]);
    for (let at = 1; at <= 8; at++) {
      const o = engine.observe(s) as Tried, text = renderObservation(observe(game, s), { viewsSaid: true });
      if (o.screen.view !== "encounter") break;
      for (const sign of signs(o)) expect(text, `${f.id}, step ${at}`).toContain(sign);
      const plays = o.legal.filter((l) => l.action.t !== "endTurn");
      s = after(s, at % 3 === 0 && o.screen.pending === null || plays.length === 0 ? END : plays[(at * 7 + k) % plays.length]!.action);
    }
  }
  // On the map: whoever sleeps in the houses ahead and what they give for a present, who comes after him, and the sack.
  const begun = newRun(game, { seed: seed(7), difficulty: "regular" }), s = after(begun, observe(game, begun).legal[0]!.action), o = observe(game, s), text = renderObservation(o), night = nightOf(engine.observe(s)), waits = o.run.map!.stops.flatMap((x) => night.at(x.id) ?? []);
  expect(waits.length).toBeGreaterThan(5);
  for (const line of [...waits.flatMap((d) => [`${d.name}: `, d.gets]), krampusTold({ brings: night.brings, left: night.left, gave: night.gave.length }), sackTold(night.sack).line]) expect(text).toContain(line);
});
