// Nine ships with a name and somebody locked up in each (story/ships.ts, HARD).

import { type Act, foe, type Hand } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { dropsWhenCaught } from "./common.ts";

/** What is it worth to know? */
export const seenAndNotHeard = foe({
  act: 1, hull: 46, pull: 12, wreck: 12, parts: CARRIES.seenAndNotHeard, frees: "tam", n: { first: 6, big: 9, small: 5 },
  text: "We can't tell where it will fire until a hand is on it.",
  plan: (_f, turn, _roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: null, n: x });
    return turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
});

/** What would you mind least having done to you? */
export const ifEveryoneDidThat = foe({
  act: 1, hull: 66, pull: 12, wreck: 12, parts: CARRIES.ifEveryoneDidThat, frees: "pim", n: { first: 7, hit: 9, thrown: 11, tires: 1 },
  text: "Does back what we did most last turn: throws, squeezes, or takes a container.",
  plan: (_f, turn, roll, n, c) => {
    let threw = 0, held = 0, kept = 0;
    for (const d of c.s.didLast) {
      if (d.verb === "throw" || d.verb === "strike") threw++;
      else if ((d.verb === "grab" || d.verb === "pass") && c.foe(d.on)) held++;
      else if (d.verb === "grab" || d.verb === "pass") kept++;
    }
    const most = Math.max(threw, held, kept);
    const acts: Act[] = [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }];
    if (most === 0) return acts;
    if (threw === most) for (let i = 0; i < most; i++) acts.push({ t: "shot", rib: roll(5), n: n.thrown });
    else acts.push(held === most ? { t: "squeeze", n: n.tires } : { t: "lift" });
    return acts;
  },
  on: { look: dropsWhenCaught },
  does: {
    squeeze: {
      text: "Every hand that holds loses {n} more grip.",
      run: (c, _f, n) => { for (const a of [...c.s.arms]) if (a.on !== null) c.tire(a, n.tires); },
    },
  },
});

/** Can you fight without holding on? */
export const handsToYourself = foe({
  act: 1, hull: 54, pull: 12, wreck: 12, parts: CARRIES.handsToYourself, frees: "ulla", n: { first: 6, big: 11, small: 6, prick: 4 },
  text: "Hands on it when the turn ends come away with a wound of {prick} each, unless it's caught.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    after: (c, f, n) => {
      if (c.caught(f)) return;
      for (const a of [...c.holders(f.id)]) {
        c.letGo(a, "made");
        let rib = 0;
        for (let r = 1; r < c.s.wounds.length; r++) if ((c.s.wounds[r]?.n ?? 0) < (c.s.wounds[rib]?.n ?? 0)) rib = r;
        c.wound(rib, n.prick, f.id);
      }
    },
  },
});

/** A turret of the row: nothing hurts it while a smaller one stands. Can you do small things first? */
const ROW = ["turretA", "turretB", "turretC", "turretD", "knowYourStation"];
const turret = (act: 0 | 2, hull: number, pull: number, wreck: number, hit: number, frees?: string, text = "Can't be hurt while a smaller one stands.") => foe({
  act, hull, pull, wreck, parts: CARRIES.knowYourStation, ...(frees ? { frees } : {}), n: { hit },
  text,
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
  on: { hurts: (c, f, _n, x) => (c.s.foes.some((g) => ROW.includes(g.kind) && ROW.indexOf(g.kind) < ROW.indexOf(f.kind)) ? 0 : x) },
});
export const turretA = turret(0, 8, 3, 3, 2, undefined, "This one first.");
export const turretB = turret(0, 12, 5, 4, 3);
export const turretC = turret(0, 16, 7, 5, 4);
export const turretD = turret(0, 22, 9, 6, 5);
export const knowYourStation = turret(2, 32, 12, 14, 8, "keepDry");

/** What gets worse if you hurry? */
export const thankYouForWaiting = foe({
  act: 2, hull: 84, pull: 14, wreck: 14, parts: CARRIES.thankYouForWaiting, frees: "sixtieth", n: { hit: 9, free: 3 },
  text: "Fires once, and once more for everything we do in a turn after the first {free:word}.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
  on: {
    // Where the others would go is settled as the turn begins, so that nothing is thrown while she acts.
    turn: (c, f) => { let ribs = ""; for (let i = 0; i < 12; i++) ribs += c.roll(5); c.memo(f, "ribs", ribs); },
    look: (c, f, n) => {
      const first = f.acts[0];
      const ribs = String(f.memo["ribs"] ?? "");
      if (first?.t !== "shot") return;
      const more = Math.min(ribs.length, Math.max(0, c.s.did.filter((d) => d.verb !== "drop").length - n.free));
      if (f.acts.length !== more + 1) c.setActs(f, [first, ...Array.from({ length: more }, (_, i): Act => ({ ...first, rib: Number(ribs[i]) }))]);
    },
  },
});

/** What have you got that's small? */
export const leastSaid = foe({
  act: 2, hull: 56, pull: 14, wreck: 14, parts: CARRIES.leastSaid, frees: "lunt", n: { most: 5, big: 16, small: 8 },
  text: "Shrugs off anything over {most}: a throw, a blow, the grip of one hand.",
  plan: (_f, turn, roll, n) => (turn % 2 === 1 ? [{ t: "shot", rib: roll(5), n: n.small }] : [{ t: "shot", rib: roll(5), n: n.big }]),
  on: {
    squeezed: (_c, _f, n, x) => (x > n.most ? 0 : x),
    hurts: (_c, _f, n, x, by) => (by !== "hands" && x > n.most ? 0 : x),
  },
});

/** When do you change hands? */
export const lightsOutAtNine = foe({
  act: 3, hull: 84, pull: 17, wreck: 14, parts: CARRIES.lightsOutAtNine, frees: "bashir", n: { first: 8, big: 16, small: 8, turns: 1 },
  text: "Puts the hand that's held on longest to sleep: it lets go, and is no use next turn. A new hold is safe.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return [{ t: "snuff" }, ...(turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)])];
  },
  does: { snuff: { text: "Puts this hand to sleep.", run: (c, _f, n, act) => { const a = c.hand(act.id ?? null); if (a) { c.letGo(a, "made"); c.out(a, n.turns + 1); } } } },
  on: {
    look: (c, f) => {
      const i = f.acts.findIndex((a) => a.t === "snuff");
      if (i < 0) return;
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.on !== null && a.stuck === null && a.turns > (best?.turns ?? 0)) best = a;
      if (best?.id !== f.acts[i]?.id) c.setActs(f, f.acts.map((a, j) => (j === i ? (best ? { t: "snuff", id: best.id } : { t: "snuff" }) : a)));
    },
  },
});

/** What can you finish in two turns? */
export const wipeYourFeet = foe({
  act: 3, hull: 110, pull: 20, wreck: 14, parts: CARRIES.wipeYourFeet, frees: "colin", n: { first: 10, big: 20, small: 11 },
  text: "Every second turn, even caught, it tidies up: every hand lets go, and our containers go back.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn % 2 === 0) return [shot(n.small), { t: "tidy", always: true }];
    return turn === 1 ? [shot(n.first)] : [shot(n.big)];
  },
  does: {
    tidy: {
      text: "Tidies up.",
      run: (c) => {
        const crates = c.s.things.filter((x) => x.kind === "crate" && x.home === null);
        for (const a of c.s.arms.slice()) if (a.on !== null) c.letGo(a, "made");
        for (const x of crates) c.stow(x);
      },
    },
  },
});

/** What can you do when you can't do that? */
export const weDontDoThatHere = foe({
  act: 3, hull: 84, pull: 16, wreck: 14, parts: CARRIES.weDontDoThatHere, frees: "esperanza", n: { first: 9, big: 16, small: 7, rules: 3 },
  text: "Forbids one thing a turn, in this order: throwing, taking hold of it, squeezing it.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    const notice: Act = { t: turn % n.rules === 1 ? "noThrowing" : turn % n.rules === 2 ? "noHolding" : "noSqueezing", always: true };
    return [notice, ...(turn === 1 ? [shot(n.first)] : turn % 2 === 0 ? [shot(n.small), shot(n.small)] : [shot(n.big)])];
  },
  does: {
    noThrowing: { text: "No throwing this turn. Next turn, no taking hold of it.", run: () => {} },
    noHolding: { text: "No taking hold of it this turn. Next turn, no squeezing.", run: () => {} },
    noSqueezing: { text: "No squeezing this turn. Next turn, no throwing.", run: () => {} },
  },
  on: {
    forbids: (c, f, n, act) => (c.s.turn % n.rules === 1 ? act.verb === "throw" || act.verb === "strike" : c.s.turn % n.rules === 2 && (act.verb === "grab" || act.verb === "pass") && act.on === f.id),
    squeezed: (c, _f, n, x) => (c.s.turn % n.rules === 0 ? 0 : x),
  },
});
