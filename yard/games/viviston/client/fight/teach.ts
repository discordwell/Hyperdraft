// The first fight teaches by touch. A hand shows a movement once when nobody has moved for a while, and one short line
// stands by a thing that is new. Each is said once, ever.

import { harderAt } from "../../rules/siege.ts";
import { BAR } from "../words.ts";
import { does } from "./foretell.ts";
import { lit } from "./kinds.ts";
import type { Fight, Foe, Hand, Rules, Thing } from "./seam.ts";
import { benched, caughtIn, foeOf, handsOn } from "./seam.ts";

const KEY = "yard.look.viviston.fight.seen";
const seen = new Set<string>(((): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]; } catch { return []; } })());
export const known = (what: string): boolean => seen.has(what);
export function learnt(what: string): void {
  // The line about full hands says it too.
  if (what === "full") learnt("holds");
  if (seen.has(what)) return;
  seen.add(what);
  try { localStorage.setItem(KEY, JSON.stringify([...seen])); } catch { /* It is said again another day. */ }
}

/** While the lesson leads (client/lesson), no line stands on the board but its own, nothing it does not speak of is counted there, and the board shows each movement it asks for. */
let hushed = false;
export const hush = (on: boolean): void => { hushed = on; };
export const leads = (): boolean => hushed;
/** Who hears of what is carried: the fight if it were let go of here, null over nothing that takes it, undefined when it is carried no more. */
type Hears = (would: Fight | null | undefined) => void;
let hears: Hears | null = null;
export const onCarry = (f: Hears | null): void => { hears = f; };
export const carries: Hears = (would) => hears?.(would);

export type Line = { readonly what: string; readonly at: string; readonly text: string };
/** Lines that ask for something to be done: they may stand a second turn. All others are read in one. */
const ASKS: ReadonlySet<string> = new Set(["wound", "wound2", "wound3", "cable", "shell", "drifts", "half", "fling", "holds", "cover", "cover2", "cover3", "front"]);
/** Whether a line goes on standing where it stands: it is still true of the same thing, and has not had its time. `turn`: when it was first seen. */
export const stays = (said: Line & { readonly turn: number | null }, now: Line | null, turn: number): boolean => now?.what === said.what && now.at === said.at && (said.turn === null || turn - said.turn < (ASKS.has(said.what) ? 2 : 1));
/** The line that stands, with the numbers of this moment: a blow made smaller was still told at its first size beside a rib that said the new one. */
export const asNow = <L extends Line>(said: L, now: Line | null): L => (now?.what === said.what && now.at === said.at ? { ...said, text: now.text } : said);
/** Where a line stands that is about the end of the turn: beside its button. */
export const END = "end";
/** Said once, and up to twice more to one who never did it: again when she has lost blood, and once more when half of it is gone. */
const COVER = ["cover", "cover2", "cover3"] as const, WOUND = ["wound", "wound2", "wound3"] as const;
const again = (all: readonly string[], f: Fight): { readonly what: string; readonly first: boolean; readonly due: boolean } => {
  const i = all.findIndex((x) => !known(x));
  return { what: all[Math.max(0, i)] as string, first: i <= 0, due: i >= 0 && f.blood <= f.max * ([1, 0.8, 0.5][i] as number) };
};
/** The worst shot that comes to a rib with nothing in front of it as this turn ends. */
export function open(f: Fight, rules: Rules): { readonly rib: number; readonly n: number } | null {
  const all = rules.ends(f).events.flatMap((e) => (e.t === "wound" && typeof e.rib === "number" && (e.n ?? 0) >= 4 && rules.front(f, e.rib) === null ? [{ rib: e.rib, n: e.n as number }] : []));
  return all.sort((a, b) => b.n - a.n)[0] ?? null;
}
/** What is new on the board now and has never been spoken of: the first of these. */
/** `dropped`: the ships that let go of what they had taken as they were caught this turn, and the thing. `fewer`: a container she had is gone. */
export function line(f: Fight, rules: Rules, dragging: string | null, dropped: ReadonlyMap<string, string> = new Map(), fewer = false): Line | null {
  const all: (Line | null)[] = [];
  const say = (what: string, thing: { readonly id: string } | string | undefined, text: string): void => { if (thing !== undefined && !known(what)) all.push({ what, at: typeof thing === "string" ? thing : thing.id, text }); };
  // Of a wound that is struck this turn the drop in it says another number than what it bleeds now: the note waits for one of which both are the same (asked for so, 2026-12-23).
  const held = (id: string): boolean => handsOn(f, id).length > 0, comes = rules.ends(f).state.wounds, rib = f.wounds.reduce((worst, w, i) => (w.n > (f.wounds[worst]?.n ?? 0) && !held(`w${i}`) && comes[i]?.n === w.n ? i : worst), -1);
  // What has been done once needs no words any more (asked for so by the lead, 2026-12-22).
  if (f.wounds.some((_, i) => held(`w${i}`))) for (const what of WOUND) learnt(what);
  if (f.foes.some((x) => x.kind === "cable" && held(x.id))) learnt("cable");
  if (f.foes.some((x) => held(x.id) && rules.caught(f, x))) learnt("half");
  if (f.things.some((x) => x.kind === "wreck" && held(x.id))) learnt("drifts");
  if (f.things.some((x) => typeof x.land === "number" && held(x.id))) learnt("shell");
  if (rules.ends(f).events.some((e) => e.t === "block" && e.id?.[0] === "c")) for (const what of COVER) learnt(what);
  if (dragging !== null || hushed) return null;
  // What it had taken lies there again, for this turn: said before all else, and where it came from (2026-12-22; the words were asked for so by the lead).
  const back = (x: Foe): Thing | undefined => f.things.find((q) => q.id === dropped.get(x.id)), gave = f.foes.find((x) => rules.caught(f, x) && back(x) !== undefined), it = gave === undefined ? undefined : back(gave);
  say("dropped", gave, `${gave !== undefined && rules.goesOn(gave.kind) ? "Caught. It can't strike now." : "Caught. It does nothing now."} It dropped our ${it?.kind === "crate" ? "container" : it?.kind}.`);
  // The shutters (cells then) were taken for what has to be broken (asked for so by the lead, 2026-12-22): on the first turn it is said of the ship itself, before all else.
  const long = f.turn === 1 ? f.foes.find((x) => x.kind === "everythingInItsPlace") : undefined;
  say("ship", long, `Break the hull of ${rules.who("everythingInItsPlace")} itself and it's over. A hand on a shutter only holds it shut.`);
  // Long fights cost the city its lights, and nobody saw what that costs us (asked for so by the lead, 2026-12-22). The button says it every turn, this line once.
  say("light", rules.dims(f) ? END : undefined, `Every turn we end from now on puts out a light. That's one mirror fewer to burn them with${(f.city ?? 0) > 0 ? "" : " in the last fight"}.`);
  // "It bleeds until a hand holds." was taken for any hand, and two hands on two wounds of 14 did not save a run (2026-12-22).
  // Said once, it goes by easily, and it is what costs the most: it comes again, in other words, and is shown (asked for so by the lead, 2026-12-22).
  const free = f.arms.some((a) => a.on === null && !a.acted && !benched(a) && a.waits == null), bleeds = f.wounds[rib]?.n ?? 0, plug = again(WOUND, f);
  say(plug.what, rib < 0 || !plug.due || (!plug.first && (bleeds < 4 || !free)) ? undefined : `w${rib}`, plug.first ? `Bleeds ${bleeds} a turn, less the grip of a hand on it.` : `Bleeds ${bleeds} every turn. A hand that holds it closes it by its grip, turn after turn.`);
  // Asked for in these words by the lead (2026-12-22): a hand of 8 was put on it, and it went from 6 to 5.
  say("cable", f.foes.find((x) => x.kind === "cable" && !held(x.id)), "Each hand on it hauls in 1.");
  // Where a turn begins with full hands nothing said what they are good for (asked for so by the lead, 2026-12-22).
  const flies = f.foes.find((x) => x.tame && rules.caught(f, x) && f.foes.some((y) => y.id !== x.id && rules.reach(f, y) === null && rules.refuses(f, x.id, y.id) === null));
  say("fling", flies, "Caught, it can be thrown at another ship.");
  // And what can be done about it, in the same line (asked for so by the lead, 2026-12-22): it waits for a turn on which that is so.
  const change = f.arms.filter((a) => a.on !== null && !a.acted).sort((a, b) => b.grip - a.grip).find((a) => rules.changes(f, a));
  say("full", f.turn > 1 && f.arms.length > 0 && f.arms.every((a) => a.on !== null && !a.acted) && (change !== undefined || known("holds")) ? END : undefined, `Every hand is holding. They work again as the turn ends, and each is 1 weaker after.${known("holds") ? "" : " To hold something else, pull a hand to it."}`);
  // Only while the long ship is there at the end of the turn too: without it no window fires.
  say("window", rules.ends(f).state.foes.some((x) => x.kind === "everythingInItsPlace") ? f.foes.find((x) => x.kind === "station" && lit(x) && !rules.caught(f, x)) : undefined, "It strikes from the open shutter.");
  // What a container on her back is good for was said only once a hand had taken one. It is said where a shot comes, and until it has been done, again when she has lost blood (asked for so by the lead, 2026-12-22).
  const hit = open(f, rules), crate = f.things.find((x) => x.kind === "crate" && x.home !== null), often = again(COVER, f);
  say(often.what, hit !== null && crate !== undefined && free && often.due && (often.first || hit.n >= 7) ? `w${hit.rib}` : undefined, `This rib is struck for ${hit?.n ?? 0}. A container held in front of it takes ${(crate?.n ?? 0) >= (hit?.n ?? 0) ? "all" : crate?.n} of it.`);
  // Both asked for so by the lead (2026-12-23): "wait a turn" said nothing of whose turn or of what, and "their blows +1" stood in the bar with no reason.
  say("late", f.foes.find((x) => x.kind === "usualChannels" && !rules.caught(f, x)), "Until it is caught, what our first two hands do comes a turn late. Only hits come at once.");
  const more = harderAt(f.lights ?? Infinity);
  say("harder", more > 0 ? f.foes.find((x) => !rules.caught(f, x) && x.acts.some((a) => a.n !== undefined && (a.in ?? 0) === 0)) : undefined, BAR.harder(more));
  // A ship that fires or goes off though it is caught speaks for itself, and of one that breaks as the turn ends this is the smaller thing.
  const fast = f.foes.find((x: Foe) => rules.caught(f, x) && rules.ends(f).state.foes.some((y) => y.id === x.id) && !x.acts.some((a) => does(x, a, rules.ends(f), caughtIn(rules, f))) && !rules.ends(f).events.some((e) => e.t === "gun" && e.id === x.id));
  say("caught", fast, fast !== undefined && rules.goesOn(fast.kind) ? "Caught. It can't strike now." : "Caught. It does nothing now.");
  say("shell", f.things.find((x: Thing) => typeof x.land === "number" && !held(x.id)), "Catch it before it lands.");
  const box = f.things.find((x) => x.kind === "crate" && x.home === null && held(x.id)), used = box === undefined ? 0 : rules.ends(f).events.reduce((n, e) => n + (e.t === "grow" && e.id === box.id && (e.n ?? 0) < 0 ? -(e.n as number) : 0), 0);
  say("used", used > 0 ? box : undefined, `The hand uses it up: ${(box?.n ?? 0) - used} left.`);
  say("box", box?.rib == null ? undefined : box, "It stops blows at this rib. Pull it to any other: that is free.");
  // That a caught ship takes shots too, its own among them, was known to nobody who had not read it in the wiki (2026-12-22).
  if (rules.ends(f).events.some((e) => e.t === "block" && foeOf(f, e.id) !== undefined)) learnt("front");
  const before = (x: Foe): string => `put:${x.id}:${hit?.rib}`, stops = (x: Foe): boolean => rules.caught(f, x) && rules.can(f, before(x)) && rules.ends(rules.tries(f, before(x)).state).events.some((e) => e.t === "block" && e.id === x.id);
  say("front", hit === null || known("front") ? undefined : f.foes.find(stops), "Caught, it can stand in front of a rib and take the blow.");
  // Not of one that is marked "not paid" (2026-12-22).
  say("wreck", f.things.find((x) => x.kind === "wreck" && held(x.id) && rules.keeps(rules.paid(f)).includes(x.id)), "Held at the end, it's ours.");
  say("drifts", f.things.find((x) => x.kind === "wreck" && !held(x.id)), "It drifts off. Hold it.");
  // When this end of the turn wins it, what she holds is hers, whatever slips (2026-12-22).
  say("slips", rules.ends(f).state.over === "won" ? undefined : f.arms.find((a: Hand) => a.on !== null && a.grip <= 1), "This hand slips when the turn ends.");
  // Whether it is clever or a loss to throw one was said nowhere (asked for so, 2026-12-23). In the last fight they have lit their lights already.
  say("cargo", fewer && (f.city ?? 0) === 0 ? (f.things.find((x) => x.kind === "crate" && x.home !== null) ?? END) : undefined, BAR.cargo(rules.relights));
  say("half", f.foes.find((x) => { const p = rules.pull(f, x), g = rules.gripOn(f, x.id); return p !== null && g > 0 && g < p && !rules.caught(f, x); }), "Fill the ring to catch it.");
  // What ends it is the breaking, not the catching: a small ship is worth sinking early (asked for so by the lead, 2026-12-22).
  const rakes = f.foes.filter((x) => rules.ends(f).events.some((e) => e.t === "act" && e.act === "graze" && e.by === x.id));
  say("scrape", f.turn > 1 && rakes.length > 1 ? rakes.filter((x) => rules.goesOn(x.kind)).sort((a, b) => a.hull - b.hull)[0] : undefined, "It burns us every turn, even caught, until it breaks.");
  // Said beside the end of the turn, once one hand has done something and another has not (asked for so by the lead, 2026-12-22).
  const spent = (id: string): boolean => rules.ends(f).events.some((e) => e.t === "spent" && e.arm === id), idle = f.arms.some((a) => a.acted) && f.arms.some((a) => a.on === null && !a.acted && !benched(a) && a.waits == null && spent(a.id));
  // Its words were asked for so by the lead, 2026-12-22: "What does nothing is spent too." had to be read three times.
  say("idle", idle ? END : undefined, "An empty hand is gone when the turn ends. Another comes.");
  // Said where nothing else is left to do but to end the turn (asked for so by the lead, 2026-12-22: the page tells once that a full hand can do this).
  say("holds", f.turn > 1 && !free ? change : undefined, "This hand can still let go and hold something else: pull it there.");
  return all[0] ?? null;
}
