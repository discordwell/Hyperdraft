// A foe's explanation (as asked, 2026-12-23): "one sentence for what he does next, one for his own rule, then his moves as a
// row of signs with their numbers, the next one marked", "aim at 30 words, never over 45". It was up to 118 words (the
// Mason's), his health and his next move in it twice.

import { describe, expect, it } from "vitest";
import type { EnemyView, MovesView } from "../../../../packages/core/src/index.ts";
import type { FoePut } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { FOE_KEYS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import type { MovesRow } from "../foe-moves.tsx";
import { movesRow } from "../foe-moves.tsx";
import type { DelveObs } from "../shape.tsx";
import { bothSides, courseOf, encounterOf, foeSaid, headOf, intentOf, onFeet } from "../table.tsx";

const words = (s: string): number => s.split(/\s+/).filter((w) => w !== "").length;
/** The one foe of a fight on `move`, lit, with nothing laid. */
function shown(key: string, move: string, hard: boolean): { readonly o: DelveObs; readonly e: EnemyView } {
  const o = engine.observe({ inner: foeFight([{ key, move } as FoePut], [null], { hard, lit: true }).s, row: [] });
  return { o, e: encounterOf(o.inner)!.enemies[0]! };
}
const said = ({ o, e }: ReturnType<typeof shown>, justIn = false, dark = false, /** A light laid on her blocks reaches it. */ lights = false): string => {
  const f = courseOf(o)!.foes[0]!;
  return foeSaid(e.name, bothSides(e.intent, courseOf(o)), dark, justIn, e.moves, { rule: f.brief ?? f.says ?? "", has: f.has ?? "", lights }, e.enemy).line;
};
/** The row while he is on `move`: the helper puts him on it, and his order still stands at its first. */
const row = ({ o, e }: ReturnType<typeof shown>, move: string): MovesRow => movesRow(o.inner, e.enemy, on(e.moves!, move), { intent: bothSides(e.intent, courseOf(o)), course: courseOf(o), uid: e.uid as unknown as number, held: false })!;

const on = (m: MovesView, move: string): MovesView => {
  const at = m.next === undefined || m.then.kind === "pick" ? -1 : [...m.opener, ...m.then.order].lastIndexOf(move);
  return at < 0 ? m : { ...m, next: at };
};

/** The moves whose number a foe's own rule reads from what has happened: they are not the same on two pages. */
const READS_ROW = new Set(["hungry", "noonman", "eel", "stowe", "shell", "bear", "foreman", "household", "hound", "thief"]);

describe("a foe's explanation", () => {
  it.each(FOE_KEYS)("%s: two sentences and what he has, in 45 words at most, whatever he does next and whether he has just come in or stands in the dark", (key) => {
    const { actions } = game.content.enemies[`delve_${key}` as keyof typeof game.content.enemies]!.pattern;
    for (const hard of [false, true])
      for (const a of actions) {
        const at = shown(key, a.name, hard);
        for (const [justIn, dark, lights] of [[false, false, false], [true, false, false], [false, true, false], [true, true, false], [false, true, true]] as const) {
          const line = said(at, justIn, dark, lights);
          expect(words(line), line).toBeLessThanOrEqual(45);
          expect(line, line).not.toMatch(/ of \d+ health|Each point of|moves go in order|undefined/);
        }
      }
  });

  // Regression (a test player, 2026-12-24): pointing at the Mason said his push and his Break and not his steps, and a Risen Stone's said nothing of the cards it gives back.
  it("says the Mason's steps, and that the cards stuck in a Risen Stone come back", () => {
    for (const [hard, n] of [[false, 7], [true, 8]] as const) expect(said(shown("maren", "Spear", hard))).toContain(`Cards on his steps break them, or he treads each for ${n}.`);
    expect(said(shown("stone", "Settle", false))).toContain("sticks in it and does nothing; you get it back when it dies. At three stuck cards it breaks apart and dies.");
  });

  it("reads off his content the moves the page does not show, two of one name each its own", () => {
    const { o, e } = shown("stowe", "Blow", false), written = movesRow(o.inner, e.enemy, e.moves)!;
    const signs = (r: MovesRow) => [...r.once, ...r.round].map((m) => m.signs.map((s) => s.glyph).join(" "));
    expect(signs(written)).toEqual(signs(row({ o, e }, "")));
    expect(new Set(signs(written)).size).toBe(5);
  });

  // Found 2026-12-24: his row had the fist for a step that has the foot over his head and on its two blocks.
  it("has the King's house step by the foot, as over his head, whether the page shows its numbers, hides them or has yet to see it", () => {
    const at = shown("kinghouse", "Step", true), { o, e } = at, c = courseOf(o)!;
    const over = onFeet(headOf(intentOf(bothSides(e.intent, c), false)).over, c.foes[0])!.chips.map((x) => x.glyph);
    const steps = (r: MovesRow) => [...r.once, ...r.round].flatMap((m) => m.signs.map((s) => s.glyph)).filter((g) => ["foot", "hit", "reach", "behind"].includes(g));
    const rows = [row(at, "Step"), movesRow(o.inner, e.enemy, e.moves, { intent: null, course: c, uid: -1, held: false })!, movesRow(o.inner, e.enemy, e.moves)!];
    expect(new Set([...over, ...rows.flatMap(steps)])).toEqual(new Set(["foot"]));
    for (const r of rows) expect(steps(r).length).toBeGreaterThan(0);
  });

  it.each(FOE_KEYS)("%s: his row has every move of his order, one of them next, and each number is the one over his head once it is", (key) => {
    const { actions } = game.content.enemies[`delve_${key}` as keyof typeof game.content.enemies]!.pattern;
    for (const hard of [false, true]) {
      const pages = actions.map((a) => row(shown(key, a.name, hard), a.name));
      const next = (r: MovesRow) => [...r.once, ...r.round].filter((m) => m.next);
      for (const [i, r] of pages.entries()) {
        const { then } = shown(key, actions[i]!.name, hard).e.moves!;
        expect(r.round.length, key).toBe(then.kind === "cycle" ? then.order.length : then.options.length);
        expect(next(r).length, `${key} on ${actions[i]!.name}`).toBeGreaterThanOrEqual(1);
        if (READS_ROW.has(key)) continue;
        // A move's signs are the same whether it comes next or later.
        for (const m of r.round.filter((x) => !x.next)) expect(pages.flatMap(next).map((x) => JSON.stringify(x.signs)), `${key}: ${JSON.stringify(m.signs)}`).toContain(JSON.stringify(m.signs));
      }
    }
  });
});
