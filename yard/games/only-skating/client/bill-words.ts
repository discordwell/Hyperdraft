// What an end of the turn comes to, in words, under the pointer. LAND and RIDE ON have two sentences: what it does to them, and
// what it costs her now. The splash on them says what its number is made of (`sumLine`), and each sign beside it says its own part
// (`partLine`), so nothing is told twice. The numbers are the bill's (bill.ts), as they stand on the page.
//
// Regression (2026-12-24, the lead at the page): LAND's words were eight lines long and had 1289 in them three times.

import { andList, capitalize } from "../../../packages/core/src/index.ts";
import { closes } from "../mechanics/line/in-place.ts";
import { numberWord, takesBlockWords } from "../mechanics/line/say.ts";
import type { SpotMark } from "../mechanics/types.ts";
import type { BillPart } from "./bill.ts";
import { comesTo, metByBlock, spared, stands } from "./bill.ts";
import type { Left } from "./costs.ts";
import { hitOf, leavesAt } from "./line.tsx";
import type { End, Took } from "./shape.tsx";

/** A part of a bill as its own sentence. */
export function partLine(p: BillPart): string {
  const { n } = p;
  switch (p.why) {
    case "blow": return `Hits you for ${n} if you ride on, less your Block.`;
    case "hits": return `Hits you for ${n} once you have landed.`;
    case "closes": return `${capitalize(p.by ?? closes(null))} for ${n}. That doubles each turn${p.through === true ? ", and Block doesn't stop it" : " you don't land"}.`;
    case "falls": return n > 0 ? `You wipe out: ${n} health.` : "You wipe out.";
    case "energy": return `Your next turn begins with ${n} energy instead of ${p.usual}.`;
    case "grip": return `You lose ${n} Grip and stay on.`;
    case "hangs": return `What was hanging over you lands: ${n}.`;
    case "place": return `This place takes ${n}.`;
    case "mark": return p.says ?? `${p.name ?? "The mark"} takes ${n}.`;
    case "strikes": return p.says ?? `You're hit at once for ${n}.`;
    case "enters": return `Hits you at once for ${n}.`;
    case "asks": return `It takes ${n} health.`;
    case "mends": return `You get ${n} back.`;
    case "block": return `${n} more Block comes with it.`;
    case "bares": return `You lose ${n} Block first.`;
    case "line": return `Hits take ${n} ${n === 1 ? "point" : "points"} off your line, not off you.`;
    case "tows": return `A hit for ${n} goes to ${p.name}, on your rope.`;
    case "learns": return `${p.name ?? "This"} has ${n} more points for good.`;
  }
}

/** A fall and what it costs, with why: one hit while she rides takes a Grip, and she has none. */
export function fallLine(parts: readonly BillPart[]): string {
  const falls = parts.find((p) => p.why === "falls")?.n ?? 0, energy = parts.find((p) => p.why === "energy"), less = energy?.usual === undefined ? 0 : energy.usual - energy.n;
  const costs = [...(falls > 0 ? [`${falls} health`] : []), ...(less > 0 ? [less === 1 ? "an energy" : `${less} energy`] : [])];
  return `With no Grip, a hit while you ride throws you off${costs.length === 0 ? "" : `: ${andList(costs)}`}. Hand tricks give Grip.`;
}

// ---- what it does to them ----------------------------------------------------------------------------------------------------

type Names = (uid: number) => string;
/** So many besides the one she lands on are told of one by one; more are counted, and so are two of one name. */
const BY_NAME = 2;

/** What an end does to one of them: the health it takes, and a mend on their turn as its own (one mended whole is said too). */
function takesOf(t: Took, name: Names): string {
  const who = name(t.uid), healed = t.healed ?? 0, all = hitOf(t);
  if (t.up !== undefined) return t.twice === true ? `${who} falls, gets back up with ${t.up} and falls again` : `${who} takes ${all}, falls and gets back up with ${t.up}`;
  if (t.falls) return `${who} takes ${all} and falls`;
  if (t.goes === true) return `${who} is gone`;
  if (healed === 0) return `${who} takes ${t.hp}`;
  return t.hp === 0 ? `${who} heals back up by ${healed}` : `${who} takes ${all}, and then heals ${healed} of it`;
}
/** The one she lands on, whose damage is over the words: what becomes of him. `his`: his health now. */
function becomesOf(e: Pick<End, "foe" | "took">, name: Names, his: number): string {
  const t = e.took.find((x) => x.uid === e.foe), who = name(e.foe ?? 0);
  if (t === undefined) return `${who} loses nothing`;
  if (t.up !== undefined) return `${who} falls${t.twice === true ? ", gets" : " and gets"} back up with ${t.up}${t.twice === true ? " and falls again" : ""}`;
  if (t.falls) return `${who} falls`;
  return t.goes === true ? `${who} is gone` : `${who} stands at ${leavesAt(e, his)}${t.healed === undefined ? "" : ` and heals ${t.healed}`}`;
}
/** Many of them, counted: who falls, who is only gone, and what the rest take; one alone in that by his name. */
function countedOf(took: readonly Took[], more: string, name: Names): readonly string[] {
  const falls = took.filter((t) => t.falls && t.up === undefined), gone = took.filter((t) => !t.falls && t.goes === true);
  const hit = took.filter((t) => t.up !== undefined || (!t.falls && t.goes !== true && t.hp > 0)), all = hit.map(hitOf), same = all.every((n) => n === all[0]);
  const many = (of: readonly Took[], one: string, two: string): readonly string[] => (of.length === 0 ? [] : [of.length === 1 ? `${name(of[0]!.uid)} ${one}` : `${of.length}${more} ${two}`]);
  return [...many(falls, "falls", "fall"), ...many(gone, "is gone", "are gone"), ...many(hit, `takes ${all[0]}`, same ? `take ${all[0]} each` : `take ${all.reduce((a, b) => a + b, 0)} in all`)];
}
/** What it does to them, and the debts it lets go, in one sentence, or "" where it does nothing. */
function doesLine(e: Pick<End, "foe" | "took" | "gone">, name: Names, his: number | null): string {
  const own = e.foe !== null && his !== null, others = own ? e.took.filter((t) => t.uid !== e.foe) : e.took;
  const names = others.map((t) => name(t.uid)), one = own ? name(e.foe!) : null, apart = others.length <= BY_NAME && new Set(names).size === names.length;
  const other: Names = (uid) => (name(uid) === one ? "another" : name(uid)), each = (t: Took): string => takesOf(t, other);
  // Those whom their own turn only heals, by as much, are told in one.
  const healed = (t: Took): number => (t.hp === 0 && !t.falls && t.up === undefined ? (t.healed ?? 0) : 0), alike = (t: Took): readonly Took[] => others.filter((x) => healed(x) > 0 && healed(x) === healed(t));
  const byName = others.flatMap((t) => (alike(t).length < 2 ? [each(t)] : alike(t)[0] === t ? [`${andList(alike(t).map((x) => name(x.uid)))} heal back up by ${healed(t)}`] : []));
  const said = [...(own ? [becomesOf(e, name, his)] : []), ...(apart ? byName : countedOf(others, own ? " more" : " of them", other))];
  const does = said.length === 0 ? "" : capitalize(andList(said)), gone = e.gone ?? "";
  return does === "" ? gone : gone === "" ? `${does}.` : `${does}, and ${gone.charAt(0).toLowerCase()}${gone.slice(1)}`;
}

// ---- what it costs her ---------------------------------------------------------------------------------------------------------

/**
 * How much of what she takes is the place's own, right behind the number that has it in it: "14, 10 of it in his pot". Regression
 * (2026-12-25, pictures read by two): "He dips you in the pot: you lose 10 health. You take 14" was read as 24.
 */
function ownPart({ after, bill, trick }: Pick<End, "after"> & Partial<Pick<End, "bill" | "trick">>): string {
  const n = (bill?.parts ?? []).reduce((all, p) => all + (p.why === "place" && p.through === true ? p.n : 0), 0), takes = after?.takes ?? 0;
  const marks = bill?.parts.find((p) => p.why === "mark" && p.n > 0);
  if (marks !== undefined && n === 0 && marks.n <= takes) return `, ${marks.n === takes ? "all" : marks.n} of it ${fromMark(marks)}`;
  if (n === 0 || n > takes || (n === takes && trick?.where === undefined)) return "";
  return `, ${n === takes ? "all" : n} of it ${trick?.where ?? TO_PLACE}`;
}
/** What the place takes for it that is neither her health nor counted in coin. */
function asked(m: SpotMark | undefined): readonly string[] {
  const n = Number(m?.n?.replace(/\D/g, "") || 1);
  switch (m?.does) {
    case "short": return [`draw ${n} fewer next turn`];
    case "takes": return ["lose a trick"];
    default: return [];
  }
}

/** What Bail Money does as all her health goes, on a card and on an end of her turn. */
export const bailSays = (coin: number, to: number): string => `Bail Money pays all your coin, ${coin}, and you stand up at ${to}`;

/**
 * What an end costs her now, all of it, in one sentence, from the step: her health, her Grip, a wipe-out, coin, cards, the
 * energy of her next turn, and what its ride leaves of her line. `ends`: that her turn is over with it, where no name over the words says so. `inAll`: another part of it is told before it, and the number is said to be all of it.
 *
 * Regression (2026-12-24, somebody new in the Deep Pool): Decay stood among the things a ride does besides, of which RIDE ON
 * says one, so it was left out wherever the ride did anything else.
 * Regression (2026-12-24, somebody new, five fights with the Two Brothers): LAND said what she takes and not from whom, and
 * who comes back after it is all that fight is about: 12 stood under the words of a landing after which 21 came.
 */
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
export function afterLine(end: Pick<End, "after"> & Partial<Pick<End, "bill" | "gains" | "goesOn" | "trick" | "rides">>, hp: number | null = null, ends = false, inAll = false): string {
  const a = end.after, stays = end.rides?.decays === undefined ? "" : lower(end.rides.decays), decays = stays === "" ? "." : `, and ${stays}`;
  if (a === null) return `${ends ? "You end your turn, and the" : "The"} next moves are hidden, so you can't know what you take${stays === "" ? "." : `, only that ${stays}`}`;
  // Whose blow comes back, and it is hers to take: what kills her before that, or a turn of theirs that hasn't come, leaves it unsaid.
  const back = end.trick?.then, comes = back !== undefined && ends && end.bill?.blows.some((b) => (b.n ?? 0) > 0) === true ? `You end your turn, ${back}, and ` : null;
  // Regression (2026-12-23, a fresh player): the sticker said "−0" of a ride that would have killed her, for what is left after Bail Money has paid.
  if (a.bail !== undefined) return `${comes === null ? "That" : `${comes}that`} takes all your health: ${bailSays(a.coin, a.bail)}${decays}`;
  // An end that takes all her health ends the run, and says so (T7 r2, first-timer 8).
  if (hp !== null && a.takes >= hp && hp > 0) return comes === null ? OVER : `${comes}${OVER.charAt(0).toLowerCase()}${OVER.slice(1)}`;
  const energy = end.bill?.parts.find((p) => p.why === "energy");
  // Regression (played by thumb, 2026-12-25): with all three down on the page it said "you take 15", and nobody was left to take it from.
  const takers = [...(end.bill?.blows.filter((b) => b.n !== 0) ?? []), ...(end.bill?.parts.filter((p) => p.n > 0 && SUM[p.why] !== undefined) ?? [])];
  const theirs = takers.length > 0 && takers.every((t) => "why" in t && t.why === "enters");
  const costs = [
    ...(ends ? ["end your turn"] : []),
    ...(a.takes > 0 ? [`take ${a.takes}${theirs ? ` ${STEPS_IN}` : inAll ? "" : ownPart(end)}`] : end.gains !== undefined ? [`get ${end.gains} health back`] : []),
    // "Lose", not "spend": a daemon's hook takes a Grip too, where she spends none (T7 r6, first-timer 14).
    ...(a.grip > 0 ? [`lose ${a.grip === 1 ? "a Grip" : `${a.grip} Grip`}`] : []),
    ...(a.wipeOut ? ["wipe out"] : []),
    ...(a.coin > 0 ? [`lose ${a.coin} coin`] : []),
    ...asked(end.trick?.mark),
    ...(energy === undefined ? [] : [`have ${energy.n} energy next turn`]),
  ];
  const on = end.goesOn === true;
  if (ends && costs.length === 1) costs.push("take nothing");
  // One with a part told in it is closed by a comma before the next.
  const listed = (of: readonly string[]): string => andList(of.map((x, i) => (x.includes(", ") && i === of.length - 2 ? `${x},` : x)));
  if (comes !== null) return `${comes}you ${listed(costs.slice(1))}${decays}`;
  if (back !== undefined && on && costs.length === 0) return `Your turn goes on, and at the end of it ${back}.`;
  return costs.length === 0 ? (on ? "Your turn goes on." : `You take nothing${decays}`) : `You ${listed(costs)}${on ? ", and your turn goes on" : ""}${decays}`;
}

// ---- the two controls ----------------------------------------------------------------------------------------------------------

const both = (...said: readonly string[]): string => said.filter((s) => s !== "").join(" ");
/** A sentence with more told in it, not after it: an end is told in two. */
const andSo = (said: string, more: string): string => (said === "" || more === "" ? said + more : `${said.replace(/\.$/, "")}, ${more}`);
/** One told in the end's own sentence after another: "Suet falls, and the line goes back on top of your draw pile." */
const andThen = (said: string, more: string | undefined): string => (more === undefined ? said : said === "" ? more : andSo(said, `and ${more.replace(/^(The|It|Whoever|What|What's) /, (w) => w.toLowerCase())}`));
/** What an end that takes all her health says: the number is on the end itself. */
const OVER = "That takes all your health: the run is over.";
/** What an end costs her where whoever is next steps in beside the one it leaves (`End.beside`), in one sentence with that: "One is left: the next steps in and hits you for 15, and in all you take 4." */
function withBeside(beside: string | undefined, said: string): string {
  if (beside === undefined) return said;
  if (said === OVER) return andSo(beside, "and the run is over.");
  const after = said.replace(` ${STEPS_IN}`, "");
  const on = after.startsWith("You take nothing") ? "but" : after.startsWith("You ") ? "and in all" : "and";
  return andSo(beside, `${on} ${after.charAt(0).toLowerCase()}${after.slice(1)}`);
}
/** That a card of hers lands again on whoever hits her, and that what they are left with has that in it. Regression (played by mouse, 2026-12-28): 140 of 177 showed the Magnet felled, by Kick Out in his own turn, and nothing said so. */
const answersLine = ({ answered }: Pick<End, "answered">): string => (answered === undefined ? "" : `${answered} landing on whoever hits you is counted in.`);
/** Who comes besides those who fall: whoever the place lets up as an end of it is empty, and whoever the ones left call up in their turn. Regression (played in the wiki, 2026-12-28): "Crawler falls and 2 more fall", and five stood there afterwards. */
function comeLine({ trick, called }: Pick<End, "trick" | "called">): string {
  const up = trick?.mark?.does === "comes" ? trick.says : "", names = [...new Set(called ?? [])], n = called?.length ?? 0;
  return both(up, n === 0 ? "" : names.length > 1 ? `Those left call up ${numberWord(n)} more.` : `Those left call up ${n === 1 ? `another ${names[0]}` : `${numberWord(n)} more ${names[0]}s`}.`);
}
/** What a landing says: what it does to them and for her cards, what Her Highness makes of her Block, and what it costs her, her turn first unless that goes on or the fight is won by it. `his`: the health of the one it is on, null on the place's thing. */
export const landLine = (e: End, name: Names, his: number | null, hp: number | null): string => {
  // Who goes as the last boss comes out is in that one's own sentence.
  const stay = e.comesOut === undefined ? e.took : e.took.filter((t) => t.goes !== true), on = e.comesOut !== undefined && !stay.some((t) => t.uid === e.foe) ? null : e.foe;
  // All of it goes into his belly: that is what it does to him.
  const swallowed = e.his !== undefined && e.foe !== null && !e.took.some((t) => t.uid === e.foe);
  const does = [e.comesOut, e.besides, e.door?.says, e.fixes?.says, e.pile].reduce(andThen, both(swallowed ? doesLine({ ...e, foe: null, took: stay }, name, his) : doesLine({ ...e, foe: on, took: stay }, name, his), e.his ?? ""));
  const { collects: c } = e, block = c === undefined ? "" : takesBlockWords(e.brings ? "It" : capitalize(name(c.by)), c);
  const steps = e.beside ?? stepsIn(e, hp);
  const after = withBeside(steps, afterLine(e, hp, e.goesOn !== true && !e.wins && steps === undefined, steps !== undefined)), last = hp !== null && e.after !== null && e.after.takes >= hp;
  return both(does, answersLine(e), comeLine(e), e.lost?.says ?? "", markLine(e), block, last ? after : andSo(after, comesLine(e)));
};
/** The hit of whoever steps into the room a landing clears, where what it costs her doesn't say it: her Block takes all of it, or more than that hit is in the number. */
const stepsIn = (e: End, hp: number | null): string | undefined => {
  const hit = afterLine(e, hp).includes(STEPS_IN) ? undefined : e.bill?.parts.find((p) => p.why === "enters" && p.n > 0);
  return hit === undefined ? undefined : `Who steps in hits you for ${hit.n}.`;
};
/** What whoever it lets in does as they come, where it comes to anything and the landing's strip has no picture of it. */
const comesLine = ({ arrives, trick }: End): string => (arrives === undefined || arrives.says === "" || trick?.says === arrives.says ? "" : `and ${arrives.says.replace(/^Who /, "whoever ").replace(/^(Each|Those) /, (w) => w.toLowerCase())}`);
/** What a ride says: what it does to them or, where it does nothing, the first thing it does besides (the line's own words); who steps in beside the one who is left; and what it costs her. */
export function rideLine(e: Pick<End, "after" | "bill" | "rides" | "took" | "gone"> & Partial<Pick<End, "gains" | "trick" | "beside">>, name: Names, hp: number | null): string {
  const does = doesLine({ ...e, foe: null }, name, null);
  // What becomes of her line is said whatever else the ride does: no number of health holds it (Crumple Zone).
  const line = e.rides?.onLine ?? "";
  return both(does || (e.after === null || line !== "" ? "" : (e.rides?.more.find((x) => x !== e.beside && !(x === e.trick?.says && e.trick.where !== undefined)) ?? "")), line, markLine(e), withBeside(e.beside, afterLine(e, hp)));
}

/** What the axe or the whip takes, after its number. */
const fromMark = (p: BillPart): string => `from ${(p.name ?? "the mark").replace(/^The /, "the ")}`;
/** What the mark over this fight makes of an end where it takes no health (`BillPart.mark`); whom the flies get up is said of each of them. */
const markLine = (e: Partial<Pick<End, "bill">>): string => e.bill?.parts.find((p) => p.why === "mark" && p.n === 0 && p.mark !== "grind")?.says?.replace(/^He keeps/, "The long hand keeps") ?? "";
const STEPS_IN = "from whoever steps in next", TO_PLACE = "to this place";
/** What each cause is in the sum: after its number. */
const SUM: { readonly [K in BillPart["why"]]?: (p: BillPart, e: Partial<Pick<End, "trick">>) => string } = {
  closes: ({ by }) => `as ${by ?? closes(null)}`, falls: () => "for the wipe-out", hangs: () => "that was hanging over you", place: (_, e) => e.trick?.where ?? TO_PLACE, mark: fromMark, strikes: () => "hit back at once", enters: () => STEPS_IN, asks: (p) => `to ${p.name ?? "one of them"}`,
};
/** What the number on the splash is made of, in one sentence that adds up to it; null where nothing takes anything. Where a move of theirs is hidden, what is known of it. */
export function sumLine(e: Pick<End, "after" | "bill"> & Partial<Pick<End, "trick">>, block: number): string | null {
  const b = e.bill, hits = b.blows.reduce((n, x) => n + (x.n ?? 0), 0);
  if (e.after?.bail !== undefined) return null;
  const takes = [...(hits > 0 ? [`${hits} in hits`] : []), ...b.parts.flatMap((p) => (p.n > 0 && SUM[p.why] !== undefined ? [`${p.n} ${SUM[p.why]!(p, e)}`] : []))];
  if (e.after === null) return takes.length === 0 ? null : `${capitalize(andList(takes))}, and whatever the hidden moves do.`;
  const stopped = Math.min(metByBlock(b), stands(b, block)), back = b.parts.filter((p) => p.why === "mends").reduce((n, p) => n + p.n, 0);
  const less = [...(stopped > 0 ? [`the ${stopped} your Block takes`] : []), ...(spared(b) > 0 ? [`the ${spared(b)} your line takes`] : []), ...(back > 0 ? [`the ${back} you get back`] : [])];
  if (takes.length === 0) return back > 0 ? `You get ${back} back.` : null;
  if (takes.length === 1 && less.length === 0) return `All of it${takes[0]!.replace(/^\d+/, "")}.`;
  return `${andList(takes)}${less.length === 0 ? "" : `, less ${andList(less)}`}.`;
}
/** The same in a sentence that names the number, where it has more than one part: on a phone what is told of RIDE ON lies over her feet, where the fall's own number stands (ride-sum.tsx). */
export function countedLine(e: Pick<End, "after" | "bill"> & Partial<Pick<End, "trick">>, block: number): string {
  const sum = e.after === null || e.after.takes === 0 ? null : sumLine(e, block);
  return sum === null || sum.startsWith("All of it") ? "" : ` The ${Math.max(e.after!.takes, comesTo(e.bill, block))} is ${sum}`;
}
/** What stands over the sum: the number on the splash, all of it where that is more than she has (costs.ts `comesOf`). */
export const sumTitle = (e: Pick<End, "after" | "bill" | "gains" | "own">, block: number): string => (e.gains !== undefined ? `You get ${e.gains} back` : e.after === null ? `You take ${e.own ?? 0} or more` : e.after.takes === 0 ? "You take nothing" : `You take ${Math.max(e.after.takes, comesTo(e.bill, block))}`);

/**
 * What a foe's words say of his bar where RIDE ON has scraped it: LAND's strip under a bar says whose it is, and that end is
 * across the page. Regression (2026-12-24, somebody new, by thumb): with nothing on the line a bar went from 20 to 15, and he
 * read it as the 5 that foe would heal.
 */
export const barLine = (left: Left | null): string => (left?.rides !== true || (left.leaves >= left.hp && !left.falls) ? "" : left.falls ? " Riding on puts this one out of the fight." : ` Riding on leaves ${left.leaves} of it.`);
