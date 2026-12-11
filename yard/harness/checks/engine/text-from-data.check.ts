// What the text says is what the game does (row L52; A1.md: rules text is rendered from effects). The engine renders a
// card's, a relic's and a foe's move's words from their effects (core text/render.ts), or a module from its own data
// (Mechanic.cardText). A string of rules text written beside an effect is words the effect does not make: the day the
// effect's number moves, the words do not.
//
// It fails a card, a card's face, a relic or a foe's move that carries rules text of its own: a string under `text`,
// `description`, `rules`, `rulesText`, `body` or `tooltip` (`engine.text-authored`). Names, a lead's hint and the story's
// lines are words of their own and are not read.
//
// Read on the games as they stand (2026-12-10, harness unit HP-C): the first game, the second, the third, the stub and the
// map's fixture carry none (a pass each). The plant writes a card's rules text by hand beside its effect, on any game.

import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "L52";
const AUTHORED = /^(text|description|rules|rulesText|body|tooltip)$/i;

/** Every string of rules text written by hand under `at`, with where it stands. */
export function authoredText(v: unknown, at: string): { readonly path: string; readonly text: string }[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => authoredText(x, `${at}[${i}]`));
  if (typeof v !== "object" || v === null) return [];
  return Object.entries(v).flatMap(([k, x]) => [...(AUTHORED.test(k) && typeof x === "string" ? [{ path: `${at}.${k}`, text: x }] : []), ...authoredText(x, `${at}.${k}`)]);
}

const check: Check = {
  id: "engine.text-from-data",
  rows: [ROW],
  level: "data",
  cls: "gate",
  stages: ["A1", "A3"],
  plants: ["engine.card-text-authored"],
  async run(game, ctx): Promise<Verdict> {
    const c = game.content as unknown as Readonly<Record<string, unknown>>;
    const enemies = (c["enemies"] ?? {}) as Readonly<Record<string, { readonly pattern?: unknown }>>;
    const read = [
      ...authoredText(c["cards"], "cards"),
      ...authoredText(c["relics"], "relics"),
      ...Object.entries(enemies).flatMap(([id, e]) => authoredText(e.pattern, `enemies.${id}.pattern`)),
    ];
    const faults: Fault[] = read.map((x) => ({ code: "engine.text-authored", path: x.path, message: `carries rules text written by hand ("${x.text.length > 80 ? `${x.text.slice(0, 80)}...` : x.text}"): the game shows what the engine renders from the effect, and these words say what no effect makes`, row: ROW, fix: "delete it, and word the thing through its effect (or the module's cardText for its own data)" }));
    const examined = Object.keys((c["cards"] ?? {}) as object).length + Object.keys((c["relics"] ?? {}) as object).length + Object.keys(enemies).length;
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults, evidence: `${examined} cards, relics and foes read; ${faults.length === 0 ? "no rules text written by hand" : `${faults.length} written by hand`}` };
  },
};

export default check;
