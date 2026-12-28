// What an end of the turn does, in sentences (turn-end.ts works it out): for the hover of the page's ends (client/cage.tsx)
// and for the text game (tells.ts).

import { TROPHIES } from "../../content/relics.ts";
import { MONEY } from "./pay-words.ts";
import type { TurnEnd } from "./turn-end.ts";
import type { CageView, SignWords } from "./words.ts";
import { nameList, numberWord, takesHome } from "./words.ts";

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const bars = (n: number): string => (n === 1 ? "bar" : "bars");

/**
 * What a burst does to the `n` things in the cage, as a clause: "the cage bursts, and both get out". How they get out, and
 * how hard they hit then, is the word's own to say (wiki/terms.ts `burst`), a pointer away; it stood in each of these
 * too until 2026-12-23. What the bars take of the hits after it is `breaksLine`'s. `waned`: what is said of one that gets
 * out with less each time (words.ts `wanedSaid`).
 */
export function burstClause(n: number, waned: string | null = null): string {
  const one = n === 1;
  const who = one ? "it gets" : n === 2 ? "both get" : `all ${numberWord(n)} get`;
  return `the cage bursts, and ${who} out${waned === null ? "" : one ? ` ${waned}` : `, ${waned}`}`;
}

/** What stays in the cage does as the bars give (SCP-2317, 2026-12-24), as a clause: the bars it breaks, what is left of its push, and the chain it tears off. */
export function comesThrough(x: NonNullable<TurnEnd["stays"]>): string {
  const does = [...(x.breaks === 0 ? [] : [`breaks ${x.breaks} ${bars(x.breaks)}`]), ...(x.hits === 0 ? [] : [`hits you for ${x.hits}`]), ...(x.loosens ? ["tears off one more chain"] : [])];
  return `${x.name} ${nameList(does)}`;
}

const barsStay = (n: number): string => `${n} ${n === 1 ? "bar stays" : "bars stay"} up`;

/**
 * What a burst's things break getting out, before the things' turn, as the press would play it (A4 r3; LN704, LN717,
 * LN719: the preview shows the bars that will break and equals the fight): each hit of a thing that got out breaks a
 * bar for each point first, and the bars past its hits stay up. "Its hits break 6 bars first, and 2 bars stay up." While he hides in the cage every hit
 * on him does the same, whatever the end does (2026-12-24); else empty for an end that is not a burst.
 */
export function breaksLine(o: Pick<TurnEnd, "does" | "out" | "sits" | "hits" | "barsLeft">): string {
  const n = o.hits.bars;
  if (o.does !== "burst") return n === 0 ? "" : `The hits on you break ${o.barsLeft > 0 ? `${n} ${bars(n)} first, and ${barsStay(o.barsLeft)}` : "every bar first"}.`;
  const one = o.out.length + (o.sits?.gone === undefined ? 0 : 1) === 1;
  if (n === 0) return o.barsLeft > 0 ? `${one ? "It makes" : "They make"} no hit on the way out, so the ${barsStay(o.barsLeft)}.` : "";
  return o.barsLeft > 0 ? `${one ? "Its" : "Their"} hits break ${n} ${bars(n)} first, and ${barsStay(o.barsLeft)}.` : `${one ? "Its" : "Their"} hits break every bar first.`;
}

/** A held door's price in words, his Hype before his health: "3 Hype", "3 Hype and 4 health". */
export const priceSaid = (hype: number, health: number): string => [...(hype > 0 ? [`${hype} Hype`] : []), ...(health > 0 || hype === 0 ? [`${health} health`] : [])].join(" and ");

/** What an end that takes his last health says (`TurnEnd.endsRun`), as round 7's build said it. */
export const RUN_ENDS = "That takes all your health, and the run ends.";

/** What the Doorman's own door then does to him, as the last clause of the hits (`TurnEnd.doors`; 2026-12-22): nothing where it does not swing. */
const doorBackSays = (d: TurnEnd["doors"]): string =>
  d === null || d.swings === 0 ? "" : !d.shuts ? `, so the Doorman's door gives him ${d.swings} Fright` : `, so the Doorman's door shuts on him${d.back ? " and he comes back changed" : " for good"}`;

/** Who takes what of the hits: the bars first, and Block what is left of them. Each share is said, since the page's one number is what is left after both (`TurnEnd.costs`; LN704, LN719; 2026-12-22). */
function splitSaid(h: TurnEnd["hits"]): string {
  const block = h.total - h.bars - h.afterBlock;
  const shares = [h.bars > 0 ? `the bars take ${h.bars}` : null, block > 0 ? `your Block takes ${block}` : null].filter((x) => x !== null);
  if (shares.length === 0) return "";
  if (h.afterBlock > 0) return `: ${shares.join(", ")}, and ${h.afterBlock} reaches you`;
  return shares.length === 2 ? `: ${shares[0]}, and your Block stops the rest` : h.bars > 0 ? ": the bars take all of it" : ", and your Block stops all of it";
}

/**
 * The hits after an end, in a sentence that opens with `lead`. "When the turn ends. Then the things hit you for 15." read
 * cold as nobody's words (round 1's fixer, 2026-12-11).
 */
function hitsLine(h: TurnEnd["hits"], lead = "Then they", endsRun = false, doors: TurnEnd["doors"] = null): string {
  const hidden = h.unknown === 0 ? "" : ` ${h.unknown === 1 ? "One of them hides its move" : `${cap(numberWord(h.unknown))} of them hide their moves`}, so it may be more.`;
  const end = endsRun ? ` ${RUN_ENDS}` : "";
  const back = doorBackSays(doors);
  if (h.total === 0) return `${lead} make their moves${back}.${hidden}${end}`;
  return `${lead} ${lead === "It" ? "hits" : "hit"} you for ${h.total}${splitSaid(h)}${back}.${hidden}${end}`;
}

/**
 * What the cell a door shuts takes of the bars, and why, as the module's own turn end on a copy splits them
 * (`TurnEnd.barsLeft`, `cellBars`): every bar; only those it needs (Scaffolding), when it leaves every
 * bar it did not need; none under No Bar Wasted where it needs them all, said as their number; or half of those it did not need under The Perfect Lock (`padlock`, the view's; A3 r1: every door, no first). Then
 * any that go up as the door shuts (Folding Fence, Scaffolding past the first). Regression (A3 r2, the verifier): the
 * reason was read from the Padlock alone, so with another card that left the bars it named the Padlock for every one, and it
 * said the cell took only what it needed of bars Folding Fence put up.
 */
export function cellBarsLine(o: Pick<TurnEnd, "barsLeft" | "cellBars">, padlock = false, it: "cell" | "door" = "cell"): string {
  const { spare, kept, taken } = o.cellBars;
  const cell =
    kept <= 0
      ? `The ${it} takes every bar`
      : kept > spare
        ? taken === 0
          ? `The ${it} takes no bar`
          : `The ${it} takes only ${taken} ${bars(taken)}`
        : kept === spare
          ? `The ${it} takes only the bars it needs`
          : padlock
            ? `${TROPHIES.padlock.name} leaves half the bars the ${it} did not need`
            : `The ${it} leaves ${kept} of the ${spare} bars it did not need`;
  if (o.barsLeft <= 0) return `${cell}, and a new cage stands empty.`;
  const up = o.barsLeft - kept;
  const more = up > 0 ? `, and ${up} ${up === 1 ? "bar goes" : "bars go"} up as the door shuts` : "";
  return `${cell}${more}, so ${o.barsLeft} ${o.barsLeft === 1 ? "bar stays" : "bars stay"} up, and a new cage stands empty.`;
}

/** What a door that shuts does to the Doorman past his being shut in, with a space before it; nothing where it does nothing more. */
function doormanSays(o: Partial<Pick<TurnEnd, "doors">>): string {
  const d = o.doors ?? null;
  if (d === null) return "";
  const ones = d.gives - d.swings;
  return `${d.back && !d.shuts ? " The Doorman unlocks the cell and comes back changed." : ""}${ones > 0 ? ` That gives the Doorman ${ones} Fright.` : ""}`;
}

/**
 * What a door that shuts does: on whom, and what it takes of the bars. One that everything in the cage gets out of
 * (mechanics/cage/foes `slips`) shuts on nobody, and there is no cell. Regression (a fresh player, 2026-12-22): "The door
 * shuts on zero: one cell, out of the fight" stood on a door that kept nobody in.
 */
export function shutSays(o: Pick<TurnEnd, "caught" | "clears" | "barsLeft" | "cellBars"> & Partial<Pick<TurnEnd, "doors">>, padlock = false): SignWords {
  if (o.clears) return { title: "The last of them", line: "The door shuts on the last of them, and the fight is won." };
  if (o.caught.length === 0) return { title: "The door shuts on nobody", line: `Everything in the cage gets out again. ${cellBarsLine(o, padlock, "door")}` };
  // The Doorman's first form unlocks the cell it is shut in, and what his second let in frightens him as it is shut in (2026-12-22).
  const doorman = doormanSays(o).trim();
  return { title: `The door shuts on ${numberWord(o.caught.length)}`, line: `${doorman === "" ? "One cell, out of the fight." : doorman} ${cellBarsLine(o, padlock)}` };
}

/** That whoever stood in the dark comes in as this door shuts on the last one here. */
export const bringsSaid = (names: readonly string[]): string => `That's everything here, so ${names.length === 1 ? `${names[0]} comes` : `${numberWord(names.length)} more come`} in.`;

const healthList = (ns: readonly number[]): string => (ns.length === 1 ? `${ns[0]} health` : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]} health`);

/** What an end does to the dares it judges, in sentences: each won and its pay, each lost and its forfeit, each owed. */
export function dareSaid(d: TurnEnd["dare"]): string[] {
  const out: string[] = [];
  const many = (n: number): string => (n === 1 ? "the dare" : `${numberWord(n)} dares`);
  if (d.won.length > 0) out.push(`You win ${many(d.won.length)}: ${d.won.join(" and ")} ${MONEY}.`);
  if (d.lost.length > 0) out.push(`You lose ${many(d.lost.length)}: ${d.lost.length === 1 ? "its forfeit is" : "their forfeits are"} ${healthList(d.lost)}, at the start of your next turn.`);
  if (d.owed.length > 0) out.push(`You lose ${many(d.owed.length)}: ${d.owed.length === 1 ? "its forfeit is" : "their forfeits are"} ${healthList(d.owed)}, owed at your next fight.`);
  return out;
}

/**
 * What it all comes to where a part of it is owed at his next fight, or a trophy heals some of it: the one number under the control (`TurnEnd.costs`).
 * Regressions (players, 2026-12-28): "-15 HEALTH" stood under HOLD DOOR, whose words said that he loses 10, heals 2 and owes 7, and no 15; and
 * "-25 HEALTH" where they said that he loses 26.
 */
const inAllSaid = (o: TurnEnd): readonly string[] => ((o.later !== undefined && o.costs !== o.later) || (o.heals !== undefined && o.costs > 0 && !mayBeMore(o)) ? [`That is ${o.costs} health in all.`] : []);

/** What a burst does, in sentences: who gets out, and what comes through the bars and stays. */
export const burstSaid = (o: Pick<TurnEnd, "out" | "stays" | "sits">, waned: string | null = null): string[] => [...(o.out.length === 0 ? [] : [`${cap(burstClause(o.out.length, waned))}.`]), ...(o.sits?.gone === undefined ? [] : [`${o.out.length === 0 ? "The cage bursts. " : ""}${o.sits.name} gets out${o.sits.gone === "last" ? "" : ", and the next one you shut in takes its place"}.`]), ...(o.stays === undefined ? [] : [`${comesThrough(o.stays)}.`])];

/** The hits after an end, with what comes through the bars among them, so no number is said twice; "" once the door that ends it has shut. */
export function hitsSaid(o: TurnEnd, lead: string): string {
  if (o.stays === undefined || (o.does === "shut" && o.caught.length === 0) || o.does === "holds" || o.does === "open") return hitsLine(o.hits, lead, o.endsRun, o.doors);
  if (o.does === "shut") return "";
  return hitsLine(o.hits, o.hits.total === o.stays.breaks + o.stays.hits ? "It" : "With it, they", o.endsRun, o.doors);
}

/** The same burst with its hits left to `hitsSaid`. */
export const andHits = (o: TurnEnd): TurnEnd => (o.stays === undefined ? o : { ...o, stays: { ...o.stays, hits: 0 } });

/** What an end does with only what stays in the cage in there, kept in by the bars or by him. */
export function heldIn(o: Pick<TurnEnd, "stays" | "barsLeft">): string {
  const { name, breaks } = o.stays!;
  return `${name} stays in${breaks === 0 ? "" : ` and breaks ${o.barsLeft === 0 ? "every bar" : `${breaks} ${bars(breaks)}`}`}.${o.barsLeft === 0 ? "" : ` ${cap(barsStay(o.barsLeft))}.`}`;
}

/** The trophy held that changes what a door does, as the cage's view says them (`CageView`). */
export type DoorTrophies = Pick<CageView, "padlock"> & { /** What a burst leaves one that gets out with less each time (words.ts `wanedSaid`). */ readonly waned?: string | null };

const NO_DOOR_TROPHIES: DoorTrophies = { padlock: false };

/** Who moves once the door has done its work: those it shut in make no more moves (2026-12-23: "The door shuts on two. Then they make their moves."). */
export const thenWho = (o: Pick<TurnEnd, "does" | "caught" | "stuns">): string => ((o.does === "shut" && o.caught.length > 0) || o.does === "open" || o.stuns === true ? "Then the rest" : "Then they");

/** What Foot in the Door does at an end, and Stampede at a burst, as asked, 2026-12-24. */
export const STAYS_OPEN = "The door stays open.";

export const WAITS_THERE = "What is in the cage waits there for next turn.";

export const tramplesSaid = (n: number): string => `The burst frightens everything ${n}, up to 1 short of breaking, and what got out makes no move.`;

/** What Baby Monitor does as the door shuts at a turn's end (2026-12-28): a thing runs in on a card alone, so none does now. */
export const givesSaid = (n: number): string => `The door frightens everything loose ${n}, up to 1 short of breaking.`;

/** What Beast Mode does at one (2026-12-25). */
const STUNNED = "What got out is stunned and makes no move.";

/** A move that hits after this end is hidden from him, so it may take more than it says. */
export const mayBeMore = (o: Pick<TurnEnd, "clears" | "hits">): boolean => o.hits.unknown > 0 && !o.clears;

/** Whether an end says a price in health: it takes some, or a hidden move may. */
export const pricedEnd = (o: TurnEnd): boolean => o.costs > 0 || mayBeMore(o);

export const walksFree = (o: TurnEnd): boolean => o.oneHand?.walks === true && !pricedEnd(o);

/** Who rams him as the door shuts (`TurnEnd.rams`), and with nobody else hitting (`alone`) what of it reaches him. */
const ramSaid = (rams: NonNullable<TurnEnd["rams"]>, hits: TurnEnd["hits"], alone: boolean): string => `${nameList(rams.who)} ${rams.who.length === 1 ? "rams" : "ram"} you for ${rams.n} as the door shuts${alone ? splitSaid(hits) : ""}.`;

/**
 * What hits him once the door has done its work, in sentences: who rams him for it, and then the rest, who open with `lead`. The ram is in the
 * one sum of the hits (`TurnEnd.hits`): "Then the rest hit you for 19. He rams you for 5." reads as five more.
 */
export function hitsAfter(o: TurnEnd, lead: string): string[] {
  if (o.rams === undefined) return [hitsSaid(o, lead)];
  const alone = o.hits.total === o.rams.n, ram = ramSaid(o.rams, o.hits, alone);
  if (!alone) return [ram, hitsSaid(o, "With that, the rest")];
  if (o.endsRun) return [ram, RUN_ENDS];
  return o.hits.unknown === 0 && doorBackSays(o.doors) === "" ? [ram] : [ram, hitsSaid({ ...o, hits: { ...o.hits, total: 0, bars: 0, afterBlock: 0 } }, lead)];
}

/** What a door that shuts brings with it, each sentence with a space before it: the Doorman's cell, who gets out again, and the bars that are left. */
const asItShuts = (o: TurnEnd, held: DoorTrophies): string =>
  `${doormanSays(o)}${o.gives === undefined ? "" : ` ${givesSaid(o.gives)}`}${o.caught.length === 0 ? " Everything in the cage gets out again." : ""}${o.barsLeft > 0 ? ` ${cellBarsLine(o, held.padlock, o.caught.length === 0 ? "door" : "cell")}` : ""}${o.stays !== undefined && o.caught.length > 0 ? ` ${o.stays.name} goes back behind his door.` : ""}`;

/**
 * What holding the door takes from him, and what the door then heals: the number under its control is both together (`TurnEnd.costs`).
 * Regression (a player, 2026-12-28): "-2 HEALTH" stood under HOLD DOOR, whose words said that he loses 4, and Catch and Release healed 2.
 */
const heldPrice = (o: TurnEnd): string => `You lose ${priceSaid(o.hype.pays, o.takes)}${o.heals === undefined ? "" : `, heal ${o.heals}`}`;
/** What the door heals, where no price is said beside it. */
const healSaid = (o: Pick<TurnEnd, "heals">): readonly string[] => (o.heals === undefined ? [] : [`You heal ${o.heals}.`]);

const walksSaid = (o: TurnEnd): string => `Nobody is awake and your cage is empty${walksFree(o) ? ", so walking on costs nothing" : ""}.`;
const homeSaid = ({ pays }: NonNullable<TurnEnd["oneHand"]>): string => (pays.length === 0 ? "" : `You take home ${nameList(pays.map(takesHome))}.`);

/**
 * What an end does, in sentences, for its control's hover: the door, its price, who it shuts in or lets out, the hits
 * after it and the dares it judges. `held`: The Perfect Lock (a door leaves half the bars it did not need), as
 * the view has it. `noHold`: why the door is not his to hold (`heldOffLine`), said last on a press.
 */
export function endLine(o: TurnEnd, held: DoorTrophies = NO_DOOR_TROPHIES, noHold: string | null = null): string {
  if (o.oneHand !== undefined) return roomEndLine(o, held, noHold);
  const out: string[] = [];
  if (o.does === "none" && o.sits !== undefined) out.push(o.payload === "hold" ? `You lose ${priceSaid(o.hype.pays, o.takes)}, and ${o.sits.name} stays in.` : `${o.sits.name} stays in${o.barsLeft > 0 && o.hits.bars === 0 ? ", and the bars stay up" : ""}.`);
  else if (o.does === "none") out.push(...(o.barsLeft > 0 && o.hits.bars === 0 ? ["Nothing is in your cage, so its bars stay up."] : []));
  else if (o.does === "open") out.push(STAYS_OPEN, WAITS_THERE, ...(o.stays === undefined ? [] : [heldIn(o)]));
  else if (o.does === "holds") out.push(o.payload === "hold" ? `You lose ${priceSaid(o.hype.pays, o.takes)}, and ${heldIn(o)}` : heldIn(o));
  else if (o.does === "shut") {
    const { title, line } = shutSays(o, held.padlock);
    const shuts = o.clears ? line : `${title}.${o.brings === undefined ? "" : ` ${cellBarsLine(o, held.padlock)} ${bringsSaid(o.brings)}`}${asItShuts(o.brings === undefined ? o : { ...o, barsLeft: 0 }, held)}`;
    out.push(o.payload === "hold" ? `${heldPrice(o)}, ${o.footOut === true ? "your foot comes out, " : ""}and ${shuts.charAt(0).toLowerCase()}${shuts.slice(1)}` : shuts, ...(o.payload === "hold" ? [] : healSaid(o)));
    if (o.sits?.down === true) out.push(`${o.sits.name} stays in your cage.`);
  } else {
    out.push(...burstSaid(andHits(o), held.waned), ...(o.tramples !== undefined ? [tramplesSaid(o.tramples)] : o.stuns === true ? [STUNNED] : []));
  }
  // The bars that break are in the hits' own split, and under the control with their own words (`DoorUnder`).
  if (o.does === "burst" && o.stays === undefined && o.hits.bars === 0 && breaksLine(o) !== "") out.push(breaksLine(o));
  if (!o.clears) out.push(...(o.still !== true ? hitsAfter(o, out.length === 0 ? "They" : thenWho(o)) : out.length === 0 ? ["Nobody makes a move."] : []));
  out.push(...dareSaid(o.dare), ...inAllSaid(o));
  if (o.payload === "press" && noHold !== null) out.push(noHold);
  return out.filter((x) => x !== "").join(" ");
}

/** The same in a room one hand long: that the room is then over, what the door does, what he takes home and who still hits (as asked, 2026-12-24). */
function roomEndLine(o: TurnEnd, held: DoorTrophies, noHold: string | null): string {
  const door = o.oneHand!.walks ? walksSaid(o) : o.does === "shut" ? `${o.payload === "hold" ? `${heldPrice(o)}, and the` : "The"} door shuts on ${o.caught.length === 0 ? "nobody" : numberWord(o.caught.length)}.` : o.does === "burst" ? burstSaid(o, held.waned).join(" ") : o.does === "open" ? STAYS_OPEN : "Nothing is in your cage.";
  return [
    "You get one hand here, so this ends the room.",
    door,
    ...(o.payload === "hold" ? [] : healSaid(o)),
    homeSaid(o.oneHand!),
    ...(walksFree(o) || (o.hits.total === 0 && o.hits.unknown === 0) ? [] : hitsAfter(o, o.does === "none" ? "They" : thenWho(o))),
    ...dareSaid(o.dare),
    ...inAllSaid(o),
    o.payload === "press" && noHold !== null ? noHold : "",
  ].filter((x) => x !== "").join(" ");
}

/**
 * What an end does past its door, for the text game, whose own line says the door and its price (words.ts `cageNarrate`):
 * the bars that are left, what he takes home and the hits. "" where the door is all there is to say. The dares it judges say it
 * themselves (mechanics/dare `END_SAID`), and the hits of a plain end the chassis does ("Incoming: 12, 1 after Block").
 */
export function pastTheDoor(o: TurnEnd, held: DoorTrophies): string {
  const plain = o.payload === "press" && o.hits.bars === 0 && (o.doors?.swings ?? 0) === 0;
  const quiet = o.clears || o.still === true || ((o.hits.total === 0 || plain) && o.hits.unknown === 0 && !o.endsRun);
  const hits = (quiet ? (o.rams === undefined ? [] : [ramSaid(o.rams, o.hits, false)]) : hitsAfter(o, o.does === "none" ? "They" : thenWho(o))).join(" ");
  if (o.oneHand !== undefined) return [o.oneHand.walks ? walksSaid(o) : "", ...healSaid(o), homeSaid(o.oneHand), hits].filter((x) => x !== "").join(" ");
  const door =
    o.does === "shut"
      ? [o.clears ? shutSays(o).line : asItShuts(o, held).trim(), ...healSaid(o)]
      : o.does === "burst"
        ? [o.stays === undefined ? breaksLine(o) : "", o.tramples !== undefined ? tramplesSaid(o.tramples) : o.stuns === true ? STUNNED : ""]
        : [o.stays !== undefined && o.stays.breaks > 0 && o.barsLeft > 0 ? `${barsStay(o.barsLeft)}.` : "", breaksLine(o)];
  return [...door, hits].filter((x) => x !== "").join(" ");
}
