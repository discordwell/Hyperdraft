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
import { BOOK, K, board } from "./board.ts";

const D = door(BOOK);
const ends = (s: State): Tried => { const it = forecast(K, s, true); return { state: it.state as unknown as Fight, events: it.events as readonly Ev[] }; };
const says = (s: State, id: string): string => { const ask = D.ask(s); return foretell(s as unknown as Fight, id, ends(s), { took: (by) => by, left: () => null, adds: () => [], caught: (f) => ask.caught(f.id), goesOn: (f) => rules.goesOn(s as unknown as Fight, f), blunt: () => false, stays: () => false, rain: (_n, _bays, _blunt, flies) => (flies !== undefined ? "[lob]" : "[shot]"), act: (_, a) => `[${a.t}]`, who: (kind) => kind, grip: (a) => rules.next(s as unknown as Fight)?.grips.get(a.id) ?? null }); };
const number = (text: string, before: RegExp): number => { const m = before.exec(text); return m === null ? 0 : Number(m[1]); };

// In the lesson a ship that never strikes said that it would, for 15, in the turn after (2026-12-23).
test("a ship that is kept still for longer than it takes to get ready says nothing of it", () => {
  const s = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [{ t: "load", n: 15, in: 1 }] }] }), kept = (still: number): string => { s.foes[0]!.still = still; return says(s, "f1"); };
  expect([kept(0), kept(1)]).toEqual(["[load]", "[load]"]); expect(kept(2)).toBe("Does nothing this turn.");
});

// With her wounds alone enough to kill her no blow was shown at all: one closed wounds with nine orders and died of a 36 and a 16 that had stood nowhere (a player, 2026-12-27).
test("where her wounds alone kill her, all that comes after is foretold as it would come if she lived: every ship's blows, what her hands lose, and the lights", () => {
  const wrong: string[] = []; let blows = 0;
  for (const kind of Object.keys(KINDS).filter((k) => KINDS[k]!.act > 0)) for (const hard of [false, true]) {
    const at = (blood: number): State => ({ ...board({ hand: ["palm:3", "palm:1", "palm"], foes: [kind, "picket"], crates: 3, wounds: { 0: 9, 3: 4 }, battle: "f1", lights: 14, on: { a0: "f1", a1: "f2" }, hard, blood }), max: 999 });
    const told = (blood: number): string[] => (forecast(K, at(blood), true).events as readonly Ev[]).filter((e) => e.t !== "lost").map((e) => JSON.stringify(e)), dying = forecast(K, at(3), true), dies = dying.events as readonly Ev[];
    if (JSON.stringify(told(3)) !== JSON.stringify(told(900))) wrong.push(`${kind}${hard ? " hard" : ""}: ${told(900).filter((e) => !told(3).includes(e)).slice(0, 2).join(" ")}`);
    if (dying.state.over !== "lost" || dying.state.blood !== 0 || dies.find((e) => e.t === "lost")?.why !== "bled" || step(K, at(3), "end").state.over !== "lost") wrong.push(`${kind}: she lives`);
    blows += dies.filter((e) => e.t === "aim").length;
  }
  expect(wrong).toEqual([]); expect(blows).toBeGreaterThan(60);
});

test("whatever has been done, the cards say what the end of the turn then does", () => {
  let seen = 0;
  for (let seed = 1; seed <= 24; seed++) {
    let s = board({ hard: seed % 2 === 0, hand: ["palm", "palm", "seam", "sling", "greatArm"], deck: ["palm", "seam", "palm", "sling", "palm", "palm"], foes: [["picket", "bailiff"], ["wrecker", "tagalong"], ["fireship", "limpet"], ["greaser", "picket"]][seed % 4]!, crates: 9, wounds: { [seed % 5]: 4 + (seed % 7) }, seed });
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
        // Where that comes from adds up to it (a player saw 270 go to one hand of 5, 2026-12-28).
        const parts = /Loses (\d+) this turn: ([^.]*)\./.exec(text); if (parts !== null) expect([...parts[2]!.matchAll(/(\d+) by/g)].reduce((n, m) => n + Number(m[1]), 0), text).toBe(Number(parts[1]));
        // It says a shot when, and only when, one is fired.
        expect(text.includes("[shot]")).toBe(f.acts.some((a) => a.t === "shot") && end.events.some((e) => e.by === f.id && ["wound", "batter", "block", "blank", "unknown"].includes(e.t)));
        seen++;
      }
      for (const a of s.arms) if (a.on !== null) expect(says(s, a.id).includes("runs out")).toBe(end.events.some((e) => e.t === "slip" && e.arm === a.id));
      s = step(K, s, key).state;
    }
  }
  expect(seen).toBeGreaterThan(500);
});

test("a caught ship is said to come free next turn if and only if it does, and so many new hands come as was said, whatever is on the board", () => {
  const parts = Object.keys(PARTS), kinds = Object.keys(KINDS).filter((k) => KINDS[k]!.act > 0), people = Object.keys(PEOPLE), places = Object.keys(ARMS);
  let dice = 20261222, frees = 0, stays = 0, came = 0, unsure = 0, unsaid = 0, off = 0;
  const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; }, some = (n: number, of: readonly string[]): string[] => Array.from({ length: n }, () => of[roll(of.length)]!);
  for (let game = 0; game < 36; game++) {
    // Every second one of plain hands and few things, as a first run has them.
    const plain = game % 2 === 0, hands = plain ? ["palm", "greatArm", "seam", "sling"] : parts;
    let s = board({ hard: game % 4 > 1, hand: some(5, hands), deck: some(7, hands), foes: some(1 + roll(3), kinds), crates: 1 + roll(9), wounds: { [roll(5)]: 3 + roll(9) }, people: plain ? [] : some(roll(4), people), places: plain ? ["plain", "plain", "plain", "plain", "plain"] : some(5, places), seed: 1 + game });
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
  expect(frees).toBeGreaterThan(5); expect(stays).toBeGreaterThan(5);
  expect(came).toBeGreaterThan(0.8 * unsure); expect(off).toBeLessThan(0.02 * came); expect(unsaid).toBeLessThan(0.1 * frees);
});

// A shutter that was to break as the turn ends still had the sign that it puts a light out, and the sum beside the city said otherwise (a player, 2026-12-28).
test("a sign that a ship puts a light out stands only on those that do", () => {
  const made = board({ hand: ["palm:6"], foes: ["everythingInItsPlace", "picket", "picket"], on: { a0: "f2" }, battle: "f1", lights: 20 }), s = { ...made, foes: made.foes.map((f) => (f.id === "f2" ? { ...f, hull: 3 } : f)) }, b = rules.battle(s as unknown as Fight)!;
  expect(D.ask(s).caught("f2")).toBe(false); expect(b.shades.map((q) => q.id)).toEqual(["f3"]);
  expect(b.shades.reduce((n, q) => n + q.n, 0)).toBe(b.lights.by.reduce((n, q) => n + q.n, 0));
});
