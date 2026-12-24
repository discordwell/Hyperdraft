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

test("a wound of 5 under a hand of 3 bleeds 2, in words too", () => {
  const s = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 }, on: { a0: "w2" } });
  expect(says(s, "w2")).toContain("Bleeds 2 ");
  expect(says(board({ hand: ["palm"], foes: [{ acts: [{ t: "shot", n: 10, rib: 2 }] }], wounds: { 2: 5 } }), "w2")).toBe("Bleeds 5 as the turn ends. Then a blow opens it by 10, to 15.");
  expect(says(board({ hand: ["palm"], foes: [4, 6].map((n) => ({ acts: [{ t: "shot" as const, n, rib: 2 }] })), wounds: { 2: 5 } }), "w2")).toBe("Bleeds 5 as the turn ends. Then blows open it by 10, to 15.");
  const card = rules.tell(s as unknown as Fight, "w2");
  expect(`${card?.words} ${card?.now}`).toBe(" The hand closes 3 of it. Bleeds 2 as the turn ends.");
});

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

test("what a hand's words add to the squeeze is said once, in the ship's card and in its own", () => {
  const s = board({ hand: ["goodSilver:3", "palm:3", "palm:3"], foes: [{ kind: "picket", hull: 90, acts: [] }], on: { a0: "f1", a1: "f1", a2: "f1" }, turn: 2 }) as unknown as Fight;
  const lost = rules.ends(s).events.reduce((n, e) => n + (e.t === "hurt" && e.id === "f1" ? (e.n ?? 0) : 0), 0);
  expect(rules.tell(s, "f1")?.now).toContain(`Loses ${lost} this turn, 6 of it by the Flaying Edge.`);
  expect(rules.tell(s, "a0")?.now).toContain("It adds 6 to what all hands on it do together, once.");
  expect(rules.tell(s, "a1")?.now ?? "").not.toContain("adds");
});

test("what somebody aboard takes off a ship as the turn ends is said at the ship, with the name", () => {
  const at = (turn: number): Fight => board({ hand: ["palm:3"], foes: ["picket", "bailiff"], people: ["tam"], on: { a0: "f1" }, turn }) as unknown as Fight, who = rules.took(at(3), "qtam");
  expect(rules.tell(at(3), "f1")?.now).toContain(`Loses 12 this turn, 9 of it by ${who}.`);
  expect(rules.tell(at(3), "f2")?.now).toContain(`Loses 9 this turn, by ${who}.`);
  expect(rules.tell(at(2), "f1")?.now).toContain("Loses 3 this turn.");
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

test("the Cable's card says how much of it comes in, and never that it does nothing", () => {
  // A player (2026-12-22) read "Does nothing." as the hauling that does nothing.
  const at = (hands: number, hull: number): string => says(board({ hand: ["palm", "palm", "palm"], foes: ["properDistance", { kind: "cable", hull }], turn: 2, on: Object.fromEntries(Array.from({ length: hands }, (_, i) => [`a${i}`, "f2"])) }), "f2");
  expect(at(0, 6)).toBe("");
  expect(at(2, 6)).toBe("2 comes in this turn.");
  expect(at(3, 3)).toBe("All of it is in as the turn ends.");
});

test("under a Reading Lamp a ship's shots are told at the rib they come to, and what is stopped of them once", () => {
  // A player (2026-12-22): "Shoots 10, at the second rib. 8 is stopped, 12 gets through."
  const shot = (rib: number, n: number) => ({ t: "shot", rib, n }) as const;
  const s = board({ hand: ["readingLamp", "palm"], foes: [{ kind: "picket", hull: 90, acts: [shot(0, 10), shot(1, 10), shot(4, 7)] }], wounds: { 3: 9 }, on: { a0: "w3" }, turn: 2, blood: 60 });
  const text = foretell(s as unknown as Fight, "f1", ends(s), { adds: () => [], caught: () => false, goesOn: () => false, blunt: () => false, rain: () => "[shot]", act: (_, a) => `[${a.n} at ${a.rib}]`, who: (kind) => kind, grip: () => null });
  expect(text).toBe("[10 at 3] [10 at 3] [7 at 3]");
  expect(ends(s).events.filter((e) => e.t === "wound").map((e) => e.rib)).toEqual([3, 3, 3]);
});

test("a ship is not said to do nothing when it is only that we bleed to death first", () => {
  const s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", rib: 1, n: 10 }] }], wounds: { 3: 21 }, blood: 20, turn: 2 });
  expect(ends(s).state.over).toBe("lost");
  expect(says(s, "f1")).toBe("[shot] But you bleed to death before that.");
  expect(says({ ...s, blood: 60 }, "f1")).toBe("[shot]");
});

/** A ship that fires at a rib nobody knows, twice, and a Reading Lamp on a container with `left` in it. */
const unseen = (left: number): State => {
  const s = step(K, board({ hand: ["readingLamp", "palm"], foes: [{ kind: "seenAndNotHeard", acts: [5, 5].map((n) => ({ t: "shot", rib: null, n, always: true })) }], crates: 1, turn: 2, blood: 57 }), "grab:a0:c0").state;
  return { ...s, things: s.things.map((x) => ({ ...x, n: left })) };
};
test("a shot nobody knows the aim of is told where a Reading Lamp draws it to", () => {
  const s = unseen(7), f = s as unknown as Fight, [one, two] = f.foes[0]!.acts, ship = rules.tell(f, "f1")?.now ?? "";
  expect([rules.aims(f, f.foes[0]!, one!), rules.aims(f, f.foes[0]!, two!)]).toEqual([0, 0]);
  expect(ship).not.toContain("nobody knows");
  expect(ship).toContain("7 is stopped, 3 gets through");
  expect(rules.tell(f, "c0")?.now).toContain("Stops 7 this turn. Then it is gone.");
});
test("once the first shot has broken what the Lamp holds, nobody knows where the second comes", () => {
  const s = unseen(1), f = s as unknown as Fight, [one, two] = f.foes[0]!.acts;
  expect([rules.aims(f, f.foes[0]!, one!), rules.aims(f, f.foes[0]!, two!)]).toEqual([0, null]);
  expect(rules.tell(f, "f1")?.now).toMatch(/1 is stopped, 4 gets through\..*nobody knows where/);
});
test("the hands to come say why it is not certain how many do", () => {
  const at = (deck: string[]): string => { const f = board({ hand: ["palm"], deck, foes: ["picket"], turn: 2 }) as unknown as Fight; return rules.tell(f, "d")?.words ?? ""; };
  const some = ["palm", "palm", "palm", "palm", "palm", "palm", "palm", "seam"];
  expect(at([...some, "greatArm"])).toBe("Great Arm, Palm ×7, Suture. Great Arm takes two places, so fewer hands may come.");
  expect(at(some)).toBe("Palm ×7, Suture");
});

// What the ordinary ships by the Roads take or do though they are held was announced nowhere but in their line (2026-12-23).
test("the Successor says when it takes a wreck, the Champion that it leaves, and the Eclipse that it darkens though it is caught", () => {
  const breaks = board({ hand: ["palm:20"], foes: ["relief", { kind: "picket", hull: 5 }, {}], on: { a0: "f2" }, turn: 2 });
  expect(says(breaks, "f1")).toContain("Takes the wreck.");
  expect(says({ ...breaks, arms: breaks.arms.map((a) => ({ ...a, on: null })) }, "f1")).not.toContain("wreck");
  const alone = end(board({ hand: ["palm:20", "palm:20"], foes: ["duellist", { kind: "picket", hull: 5 }], on: { a0: "f2", a1: "f1" }, turn: 2 }));
  expect(says(alone, "f1")).toContain("[leave]");
  const dark = (turn: number): string => says(board({ hand: ["palm:30"], foes: ["monitor", {}], on: { a0: "f1" }, turn, lights: 20 }), "f1");
  const every = Number(KINDS["monitor"]!.n["every"]);
  expect([dark(every).includes("[light]"), dark(every + 1).includes("[load]")]).toEqual([true, true]);
});

// Beside a Bosun a Lyrebird struck three bays, two of them again, and its line said four (2026-12-24).
test("many small blows of one ship are told by the bays they fall on, and how many they are where one falls on a bay again", () => {
  const WORD = ["no", "one", "two", "three", "four", "five", "six"], told = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) {
    const s = end(board({ hand: [], deck: ["palm:20"], foes: ["bouncer", "bosun"], blood: 200, seed })), blows = s.foes[0]!.acts.filter((a) => a.t === "shot"), bays = new Set(blows.map((a) => a.rib)).size, line = rules.tell(s as unknown as Fight, "f1")?.now ?? "";
    const sentence = `Strikes ${bays === 5 ? "all five" : WORD[bays]} bays for ${blows[0]!.n} each${blows.length > bays ? `, ${WORD[blows.length]} blows in all` : ""}.`;
    expect(line, `seed ${seed}`).toContain(sentence); expect(line.split("Strikes"), `seed ${seed}`).toHaveLength(2); told.add(`${bays} of ${blows.length}`);
  }
  expect(told.size).toBeGreaterThan(1);
});

// On the page the block of the Adjutant comes down with every blow that it gives the order for (asked for so, 2026-12-24).
test("each second blow says whose order it was, and comes after the ship's own; of a caught Adjutant there is none", () => {
  const s = end(board({ hand: [], deck: ["palm:20", "palm:20"], foes: ["picket", "bosun", "picket"], blood: 500, seed: 3 })), orders = (q: State): readonly (string | undefined)[] => ends(q).events.filter((e) => ["wound", "block", "batter"].includes(e.t) && e.by !== undefined).map((e) => e.order);
  let q = s; for (let n = 0; n < 4 && orders(q).length === 0; n++) q = end(q);
  expect(orders(q).length).toBeGreaterThan(1); expect(orders(q)).toEqual(orders(q).map((_, i) => (i % 2 === 0 ? undefined : "f2")));
  const held = press(q, ...["a0", "a1"].flatMap((id) => (q.arms.some((a) => a.id === id && a.on === null) ? [`grab:${id}:f2`] : [])));
  expect(orders(held).filter((o) => o !== undefined)).toEqual([]);
});

// "The hand went grey, nothing flew. I pointed at nine places" (a stranger at the first boss, 2026-12-24).
test("a throw or a grab that a ship puts off says so at the hand and at what it has or takes, and whose doing it is", () => {
  const why = "The Harrow puts off your first two grabs or throws of each turn.", was = board({ hand: ["palm:4", "palm:3"], foes: ["usualChannels"], crates: 3, turn: 2, things: [{ kind: "crate", n: 7, in: "a0" }] }), id = was.arms[0]!.on!, s = press(was, `throw:${id}:f1`, "grab:a1:c0") as unknown as Fight, now = (q: string): string => rules.tell(s, q)?.now ?? "";
  expect(now("a0")).toContain(`Throws it next turn. ${why}`); expect(now(id)).toContain(`It is thrown next turn. ${why}`); expect(now("a1")).toContain(`Holds it next turn. ${why}`); expect(now("c0")).toContain(`A hand takes it next turn. ${why}`);
  expect(rules.tell(was as unknown as Fight, id)?.now ?? "").not.toContain("next turn");
});
