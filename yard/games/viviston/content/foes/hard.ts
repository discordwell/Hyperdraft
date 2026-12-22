// Nine ships with a name and somebody locked up in each (story/ships.ts, HARD).

import { type Act, type C, type Did, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { dropsWhenCaught, graze, GRAZES } from "./common.ts";

// Each of these is a decision: its own rule bites harder the longer she plays it the obvious way, and there is another way.

/** What is it worth to know? One hand that takes hold tells her where, for that turn; every hand on it makes it worse, and catching it is no help. */
export const seenAndNotHeard = foe({
  act: 1, hull: 46, pull: 12, wreck: 12, parts: CARRIES.seenAndNotHeard, frees: "tam", n: { first: 6, big: 7, small: 5, more: 2, graze: 2 },
  text: "We can't tell where it will fire until a hand takes hold of it that turn. Every hand on it makes its shots {more} larger. Even caught, it fires, and burns us for {graze}.",
  plan: (_f, turn, _roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: null, n: x, always: true });
    return [...(turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)]), graze(n.graze)];
  },
  does: GRAZES,
  on: {
    turn: (c, f) => c.memo(f, "on", 0),
    look: (c, f, n) => {
      const on = c.holders(f.id).length, more = (on - Number(f.memo["on"] ?? 0)) * n.more;
      if (more === 0) return;
      c.memo(f, "on", on);
      c.setActs(f, f.acts.map((a) => (a.t === "shot" ? { ...a, n: Math.max(0, (a.n ?? 0) + more) } : a)));
    },
  },
});

/** What she did most in a turn, and how often. */
function mostly(c: C, did: readonly Did[]): { readonly what: "threw" | "held" | "kept" | ""; readonly times: number } {
  let threw = 0, held = 0, kept = 0;
  for (const d of did) {
    if (d.verb === "throw" || d.verb === "strike") threw++;
    else if ((d.verb === "grab" || d.verb === "pass") && c.foe(d.on)) held++;
    else if (d.verb === "grab" || d.verb === "pass") kept++;
  }
  const times = Math.max(threw, held, kept);
  return { what: times === 0 ? "" : threw === times ? "threw" : held === times ? "held" : "kept", times };
}
/** What would you mind least having done to you? And not the same thing for ever. */
export const ifEveryoneDidThat = foe({
  act: 1, hull: 66, pull: 12, wreck: 12, parts: CARRIES.ifEveryoneDidThat, frees: "pim", n: { first: 7, hit: 9, thrown: 10, tires: 1, more: 1, graze: 2 },
  text: "Does back what we did most last turn: throws, squeezes, or takes a container. Every turn running that it's the same, it does one more. Burns us for {graze} a turn, even caught.",
  plan: (f, turn, roll, n, c) => {
    const last = mostly(c, c.s.didLast), more = Math.max(0, Number(f.memo["run"] ?? 1) - 1) * n.more;
    const acts: Act[] = [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }, graze(n.graze)];
    if (last.what === "threw") for (let i = 0; i < last.times + more; i++) acts.push({ t: "shot", rib: roll(5), n: n.thrown });
    if (last.what === "held") acts.push({ t: "squeeze", n: n.tires + more });
    if (last.what === "kept") for (let i = 0; i <= more; i++) acts.push({ t: "lift" });
    return acts;
  },
  does: {
    ...GRAZES,
    squeeze: {
      text: "Every hand that holds loses {n} more grip.",
      run: (c, _f, _n, act) => { for (const a of [...c.s.arms]) if (a.on !== null) c.tire(a, act.n ?? 0); },
    },
  },
  on: {
    look: dropsWhenCaught,
    night: (c, f) => {
      const { what } = mostly(c, c.s.did);
      c.memo(f, "run", what !== "" && what === f.memo["what"] ? Number(f.memo["run"] ?? 1) + 1 : 1);
      c.memo(f, "what", what);
    },
  },
});

/** Can you fight without holding on? */
export const handsToYourself = foe({
  act: 1, hull: 54, pull: 12, wreck: 12, parts: CARRIES.handsToYourself, frees: "ulla", n: { first: 6, big: 9, small: 6, prick: 3, more: 1, graze: 1 },
  text: "Hands on it when the turn ends come away with a wound of {prick} each, bleeding at once, unless it's caught. Each time, its edges grow by {more}. Burns us for {graze} a turn, even caught.",
  plan: (f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return [...(turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)]), { t: "needles", n: n.prick + Number(f.memo["longer"] ?? 0) }, graze(n.graze)];
  },
  // The needles are said here so that she sees how long they are now; `after` does it.
  does: { ...GRAZES, needles: { text: "Edges: {n} for each hand on it, unless it's caught.", run: () => {} } },
  on: {
    after: (c, f, n) => {
      const on = [...c.holders(f.id)];
      if (on.length === 0 || c.caught(f)) return;
      const longer = Number(f.memo["longer"] ?? 0);
      for (const a of on) {
        c.letGo(a, "made");
        let rib = 0;
        for (let r = 1; r < c.s.wounds.length; r++) if ((c.s.wounds[r]?.n ?? 0) < (c.s.wounds[rib]?.n ?? 0)) rib = r;
        c.wound(rib, n.prick + longer, f.id);
      }
      c.memo(f, "longer", longer + n.more);
    },
  },
});

/** A turret of the row: nothing hurts it while a smaller one stands. Can you do small things first? */
const ROW = ["turretA", "turretB", "turretC", "turretD", "knowYourStation"];
const turret = (act: 0 | 2, hull: number, pull: number, wreck: number, hit: number, frees?: string, text = "Can't be hurt while a smaller one stands. Each time one of them breaks, it fires harder.", scrapes = 0) => foe({
  act, hull, pull, wreck, parts: CARRIES.knowYourStation, ...(frees ? { frees } : {}), n: { hit, more: 1, graze: scrapes },
  text: scrapes > 0 ? `${text} Burns us for {graze} a turn, even caught.` : text,
  plan: (f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit + n.more * Number(f.memo["broke"] ?? 0) }, ...(scrapes > 0 ? [graze(n.graze)] : [])],
  does: GRAZES,
  on: {
    hurts: (c, f, _n, x) => (c.s.foes.some((g) => ROW.includes(g.kind) && ROW.indexOf(g.kind) < ROW.indexOf(f.kind)) ? 0 : x),
    anyBroke: (c, f, _n, what) => { if (what.kind === "foe" && what.id !== f.id && what.of !== null && ROW.includes(what.of)) c.memo(f, "broke", Number(f.memo["broke"] ?? 0) + 1); },
  },
});
export const turretA = turret(0, 9, 4, 3, 2, undefined, "While it stands, the larger ones can't be hurt.");
export const turretB = turret(0, 14, 7, 4, 3);
export const turretC = turret(0, 19, 9, 5, 5);
export const turretD = turret(0, 26, 12, 6, 6);
export const knowYourStation = turret(2, 34, 15, 14, 8, "keepDry", undefined, 2);

const freeOn = (turn: number, n: { readonly free: number; readonly every: number }): number => Math.max(1, n.free - Math.floor((turn - 1) / n.every));
/** What gets worse if you hurry? And if you don't, there are more behind you. */
export const thankYouForWaiting = foe({
  act: 2, hull: 92, pull: 17, wreck: 14, parts: CARRIES.thankYouForWaiting, frees: "sixtieth", n: { hit: 13, free: 2, every: 2, graze: 3 },
  text: "Fires once, and once more for everything we do in a turn after the first {free:word}. Every {every:word} turns that's one fewer. Burns us for {graze} a turn, even caught.",
  plan: (_f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }, { t: "queue", n: freeOn(turn, n) }, graze(n.graze)],
  does: { ...GRAZES, queue: { text: "One more shot for everything we do after the first {n:word}. Letting go is free.", run: () => {} } },
  on: {
    // Where the others would go is settled as the turn begins, so that nothing is thrown while she acts.
    turn: (c, f) => { let ribs = ""; for (let i = 0; i < 12; i++) ribs += c.roll(5); c.memo(f, "ribs", ribs); },
    look: (c, f, n) => {
      const shots = f.acts.filter((a) => a.t === "shot"), first = shots[0], ribs = String(f.memo["ribs"] ?? "");
      if (first === undefined) return;
      const more = Math.min(ribs.length, Math.max(0, c.s.did.filter((d) => d.verb !== "drop").length - freeOn(c.s.turn, n)));
      if (shots.length !== more + 1) c.setActs(f, [first, ...Array.from({ length: more }, (_, i): Act => ({ ...first, rib: Number(ribs[i]) })), ...f.acts.filter((a) => a.t !== "shot")]);
    },
  },
});

const thickOn = (turn: number, n: { readonly most: number; readonly least: number }): number => Math.max(n.least, n.most - turn + 1);
/** What have you got that's small? And the longer it takes, the smaller it has to be. */
export const leastSaid = foe({
  act: 2, hull: 80, pull: 17, wreck: 14, parts: CARRIES.leastSaid, frees: "lunt", n: { most: 6, least: 3, big: 17, small: 10, graze: 2 },
  text: "Caught or not, it burns us for {graze} a turn, and nothing hurts it by more than {most}: no throw, no blow, no hand's grip. Every turn that's one less, down to {least}.",
  plan: (_f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: turn % 2 === 1 ? n.small : n.big }, { t: "shrug", n: thickOn(turn, n), always: true }, graze(n.graze)],
  does: { ...GRAZES, shrug: { text: "Nothing hurts it by more than {n} this turn.", run: () => {} } },
  on: {
    squeezed: (c, _f, n, x) => Math.min(x, thickOn(c.s.turn, n)),
    hurts: (c, _f, n, x, by) => (by === "hands" ? x : Math.min(x, thickOn(c.s.turn, n))),
  },
});

/** When do you change hands? */
export const lightsOutAtNine = foe({
  act: 3, hull: 118, pull: 23, wreck: 14, parts: CARRIES.lightsOutAtNine, frees: "bashir", n: { hands: 2, first: 11, big: 19, small: 10, graze: 3 },
  text: "Puts the {hands:word} hands that have held on longest to sleep, for as many turns as they held. A new hold is safe. Burns us for {graze} a turn, even caught.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return [...Array.from({ length: n.hands }, (): Act => ({ t: "snuff" })), ...(turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)]), graze(n.graze)];
  },
  does: { ...GRAZES, snuff: { text: "Puts one of the hands that have held on longest to sleep, for as long as it held.", run: (c, _f, _n, act) => { const a = c.hand(act.id ?? null); if (a) { const held = a.turns; c.letGo(a, "made"); c.out(a, held + 1); } } } },
  on: {
    look: (c, f) => {
      const longest = c.s.arms.filter((a) => a.on !== null && a.stuck === null && a.turns > 0).sort((a, b) => b.turns - a.turns);
      const was = f.acts.filter((a) => a.t === "snuff");
      if (was.every((a, i) => a.id === longest[i]?.id)) return;
      let i = 0;
      c.setActs(f, f.acts.map((a) => { if (a.t !== "snuff") return a; const id = longest[i++]?.id; return id === undefined ? { t: "snuff" } : { t: "snuff", id }; }));
    },
  },
});

/** What can you finish in two turns? */
export const wipeYourFeet = foe({
  act: 3, hull: 154, pull: 26, wreck: 14, parts: CARRIES.wipeYourFeet, frees: "colin", n: { first: 13, big: 19, small: 11, more: 4, graze: 3 },
  text: "Caught or not, it burns us for {graze} a turn, and every second turn passes over everything: every hand lets go, and our containers go back. Each hand that did makes its next shot {more:hits} larger.",
  plan: (f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn % 2 === 0) return [shot(n.small), { t: "tidy", always: true }, graze(n.graze)];
    return [turn === 1 ? shot(n.first) : shot(n.big + n.more * Number(f.memo["opened"] ?? 0)), graze(n.graze)];
  },
  does: {
    ...GRAZES,
    tidy: {
      text: "Passes over everything.",
      run: (c, f) => {
        c.memo(f, "opened", c.s.arms.filter((a) => a.on !== null).length);
        const crates = c.s.things.filter((x) => x.kind === "crate" && x.home === null);
        c.together(() => { for (const a of c.s.arms.slice()) if (a.on !== null) c.letGo(a, "made"); });
        for (const x of crates) c.stow(x);
      },
    },
  },
});

/** What can you do when you can't do that? */
export const weDontDoThatHere = foe({
  act: 3, hull: 118, pull: 22, wreck: 14, parts: CARRIES.weDontDoThatHere, frees: "esperanza", n: { first: 11, big: 17, small: 9, rules: 3, graze: 3 },
  text: "Caught or not, it burns us for {graze} a turn and forbids one thing, in this order: throwing, taking hold of it, squeezing it.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    const notice: Act = { t: turn % n.rules === 1 ? "noThrowing" : turn % n.rules === 2 ? "noHolding" : "noSqueezing", always: true };
    return [notice, ...(turn === 1 ? [shot(n.first)] : turn % 2 === 0 ? [shot(n.small), shot(n.small)] : [shot(n.big)]), graze(n.graze)];
  },
  does: {
    ...GRAZES,
    noThrowing: { text: "No throwing or hitting this turn. Next turn, no taking hold of it.", run: () => {} },
    noHolding: { text: "No taking hold of it this turn. Next turn, no squeezing.", run: () => {} },
    noSqueezing: { text: "No squeezing this turn. Next turn, no throwing or hitting.", run: () => {} },
  },
  on: {
    forbids: (c, f, n, act) => (c.s.turn % n.rules === 1 ? act.verb === "throw" || act.verb === "strike" : c.s.turn % n.rules === 2 && (act.verb === "grab" || act.verb === "pass") && act.on === f.id),
    squeezed: (c, _f, n, x) => (c.s.turn % n.rules === 0 ? 0 : x),
  },
});
