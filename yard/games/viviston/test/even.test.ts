// "No ship ever strikes harder on Regular than on Hard" (decided 2026-12-28): fourteen of nineteen did in act 2 and seven of fifteen in act 3, for the shares of the difficulty were set apart from the ships' own numbers.
import { expect, it } from "vitest";
import { book } from "../content/index.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { evenIn, gives, groupOn, hitsIn, meetingOf } from "../rules/reckon.ts";
import type { Difficulty } from "../rules/types.ts";
import { hardSheetOf, sheetOf } from "../wiki/source.ts";
import { board, K } from "./board.ts";
import { keysOf } from "./boards.ts";
import { begin } from "./quick.ts";

const alone = (kind: string, act: number, on: Difficulty, seed: number): State => ({ ...board({ hand: ["palm"], foes: [kind], hard: on === "hard", hits: hitsIn(book, act, on), blood: 99999, seed }), act, max: 99999, ...gives(book, act, on) });
/** What it strikes for in its first eight turns, if nobody touches it: all of it, and the largest blow. */
function strikes(kind: string, act: number, on: Difficulty): { readonly all: number; readonly most: number } {
  let all = 0, most = 0;
  for (const seed of [1, 2, 3]) {
    let s = alone(kind, act, on, seed); const [first] = s.foes;
    for (let turn = 1; turn <= 8 && s.over === null; turn++) {
      s = step(K, { ...s, blood: 99999, wounds: s.wounds.map((w) => ({ ...w, n: 0, was: 0 })) }, "end").state;
      const now = s.foes.find((f) => f.id === first!.id)?.acts.flatMap((a) => ((a.rib !== undefined || a.t === "lob") && a.t !== "load" && !((a.in ?? 0) > 0) ? [a.n ?? 0] : [])) ?? [];
      all += now.reduce((n, x) => n + x, 0); most = Math.max(most, ...now);
    }
  }
  return { all, most };
}

it("no ship strikes harder on Regular than on Hard in any act it is met in, by its largest blow or by all that it strikes for", () => {
  const weak: string[] = [];
  for (const act of [1, 2, 3]) for (const kind of new Set(Object.values(book.groups).flatMap((g) => (g.act === act ? (["regular", "hard"] as const).flatMap((d) => groupOn(g, d).foes) : [])))) {
    const r = strikes(kind, act, "regular"), h = strikes(kind, act, "hard"); if (h.all < r.all && h.most < r.most) weak.push(`${kind} in act ${act}: ${h.most} (${h.all}) against ${r.most} (${r.all})`);
  }
  expect(weak).toEqual([]);
});

it("Regular gives way and Hard does not, and a fight that began before keeps the blows it began with", () => {
  const of = (difficulty: Difficulty, act: number): number | undefined => meetingOf(book, { ...begin(1), difficulty, act }, "fight", Object.keys(book.groups).find((id) => book.groups[id]!.act === act && book.groups[id]!.rank === "fight")!).even;
  expect([of("regular", 2), of("regular", 3), of("hard", 2), of("hard", 3)]).toEqual([evenIn(book, 2), evenIn(book, 3), undefined, undefined]);
  const blows = (s: State): readonly (number | undefined)[] => step(K, s, "end").state.foes[0]!.acts.filter((a) => a.t === "shot").map((a) => a.n), now = (kind: string, act: number, on: Difficulty): readonly (number | undefined)[] => blows(alone(kind, act, on, 1)), was = (kind: string, act: number): readonly (number | undefined)[] => { const { even: _, ...before } = alone(kind, act, "regular", 1); return blows(before as State); };
  for (const act of [2, 3]) { expect(now("tick", act, "regular")).toEqual(now("tick", act, "hard")); expect(was("tick", act)).toEqual([Math.round(11 * hitsIn(book, act, "regular"))]); }
  // Those that had one great blow have that of Hard, on as many bays as they strike there as they come.
  for (const [kind, act, one] of [["cutter", 2, 20], ["duellist", 3, 47]] as const) { const [blow] = now(kind, act, "hard"); expect(now(kind, act, "regular"), kind).toEqual([blow, blow]); expect(was(kind, act), kind).toEqual([one]); }
});

it("the wiki has the numbers that the fight has, for a ship of each act and on both difficulties", () => {
  for (const [kind, act, on] of [["picket", 1, "hard"], ["picket", 1, "regular"], ["tick", 2, "regular"], ["cutter", 2, "regular"], ["cutter", 2, "hard"], ["duellist", 3, "regular"], ["duellist", 3, "hard"]] as const) {
    const sheet = on === "hard" ? (hardSheetOf(kind, act) ?? sheetOf(kind, act)) : sheetOf(kind, act), said = [...JSON.stringify(sheet.rounds.map((r) => r.moves.map((m) => m.words[on]))).matchAll(/\d+/g)].map((m) => Number(m[0]));
    expect(said, `${kind} in act ${act} on ${on}`).toContain(strikes(kind, act, on).most);
  }
});

// The Eider burned for 5.2 on Hard: from that fight on her blood stood on every page as 59.599999999999994 (a player, 2026-12-28).
it("her blood and every hull are whole numbers after each of ten turns, whichever ship is there, on both difficulties", () => {
  const broken: string[] = [];
  for (const kind of Object.keys(book.foes)) for (const hard of [false, true]) {
    let s = board({ hand: ["palm", "greatArm"], foes: [kind], hard, hits: hitsIn(book, 2, hard ? "hard" : "regular"), blood: 900 });
    for (let turn = 1; turn <= 10 && s.foes.length > 0; turn += 1) {
      const holds = keysOf(s).find((k) => /^grab:a\d:f/.test(k)); if (holds !== undefined) s = step(K, s, holds).state;
      s = step(K, s, "end").state; const odd = [s.blood, ...s.foes.flatMap((f) => [f.hull, ...f.acts.map((a) => a.n ?? 0)])].filter((n) => !Number.isInteger(n));
      if (odd.length > 0) broken.push(`${kind}${hard ? " on Hard" : ""}, turn ${turn}: ${odd.join()}`);
    }
  }
  expect(broken).toEqual([]);
});
