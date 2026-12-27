// Every act that is allowed on a board is done there, by hand and by key, and it is what the board says. The boards of a desk and those of a phone are a file each (`played.test.ts`, `played-phone.test.ts`), so that two workers take them.
import { expect, it } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";
import { rules } from "../client/fight/rules.ts";
import type { Hand, Move } from "../client/fight/seam.ts";
import type { State } from "../fight/types.ts";
import { acts, FIGHTS } from "./boards.ts";
import { type Board, draw, page } from "./page.ts";

/** Where this is taken hold of: at its middle, and a hand at work also by its wrist or its arm. */
const grips = (stage: Board, s: State, id: string): Spot[] => [stage.p(id), ...by(stage, s, id), /* where no hand lies on it, or in its ring */ ...(s.foes.some((f) => f.id === id) ? [0.8, 0.5].flatMap((k) => round(stage.p(id), k * stage.radius(id))) : [])].filter((q) => stage.under(q) === id).map(({ x, y }) => ({ x, y }));
const by = (stage: Board, s: State, id: string | null): Spot[] => { const a = s.arms.find((q) => q.id === id); return a === undefined || a.on === null ? [] : [stage.onWrist(a), stage.belowRing(a)].filter((q) => q != null); };
const round = (at: Spot, r: number): Spot[] => Array.from({ length: 8 }, (_, i) => ({ x: at.x + r * Math.cos((i * Math.PI) / 4), y: at.y + r * Math.sin((i * Math.PI) / 4) }));
/** A place where the board says that letting go of what is up does `m`, once it is looked for there. */
function placeOf(stage: Board, s: State, m: Move): Spot | undefined {
  const to = stage.spot(m), all = to === null ? [] : [to, ...round(to, 0.6 * to.r), ...by(stage, s, m.to), /* a finger has what it carries over itself */ ...[30, 42, 60, 90].map((far) => ({ x: to.x, y: to.y + far }))];
  if (stage.pop !== null) { stage.move({ x: 4, y: 4 }); draw(2); }
  const at = all.find((q) => { stage.move(q); return stage.over()?.key === m.key; }); if (at !== undefined) return at;
  // Where several things can be done at one, they come out beside it once the pointer is there.
  for (const id of [m.to, ...(m.to === null ? [] : s.arms.filter((a) => a.on === m.to).map((a) => a.id))]) { if (id === null || /^[nr]\d/.test(id)) continue; const p = stage.drawn.get(id)?.palm ?? stage.p(id); stage.move({ x: p.x, y: p.y }); draw(24); const { pop } = stage, i = pop?.choices.findIndex((c) => c.move.key === m.key) ?? -1; if (i >= 0) { const { x, y } = pop!.rings[i]!; stage.move({ x, y }); if (stage.over()?.key === m.key) return { x, y }; } }
  return undefined;
}
/** Which of these acts have such a place, once this is taken up; what is not found at once is looked for again when all is at rest. There is a picture before a player takes hold of anything, and one before it is anywhere else. */
function reached(stage: Board, s: State, id: string, moves: readonly Move[]): readonly Move[] {
  let left = moves;
  for (const pictures of [1, 12]) if (left.length > 0) { draw(pictures); for (const from of grips(stage, s, id)) { stage.down(from); draw(); left = left.filter((m) => placeOf(stage, s, m) === undefined); stage.cancel(); draw(); if (left.length === 0) break; } }
  return moves.filter((m) => !left.includes(m));
}
/** Takes this up and lets go of it there, by a pull or by a press here and a press there; whether that could be done. */
function brings(stage: Board, s: State, id: string, m: Move, pull: boolean): boolean {
  // What was just thrown is on its way home.
  draw(); if (grips(stage, s, id).length === 0) draw(30);
  for (const from of grips(stage, s, id)) {
    stage.down(from); /* a tap on an icon explains it; pulled from there it takes up the hand */ if (!pull) { stage.up(from); if (!stage.holding) stage.down(from); }
    draw(); const at = placeOf(stage, s, m); if (at === undefined) { stage.cancel(); draw(); continue; }
    /* what is let go of is what was shown last, so there is a picture first */ stage.move(at); draw(); if (stage.grab?.stuck === true) stage.down(at); stage.up(at); return true;
  }
  return false;
}
/** What this test found on 2026-12-25 and the game cannot do yet. Whoever mends one takes its line out, and from then on the test holds it. */
const NOT_YET: readonly { readonly what: string; readonly by: readonly ("hand" | "key")[]; is(key: string, s: State): boolean }[] = [
  { what: "a finger meets a hand that lies on Everything in its place, or on The Haul: the strip for it is five points wide", by: ["hand"], is: (key, s) => /^grab:\w+:a/.test(key) && s.foes.some((f) => ["everythingInItsPlace", "orchard"].includes(f.kind)) },
  { what: "a full hand goes over to a container that lies behind the fingers of a hand on a wound: there it is that hand that is meant (found 2026-12-27)", by: ["hand"], is: (key, s) => /^move:\w+:c/.test(key) && s.arms.some((q) => q.on?.[0] === "w") },
  { what: "a blow is grabbed while Ifeoma keeps the ships still, and none is shown", by: ["hand", "key"], is: (key, s) => /^grab:\w+:x/.test(key) && s.people.some((q) => q.id === "ifeoma") },
];
/** What the fields took away on purpose (the owner, 2026-12-27: "there are too many things you can do that all have their own circles nearby"): where two things could be done in one place there is one now, and it stands here why. */
function oneThing(key: string, s: State, had: ReadonlySet<string>): boolean {
  const [verb = "", who = "", to = ""] = key.split(":"), all = acts(s), x = s.things.find((q) => q.id === to);
  // What it holds comes along with it, and with that the other hand that has it.
  if (verb === "move" && s.arms.some((a) => a.id === to && a.on !== null && a.on === s.arms.find((b) => b.id === who)?.on && s.things.some((q) => q.id === a.on && q.home === null))) return true;
  // Two hands on a ship or a wound are always worth more than one: the second holds it too, and takes it over from nobody.
  if (verb === "pass" && x === undefined) return true;
  // A thing in the hand of another is taken over, or held by both where that is worth something; the rules know which.
  if (x !== undefined && s.arms.some((a) => a.id !== who && (a.on === to || a.also.includes(to)))) return [...had].some((k) => { const [v = "", w, t] = k.split(":"); return w === who && t === to && ["grab", "move", "pass"].includes(v); });
  // A wound has all of its bay: a container is pulled out of there itself.
  if (x?.home != null && ["grab", "move"].includes(verb)) return all.some((k) => /^(grab|move):/.test(k) && k.endsWith(`:w${x.home}`) && k.split(":")[1] === who);
  // On her what a hand holds is brought in; a container behind it is pulled out itself.
  return verb === "move" && x?.home != null && all.some((k) => k.startsWith("stow:") && s.arms.some((a) => a.id === who && (a.on === k.split(":")[1] || a.also.includes(k.split(":")[1]!))));
}
const notYet = (by: "hand" | "key", key: string, s: State): boolean => NOT_YET.some((q) => q.by.includes(by) && q.is(key, s));

// Whatever is lit can be taken up and put down wherever it is lit, a click spends nothing, Undo gives back, on a phone a finger does all of it (rulings of 2026-12-22 to 24). One group alone: -t "orchard".
/** The boards of a phone, under a finger, or those of a desk, under a mouse. */
export function played(phone: boolean): void {
  /** How often each kind of act has been done and taken back: three of a kind are enough, and of each hand two that are let go of. */
  const undone = new Map<string, number>();
  it.each(FIGHTS.filter((q) => q.phone === phone))("$group: every act that is allowed is done by hand and by key, and it is what the board says", async ({ s }) => {
    const { stage, done, shows, plays } = await page(s, { phone }), did = (): string => done.splice(0).join() || "nothing", wrong: string[] = [], byHand = new Set<string>(), byKey = new Set<string>();
    const ids = new Set([...s.arms, ...s.foes, ...s.things].map((q) => q.id));
    for (const id of ids) {
      const moves = stage.legalFor(id), [from] = grips(stage, s, id); if (moves.length === 0) continue;
      if (from !== undefined) { stage.down(from); stage.up(from); stage.down(from); stage.up(from); if (done.length > 0 || stage.holding) wrong.push(`${id} pressed twice where it lies does ${did()}`); stage.cancel(); }
      for (const [i, m] of reached(stage, s, id, moves.filter((q) => !byHand.has(q.key) && !notYet("hand", q.key, s))).entries()) {
        byHand.add(m.key); const times = undone.get(m.verb) ?? 0; if (i > 1 && times >= 3) continue;
        const could = brings(stage, s, id, m, i % 2 === 0), now = did(); if (!could || now !== m.key) wrong.push(`let go where the board says ${m.key} it does ${now}`); shows(s); if (times >= 3) continue; undone.set(m.verb, times + 1);
        // Regression (2026-12-22): after an act that was taken back while it ran no hand could be taken up any more.
        plays(s, m.key); draw(2); shows(s); draw(4); if (stage.busy || !brings(stage, s, id, m, true) || did() !== m.key) wrong.push(`${m.key} was taken back while it ran and cannot be done again`); shows(s); draw(4);
      }
    }
    for (const n of s.arms.keys()) {
      stage.cancel(); stage.pick(n + 1); if (stage.grab === null) continue;
      for (let i = stage.legalFor(stage.grab.by).length + 8; i > 0; i--) { stage.step(1); const m = stage.over(); if (m !== null) byKey.add(m.key); }
      const said = stage.over()?.key ?? "nothing"; stage.confirm(); const now = did(); if (now !== said) wrong.push(`Enter where the board says ${said} does ${now}`); shows(s);
    }
    // Two hands change places, whichever of them is brought to the other; and where hands are, a part that is good for a hand goes to the nearest of them (asked for so, 2026-12-24).
    const same = (key: string): string[] => { const [verb, who, to] = key.split(":"), a = s.arms.find((q) => q.id === who), b = s.arms.find((q) => q.at === Number(to)); return verb === "sit" && a !== undefined && b !== undefined ? [key, `sit:${b.id}:${a.at}`] : [key]; };
    const forHands = (key: string): boolean => { const [, who, to = ""] = key.split(":"), a = s.arms.find((q) => q.id === who); return a !== undefined && to[0] !== "a" && rules.forHand(a as unknown as Hand) && s.arms.some((q) => q.on !== null); };
    for (const [by, had] of [["hand", byHand], ["key", byKey]] as const) for (const key of acts(s)) if (!same(key).some((k) => had.has(k)) && !forHands(key) && !notYet(by, key, s) && !(by === "hand" && oneThing(key, s, had))) wrong.push(`no ${by} does ${key}`);
    stage.dispose(); expect(wrong).toEqual([]);
  });
}
