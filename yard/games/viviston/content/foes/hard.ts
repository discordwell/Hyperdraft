// Nine ships with a name and somebody locked up in each (story/ships.ts, HARD).

import { type Act, type Broken, type C, type Did, foe, type FoeKind, type Hand, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { dropsWhenCaught, graze, GRAZES, type Roll, row, strewn } from "./common.ts";

// Each of these is a decision: its own rule bites harder the longer she plays it the obvious way, and there is another way.

/** What is it worth to know? One hand that takes hold tells her where, for that turn; every hand on it makes it worse, and catching it is no help. */
export const seenAndNotHeard = foe({
  act: 1, hull: 46, pull: 12, wreck: 12, parts: CARRIES.seenAndNotHeard, frees: "tam", n: { first: 8.5, big: 11, small: 5, more: 2 },
  text: "You can't tell where it will strike until a hand takes hold of it that turn. Every hand on it makes its blows {more} larger. Even caught, it strikes.",
  plan: (_f, turn, _roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: null, n: x, always: true });
    return [shot(turn === 1 ? n.first : turn % 2 === 1 ? n.big : n.small)];
  },
  on: {
    turn: (c, f) => c.memo(f, "on", 0),
    look: (c, f, n) => {
      const on = c.holders(f.id).length, more = (on - Number(f.memo["on"] ?? 0)) * n.more;
      if (more === 0) return;
      c.memo(f, "on", on);
      c.setActs(f, f.acts.map((a) => (a.t === "shot" ? { ...a, n: Math.max(0, (a.n ?? 0) + more) } : a)));
    },
  },
  // It strikes less on Regular than on Hard, for whoever is new to such games; on Hard somebody who knows them left act 1 alive in 96 runs of 100 (asked for so, 2026-12-25). So with the Precedent, the Flayer, the Harrow and the Capstan.
  hard: {
    plan: (_f, turn, _roll, n) => {
      const shot = (x: number): Act => ({ t: "shot", rib: null, n: x, always: true });
      return turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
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
  act: 1, blunt: true, hull: 66, pull: 12, wreck: 12, parts: CARRIES.ifEveryoneDidThat, frees: "pim", n: { first: 7, hit: 10, thrown: 5, more: 1 },
  text: "Does back what you did most last turn: throws, squeezes, or takes a container. Every turn running that it's the same, it throws or takes one more.",
  plan: (f, turn, roll, n, c) => {
    const last = mostly(c, c.s.didLast), more = Math.max(0, Number(f.memo["run"] ?? 1) - 1) * n.more;
    const acts: Act[] = [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }];
    if (last.what === "threw") for (let i = 0; i < last.times + more; i++) acts.push({ t: "shot", rib: roll(5), n: n.thrown });
    if (last.what === "held") acts.push({ t: "squeeze" });
    if (last.what === "kept") for (let i = 0; i <= more; i++) acts.push({ t: "lift" });
    return acts;
  },
  does: {
    squeeze: {
      // Lost grip was no harm: a tired hand goes and a fresh one comes (asked for so, 2026-12-23).
      text: "One new hand fewer comes next turn.",
      run: (c, f) => c.more(-1, f.id),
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
  hard: { n: { first: 9.5, hit: 13 } },
});

/** Can you fight without holding on? */
export const handsToYourself = foe({
  act: 1, hull: 54, pull: 12, wreck: 12, parts: CARRIES.handsToYourself, frees: "ulla", n: { first: 4, hit: 5, wide: 2, bays: 1, prick: 3, more: 1 },
  text: "Hands on it when the turn ends come away with a wound of {prick} each, bleeding at once, unless it's caught. Each time, its edges grow by {more}.",
  plan: (f, turn, roll, n) => [...(turn === 1 ? row(roll, n.bays, n.first) : row(roll, turn % 2 === 1 ? n.wide : n.bays, n.hit)), { t: "needles", n: n.prick + Number(f.memo["longer"] ?? 0) }],
  // The needles are said here so that she sees how long they are now; `after` does it.
  does: { needles: { text: "Edges: {n} for each hand on it, unless it's caught.", run: () => {} } },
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
  hard: { n: { wide: 3, bays: 2 } },
});

/** A turret of the row: nothing hurts it while a smaller one stands. Can you do small things first? */
const ROW = ["turretA", "turretB", "turretC", "turretD", "knowYourStation"];
/** Whether a smaller one of the row stands. */
const behind = (c: C, f: SeenFoe): boolean => c.s.foes.some((g) => ROW.includes(g.kind) && ROW.indexOf(g.kind) < ROW.indexOf(f.kind));
/** Whether what broke is another one of the row. */
const inRow = (f: SeenFoe, what: Broken): boolean => what.kind === "foe" && what.id !== f.id && what.of !== null && ROW.includes(what.of);
const turret = (act: 0 | 2, hull: number, pull: number, wreck: number, hit: number, frees?: string, text = "Can't be hurt while a smaller one stands. Each time one of them breaks, it strikes harder.", hardText = "Can't be hurt while a smaller one stands, nor in the turn one breaks. Each time one of them breaks, it strikes harder.") => foe({
  act, hull, pull, wreck, parts: CARRIES.knowYourStation, ...(frees ? { frees } : {}), n: { hit, more: 1 },
  text,
  plan: (f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit + n.more * Number(f.memo["broke"] ?? 0) }],
  on: { hurts: (c, f, _n, x) => (behind(c, f) ? 0 : x), anyBroke: (c, f, _n, what) => { if (inRow(f, what)) c.memo(f, "broke", Number(f.memo["broke"] ?? 0) + 1); } },
  // One of them breaks in a turn, and no more (asked for so, 2026-12-24).
  hard: {
    text: hardText,
    on: {
      hurts: (c, f, _n, x) => (behind(c, f) || f.memo["gone"] === c.s.turn ? 0 : x),
      anyBroke: (c, f, _n, what) => { if (inRow(f, what)) { c.memo(f, "broke", Number(f.memo["broke"] ?? 0) + 1); c.memo(f, "gone", c.s.turn); } },
    },
  },
});
export const turretA = turret(0, 9, 4, 3, 2, undefined, "While it stands, the larger ones can't be hurt.", "While it stands, the larger ones can't be hurt, and neither can they in the turn it breaks.");
export const turretB = turret(0, 14, 7, 4, 3);
export const turretC = turret(0, 19, 9, 5, 6);
export const turretD = turret(0, 24, 11, 6, 6);
export const knowYourStation = turret(2, 30, 14, 14, 9.5, "keepDry");

const freeOn = (turn: number, n: { readonly free: number; readonly every: number }): number => Math.max(1, n.free - Math.floor((turn - 1) / n.every));
/** Where the others would go is settled as the turn begins, so that nothing is thrown while she acts. `always`: they come though it is caught. */
const queue = (always?: true): NonNullable<FoeKind["on"]> => ({
  turn: (c, f) => { let ribs = ""; for (let i = 0; i < 12; i++) ribs += c.roll(5); c.memo(f, "ribs", ribs); },
  look: (c, f, n) => {
    const shots = f.acts.filter((a) => a.t === "shot"), first = shots[0], ribs = String(f.memo["ribs"] ?? "");
    if (first === undefined) return;
    const more = Math.min(ribs.length, Math.max(0, c.s.did.filter((d) => d.verb !== "drop").length - freeOn(c.s.turn, n)));
    if (shots.length !== more + 1) c.setActs(f, [first, ...Array.from({ length: more }, (_, i): Act => ({ ...first, rib: Number(ribs[i]), ...(always && { always }) })), ...f.acts.filter((a) => a.t !== "shot")]);
  },
});
/** What gets worse if you hurry? And if you don't, there are more behind you. */
export const thankYouForWaiting = foe({
  act: 2, blunt: true, hull: 92, pull: 17, wreck: 14, parts: CARRIES.thankYouForWaiting, frees: "sixtieth", n: { hit: 8.5, free: 2, every: 2 },
  text: "Strikes once, and once more for each act of yours in a turn after the first {free:word}. Every {every:word} turns that's one fewer.",
  plan: (_f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }, { t: "queue", n: freeOn(turn, n) }],
  does: { queue: { text: "One more blow for each act of yours after the first {n:word}. Letting go is free.", run: () => {} } },
  on: queue(),
  // Holding it is no answer to what she does too often (asked for so, 2026-12-24).
  hard: { pieces: 2, on: queue(true), text: "Strikes once. Caught or not, it strikes once more for each act of yours in a turn after the first {free:word}. Every {every:word} turns that's one fewer. It breaks in {pieces:word} pieces, one a turn at most." },
});

const thickOn = (turn: number, n: { readonly most: number; readonly least: number }): number => Math.max(n.least, n.most - turn + 1);
/** What have you got that's small? And the longer it takes, the smaller it has to be. One of the two that burn (common.ts): it rubs along us, and only its breaking ends that. */
export const leastSaid = foe({
  act: 2, hull: 80, pull: 17, wreck: 14, parts: CARRIES.leastSaid, frees: "luis", n: { most: 6, least: 3, hit: 4.5, wide: 3, bays: 2, graze: 3 },
  text: "Caught or not, it burns you for {graze} a turn, and nothing hurts it by more than {most}: no throw, no hit, no hand's grip. Every turn that's one less, down to {least}.",
  plan: (_f, turn, roll, n) => [...row(roll, turn % 2 === 1 ? n.bays : n.wide, n.hit), { t: "shrug", n: thickOn(turn, n), always: true }, graze(n.graze)],
  does: { ...GRAZES, shrug: { text: "Nothing hurts it by more than {n} this turn.", run: () => {} } },
  on: {
    squeezed: (c, _f, n, x) => Math.min(x, thickOn(c.s.turn, n)),
    hurts: (c, _f, n, x, by) => (by === "hands" ? x : Math.min(x, thickOn(c.s.turn, n))),
  },
});

/** It names the hands it puts to sleep: the first of these. `always`: caught or not. */
function snuffs(c: C, f: SeenFoe, longest: readonly Hand[], always?: true): void {
  const was = f.acts.filter((a) => a.t === "snuff");
  if (was.every((a, i) => a.id === longest[i]?.id && a.always === always)) return;
  let i = 0;
  c.setActs(f, f.acts.map((a) => { if (a.t !== "snuff") return a; const id = longest[i++]?.id; return { t: "snuff", ...(id === undefined ? {} : { id }), ...(always && { always }) }; }));
}
/** When do you change hands? */
export const lightsOutAtNine = foe({
  act: 3, blunt: true, hull: 118, pull: 23, wreck: 14, parts: CARRIES.lightsOutAtNine, frees: "bashir", n: { hands: 2, first: 13, big: 23, small: 6, blows: 3 },
  text: "Puts the {hands:word} hands that have held on longest to sleep, for as many turns as they held. A new hold is safe.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return [...Array.from({ length: n.hands }, (): Act => ({ t: "snuff" })), ...(turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : strewn(roll, n.blows, n.small))];
  },
  does: { snuff: { text: "Puts one of the hands that have held on longest to sleep, for as long as it held.", run: (c, _f, _n, act) => { const a = c.hand(act.id ?? null); if (a) { const held = a.turns; c.letGo(a, "made"); c.out(a, held + 1); } } } },
  on: { look: (c, f) => snuffs(c, f, c.s.arms.filter((a) => a.on !== null && a.stuck === null && a.turns > 0).sort((a, b) => b.turns - a.turns)) },
  // Who holds it has to hold it with two hands more than that takes (asked for so, 2026-12-24).
  hard: {
    pieces: 2,
    text: "Caught or not, the {hands:word} hands that have held on longest let go, and sleep for as many turns as they held. It strikes unless the others still catch it. It breaks in {pieces:word} pieces, one a turn at most.",
    on: {
      look: (c, f) => {
        // Of those that have held as long, its own let go first.
        snuffs(c, f, c.s.arms.filter((a) => a.on !== null && a.stuck === null).sort((a, b) => b.turns - a.turns || Number(b.on === f.id) - Number(a.on === f.id)), true);
        const go = f.acts.flatMap((a) => (a.t === "snuff" && a.id !== undefined ? [a.id] : [])), strikes = c.caught(f) && !c.caught(f, go);
        if (f.acts.some((a) => a.t === "shot" && (a.always === true) !== strikes)) c.setActs(f, f.acts.map((a) => { if (a.t !== "shot") return a; const { always: _, ...shot } = a; return strikes ? { ...shot, always: true } : shot; }));
      },
    },
  },
});

/** The hands that let go as Clearance passes over her. */
const openIn = (c: C): number => c.s.arms.filter((a) => a.on !== null).length;
const TIDY: NonNullable<FoeKind["does"]> = {
  tidy: {
    text: "Passes over you.",
    run: (c, f) => {
      c.memo(f, "opened", openIn(c));
      const crates = c.s.things.filter((x) => x.kind === "crate" && x.home === null);
      c.together(() => { for (const a of c.s.arms.slice()) if (a.on !== null) c.letGo(a, "made"); });
      for (const x of crates) c.stow(x);
    },
  },
};
/** What can you finish in two turns? */
export const wipeYourFeet = foe({
  act: 3, hull: 154, pull: 26, wreck: 14, parts: CARRIES.wipeYourFeet, frees: "colin", n: { first: 19, big: 28, small: 4, wide: 5, more: 5 },
  text: "Caught or not, it passes over you every second turn: every hand lets go, and your containers go back. Each hand that did makes its next blow {more:hits} larger.",
  plan: (f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn % 2 === 0) return [...row(roll, n.wide, n.small), { t: "tidy", always: true }];
    return [turn === 1 ? shot(n.first) : shot(n.big + n.more * Number(f.memo["opened"] ?? 0))];
  },
  does: TIDY,
  // It goes by and has to turn round, so holding it is an answer on every other turn only; and its next blow is seen as the hands take hold that make it larger (asked for so, 2026-12-24).
  hard: {
    pieces: 2, n: { big: 15, more: 3 },
    text: "Caught or not, it passes over you every second turn: it strikes every bay, every hand lets go, and your containers go back. The next turn no hand can grab it, and each hand that let go makes its blow {more:hits} larger. It breaks in {pieces:word} pieces, one a turn at most.",
    plan: (f, turn, roll, n) => {
      if (turn % 2 === 0) return [...row(roll, n.wide, n.small).map((a): Act => ({ ...a, always: true })), { t: "tidy", always: true }, { t: "load", n: n.big, in: 1, always: true }];
      const shot: Act = { t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.big + n.more * Number(f.memo["opened"] ?? 0) };
      return turn === 1 ? [shot] : [{ t: "noHolding", always: true }, shot];
    },
    does: { ...TIDY, noHolding: { text: "No hand can grab it this turn.", run: () => {} } },
    on: {
      look: (c, f, n) => {
        const load = f.acts.find((a) => a.t === "load"), [now] = load === undefined ? [] : c.planned(f, [{ ...load, n: n.big + n.more * openIn(c) }]);
        if (now !== undefined && now.n !== load?.n) c.setActs(f, f.acts.map((a) => (a === load ? now : a)));
      },
      forbids: (c, f, _n, act) => (act.verb === "grab" || act.verb === "pass") && act.on === f.id && f.acts.some((a) => a.t === "noHolding"),
    },
  },
});

const noticeOn = (turn: number, n: { readonly rules: number }): Act => ({ t: turn % n.rules === 1 ? "noThrowing" : turn % n.rules === 2 ? "noHolding" : "noSqueezing", always: true });
const blowsOn = (turn: number, roll: Roll, n: { readonly first: number; readonly big: number; readonly small: number; readonly blows: number }): Act[] => (turn % 2 === 0 ? strewn(roll, n.blows, n.small) : [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.big }]);
/** What can you do when you can't do that? */
export const weDontDoThatHere = foe({
  act: 3, blunt: true, hull: 118, pull: 22, wreck: 14, parts: CARRIES.weDontDoThatHere, frees: "bernadette", n: { first: 13, big: 20, small: 6, blows: 3, rules: 3 },
  text: "Caught or not, it forbids one act a turn, in this order: throwing, taking hold of it, squeezing it.",
  plan: (_f, turn, roll, n) => [noticeOn(turn, n), ...blowsOn(turn, roll, n)],
  // Its seal comes down on the turn it is of no use to hold it, and containers stop all of it (asked for so, 2026-12-24).
  hard: {
    pieces: 2, n: { first: 9, big: 9, small: 4 },
    text: "Caught or not, it forbids one act a turn, in this order: throwing, taking hold of it, squeezing it. Caught or not, it strikes every bay as it forbids squeezing. It breaks in {pieces:word} pieces, one a turn at most.",
    plan: (_f, turn, roll, n) => [noticeOn(turn, n), ...(turn % n.rules === 0 ? row(roll, 5, n.small).map((a): Act => ({ ...a, always: true })) : blowsOn(turn, roll, n))],
  },
  does: {
    noThrowing: { text: "No throwing or hitting this turn. Next turn, no taking hold of it.", run: () => {} },
    noHolding: { text: "No taking hold of it this turn. Next turn, no squeezing.", run: () => {} },
    noSqueezing: { text: "No squeezing this turn. Next turn, no throwing or hitting.", run: () => {} },
  },
  on: {
    forbids: (c, f, n, act) => (c.s.turn % n.rules === 1 ? act.verb === "throw" || act.verb === "strike" : c.s.turn % n.rules === 2 && (act.verb === "grab" || act.verb === "pass") && act.on === f.id),
    squeezed: (c, _f, n, x) => (c.s.turn % n.rules === 0 ? 0 : x),
  },
});
