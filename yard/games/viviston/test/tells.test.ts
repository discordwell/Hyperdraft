// Decided 2026-12-26: a ship of the Court shows this turn's act and the next one's, and what it shows comes, unless the player changes it.

import { expect, it } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight as Seen } from "../client/fight/seam.ts";
import { peopleOf } from "../client/peoples.ts";
import { Fight, forecast, keys, step } from "../fight/engine.ts";
import type { Act, State } from "../fight/types.ts";
import { loose } from "../rules/dice.ts";
import { board, end, K, press } from "./board.ts";

const TELLS = [...K.foes].filter(([, k]) => k.tells === true).map(([id]) => id);
/** The blows of a turn, by bay: whatever else it does is said by the act's name. What it gets ready for is of the turn after. */
const blows = (acts: readonly Act[]): string => acts.filter((a) => a.t !== "leave" && a.t !== "load").map((a) => `${a.t}${a.rib ?? ""}:${a.n ?? ""}`).join(" ");

it("every ordinary ship and every prison ship of the Court is one of them, and nobody else's", () => {
  const theirs = [...K.foes].filter(([id, k]) => peopleOf(id) === "court" && k.act > 0 && (k.frees !== undefined || (k.parts.length > 0))).map(([id]) => id);
  expect(TELLS.toSorted()).toEqual(theirs.toSorted());
});

it.each(TELLS.flatMap((kind) => [[kind, true], [kind, false]] as const))("%s does next turn what it showed (on Hard: %s)", (kind, hard) => {
  let seen = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const roll = loose(seed);
    let s: State = end(board({ hand: ["palm", "palm", "greatArm"], deck: Array.from({ length: 30 }, () => "palm"), foes: [kind, "lighter", "picket"], crates: 9, blood: 9999, lights: 32, hard, seed }));
    for (let turn = 0; turn < 9 && s.over === null; turn++) {
      for (let i = 0; i < 4; i++) { const may = keys(K, s).filter((k) => k !== "end"); if (may.length > 0) s = press(s, may[Math.floor(roll() * may.length)]!); }
      const then = forecast(K, s).state, it = then.foes.find((f) => f.kind === kind), said = it === undefined ? null : new Fight(K, then).ahead(it);
      s = end(s);
      const now = s.foes.find((f) => f.id === it?.id);
      if (said === null || now === undefined) continue;
      seen++;
      expect(blows(now.acts.slice(0, said.length))).toBe(blows(said));
    }
  }
  expect(seen).toBeGreaterThan(5);
});

// A Champion on Hard comes with two blows of 26 and strikes for 51 from then on: what stood on the page a turn before was "next", and no bay (2026-12-28).
it("what is said a turn before is what comes: the bay and the number of a ship that shows two turns, and the blows of one that is still to come", () => {
  let over = 0, came = 0;
  for (const kind of [...K.foes].filter(([, k]) => k.act === 3).map(([id]) => id)) for (const seed of [1, 2, 3, 4]) for (const hard of [false, true]) {
    let s: State = { ...board({ hand: ["palm"], foes: ["bailiff"], hard, hits: 1.7, blood: 9999, seed }), act: 3, ...(hard ? { even: 1.4 } : {}), comes: [{ kind, in: 1, slot: 1 }] };
    for (let turn = 1; turn <= 5 && s.over === null; turn++) {
      const f = s as unknown as Seen, ship = f.foes.find((x) => x.kind === kind), said = ship === undefined ? null : rules.overNext(f, ship), waits = s.comes?.some((x) => x.kind === kind) === true ? rules.ready(f, 1) : null;
      s = step(K, { ...s, blood: 9999 }, "end").state; const blows = s.foes.find((x) => x.kind === kind)?.acts.filter((a) => a.t === "shot" && !((a.in ?? 0) > 0)) ?? [];
      if (said !== null) { over++; expect([said.rib, said.n], `${kind}, turn ${turn}`).toEqual([blows[0]?.rib, blows[0]?.n]); }
      if (waits !== null) { came++; expect([waits.n, waits.times], kind).toEqual([blows[0]?.n, blows.length]); }
    }
  }
  expect(over).toBeGreaterThan(20); expect(came).toBeGreaterThan(8);
});
