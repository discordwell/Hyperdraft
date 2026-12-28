// The first fight teaches by touch. A hand shows a movement once when nobody has moved for a while, and one short line
// stands by a thing that is new. Each is said once, ever.

import { harderAt } from "../../rules/siege.ts";
import { BAR } from "../words.ts";
import { does } from "./foretell.ts";
import { lit } from "./kinds.ts";
import type { Fight, Foe, Hand, Rules, Thing } from "./seam.ts";
import { benched, caughtIn, foeOf, goesIn, handsOn, open } from "./seam.ts";
import { ownKey } from "../keys.ts";
import { metAs } from "../words-met.ts";

const KEY = ownKey("fight.seen");
const seen = new Set<string>(((): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]; } catch { return []; } })());
export const known = (what: string): boolean => seen.has(what);
export function learnt(what: string): void {
  // The line about full hands says it too.
  if (what === "full") learnt("holds");
  if (seen.has(what)) return;
  seen.add(what); keep();
}
/** What stands there now: whoever goes away in the middle of it has seen it too, and is never told again (asked for so, 2026-12-23). Until it has passed it stays where it is. */
export function saw(what: string): void { if (byDoing(what) || seen.has(what) || stood.has(what)) return; stood.add(what); keep(); }
/** No hand of hers has ever held a ship on this device: until one does the hands are what calls, and her containers lie quiet. Four of five who saw their first fight took the containers for their cards, and the fifth tried them first (2026-12-26). */
export const firstHand = (): boolean => !hushed && !["hand", "half", "caught"].some(known);
const stood = new Set<string>();
const keep = (): void => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen, ...stood])])); } catch { /* It is said again another day. */ } };
/** Said after the first act of a run too, for nobody can have met it before: how the great ships there are broken. All else that is new is an icon and a number, and says what it is when one points at it (asked for so, 2026-12-23). */
const LATER: ReadonlySet<string> = new Set(["ship", "talok", "window", "cable", "taken back", "told", "remains", "frees", /* two came through a whole act with none, and stood before one of 39 whom nobody had told that a hand can lie on it (2026-12-26) */ "wound"]);

/** While the lesson leads (client/lesson), no line stands on the board but its own, nothing it does not speak of is counted there, and the board shows each movement it asks for. */
let hushed = false;
export const hush = (on: boolean): void => { hushed = on; };
export const leads = (): boolean => hushed;
/** Who hears of what is carried: the fight if it were let go of here, null over nothing that takes it, undefined when it is carried no more. */
type Hears = (would: Fight | null | undefined) => void;
let hears: Hears | null = null;
export const onCarry = (f: Hears | null): void => { hears = f; };
export const carries: Hears = (would) => hears?.(would);

/** The first line there is, the one for a turn in which every hand holds and a blow is due, and that a hand can lie on a wound. They are learnt by doing it and by nothing else; the last two are said once a fight at the most. */
export const TAKES_A_SHIP = "hand", PULLS_OVER = "over", CLOSES = "wound";
export const byDoing = (what: string): boolean => what === TAKES_A_SHIP || oncePerFight(what);
export const oncePerFight = (what: string): boolean => what === PULLS_OVER || what === CLOSES;
/** In which turn of this fight each of those two was said, or -1: it was pressed away. */
const saidIn = new Map<string, number>();
export const fightBegins = (): void => saidIn.clear();
export const saidNow = (what: string, turn: number): void => { saidIn.set(what, turn); };
const isDue = (what: string, turn: number): boolean => !known(what) && (saidIn.get(what) ?? turn) === turn;
const reliefs = new WeakMap<Fight, { readonly rib: number; readonly takes: number } | null>();
/**
 * No hand is free and a blow is due: what one of those that hold would stop of it, pulled straight from its ship onto a container. A run on Hard let four weak hands go
 * instead and took three blows, where the best play pulled them over (2026-12-26). Null: a hand is free, nothing comes, or it would do no good.
 */
export function relief(f: Fight, rules: Rules): { readonly rib: number; readonly takes: number } | null {
  let it = reliefs.get(f); if (it !== undefined) return it; it = null;
  const hit = open(f, rules), harm = (g: Fight): number => rules.ends(g).events.reduce((n, e) => n + (goesIn(e) ? (e.n ?? 0) : 0), 0);
  if (hit !== null && !f.arms.some((a) => a.on === null && !a.acted && !benched(a) && a.waits == null)) {
    const now = harm(f), box = f.things.filter((x) => x.kind === "crate" && x.home !== null).sort((a, b) => Number(b.home === hit.rib) - Number(a.home === hit.rib) || b.n - a.n)[0]; let most = 2;
    if (box !== undefined) for (const a of f.arms) {
      const key = `move:${a.id}:${box.id}`, to = `put:${box.id}:${hit.rib}`; if (foeOf(f, a.on) === undefined || !rules.can(f, key)) continue;
      const held = rules.tries(f, key).state, then = rules.can(held, to) ? rules.tries(held, to).state : held, less = now - harm(then), takes = rules.ends(then).events.reduce((n, e) => n + (e.t === "block" && e.id === box.id && e.rib === hit.rib ? (e.n ?? 0) : 0), 0);
      if (less > most && takes > 0) { most = less; it = { rib: hit.rib, takes }; }
    }
  }
  reliefs.set(f, it); return it;
}
export type Line = { readonly what: string; readonly at: string; readonly text: string };
/** Lines that ask for something to be done: they may stand a second turn. All others are read in one. */
const ASKS: ReadonlySet<string> = new Set(["wound", "cable", "shell", "drifts", "half", "fling", "holds", "cover", "wreck covers", "front", /* a hand can stow it in the turn after it took it, and that is shown then (asked for so, 2026-12-23) */ "wreck"]);
/** Whether a line goes on standing where it stands: it is still true of the same thing, and has not had its time. `turn`: when it was first seen. */
export const stays = (said: Line & { readonly turn: number | null }, now: Line | null, turn: number): boolean => now?.what === said.what && now.at === said.at && (said.what === TAKES_A_SHIP || said.turn === null || turn - said.turn < (ASKS.has(said.what) ? 2 : 1));
/** The line that stands, with the numbers of this moment: a blow made smaller was still told at its first size beside a rib that said the new one. */
export const asNow = <L extends Line>(said: L, now: Line | null): L => (now?.what === said.what && now.at === said.at ? { ...said, text: now.text } : said);
/** Where a line stands that is about the end of the turn: beside its button. */
export const END = "end";
/** What is new on the board now and has never been spoken of: the first of these. */
/** `turned`: the hand whose act was just taken back. `dropped`: the ships that let go of what they had taken as they were caught this turn, and the thing. `fewer`: a container she had is gone. `act`: of the run. */
export function line(f: Fight, rules: Rules, dragging: string | null, dropped: ReadonlyMap<string, string> = new Map(), fewer = false, act = 1, turned: string | null = null): Line | null {
  const all: (Line | null)[] = [];
  const say = (what: string, thing: { readonly id: string } | string | undefined, text: string): void => { if (thing !== undefined && !known(what) && (act === 1 || LATER.has(what))) all.push({ what, at: typeof thing === "string" ? thing : thing.id, text }); };
  const held = (id: string): boolean => handsOn(f, id).length > 0;
  // What has been done once needs no words any more (asked for so by the lead, 2026-12-22).
  if (f.wounds.some((_, i) => held(`w${i}`))) learnt("wound");
  if (f.foes.some((x) => x.kind === "cable" && held(x.id))) learnt("cable");
  // A weapon that has been through the end of a turn has shown what its word does: from then on its card says the word alone.
  if (f.turn > 2) for (const a of f.arms) { const word = rules.word(a); if (word !== null && (a.on !== null || a.grip > 0)) learnt(metAs(word)); }
  if (f.foes.some((x) => held(x.id))) learnt("hand");
  if (f.foes.some((x) => held(x.id) && rules.caught(f, x))) learnt("half");
  if (f.things.some((x) => x.kind === "wreck" && held(x.id))) learnt("drifts");
  if (f.things.some((x) => typeof x.land === "number" && held(x.id))) learnt("shell");
  if (rules.ends(f).events.some((e) => e.t === "block" && e.id?.[0] === "c")) learnt("cover");
  if (rules.ends(f).events.some((e) => e.t === "block" && f.things.some((x) => x.id === e.id && x.kind === "wreck"))) learnt("wreck covers");
  if (dragging !== null || hushed) return null;
  // The last ship broke with no hand on it: the fight waits for its wreck, and nothing else is of use any more (2026-12-27).
  if (f.remains === true) { say("remains", f.things.find((x) => x.kind === "wreck" && x.home === null && !held(x.id) && f.arms.some((a) => rules.can(f, `grab:${a.id}:${x.id}`))), "The fight is won. This wreck waits for a hand."); return all[0] ?? null; }
  // Before all else, and alone: what it is one plays with (2026-12-26). It stands there until the first hand is on a ship.
  if (firstHand()) { const hand = f.arms.filter((a) => f.foes.some((x) => rules.can(f, `grab:${a.id}:${x.id}`))).at(-1); if (hand !== undefined) return { what: TAKES_A_SHIP, at: hand.id, text: "Drag a hand onto a ship to\u00a0hold\u00a0it." }; }
  const help = isDue(PULLS_OVER, f.turn) ? relief(f, rules) : null;
  if (help !== null) return { what: PULLS_OVER, at: `w${help.rib}`, text: `Pull a hand off its ship onto a container: it takes ${help.takes >= (open(f, rules)?.n ?? 0) ? "" : `${help.takes} of `}this blow.` };
  // Said as a hand that has acted is pressed for the first time (asked for so, 2026-12-24).
  say("taken back", f.arms.find((a) => a.id === turned), "Taken back: it can act again. Next time you can pull it straight to something else.");
  // What it had taken lies there again, for this turn: said before all else, and where it came from (2026-12-22; the words were asked for so by the lead).
  const back = (x: Foe): Thing | undefined => f.things.find((q) => q.id === dropped.get(x.id)), gave = f.foes.find((x) => rules.caught(f, x) && back(x) !== undefined), it = gave === undefined ? undefined : back(gave);
  say("dropped", gave, `${gave !== undefined && rules.goesOn(f, gave) ? "Caught. It can't strike now." : "Caught. It does nothing now."} It dropped your ${it === undefined ? "" : rules.noun(it)}.`);
  // The shutters (cells then) were taken for what has to be broken (asked for so by the lead, 2026-12-22): on the first turn it is said of the ship itself, before all else.
  const long = f.turn === 1 ? f.foes.find((x) => x.kind === "everythingInItsPlace") : undefined;
  say("ship", long, `Break ${rules.who("everythingInItsPlace")} itself, and you have won. A hand on a shutter only holds it shut.`);
  const calls = f.turn === 1 ? f.foes.find((x) => x.kind === "appeal") : undefined;
  say("ship", calls, "Break the three ships it sends, and it breaks with them. Every hand on Appeal makes their blows smaller.");
  say("talok", f.turn === 1 ? f.foes.find((x) => x.kind === "talok") : undefined, "Break his ship, and the others run. He is ready for what you did most last turn: do something else most, and it hurts him twice as much.");
  // Long fights cost the city its lights, and nobody saw what that costs us (asked for so by the lead, 2026-12-22). The button says it every turn, this line once.
  say("light", rules.dims(f) && f.turn >= rules.dark ? END : undefined, "Every turn from now on puts out a light of Viviston.");
  // "It bleeds until a hand holds." was taken for any hand, and two hands on two wounds of 14 did not save a run (2026-12-22).
  const free = f.arms.some((a) => a.on === null && !a.acted && !benched(a) && a.waits == null);
  // The largest that nobody holds, while a hand is free for it. "Bleeds 6 a turn, less the grip of a hand on it" told nobody to do anything (2026-12-26).
  const rib = f.wounds.reduce((worst, w, i) => (w.n > (f.wounds[worst]?.n ?? 0) && !held(`w${i}`) && f.arms.some((a) => rules.can(f, `grab:${a.id}:w${i}`)) ? i : worst), -1);
  say(CLOSES, rib < 0 || !isDue(CLOSES, f.turn) ? undefined : `w${rib}`, "Drag a hand onto this wound: it closes by the hand's grip, and bleeds that much less.");
  // Asked for in these words by the lead (2026-12-22): a hand of 8 was put on it, and it went from 6 to 5.
  say("cable", f.foes.find((x) => x.kind === "cable" && !held(x.id)), "Each hand on it hauls in 1.");
  // Where a turn begins with full hands nothing said what they are good for (asked for so by the lead, 2026-12-22).
  const flies = f.foes.find((x) => x.tame && rules.caught(f, x) && f.foes.some((y) => y.id !== x.id && rules.reach(f, y) === null && rules.refuses(f, x.id, y.id) === null));
  // Two of three gave "it can be thrown" as their reason for trying it at once, and seven of eight tried (2026-12-27): said as it is caught, and with the turn from which on it is so.
  const fling = flies === undefined ? f.foes.find((x) => rules.caught(f, x) && f.foes.some((y) => y.id !== x.id && rules.reach(f, y) === null) && rules.can(f, `put:${x.id}:0`)) : undefined, after = fling === undefined ? undefined : foeOf(rules.ends(f).state, fling.id);
  /* it was promised to one whose hands would have lost it by then: "Catch it first", said the ship a turn later (a player, 2026-12-28) */ say("fling", fling, after === undefined || rules.caught(rules.ends(f).state, after) ? "Caught. From next turn on you can throw it at another ship." : "Caught for this turn. Its hands get weaker: bring one more, and next turn you can throw it at another ship.");
  // A third hand has come to a ship, and one of those before it could be wanted elsewhere: to relieve it nobody has to take over from it (asked for so, 2026-12-27).
  say("frees", f.foes.find((x) => handsOn(f, x.id).length > 2 && handsOn(f, x.id).some((a) => !a.acted && rules.changes(f, a))), "Drag a hand from this ship straight to something else. It can still act.");
  // And what can be done about it, in the same line (asked for so by the lead, 2026-12-22): it waits for a turn on which that is so.
  const change = f.arms.filter((a) => a.on !== null && !a.acted).sort((a, b) => b.grip - a.grip).find((a) => rules.changes(f, a));
  say("full", f.turn > 1 && f.arms.length > 0 && f.arms.every((a) => a.on !== null && !a.acted) && (change !== undefined || known("holds")) ? END : undefined, `Every hand is holding. They work again as the turn ends, and each is 1 weaker after.${known("holds") ? "" : ` To hold something else, pull a hand there.`}`);
  // Only while the long ship is there at the end of the turn too: without it no window fires.
  say("window", rules.ends(f).state.foes.some((x) => x.kind === "everythingInItsPlace") ? f.foes.find((x) => x.kind === "station" && lit(x) && !rules.caught(f, x)) : undefined, "It strikes from the open shutter.");
  // What a container on her back is good for was said only once a hand had taken one. It is said where a shot comes.
  const hit = open(f, rules), crate = f.things.find((x) => x.kind === "crate" && x.home !== null);
  // A wreck stayed in the hand and the blow went in beside it: nothing on the page said that it can stand there too (asked for so, 2026-12-24).
  const near = hit === null ? undefined : f.things.filter((x) => x.kind === "wreck" && x.rib === null && held(x.id)).sort((a, b) => b.n - a.n)[0];
  say("wreck covers", near && hit ? `w${hit.rib}` : undefined, `This blow is ${hit?.n ?? 0}. The wreck you hold takes ${(near?.n ?? 0) >= (hit?.n ?? 0) ? "all" : near?.n} of it in front of its bay.`);
  // Only where that is so: a ship that takes containers has it before the blow comes (2026-12-26).
  const covers = (rib: number, box: Thing): boolean => { const by = f.arms.find((a) => rules.can(f, `grab:${a.id}:${box.id}`)); if (by === undefined) return false; const has = rules.tries(f, `grab:${by.id}:${box.id}`).state, to = `put:${box.id}:${rib}`, then = rules.can(has, to) ? rules.tries(has, to).state : has; return rules.ends(then).events.some((e) => e.t === "block" && e.id === box.id && e.rib === rib); };
  say("cover", hit !== null && crate !== undefined && free && act === 1 && !known("cover") && covers(hit.rib, crate) ? `w${hit.rib}` : undefined, /* it stands beside the way of the blow, far from the bay */ `This blow is ${hit?.n ?? 0}. A container held in front of its bay takes ${(crate?.n ?? 0) >= (hit?.n ?? 0) ? "all" : crate?.n} of it.`);
  // Both asked for so by the lead (2026-12-23): "wait a turn" said nothing of whose turn or of what, and "their blows +1" stood in the bar with no reason.
  say("late", f.foes.find((x) => x.kind === "usualChannels" && !rules.caught(f, x)), /* a throw was taken for a hit by a stranger: it is named (asked for so, 2026-12-24) */ "Until it is caught, your first two grabs or throws each turn come a turn late.");
  // Decided 2026-12-26: a ship of the Court shows two turns.
  say("told", f.foes.find((x) => !rules.caught(f, x) && rules.signs(f, x, rules.ends(f)).icons.some((q) => q.says.startsWith("Next turn: "))), "The Court says what it will do next turn too: the signs with \"next\".");
  const more = harderAt(f.lights ?? Infinity);
  say("harder", more > 0 ? f.foes.find((x) => !rules.caught(f, x) && x.acts.some((a) => a.rib !== undefined && a.n !== undefined && a.counts !== true && (a.in ?? 0) === 0)) : undefined, BAR.harder(more));
  // A ship that fires or goes off though it is caught speaks for itself, and of one that breaks as the turn ends this is the smaller thing.
  const fast = f.foes.find((x: Foe) => rules.caught(f, x) && rules.ends(f).state.foes.some((y) => y.id === x.id) && !x.acts.some((a) => does(x, a, rules.ends(f), caughtIn(rules, f))) && !rules.ends(f).events.some((e) => e.t === "gun" && e.id === x.id));
  // Caught, and it goes off all the same: the red sign that still stood there was not taken seriously (2026-12-26).
  const still = f.foes.find((x) => rules.caught(f, x) && rules.ends(f).events.some((e) => goesIn(e) && e.by === x.id)); say("still", still, `Caught, and it still ${still?.acts.some((a) => a.t === "blast") === true ? "goes off" : "strikes"}. Break it, or put something in front of that bay.`);
  // And that no hand comes, before the turn is over: "0" stood there, and was seen a turn later (2026-12-26).
  const wide = f.arms.find((a) => a.on !== null && rules.places(a) > 1); say("none", f.turn > 1 && rules.next(f)?.hands[1] === 0 ? END : undefined, `No new hand comes next turn: hands that hold keep their places${wide === undefined ? "" : `, and ${rules.name(wide).replace(/^(The )?/, "the ")} keeps two`}.`);
  say("caught", fast, fast !== undefined && rules.goesOn(f, fast) ? "Caught. It can't strike now." : "Caught. It does nothing now.");
  say("shell", f.things.find((x: Thing) => typeof x.land === "number" && !held(x.id)), "Catch it before it lands.");
  const box = f.things.find((x) => x.kind === "crate" && x.home === null && held(x.id)), used = box === undefined ? 0 : rules.ends(f).events.reduce((n, e) => n + (e.t === "grow" && e.id === box.id && (e.n ?? 0) < 0 ? -(e.n as number) : 0), 0);
  say("used", used > 0 ? box : undefined, `The hand uses it up: ${(box?.n ?? 0) - used} left.`);
  // A ship that takes it does so before any blow comes: it was promised to stop what it did not (2026-12-26).
  const thief = box === undefined ? undefined : foeOf(f, rules.ends(f).events.find((e) => e.t === "seize" && e.id === box.id)?.by ?? null);
  say("stolen", thief === undefined ? undefined : box, `${rules.who(thief?.kind ?? "").replace(/^(The )?/, "The ")} takes it before any blow comes. Catch that ship first.`);
  say("box", box?.rib == null || thief !== undefined ? undefined : box, /* "this bay", with a line that ended in the open sky: nobody knew which (a player on a phone, 2026-12-28) */ "This container stops blows at its bay. Pull it before any other: that is free.");
  // That a caught ship takes shots too, its own among them, was known to nobody who had not read it in the wiki (2026-12-22).
  if (rules.ends(f).events.some((e) => e.t === "block" && foeOf(f, e.id) !== undefined)) learnt("front");
  const before = (x: Foe): string => `put:${x.id}:${hit?.rib}`, stops = (x: Foe): boolean => rules.caught(f, x) && rules.can(f, before(x)) && rules.ends(rules.tries(f, before(x)).state).events.some((e) => e.t === "block" && e.id === x.id);
  say("front", hit === null || known("front") ? undefined : f.foes.find(stops), "Caught, it can stand in front of a bay and take the blow.");
  // Not of one that is marked "not paid" (2026-12-22).
  say("wreck", f.things.find((x) => x.kind === "wreck" && held(x.id) && rules.pays(rules.paid(f), x.id) > 0 && rules.keeps(rules.paid(f)).includes(x.id)), "Held at the end, it's yours.");
  // It stood there while every free hand was limp (a stranger, 2026-12-24).
  say("drifts", f.things.find((x) => x.kind === "wreck" && !held(x.id) && f.arms.some((a) => rules.can(f, `grab:${a.id}:${x.id}`))), "It drifts off. Hold it.");
  // When this end of the turn wins it, what she holds is hers, whatever slips (2026-12-22).
  say("slips", rules.ends(f).state.over === "won" ? undefined : f.arms.find((a: Hand) => a.on !== null && a.grip <= 1 && rules.ends(f).events.some((e) => e.t === "slip" && e.arm === a.id)), "Its grip runs out: this hand lets go when the turn ends.");
  // Whether it is clever or a loss to throw one was said nowhere (asked for so, 2026-12-23). In the last fight they have lit their lights already.
  say("cargo", fewer && f.battle === undefined ? (f.things.find((x) => x.kind === "crate" && x.home !== null) ?? END) : undefined, BAR.cargo(rules.relights));
  say("half", f.foes.find((x) => { const p = rules.pull(f, x), g = rules.gripOn(f, x.id); return p !== null && g > 0 && g < p && !rules.caught(f, x); }), "Fill the ring to catch it.");
  // What ends it is the breaking, not the catching: a small ship is worth sinking early (asked for so by the lead, 2026-12-22).
  const rakes = f.foes.filter((x) => rules.ends(f).events.some((e) => e.t === "act" && e.act === "graze" && e.by === x.id));
  say("scrape", f.turn > 1 ? rakes.filter((x) => rules.goesOn(f, x)).sort((a, b) => a.hull - b.hull)[0] : undefined, "It burns you every turn, even caught, until it breaks.");
  // Said beside the end of the turn, once one hand has done something and another has not (asked for so by the lead, 2026-12-22).
  const spent = (id: string): boolean => rules.ends(f).events.some((e) => e.t === "spent" && e.arm === id), idle = f.arms.some((a) => a.acted) && f.arms.some((a) => a.on === null && !a.acted && !benched(a) && a.waits == null && spent(a.id));
  // Its words were asked for so by the lead, 2026-12-22: "What does nothing is spent too." had to be read three times.
  say("idle", idle ? END : undefined, "An empty hand is gone when the turn ends. Another comes.");
  // Said where nothing else is left to do but to end the turn (asked for so by the lead, 2026-12-22: the page tells once that a full hand can do this).
  say("holds", f.turn > 1 && !free ? change : undefined, "Pull this hand onto something else, and it holds that instead.");
  return all[0] ?? null;
}
