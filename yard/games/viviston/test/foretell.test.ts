// What a card says will happen is what happens: every number in it is held against the end of the turn itself, played.

import { expect, test } from "vitest";
import { foretell } from "../client/fight/foretell.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight, Tried } from "../client/fight/seam.ts";
import { door } from "../fight/door.ts";
import { forecast, keys, step } from "../fight/engine.ts";
import { KINDS } from "../content/foes.ts";
import type { State } from "../fight/types.ts";
import { BOOK, K, board } from "./board.ts";

const D = door(BOOK);
const ends = (s: State): Tried => { const it = forecast(K, s); return { state: it.state as unknown as Fight, events: it.events as readonly Ev[] }; };
const says = (s: State, id: string): string => { const ask = D.ask(s); return foretell(s as unknown as Fight, id, ends(s), { caught: (f) => ask.caught(f.id), goesOn: (f) => rules.goesOn(f.kind), act: (_, a) => `[${a.t}]` }); };
const number = (text: string, before: RegExp): number => { const m = before.exec(text); return m === null ? 0 : Number(m[1]); };

test("a wound of 5 under a hand of 3 bleeds 2, in words too", () => {
  const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 }, on: { a0: "w2" } });
  expect(says(s, "w2")).toContain("Bleeds 2 ");
  const card = rules.tell(s as unknown as Fight, "w2");
  expect(`${card?.words} ${card?.now}`).toMatch(/^ Bleeds 2 as the turn ends\.$/);
});

test("whatever has been done, the cards say what the end of the turn then does", () => {
  let seen = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let s = board({ hand: ["palm", "palm", "seam", "sling", "greatArm"], deck: ["palm", "seam", "palm", "sling", "palm", "palm"], foes: [["picket", "bailiff"], ["wrecker", "tagalong"], ["fireship", "limpet"], ["greaser", "picket"]][seed % 4]!, crates: 9, wounds: { [seed % 5]: 4 + (seed % 7) }, seed });
    let dice = seed * 7919;
    const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; };
    for (let act = 0; act < 40 && s.over === null; act++) {
      const all = keys(K, s), key = roll(5) === 0 ? "end" : all[roll(all.length)]!, end = ends(s), after = end.state;
      for (let r = 0; r < 5; r++) if (s.wounds[r]!.n > 0) {
        const bled = end.events.filter((e) => e.t === "bleed" && e.rib === r).reduce((n, e) => n + (e.n ?? 0), 0);
        expect(number(says(s, `w${r}`), /Bleeds (\d+)/)).toBe(bled);
        seen++;
      }
      for (const f of s.foes) {
        const text = says(s, f.id), left = after.foes.find((x) => x.id === f.id);
        if (left !== undefined && !end.events.some((e) => e.t === "mend" && e.id === f.id)) expect(f.hull - number(text, /Loses (\d+)/)).toBe(left.hull);
        // It says a shot when, and only when, one is fired.
        expect(text.includes("[shot]")).toBe(f.acts.some((a) => a.t === "shot") && end.events.some((e) => e.by === f.id && ["wound", "block", "blank", "unknown"].includes(e.t)));
        seen++;
      }
      for (const a of s.arms) if (a.on !== null) expect(says(s, a.id).includes("Slips")).toBe(end.events.some((e) => e.t === "slip" && e.arm === a.id));
      s = step(K, s, key).state;
    }
  }
  expect(seen).toBeGreaterThan(1000);
});

test("a caught ship is said to do nothing only when its own line names nothing it goes on with", () => {
  let seen = 0;
  for (const [kind, { text }] of Object.entries(KINDS)) {
    const s = board({ hand: ["palm:9"], foes: [{ kind, caught: true }], on: { a0: "f1" } });
    if (!says(s, "f1").includes("does nothing")) continue;
    expect(text, kind).not.toMatch(/even caught|caught or not/i);
    seen++;
  }
  expect(seen).toBeGreaterThan(10);
});
