// What a card says will happen is what happens: every number in it is held against the end of the turn itself, played.

import { expect, test } from "vitest";
import { foretell } from "../client/fight/foretell.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight, Tried } from "../client/fight/seam.ts";
import { door } from "../fight/door.ts";
import { forecast, keys, step } from "../fight/engine.ts";
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import type { State } from "../fight/types.ts";
import { BOOK, K, board, end, press } from "./board.ts";

const D = door(BOOK);
const ends = (s: State): Tried => { const it = forecast(K, s); return { state: it.state as unknown as Fight, events: it.events as readonly Ev[] }; };
const says = (s: State, id: string): string => { const ask = D.ask(s); return foretell(s as unknown as Fight, id, ends(s), { adds: () => [], caught: (f) => ask.caught(f.id), goesOn: (f) => rules.goesOn(s as unknown as Fight, f), blunt: () => false, rain: (_n, _bays, _blunt, flies) => (flies !== undefined ? "[lob]" : "[shot]"), act: (_, a) => `[${a.t}]`, who: (kind) => kind, grip: (a) => rules.next(s as unknown as Fight)?.grips.get(a.id) ?? null }); };
const number = (text: string, before: RegExp): number => { const m = before.exec(text); return m === null ? 0 : Number(m[1]); };

// In the lesson a ship that never strikes said that it would, for 15, in the turn after (2026-12-23).
test("a ship that is kept still for longer than it takes to get ready says nothing of it", () => {
  const s = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [{ t: "load", n: 15, in: 1 }] }] }), kept = (still: number): string => { s.foes[0]!.still = still; return says(s, "f1"); };
  expect([kept(0), kept(1)]).toEqual(["[load]", "[load]"]); expect(kept(2)).toBe("Does nothing this turn.");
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
        expect(text.includes("[shot]") && !text.includes("bleed to death")).toBe(f.acts.some((a) => a.t === "shot") && end.events.some((e) => e.by === f.id && ["wound", "batter", "block", "blank", "unknown"].includes(e.t)));
        seen++;
      }
      for (const a of s.arms) if (a.on !== null) expect(says(s, a.id).includes("Slips")).toBe(end.events.some((e) => e.t === "slip" && e.arm === a.id));
      s = step(K, s, key).state;
    }
  }
  expect(seen).toBeGreaterThan(1000);
});

test("a caught ship is said to come free next turn if and only if it does, and so many new hands come as was said, whatever is on the board", () => {
  const parts = Object.keys(PARTS), kinds = Object.keys(KINDS).filter((k) => KINDS[k]!.act > 0), people = Object.keys(PEOPLE), places = Object.keys(ARMS);
  let dice = 20261222, frees = 0, stays = 0, came = 0, unsure = 0, unsaid = 0, off = 0;
  const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; }, some = (n: number, of: readonly string[]): string[] => Array.from({ length: n }, () => of[roll(of.length)]!);
  for (let game = 0; game < 150; game++) {
    // Every second one of plain hands and few things, as a first run has them.
    const plain = game % 2 === 0, hands = plain ? ["palm", "greatArm", "seam", "sling"] : parts;
    let s = board({ hand: some(5, hands), deck: some(7, hands), foes: some(1 + roll(3), kinds), crates: 1 + roll(9), wounds: { [roll(5)]: 3 + roll(9) }, people: plain ? [] : some(roll(4), people), places: plain ? ["plain", "plain", "plain", "plain", "plain"] : some(5, places), seed: 1 + game });
    for (let act = 0; act < 26 && s.over === null; act++) {
      const all = keys(K, s), grabs = all.filter((k) => /^grab:a\d+:f/.test(k)), key = roll(6) === 0 ? "end" : grabs.length > 0 && roll(3) > 0 ? grabs[roll(grabs.length)]! : all[roll(all.length)]!;
      const f = s as unknown as Fight, next = rules.next(f), it = step(K, s, "end"), now = D.ask(s), then = D.ask(it.state), where = `game ${game}, act ${act}`;
      // A blow of which nobody knows where it falls may end her, and nothing says so before.
      const blind = s.foes.some((q) => q.acts.some((a) => a.t === "shot" && a.rib === null)), over = it.state.over !== null;
      if (!blind || next === null) expect(next === null, where).toBe(over);
      if (next !== null && !over) {
        for (const x of s.foes) if (now.caught(x.id) && it.state.foes.some((q) => q.id === x.id)) {
          const free = !then.caught(x.id), says = next.free.get(x.id);
          // A blow of which nobody knows where it falls may also be the end of her, and then nothing is sure.
          if (blind && says === undefined) { if (free) unsaid++; continue; }
          // One that stands before a rib may be broken by a shot of which nobody knows where it comes.
          if (x.rib !== null && blind) { if (says !== undefined) expect(free, `${where}: ${x.kind}`).toBe(true); continue; }
          // With the first hands always; among all there are, one that comes may lend its grip: then nothing is sure, and nothing is said.
          if (plain || says !== undefined) expect(says !== undefined, `${where}: ${x.kind}`).toBe(free); else if (free) unsaid++;
          if (says?.grip != null) expect(says.grip, where).toBe(then.gripOn(x.id));
          if (free) frees++; else stays++;
        }
        const drew = (it.events as readonly Ev[]).filter((e) => e.t === "draw").length;
        const [least, most] = next.hands;
        // One that brings others as it comes may be drawn by nobody who tried, and of the hands that are shuffled in as the turn ends not every order is tried. And a blow of which nobody knows where it falls may break what a hand holds, whose places are free then.
        const bared = blind && (it.events as readonly Ev[]).some((e) => e.t === "letgo" && e.why === "gone");
        if (drew < least || drew > most) { expect(plain && !bared && !(it.events as readonly Ev[]).some((e) => e.t === "shuffle"), `${where}: ${drew} came, said ${least} to ${most}`).toBe(false); off++; }
        if (least === most) came++; else unsure++;
        if (!bared) for (const [id, grip] of next.grips) expect(then.power(id), `${where}: ${id}`).toBe(grip);
      }
      s = step(K, s, key).state;
    }
  }
  expect(frees).toBeGreaterThan(40); expect(stays).toBeGreaterThan(40);
  expect(came).toBeGreaterThan(0.8 * unsure); expect(off).toBeLessThan(0.01 * came); expect(unsaid).toBeLessThan(0.05 * frees);
});

test("under a Reading Lamp a ship's shots are told at the rib they come to, and what is stopped of them once", () => {
  // A player (2026-12-22): "Shoots 10, at the second rib. 8 is stopped, 12 gets through."
  const shot = (rib: number, n: number) => ({ t: "shot", rib, n }) as const;
  const s = board({ hand: ["readingLamp", "palm"], foes: [{ kind: "picket", hull: 90, acts: [shot(0, 10), shot(1, 10), shot(4, 7)] }], wounds: { 3: 9 }, on: { a0: "w3" }, turn: 2, blood: 60 });
  const text = foretell(s as unknown as Fight, "f1", ends(s), { adds: () => [], caught: () => false, goesOn: () => false, blunt: () => false, rain: () => "[shot]", act: (_, a) => `[${a.n} at ${a.rib}]`, who: (kind) => kind, grip: () => null });
  expect(text).toBe("[10 at 3] [10 at 3] [7 at 3]");
  expect(ends(s).events.filter((e) => e.t === "wound").map((e) => e.rib)).toEqual([3, 3, 3]);
});


// On the page the block of the Adjutant comes down with every blow that it gives the order for (asked for so, 2026-12-24).
test("each second blow says whose order it was, and comes after the ship's own; of a caught Adjutant there is none", () => {
  const s = end(board({ hand: [], deck: ["palm:20", "palm:20"], foes: ["picket", "bosun", "picket"], blood: 500, seed: 3 })), orders = (q: State): readonly (string | undefined)[] => ends(q).events.filter((e) => ["wound", "block", "batter"].includes(e.t) && e.by !== undefined).map((e) => e.order);
  let q = s; for (let n = 0; n < 4 && orders(q).length === 0; n++) q = end(q);
  expect(orders(q).length).toBeGreaterThan(1); expect(orders(q)).toEqual(orders(q).map((_, i) => (i % 2 === 0 ? undefined : "f2")));
  const held = press(q, ...["a0", "a1"].flatMap((id) => (q.arms.some((a) => a.id === id && a.on === null) ? [`grab:${id}:f2`] : [])));
  expect(orders(held).filter((o) => o !== undefined)).toEqual([]);
});

