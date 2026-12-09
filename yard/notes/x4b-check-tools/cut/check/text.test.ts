// X4b check, part 1: ten fights in the text game, each row typed from what the screen shows (the hand's words give
// each card's width), and what the screen says of the chassis's parts the cut does not use.
import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { payloadOf } from "../mechanics/course.ts";
import { KEYS, fight, game } from "./helpers.ts";

/** A person's row from the screen alone: stands first while blocks are free, then the rest, widths read from the words. */
function typedRow(s: GameState): string {
  const obs = observe(game, s);
  if (obs.screen.view !== "encounter") throw new Error("not a fight");
  const free = [...(obs.screen.mech!["course"] as unknown as { free: boolean[] }).free];
  const order = ["Drystone Wall", "Lampstone", "Hone", "Temper", "Read the Grain", "Chisel", "Swing Through", "Mattock", "Pick", "Brace"];
  const hand = [...obs.screen.hand].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  const row: { uid: CardUid; at: number }[] = [];
  let at = 0;
  for (const h of hand) {
    const w = Number(/width (\d+)/.exec(h.text)?.[1] ?? NaN);
    if (!Number.isFinite(w)) throw new Error(`no width in "${h.text}"`);
    while (at < free.length && !free[at]) at++;
    if (at + w > free.length || !free.slice(at, at + w).every(Boolean)) continue;
    row.push({ uid: h.uid, at });
    at += w;
  }
  return payloadOf(row);
}

describe("the cut in the text game", () => {
  it("ten fights typed as keys; the screen's lines checked for the chassis's unused parts", () => {
    const out: string[] = [];
    let text = "";
    for (const key of KEYS)
      for (const runSeed of [1, 2]) {
        let s = fight(game, key, runSeed);
        let turns = 0;
        while (s.screen.screen === "encounter") {
          if (++turns > 60) throw new Error(`${key}/${runSeed}: no end`);
          const obs = observe(game, s);
          text += renderObservation(obs) + "\n";
          if (obs.screen.view === "encounter") expect(obs.screen.unused).toEqual(["energy", "drunk", "spendLimit"]);
          const parsed = parseCommand(`endTurn:${typedRow(s)}`, actionNames(obs), obs);
          if (!parsed.ok) throw new Error(parsed.error);
          const r = step(game, s, parsed.legal.action, { events: true });
          if (!r.ok) throw new Error(`${key}: rejected ${parsed.legal.key}`);
          text += narrate(r.events, obs, observe(game, r.state)).join("\n") + "\n";
          s = r.state;
        }
        out.push(`${key}/${runSeed}: ${s.run.lastEncounter?.result} in ${turns} turns, hp ${s.run.hp}`);
      }
    console.log(out.join("\n"));
    const lines = [...new Set(text.split("\n"))];
    const said = (re: RegExp) => lines.filter((l) => re.test(l));
    for (const [what, re] of [
      ["energy", /energy/i],
      ["Drunk", /drunk/i],
      ["spend", /spend/i],
      ["step", /\bstep/i],
      ["the first game's rules", /\(rule \d+\)/],
      ["passed or cracked", /\b(passed|cracked)\b/],
      ["window", /^Window/],
      ["an upgrade mark", /[A-Za-z]\+ #\d+|[A-Za-z]\+[,.:]/],
      ["a plain module line", /^(course|noise): /],
    ] as const)
      console.log(`${what}: ${said(re).length} lines${said(re).length > 0 ? `, e.g. ${JSON.stringify(said(re).slice(0, what === "the first game's rules" ? 6 : 1))}` : ""}`);
    expect(said(/energy/i)).toEqual([]);
    expect(said(/drunk/i)).toEqual([]);
    expect(said(/spend/i)).toEqual([]);
    expect(said(/\bstep/i)).toEqual([]);
    expect(said(/^(course|noise): /)).toEqual([]);
    expect(out).toHaveLength(10);
  });
});
