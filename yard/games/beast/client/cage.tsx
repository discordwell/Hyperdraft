// The cage's parts on the fight page (the T7 unit "cage", round 10, 2026-12-15; synthesis 2.1 to 2.9 and 9; asks
// T3-cage-screen (1) to (5), T3-noise-count (1) and (3), T4-cage-marks, T5-chalk-shown). fight.tsx places each at the
// layout's rects (shape.tsx `Layout`):
//
// - `CagePlate`, on the open cage: its bars over the push in it, "6 / 7", all turn; a short cage marked in the Site's
//   hazard yellow with the `short` glyph, never red (the packet: nothing on a fight's frame is red);
// - `ThingLine`, the plate under each thing, drawn as the kept style drew it (a pill under the figure; LN185 (1)): its
//   nerve bar that Fright fills and that runs past its end for panic, its push by its class mark, its Cornered chip
//   with the times it got out, its marks (Jumpy, a prize, Hiding) and statuses as chips, and the pick mark of Last One
//   In or A Hundred Days while such a card is held;
// - `Ends`, the ends of the turn the pack offers: the next-video disc that presses, and while the cage is short a second
//   control that holds the door, each with its price and what follows it under it;
// - `CageCounts`, the counts a card brings: Hype, the turn's Loud, the Stick of Chalk's Fright, the cards still at work;
// - `DareChips`, the open dares and the forfeits due.
//
// Numbers and glyphs at rest, every sentence behind a hover (L74). Each count's hover says what raises it and what it
// does for him in the cage module's own sentence (its `CountDef.says`, turned to "you"), so the screen says what the
// module declares and nothing of its own (LN172, LN174). Round 1's pen parts (pen.tsx at d6710594b) gave the shapes of
// `Count`, `Ghost`, the nerve bar and the hits after the press; the pot, the days on the door and the door's switch went
// with the pen. Colours are the skin's tokens: his chalk for what he has done, the Site's hazard yellow (`--hot`) for a
// warning, nowhere large.

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { eaten, givesBack } from "../mechanics/cage/foes/lizard.ts";
import { barRules } from "./bar-rules.ts";
import { foePage, signThing, thingPage } from "./wiki.tsx";
import type { DoorsDo } from "../mechanics/cage/gate.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { TurnEnds } from "../../../packages/shell/src/ui/hand/TurnEnds.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { FigureId, PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { BLOCK_TIP } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { Fill } from "../../../packages/shell/src/ui/plate/Fill.tsx";
import { BlockShield } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useAlong, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TIP_OVER, TIP_PRESS_MS, TIP_SLOP, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { andList } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { BAG, COUNTED, CORNERED, STARSTRUCK } from "../content/keys.ts";
import { TROPHIES } from "../content/relics.ts";
import { KINDS } from "../mechanics/cage/cards.ts";
import { cageCounts } from "../mechanics/cage/counts.ts";
import type { CageCountId } from "../mechanics/cage/counts.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { ENTER_TIP, MARKS, cageLine, harder, nameList, nextSaid, numberWord, storedSaid, takesHome, wanedSaid } from "../mechanics/cage/words.ts";
import { headWord } from "../mechanics/dare/index.ts";
import { CLEAN_DOOR } from "../mechanics/dare/clean.ts";
import { EMPTY_DOOR } from "../mechanics/dare/empty.ts";
import { CAGE } from "../mechanics/types.ts";
import { SinksUnder } from "./behind.tsx";
import { chainedIn } from "./chained.tsx";
import { NO_WIN, NoWinMark, handNoWin, noWinOf } from "./dare-no-win.tsx";
import type { NoWin } from "./dare-no-win.tsx";
import { DiscFace } from "./dress.tsx";
import { glyphs } from "./glyphs.tsx";
import { LOUD_FS, widthOf } from "./letters.ts";
import { CHALK, HOLDS, PALETTE, READ, useLarger, useRead } from "./skin.tsx";
import { holdReads } from "./phone/press.ts";
import { ENDS, ENDS_UNDER, PILL_H, UNDER_ROOM, countedWhy, encounterOf, endDisc, endTurnColumn, statusLine } from "./table.tsx";
import { FORFEIT } from "./beats.tsx";
import { filled, rising, useRises, useMoves, useStanding } from "./door.tsx";
import type { BeastObs, CageCountsProps, CagePlateProps, CageThing, CageTurn, CageView, DoorForecast, CardPick, DareChipsProps, DareView, EndOffer, EndsProps, FamilyMark, FoeSign, Free, GlyphName, PlayPreview, SignMark, ThingAfter, ThingLineProps, DareTold } from "./shape.tsx";
import { PLATE_FOOT, PLATE_SIDE, SCREWED, SCREW_SIDE, Screws, enamel } from "./enamel.tsx";
import { GLASS, MAIN_FACE, MAIN_KEY } from "./keys.ts";
import { HomeSign } from "./one-hand.tsx";
import { useAwaited } from "./quiet.ts";
import type { Awaited } from "./quiet.ts";
import { barsDrawn, besides, CONTROL, FAMILY_GLYPH, HERO, MARK_GLYPH, SIGN_GLYPH, VALUE, WHERE, isMade, pastGoes, plateMarks, thingFigure } from "./shape.tsx";
import { asksText, signText } from "../mechanics/cage/foes/words.ts";
import { SEAT } from "./shares.ts";
import { asWho, tipOf } from "./who.ts";
import type { PlateSign, PlateUp } from "./plate-signs.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { firstSentence, foldSigns, plateUp, rowsOf } from "./plate-signs.ts";

// ---- words ---------------------------------------------------------------------------------------------------------------

/** The run's money in the game's words (content `words.money`, LN124). */
const MONEY = game.words?.money ?? "prize money";

/**
 * A count's sentence as the module declares it (core `CountDef.says`, synthesis 2.9's "what raises it, and what it does
 * for me"), said to the player: "My scares and my noise raise it" is "Your scares and your noise raise it".
 */
export function yours(says: string): string {
  return says
    .replace(/\bMy\b/g, "Your")
    .replace(/\bmy\b/g, "your")
    .replace(/\bI\b/g, "you")
    .replace(/\bme\b/g, "you");
}

/** The cage's counts' sentences, by count id, said to the player. */
export const COUNT_SAYS: Readonly<Record<string, string>> = Object.fromEntries(cageCounts().map((c) => [c.id, yours(c.says)]));

const says = (id: CageCountId): string => COUNT_SAYS[id] ?? "";

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const bars = (n: number): string => (n === 1 ? "bar" : "bars");

/** "D-Class 1", "D-Class 1 and the Researcher", "D-Class 1, D-Class 2 and the Researcher". */
export function namesOf(names: readonly string[]): string {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
}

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
function comesThrough(x: NonNullable<EndOffer["stays"]>): string {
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
export function breaksLine(o: Pick<EndOffer, "does" | "out" | "hits" | "barsLeft">): string {
  const n = o.hits.bars;
  if (o.does !== "burst") return n === 0 ? "" : `The hits on you break ${o.barsLeft > 0 ? `${n} ${bars(n)} first, and ${barsStay(o.barsLeft)}` : "every bar first"}.`;
  const one = o.out.length === 1;
  if (n === 0) return o.barsLeft > 0 ? `${one ? "It makes" : "They make"} no hit on the way out, so the ${barsStay(o.barsLeft)}.` : "";
  return o.barsLeft > 0 ? `${one ? "Its" : "Their"} hits break ${n} ${bars(n)} first, and ${barsStay(o.barsLeft)}.` : `${one ? "Its" : "Their"} hits break every bar first.`;
}

/** The card a pick mark names, by the cage word it carries: Last One In (`runNow`), A Hundred Days (`lockOne`), Cage Match (`brawl`), There, There (`soothe`). */
function kindNamed(ev: string): string | null {
  for (const k of Object.values(KINDS) as readonly { readonly name: string; readonly base: { readonly ops: readonly object[] } }[]) {
    if (k.base.ops.some((op) => "cage" in op && (op as { readonly cage: string }).cage === ev)) return k.name;
  }
  return null;
}
export const RUN_NOW = kindNamed("runNow");
export const LOCK_ONE = kindNamed("lockOne");
const BRAWL = kindNamed("brawl");
const SOOTHE = kindNamed("soothe");

/** The keys that press and hold (fight.tsx `fightKeys` reads them), named in each control's tooltip. */
export const PRESS_KEY = "E";
export const HOLD_KEY = "H";
/** A4 r3: going into SCP-3125's room, at its open door. */
export const GO_IN_KEY = "G";

// ---- the inks --------------------------------------------------------------------------------------------------------------

/** His chalk: what he has done (a shut door, the Fright he put on a thing, a met dare). */
const HIS = CHALK;

/** A warning, as the packet draws it ("What the mechanic may rely on"): a small chip of the Site's hazard yellow, nowhere large. */
export const WARN: CSSProperties = { background: "var(--hot)", color: "var(--on-hot)" };

/** An exact break, the best a card can do to a thing: the one chip in teal. */
export const EXACT: CSSProperties = { background: "var(--game-ink-teal)", color: "var(--paper)" };

/** A count's own ground: a sign has an ink line; a warning and an exact break are a colour and need none; one on the glass stands on the picture (`GLASS`). */
function countGround(tone: "plain" | "warn" | "his" | "exact", glass: boolean, dashed: boolean): CSSProperties {
  if (tone === "warn") return WARN;
  if (tone === "exact") return EXACT;
  if (glass) return { background: GLASS, color: tone === "his" ? PALETTE.chalkLight : PALETTE.paper };
  return { background: "var(--chip)", color: "var(--on-chip)", border: `1.5px ${dashed ? "dashed" : "solid"} ${tone === "his" ? HIS : "var(--chip-frame)"}`, borderRadius: 3 };
}

/** A number that does not count: struck through. */
export const STRUCK = { "data-uncounted": "", style: { textDecoration: "line-through", textDecorationThickness: "0.14em" } } as const;
/** Whether a thing's push does not count under Traffic Jam, as it stands or with the card held (as asked, 2026-12-24). */
export const idleNow = (x: Pick<CageThing, "idle">, pv: { readonly idle?: true } | null): boolean => (pv ?? x).idle === true;

/** A count a card changes: tooltips stand clear of it (LN230; shell Tip.tsx `data-tip-clear`). */
const CLEAR = { "data-tip-clear": "" } as const;

// ---- a count: its glyph, its number, its words behind a hover ----------------------------------------------------------------

/**
 * A glyph and its number, its words a tooltip; the number names the field it shows (`field`). With the NAMES setting on,
 * the glyph's name stands under it, as the shell's chips do. `tone` "warn" is the hazard chip, "his" his chalk's edge, "exact" an exact break.
 */
export function Count(props: {
  readonly glyph: GlyphName;
  readonly n: number | string | null;
  readonly tip: TipWords;
  readonly field?: string | undefined;
  readonly tone?: "plain" | "warn" | "his" | "exact";
  readonly ghost?: number | null;
  readonly size?: number;
  /** The name under it with NAMES on, and the glyph's spoken title, where the glyph's own would mislead. */
  readonly name?: string;
  readonly attrs?: Readonly<Record<string, string>>;
  /** In a frame of its own; `"glass"`: over the picture, on his camera's glass and with none. */
  readonly chip?: boolean | "glass";
  /** Said and not in force yet. */
  readonly pale?: boolean;
  /** Said and not counted: grey, and its number struck through. */
  readonly struck?: boolean;
  /** Drawn before the number and outside its field: the minus of a price; and after it, "+?" where part of it is hidden. */
  readonly prefix?: string;
  readonly suffix?: string | undefined;
  /** As large as at the normal words, whatever the player's TEXT, and with no name under it: where more than one sign shares a narrow place. */
  readonly keeps?: boolean;
}) {
  const tip = useTip(props.tip);
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(props.glyph);
  // Its wiki page, by the term its title says (LN496; `data-thing`, shell-things' contract).
  const thing = thingPage(props.tip.title);
  const tone = props.tone ?? "plain";
  const label = `${props.tip.title}. ${props.tip.line}`;
  const chip = (props.chip !== undefined && props.chip !== false) || tone !== "plain";
  const tight = (props.size ?? 18) <= 14;
  const read = useRead(!tight && props.keeps !== true);
  const size = read(props.size ?? 18);
  return (
    <span {...tip} {...(thing === null ? {} : { "data-thing": thing })} {...props.attrs} role="img" aria-label={label} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1, flex: "none", maxWidth: "100%" }}>
      <span
        className="display"
        data-tone={tone === "plain" ? undefined : tone}
        style={{
          ...(props.pale === true ? { opacity: 0.6 } : props.struck === true ? { opacity: 0.5 } : {}),
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          maxWidth: "100%",
          flexWrap: "wrap",
          gap: tight ? 1 : 2,
          whiteSpace: "nowrap",
          fontSize: size,
          ...(chip ? { padding: props.chip === "glass" ? "2px 7px" : tight ? "1px 2px" : "1px 5px", minHeight: size + 6, boxSizing: "border-box", ...countGround(tone, props.chip === "glass", props.glyph === "winds") } : {}),
        }}
      >
        <Glyph name={props.glyph} size={size + 2} {...(props.name === undefined ? {} : { title: props.name })} />
        {props.prefix !== undefined && <span aria-hidden="true">{props.prefix}</span>}
        {props.n !== null && <span data-value-of={props.field} {...(props.struck === true ? STRUCK : {})}>{props.n}</span>}
        {props.suffix !== undefined && <span aria-hidden="true">{props.suffix}</span>}
        {props.ghost !== undefined && props.ghost !== null && <Ghost n={props.ghost} />}
      </span>
      {labels && props.keeps !== true && (
        <span className="small" data-label-of={props.glyph} style={{ fontSize: read(11), whiteSpace: "nowrap", marginTop: 1 }}>
          {props.name ?? title}
        </span>
      )}
    </span>
  );
}

/** What a card held or pointed at would make a number (`PlayPreview`): drawn after it, dashed in his chalk, never read as the number. */
export function Ghost(props: { readonly n: number; readonly style?: CSSProperties }) {
  const least = useRead()(0);
  return (
    <span data-preview="" style={{ fontSize: `max(0.8em, ${least}px)`, padding: "0 3px", marginLeft: 2, border: `1.5px dashed ${HIS}`, borderRadius: 4, ...props.style }}>
      →{props.n}
    </span>
  );
}

/** A held door's price in words, his Hype before his health: "3 Hype", "3 Hype and 4 health". */
const priceSaid = (hype: number, health: number): string => [...(hype > 0 ? [`${hype} Hype`] : []), ...(health > 0 || hype === 0 ? [`${health} health`] : [])].join(" and ");

const ghostOf = (now: number, then: number | null | undefined): number | null => (then === undefined || then === null || then === now ? null : then);

// ---- the cage's plate (T3-cage-screen (1)) ------------------------------------------------------------------------------------

/**
 * What ending the turn does to the cage now, said for the plate's short chip under its title ("2 bars short"): the two
 * ends and their prices. Regression (the cold read, T7 r10, 2026-12-15): it said the shortfall again in other words
 * before the choice ("The push in your cage beats the bars by 2. When you end the turn, you choose: ..."), more than
 * anyone says at once.
 */
export function shortLine(cage: CagePlateProps["cage"]): string {
  const d = cage.door;
  const it = chainedIn(cage), chains = it?.foe.chains;
  const comes = it === null ? null : comesThrough({ name: it.name, breaks: Math.min(it.push, cage.bars), hits: d.stays?.hits ?? 0, loosens: chains!.off < chains!.of });
  const freed = burstClause(d.heads, wanedSaid(cage));
  const burst = comes === null ? freed : d.heads === 0 ? comes : `${freed}, and ${comes}`;
  if (d.hold === null) return `As your turn ends, ${burst}. Holding the door would cost the last of your health.`;
  return `As your turn ends, hold the door for ${priceSaid(d.hype ?? 0, d.hold)}, or ${burst}.`;
}

/** How many bars the card held would put up, in its own play. */
export const barsMore = (cage: Pick<CagePlateProps["cage"], "bars">, pv: PlayPreview | null): number => (pv === null ? 0 : Math.max(0, pv.bars - cage.bars));

/** The cage as the door at this turn's end will judge it, where that is not as it stands (`DoorForecast.then`); after the card held, where one is. */
const thenOf = (cage: CagePlateProps["cage"], pv: CagePlateProps["preview"]): DoorForecast["then"] => (pv?.door ?? cage.door).then;

type BarsAsk = { readonly key: string; readonly words: string; readonly met: boolean; readonly loose: boolean; readonly tip: TipWords };
/**
 * What the things in the room ask of the bars at the door (mechanics/cage/foes `bars`; 2026-12-22), one chip for each
 * ask, beside the bars and the push it is judged on: at most so many to spare, or a wall at least so tall. `met`: the door
 * at this turn's end would hold it. With a card held, as the cage stands after it. `loose`: whoever asks it is not in the
 * cage yet, so it is said from the first turn and judged once it is in (2026-12-23).
 */
export function askedOfBars(cage: CagePlateProps["cage"], pv: CagePlateProps["preview"]): readonly BarsAsk[] {
  const door = pv?.door ?? cage.door;
  // With what holds beside the bars, as the door counts it (rules.ts `slipping`).
  const [bars, push] = [door.then === undefined ? barsDrawn(pv ?? cage) : door.then.bars + besides(door.then), door.then?.push ?? pv?.push ?? cage.push];
  const out = new Map<string, BarsAsk>();
  for (const x of cage.things) {
    const asked = x.foe?.bars;
    const inside = door.then?.inside.includes(x.uid) ?? pv?.things[String(x.uid)]?.inCage ?? x.inCage;
    if (asked === undefined) continue;
    const spare = "spare" in asked;
    const key = spare ? `spare-${asked.spare}` : `wall-${asked.wall}`;
    // One that is in says it for its like outside.
    if (!inside && out.has(key)) continue;
    const now = spare ? `${Math.max(0, bars - push)} to spare` : `${bars} up`;
    out.set(key, { key, words: spare ? `≤${asked.spare} spare` : `≥${asked.wall}`, met: spare ? bars - push <= asked.spare : bars >= asked.wall, loose: !inside, tip: { title: x.name, line: `${x.foe!.says} There ${(spare ? Math.max(0, bars - push) : bars) === 1 ? "is" : "are"} ${now} now.` } });
  }
  return [...out.values()];
}

/** Who is in the cage, for the push's hover. */
function pushLine(cage: CagePlateProps["cage"]): string {
  const inside = cage.things.filter((x) => x.inCage);
  // What leans on the bars from outside is in the number too (`CageThing.leans`; 2026-12-22).
  const outside = cage.things.filter((x) => x.leans === true);
  const lean = outside.length === 0 ? "" : `, and ${namesOf(outside.map((x) => x.name))} from outside for ${outside.reduce((n, x) => n + x.push, 0)}`;
  const one = [...inside, ...outside].find((x) => x.idle !== true);
  if ([...inside, ...outside].some((x) => x.idle === true)) return `${one === undefined ? "One push" : `${one.name}'s push`} alone counts this turn. Your bars have to cover it as your turn ends.`;
  // Two sentences, 2026-12-23: a list, then "big old things push hard, and extra push adds to it, the cage's own too" and what a short door costs, which the bars say.
  const who = inside.length === 0 ? "Nothing in your cage pushes on the bars yet." : `${namesOf(inside.map((x) => x.name))} ${inside.length === 1 ? "pushes" : "push"} on the bars${lean}.`;
  const it = chainedIn(cage), chains = it?.foe.chains;
  const next = it === null || chains!.off >= chains!.of ? "" : ` A chain comes off ${it.name} each turn, and it pushes ${chains!.each} harder.`;
  if (next !== "") return `${who} Your bars have to cover it as your turn ends.${next}`;
  return `${who} ${cage.door.then === undefined ? "Your bars have to cover it as your turn ends." : `As your turn ends it will be ${cage.door.then.push}, and your bars have to cover it.`}`;
}

/** The bars' hover: that they stay until the door shuts and what is left then goes, or how many of them count where not all do. */
function barsLine(cage: CagePlateProps["cage"]): string {
  const { counted } = cage;
  if (counted !== undefined) return `They have to cover the push as your turn ends. For ${counted.by} only ${counted.bars} of the ${cage.bars} up count: the rest went up this turn.`;
  const { pull, braced } = cage;
  if (pull !== undefined || braced !== undefined) {
    const more = [...(pull === undefined ? [] : [`what is loose pulls for ${pull} more`]), ...(braced === undefined ? [] : [`your ${braced} Block holds with them`])];
    return `${cage.bars} ${cage.bars === 1 ? "bar" : "bars"} up, and ${more.join(", and ")} this turn. They have to cover the push as your turn ends.`;
  }
  return cage.padlock !== true ? says("bars") : `They stay up from turn to turn until the door shuts, and ${TROPHIES.padlock.name} then keeps half of what is left. It shuts as your turn ends, if they cover the push.`;
}

/** The push the cage is short of a burst that Stampede waits for; null with none down, and once it would burst (as asked, 2026-12-24). */
export const toBurst = (c: Pick<CageView, "bars" | "counted" | "pull" | "braced" | "push" | "stampede" | "door">): number | null =>
  c.stampede !== true || c.door.short > 0 ? null : (c.door.then === undefined ? barsDrawn(c) : c.door.then.bars + besides(c.door.then)) - (c.door.then?.push ?? c.push) + 1;

/**
 * The cage's plate on the open cage: its bars over the push in it, all turn ("6 / 7"); while the bars are short, the
 * hazard chip with the `short` glyph and how many short. A card held or pointed at shows what it would make each number
 * (`preview`), dashed after it. A second row of them rises over the stage's foot, never onto the hand under it.
 */
export function CagePlate(props: CagePlateProps) {
  const arrived = useArrived(HERO);
  const c = props.cage;
  const pv = props.preview;
  const stands = useStanding(barsDrawn(c));
  const short = c.door.short;
  const doorThen = pv === null ? null : pv.door;
  const shortThen = doorThen === null ? null : doorThen.short;
  const asleep = pv?.stored ?? c.stored;
  const missing = toBurst(pv ?? c);
  const over = c.things.find((x) => plateMarks(x, pv?.things[String(x.uid)] ?? null).some((m) => m.id === "leftOver"));
  const phone = useForm() === "phone", screwed = !phone && props.box.w >= SCREWED;
  return (
    <div
      data-region="cage"
      data-short={short > 0 ? String(short) : undefined}
      role="group"
      aria-label="The cage"
      className="plate"
      {...CLEAR}
      style={{ ...at(props.box, { height: undefined, minHeight: props.box.h, transform: `translateY(min(0px, ${props.box.h}px - 100%))` }), display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "2px 5px", ...enamel(phone), padding: `2px ${screwed ? SCREW_SIDE : phone ? 3 : PLATE_SIDE}px`, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}
    >
      {screwed && <Screws />}
      <Count glyph="bars" n={stands} field={VALUE.bars} ghost={ghostOf(barsDrawn(c), ((then) => (then === undefined ? (pv === null ? null : barsDrawn(pv)) : then.bars + besides(then)))(thenOf(c, pv)))} tip={{ title: `Bars: ${barsDrawn(c)}`, line: barsLine(c) }} />
      <span aria-hidden="true" className="display" style={{ fontSize: 18, opacity: 0.6 }}>
        /
      </span>
      <Count glyph="push" n={c.push} field={VALUE.push} ghost={ghostOf(c.push, thenOf(c, pv)?.push ?? pv?.push)} tip={{ title: `Push in your cage: ${c.push}`, line: pushLine(c) }} />
      {asleep !== undefined && <Count glyph="asleep" chip tone={asleep.push > 0 ? "warn" : "plain"} n={asleep.push > 0 ? `+${asleep.push}` : asleep.heads} size={14} attrs={{ "data-stored": String(asleep.heads) }} tip={{ title: asleep.push > 0 ? "Awake" : "Asleep", line: storedSaid(asleep) }} />}
      {over !== undefined && <Count glyph="leftOver" chip tone="warn" n="×2" size={14} attrs={{ "data-left-over": String(over.uid) }} tip={tipOf(over.name, { title: MARKS.leftOver.name, line: MARKS.leftOver.tip })} />}
      {askedOfBars(c, pv).map((a) => (
        <Count key={a.key} glyph="bars" chip tone={a.met || a.loose ? "plain" : "warn"} pale={a.loose} n={a.words} size={14} attrs={{ "data-asked": a.key, ...(a.loose ? { "data-loose": "" } : { "data-met": String(a.met) }) }} tip={a.tip} />
      ))}
      {barRules(c, pv).map((r) => (
        <Count key={r.key} glyph={r.glyph} chip tone={r.held ? "warn" : "plain"} n={phone ? r.short : r.words} size={14} attrs={{ ...r.attrs, ...(r.held ? { "data-preview": "" } : {}) }} tip={r.tip} />
      ))}
      {missing !== null && <Count glyph="push" chip pale={c.stampede !== true} n={`+${missing}`} size={14} attrs={{ "data-to-burst": String(missing), ...(c.stampede === true ? {} : { "data-preview": "" }) }} tip={{ title: `${missing} more push`, line: "Then the cage bursts as your turn ends, and frightens everything." }} />}
      {short > 0 && <Count glyph="short" n={short} field={VALUE.short} tone="warn" size={16} ghost={ghostOf(short, shortThen)} tip={{ title: `${short} ${bars(short)} short`, line: shortLine(c) }} />}
      {short === 0 && doorThen !== null && doorThen.short > 0 && <Count glyph="short" n={null} tone="warn" size={14} ghost={doorThen.short} tip={{ title: `This card leaves the bars ${doorThen.short} short`, line: shortLine({ ...c, door: doorThen }) }} />}
      {props.children}
    </div>
  );
}

// ---- a thing's line (T3-cage-screen (2), (3), (5); T4-cage-marks; T3-noise-count (3)) ----------------------------------------

/** What a thing asks of him, first in every hover that names it (mechanics/cage/foes; 2026-12-22): nothing for one that asks nothing. */
export const asksOf = (x: CageThing | null): string => (x === null ? "" : asksText(x).map((line) => `${line} `).join(""));

/** A thing's Fright, said for its bar's hover: where it stands against its nerve, and what is past it. What the thing itself does is its figure's to say (fight.tsx `figureLine`). */
export const frightLine = (x: CageThing): string => asWho(x.name, frightStands(x));

function frightStands(x: CageThing): string {
  if (x.waits === true && x.fright >= x.nerve) return `Fright ${x.fright} of ${x.nerve}: it's waiting, and can't run into the cage yet. More Fright now is ${pastGoes(x) === "lost" ? "lost" : "extra push"}.`;
  // What raises it is the word's own to say (`COUNT_SAYS`, the wiki). Regression (2026-12-23): the same 45 words stood
  // under every thing's meter, and said of a man "Your scares and your noise raise he".
  if (x.panic > 0) return `Fright ${x.fright} of ${x.nerve}: ${x.panic} more than it breaks at, so it pushes ${x.panic} harder.`;
  if (x.inCage) return `Fright ${x.fright} of ${x.nerve}: it is in your cage.`;
  return `Fright ${x.fright} of ${x.nerve}: at ${x.nerve} it runs into your cage.`;
}

/**
 * The things in the cage as they pair off (A Cell for Two), drawn over its bars: a heart between two, and by the one left
 * over half a heart in the room beside it, whole while a card is held that would send somebody in to it.
 */
export function CagePairs(props: { readonly cage: Pick<CageView, "pairs">; readonly preview: PlayPreview | null; readonly rect: Rect; readonly things: readonly { readonly uid: number; readonly box: Rect }[] }) {
  const size = Math.round(Math.min(30, Math.max(14, props.rect.h * 0.2)));
  return (props.cage.pairs ?? []).flatMap(({ of, over }) => {
    const boxes = of.flatMap((uid) => props.things.filter((t) => t.uid === uid).map((t) => t.box));
    if (boxes.length !== of.length) return [];
    const last = boxes.at(-1)!;
    // Inside the bars, clear of the gate that stands open at their right.
    const x = over === true ? Math.min(last.x + last.w + (last.w * SEAT) / 2, props.rect.x + props.rect.w * 0.76 - size / 2) : (Math.min(...boxes.map((b) => b.x)) + Math.max(...boxes.map((b) => b.x + b.w))) / 2;
    const after = props.preview?.things[String(of[0]!)]?.pair?.id;
    const glyph = MARK_GLYPH[after ?? (over === true ? "leftOver" : "paired")];
    return [
      <span key={of.join()} aria-hidden="true" data-pair={of.join()} {...(over === true ? { "data-over": "" } : {})} style={{ position: "absolute", left: x - size / 2, top: last.y + last.h * 0.55 - size / 2, pointerEvents: "none", zIndex: 2 }}>
        <Glyph name={glyph} size={size} />
      </span>,
    ];
  });
}

/** Why a push is what it is in a run whose heads pair off in the cage (rules.ts `pairOf`): of a thing in there, or of one that would be the next in. */
const pairSays = (x: CageThing): string =>
  x.pair === undefined ? "" : x.inCage ? ` ${MARKS[x.pair].tip}` : x.pair === "paired" ? " It will be one of a pair, so only its extra push counts." : " It will be the one left over, so it pushes twice as hard.";

/** A thing's push, said for its class mark's hover: what it pushes with, and why. The class's own word stays off (B5.22). */
export function pushOfLine(x: CageThing): string {
  const past = x.pushed ?? [];
  const own = x.push - x.panic - past.reduce((a, p) => a + p.n, 0);
  // Each part of the sum by its name. Regression (a first-time player, 2026-12-22): under Found Footage a Forget-Me-Not's own 5
  // and the trophy's 2 were said as "7 of its own", beside a page that says it pushes 5.
  const less = past.flatMap((p) => (p.n >= 0 ? [] : [`${-p.n} less by ${p.by}`]));
  const parts = [`${own} of its own`, ...(x.panic > 0 ? [`${x.panic} extra for the Fright past ${x.nerve}`] : []), ...past.flatMap((p) => (p.n <= 0 ? [] : [p.by === null ? `${p.n} by its own rule` : `${p.n} from ${p.by}`])), ...less];
  // A halved push (There, There, a Little Bear's hug) is no sum of its own and its panic, so it says the half alone; nor is none at all (Trick or Treat).
  const half = x.marks.find((m) => m.id === "halved" || m.id === "still");
  const why = x.pair !== undefined ? `.${pairSays(x)}` : half !== undefined ? `. ${half.tip}` : parts.length > 1 ? `: ${andList(parts)}.` : ".";
  const where = `${x.inCage ? "It pushes" : "In your cage it pushes"} on the bars with ${x.push}${why}${x.idle === true ? " It does not count this turn." : ""}`;
  // As asked, 2026-12-23: its push and the cage's are one thing and wear one sign, the arrow at the wall, and its class is
  // said here alone. It had worn its class's box, and a first-time player read a parcel.
  // It said "the harder the class, the harder it pushes" until 2026-12-22: the pack has a Safe thing that pushes 30 and a
  // Keter that pushes 5 (the wiki's page on class says the same: a push is a thing's own).
  return asWho(x.name, `${where} Its class is ${CLASS_NAME[x.cls]}.`);
}

/** A class by the name the Site's book gives it (history.tsx), said on a thing's push. */
export const CLASS_NAME: Readonly<Record<CageThing["cls"], string>> = { safe: "Safe", euclid: "Euclid", keter: "Keter" };

/** What a thing already says by its own numbers: its push and its next hit, as the card held leaves them, and what it winds up for; by the slip in its hand (slip.tsx); and by what it has eaten (`belly`). */
const IN_ITS_NUMBERS: readonly FoeSign["kind"][] = ["coughsUp", "swells", "copies", "winds", "windsLong", "throws", "ticks", "blots", "fills", "lays", "hatches"];

/**
 * What the things' own rules will do to one thing, as the marks its line wears before it happens (2026-12-22): with the
 * card held, as it is played, and as he ends the turn after it; with none, as he ends the turn now. `but`: the kinds
 * said elsewhere on the page. What a machine makes of a card is said at its booths while it is loose (signs.tsx `Machine`),
 * and here once it is in the cage, or would be with the card held: it works on the card all the same if the cage bursts.
 * Regression (played under One More Crisp, 2026-12-22): shut in and bursting out, it upgraded a card with nothing said.
 * Each is known by its kind and whose rule it is, so it keeps its place on the plate as others come and go.
 */
export function signMarks(turn: CageTurn | null, pv: PlayPreview | null, uid: number, card: (uid: number) => string, but: readonly FoeSign["kind"][] = []): readonly SignMark[] {
  const signs = pv === null ? (turn?.signs ?? []) : [...pv.does, ...pv.signs];
  const name = (u: number): string => turn?.cage.things.find((x) => x.uid === u)?.name ?? "It";
  const caged = pv?.things[uid]?.inCage ?? turn?.cage.things.find((x) => x.uid === uid)?.inCage ?? false;
  const here = (s: FoeSign): boolean => (isMade(s.kind) ? caged && s.foe === uid : s.kind === "explodes" ? s.to?.includes(uid) === true : s.kind === "blanks" ? s.foe === uid : "thing" in s.on && s.on.thing === uid);
  const seen = new Map<string, number>();
  const keyOf = (s: FoeSign): string => {
    const key = `sign-${s.kind}-${s.foe}`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    return seen.get(key) === 1 ? key : `${key}-${seen.get(key)}`;
  };
  // A door the held card brings down on it in the middle of the turn.
  const shut: readonly SignMark[] = pv?.shutsIn.includes(uid) === true ? [{ key: "shut-in", glyph: "shut", n: null, tip: { title: "With this card", line: SHUT_IN } }] : [];
  // One that flies in behind another has its tick already (`breakPreview`, "Runs in too"): a second one stood beside it until 2026-12-23.
  const told = (s: FoeSign, i: number): boolean => s.kind === "follows" && pv !== null && i < pv.does.length;
  const ruled = signs.flatMap((s, i) => (here(s) && !told(s, i) && ![...IN_ITS_NUMBERS, ...but].includes(s.kind) ? [{ key: keyOf(s), glyph: SIGN_GLYPH[s.kind], n: s.kind === "blots" ? 0 : s.kind === "eatsMoney" ? `−${s.n ?? 0}` : s.n === undefined ? null : s.n * ("cards" in s.on ? s.on.cards.length : 1), tip: { title: pv !== null && i < pv.does.length ? "With this card" : "As your turn ends", line: signText(s, name, card) } }] : []));
  return [...ruled, ...shut];
}

/** The signs of a play that a card says on itself, since they are about it or about its next play (cage/foes/gold.ts), or take part of it away (gate_guard.ts). */
const ON_CARD: readonly FoeSign["kind"][] = ["handsBack", "harder", "noBars"];

const signLines = (turn: CageTurn | null, signs: readonly FoeSign[], card: (uid: number) => string): string => signs.map((s) => signText(s, (u) => turn?.cage.things.find((x) => x.uid === u)?.name ?? "It", card)).join(" ");

const SHUT_IN = "The door shuts on it as soon as this card is done.";
/** What a card held on a thing says of it where the door then shuts on it, in the middle of the turn. */
export const shutInSays = (x: Pick<CageThing, "inCage">): TipWords => ({ title: "Shut in at once", line: x.inCage ? SHUT_IN : `It runs in. ${SHUT_IN}` });

/**
 * What the things' rules do as the card held is played on this thing, for the hover the pointer is on then. Regression
 * (2026-12-22, looked at on the page): an Researcher said "Exact break" with 14 of the card's Fright rolling on, and
 * SCP-966 in the air said only "Click to play it".
 */
export function aimSays(turn: CageTurn | null, pv: PlayPreview | null, uid: number, card: (uid: number) => string): { readonly misses: boolean; readonly line: string } {
  const here = (s: FoeSign): boolean => (s.to !== undefined ? s.to.includes(uid) : s.foe === uid || ("thing" in s.on && s.on.thing === uid));
  // That it walks straight out is its outcome (`breakPreview`).
  const said = (s: FoeSign): boolean => s.kind === "walksOut" && "thing" in s.on && s.on.thing === uid;
  const signs = (pv?.does ?? []).filter((s) => (here(s) && !said(s)) || ON_CARD.includes(s.kind));
  return { misses: signs.some((s) => s.kind === "misses" && here(s)), line: signLines(turn, signs, card) };
}

/** The number a mark's chip draws: its count, for a mark that has one (Jumpy, who waits behind the Doorman's doors, what his cards can still take this turn), the half of a push There, There halved, and the double of one left over. */
export const markN = (m: CageThing["marks"][number]): number | string | null => (m.id === "halved" ? "½" : m.id === "still" ? 0 : m.id === "leftOver" ? "×2" : (m.n ?? null));

/** The words of a card's own mark on a thing: its title, and what it does to that thing now. */
export const familyWords = (m: FamilyMark): TipWords => ({ title: m.title, line: m.tip });

/**
 * The cards' own marks a thing's line draws, each with its count: those on it, and, while a card is held or pointed at,
 * those the card would put on it (`n` 0 until then). Regression (a first-time player, 2026-12-22): the cage's view gave
 * them and no page read them, so a thing Josie the Half-Cat had Creeped Out 2 stood as a clean one all fight, and a card
 * that says 5 was shown to land 7 for no reason on the page.
 */
export function familyShown(x: CageThing, pv: ThingAfter | null): readonly { readonly id: FamilyMark["id"]; readonly n: number | null; readonly ghost: number | null; /** It lands with his next card, whatever that is. */ readonly lands: boolean; readonly tip: TipWords }[] {
  const after = pv?.marks;
  const on = x.family.map((m) => ({ id: m.id, n: m.n, ghost: ghostOf(m.n, after === undefined ? null : (after[m.id] ?? 0)), lands: m.lands !== undefined, tip: familyWords(m) }));
  const news = Object.entries(after ?? {}).flatMap(([id, n]) => {
    const f = FAMILY_GLYPH[id as FamilyMark["id"]];
    if (f === undefined || n <= 0 || x.family.some((m) => m.id === id)) return [];
    return [{ id: id as FamilyMark["id"], n: null, ghost: n, lands: false, tip: { title: pv?.titles?.[id] ?? `${glyphs[f].title} ${n}`, line: "This card puts it on." } }];
  });
  return [...on, ...news];
}

/** What ends a mark, on its chip. The card that takes it off too is on the mark's own wiki page. */
const TILL_SHUT = "This lasts until a door shuts on it.";

/** The hover of a thing that got out `out` times: what that does to its hits is its title, since the cards have no word for it (2026-12-23). */
export function corneredTip(out: number): TipWords {
  const how = out === 1 ? "It got out when the cage burst." : `It got out of the cage ${out === 2 ? "twice" : `${numberWord(out)} times`}.`;
  return { title: `Hits ${harder(CAGE_TUNING.cornerBps * out)}`, line: `${how} ${TILL_SHUT}` };
}

/** The pick mark's words (T3-noise-count (3)): what the card held does to this thing. */
export function pickWords(pick: CardPick): TipWords {
  if (pick === "runTwo") return { title: `${RUN_NOW ?? "This card"} takes this one`, line: "Of the loose things at least halfway to breaking, it takes the two hardest to break, so this one runs into your cage now." };
  if (pick === "brawl") return { title: `${BRAWL ?? "This card"} takes this one`, line: "The two that push hardest in your cage fight: the weaker one's push comes off both, this turn." };
  if (pick === "runNow") return { title: `${RUN_NOW ?? "This card"} takes this one`, line: "Of the loose things at least halfway to breaking, this one is the hardest to break, so it runs into your cage now." };
  if (pick === "soothe") return { title: `${SOOTHE ?? "This card"} takes this one`, line: "It pushes hardest in your cage, so this card calms it." };
  return { title: `${LOCK_ONE ?? "This card"} takes this one`, line: `It pushes hardest in your cage, so it is shut in a cell of its own, with ${CAGE_TUNING.hundred} days on its door, whatever the bars. The bars stay up.` };
}

/** The pick a card's face makes for itself (Last One In's one or two, A Hundred Days' one, Cage Match's fighters, There, There's one), or null. */
export function picksBy(card: string | null, tier = 0): CardPick | null {
  const def = card === null ? undefined : game.content.cards[card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return null;
  for (const op of (tier > 0 ? def.upgraded : def.base).effect) {
    if (op.op !== "mech" || op.id !== CAGE) continue;
    if (op.ev === "lockOne" || op.ev === "brawl") return op.ev;
    if (op.ev === "soothe" || op.ev === "sootheRoom") return "soothe";
    if (op.ev === "runNow") return typeof op.n === "number" && op.n > 1 ? "runTwo" : "runNow";
  }
  return null;
}

/** The things the cage names for a pick now (`CageView.picks`): none where nothing fits. */
export function picksOn(cage: CageView, by: CardPick | null): readonly number[] {
  if (by === null) return [];
  const { runNow, runNext, lockOne, soothe } = cage.picks;
  if (by === "brawl") return cage.picks.brawl ?? [];
  return (by === "lockOne" ? [lockOne] : by === "soothe" ? [soothe] : by === "runTwo" ? [runNow, runNext ?? null] : [runNow]).filter((u): u is number => u !== null);
}

/**
 * What a card played on no thing would do now that its face does not say (the cards round, 2026-12-22): how many it runs
 * in, so Conga Line's second go is counted before the play; or that Cage Match has nobody to set on whom. Null with neither.
 */
export function playNow(cage: CageView | null, pick: CardPick | null, preview: PlayPreview | null): string | null {
  if (cage !== null && pick === "brawl" && picksOn(cage, pick).length === 0) return cageLine("build:noBrawl", cage.things.filter((x) => x.inCage).length);
  // The Site Security shuts the door on them as the card is done, or they walk straight out of it (2026-12-23).
  const out = preview?.does.filter((s) => s.kind === "walksOut") ?? [];
  if (out.length > 0) return `The door is ${out[0]!.n} ${out[0]!.n === 1 ? "bar" : "bars"} short, so ${numberWord(out.length)} of them ${out.length === 1 ? "walks" : "walk"} straight out.`;
  const back = preview?.returns?.length ?? 0;
  if (preview?.does.some((s) => s.kind === "shutsDoor") === true) return `It gets ${numberWord(preview.shutsIn.length + back)} of them shut in at once.`;
  if (back > 0) return `${numberWord(back).replace(/^./, (x) => x.toUpperCase())} of them ${back === 1 ? "steps" : "step"} back into your cage.`;
  const n = preview?.runsIn.length ?? 0;
  return n === 0 ? null : `It runs ${numberWord(n)} of them into your cage.`;
}

/**
 * `ThingLine`'s `pick` for a thing (T3-noise-count (3)): the pick of the card held or pointed at (its content id), on the
 * thing the cage names for that card now (`CageView.picks`), and null on every other thing and with any other card.
 */
export function thingPick(cage: CageView, card: string | null, uid: number, tier = 0): CardPick | null {
  const by = picksBy(card, tier);
  return picksOn(cage, by).includes(uid) ? by : null;
}

/**
 * The game's own statuses a thing carries, by their ids, as its chips draw them: Cornered by the cage's own count, apart.
 * A chip says its status by its glyph (`data-status`, the shell's StatusChip's way), as facts.tsx names it. Regression
 * (screen.truth, T7 r10, 2026-12-14): the Counting Man's chip said "grit", his count's id, where the facts said
 * "counted", so every frame of his room read his count held and not drawn.
 */
export const STATUS_GLYPH: Readonly<Record<string, GlyphName>> = { [CORNERED]: "cornered", [STARSTRUCK]: "starstruck", [COUNTED]: "counted", [BAG]: "deck" };

/**
 * A thing's statuses as its line draws them, by the ids its chips carry (`data-status`): the state's, with Cornered
 * counted as the times it got out (the cage's own count, `CageThing.out`; T3-cage-screen (5)), not its hit's stacks.
 * facts.tsx `figures` gives these for a thing, so `screen.truth` holds the line's chips to what the state holds.
 */
export function statusesShown(statuses: Readonly<Record<string, number>>, thing: Pick<CageThing, "out"> | null): Readonly<Record<string, number>> {
  const held = Object.fromEntries(Object.entries(statuses).filter(([id, n]) => n !== 0 && id !== CORNERED));
  return thing !== null && thing.out > 0 ? { ...held, [CORNERED]: thing.out } : held;
}

/** A status's words from the game's table: its name, and its note without the name it opens with. What a thing's own moves add to its hits is said by its number, with `why`, what raises it. */
export function statusWords(id: string, n: number, why: string | null = null): TipWords {
  if (id === COUNTED) return { title: `Hits ${n} harder`, line: `${why === null ? "" : `${why} `}${TILL_SHUT}` };
  return { title: (game.statuses ?? []).find((d) => d.id === id)?.name ?? id, line: statusLine(id) };
}

/** Whether the gate stands at the end of a thing's Fright: while it is loose and has not broken (`CageThing.waits`: one kept waiting has). */
export const gateUp = (x: Pick<CageThing, "inCage" | "fright" | "nerve">): boolean => !x.inCage && x.fright < x.nerve;

/** Whether the card held breaks it exactly, so that its gate is lit. */
export const gateLit = (x: CageThing, pv: ThingLineProps["preview"]): boolean => breakPreview(x, pv)?.mark === "exact";

/**
 * The cage's gate at the end of a thing's Fright: where the strip leads. As asked, 2026-12-23: a target stood here with a
 * third number, what was left, beside "0/8". Lit while a card is held that lands exactly there; it was a ring with a tick.
 */
function BreakTarget({ x, compact, lit }: { readonly x: CageThing; readonly compact: boolean; readonly lit: boolean }) {
  const left = x.nerve - x.fright;
  const title = `${left} more Fright to break`;
  const past = pastGoes(x);
  const line = asWho(
    x.name,
    past === "lost" ? `It breaks at ${x.nerve} Fright. Fright past that is lost.` : `At ${x.nerve} Fright it breaks and runs into your cage. Each point past that ${past === "rolls" ? "rolls on to the next thing" : "adds one to its push"}.`,
  );
  const tip = useTip({ title, line });
  return (
    <span {...tip} data-gate={lit ? "lit" : ""} role="img" aria-label={`${title}. ${line}`} style={{ display: "inline-flex", alignItems: "center", marginLeft: compact ? "auto" : -2, padding: "0 2px", lineHeight: 0, flex: "none", ...(lit ? EXACT : {}) }}>
      <Glyph name="into" size={compact ? 15 : 18} />
    </span>
  );
}

type ThingPreview = Pick<ThingLineProps, "thing" | "preview">;

/** The same outcome for the chip and the control that covers it while aiming. */
export function breakPreview(x: CageThing, pv: ThingPreview["preview"], calming = false) {
  const told = previewSays(x, pv, calming);
  return told === null ? null : { ...told, line: asWho(x.name, told.line) };
}

function previewSays(x: CageThing, pv: ThingPreview["preview"], calming: boolean) {
  if (pv === null) return null;
  // One the card's own noise sends in is marked for it too: the burst may leave it right where it stood (Stampede, 2026-12-24).
  if (pv.burst === true) {
    const left = `leaves it at ${pv.fright} as your turn ends, ${x.nerve - pv.fright} short of breaking.`;
    return !x.inCage && pv.inCage ? { mark: "runs", title: "Runs in first", line: `It runs into your cage, and the burst ${left}` } : { mark: "fright", title: `${pv.fright} Fright`, line: `The burst ${left}` };
  }
  if (pv.walks !== undefined) return { mark: "fright", title: "Walks straight out", line: `It runs in and the door shuts ${pv.walks} ${pv.walks === 1 ? "bar" : "bars"} short, so it walks straight out, loose at ${pv.fright} Fright.` };
  const runsIn = !x.inCage && pv.inCage;
  const added = pv.panic - x.panic;
  if (pv.atLeast === true) return { mark: "fright", title: `${pv.fright} Fright or more`, line: "Its move is hidden. This card also gives it, as Fright, all that move would have hit you for." };
  if (runsIn && pv.fright === x.nerve && pv.panic === 0) {
    return { mark: "exact", title: "Exact break", line: `It breaks at exactly ${pv.fright} Fright and runs into your cage with no extra push.` };
  }
  // It goes in on another's heels, short of its own nerve (D-Class, 2026-12-22).
  if (runsIn && pv.fright < x.nerve) return { mark: "runs", title: "Runs in too", line: `It follows anything that runs in, however little Fright it has. It brings no extra push, and pushes on the bars with ${pv.push}.` };
  if (added > 0) {
    const where = runsIn ? "It runs into your cage" : x.inCage ? "It's already in your cage" : "It waits outside your cage";
    return { mark: "panic", added, title: `${added} more push`, line: `${where}. It breaks at ${x.nerve}, so at ${pv.fright} Fright it ${runsIn || x.inCage ? "pushes" : "will push"} ${pv.panic} harder: ${pv.push} on the bars.` };
  }
  if (added < 0 || (calming && x.inCage && pv.inCage)) {
    const change = added < 0 ? `This card calms it from ${x.panic} extra push to ${pv.panic}.` : "Its extra push stays the same.";
    return { mark: "calm", title: `${pv.panic} extra push left`, line: `${change} It pushes on the bars with ${pv.push}.` };
  }
  // Its push alone moves: Cage Match, a thing worn out (2026-12-22).
  if (pv.fright === x.fright) return pv.push === x.push ? null : { mark: "push", title: `Pushes with ${pv.push}`, line: `After this card it pushes on the bars with ${pv.push}, not ${x.push}.` };
  if (pv.fright >= x.nerve) return { mark: "fright", title: `${pv.fright} Fright`, line: `It has broken, and waits outside your cage. More Fright on it is ${pastGoes(x) === "lost" ? "lost" : "extra push"}.` };
  return { mark: "fright", title: `${pv.fright} Fright`, line: `After this card it needs ${x.nerve - pv.fright} more Fright to break.` };
}

/** The result sits below the bar, leaving its length and the target alone as the player aims. */
function BreakPreview({ thing: x, preview: pv, compact, calming }: ThingPreview & { readonly compact: boolean; readonly calming: boolean }) {
  const outcome = breakPreview(x, pv, calming);
  const tip = useTip(outcome ?? { title: "", line: "" });
  const read = useRead(!compact);
  // A push that changes stands on the push's own chip, dashed, whatever changes it (as asked, 2026-12-23: a zigzag stood
  // here with what the card put on, and another with what a calm left).
  if (pv === null || outcome === null || (outcome.mark !== "runs" && pv.fright === x.fright && pv.atLeast !== true)) return null;
  const fig = thingFigure(x.uid);
  const runsIn = !x.inCage && pv.inCage;
  const { mark, title, line } = outcome;
  const tone = mark === "exact" ? EXACT : mark === "panic" ? WARN : mark === "calm" ? { background: "var(--game-ink-tile-light)" } : {};
  return (
    <span
      {...tip}
      {...CLEAR}
      data-preview=""
      data-runs-in={runsIn ? fig : undefined}
      role="img"
      aria-label={`${title}. ${line}`}
      className="display"
      style={{ display: "inline-flex", alignItems: "center", flexWrap: "wrap", justifyContent: "center", gap: compact ? 1 : 2, minHeight: 21, padding: compact ? "0 2px" : "0 4px", fontSize: read(compact ? 13 : 15), lineHeight: 1, border: mark === "fright" ? `1.5px dashed ${HIS}` : "1.5px solid var(--plate-frame)", ...tone }}
    >
      {(pv.fright !== x.fright || pv.atLeast === true) && <span>→<span data-value-of={VALUE.frightAfter(fig)}>{pv.fright}</span>{pv.atLeast === true && "+"}</span>}
      {mark === "runs" && <Glyph name="runs" size={18} />}
    </span>
  );
}

/** The share of a nerve bar the next card fills whatever the card (`FamilyMark.lands`: Creeped Out before the turn's first card), never past its end. */
export function landsShare(x: CageThing): number {
  const lands = x.family.reduce((n, m) => n + (m.lands ?? 0), 0);
  return Math.min(Math.max(0, x.nerve - x.fright), lands) / Math.max(1, x.nerve);
}

/** Creeped Out still to land, on a nerve bar: hatched in its mark's own lilac, from where the Fright stands. */
export function LandsOn({ thing: x }: { readonly thing: CageThing }) {
  const share = landsShare(x);
  if (share <= 0) return null;
  return <span data-lands={thingFigure(x.uid)} style={{ position: "absolute", left: `${100 * Math.min(1, x.fright / Math.max(1, x.nerve))}%`, top: 0, bottom: 0, width: `${100 * share}%`, background: `repeating-linear-gradient(135deg, ${PALETTE.lilacDark} 0 3px, ${PALETTE.lilac} 3px 6px)` }} />;
}

/** The Fright the end of the turn gives a thing, on its nerve bar: his chalk's hatch, from where its Fright then stands (2026-12-22). */
export function EndGives(props: { readonly n: number; readonly from: number; readonly nerve: number }) {
  const full = Math.max(1, props.nerve);
  const from = Math.min(1, Math.max(0, props.from) / full);
  const w = Math.min(1 - from, props.n / full);
  if (w <= 0) return null;
  return <span data-end-gives={String(props.n)} data-preview="" style={{ position: "absolute", left: `${100 * from}%`, top: 0, bottom: 0, width: `${100 * w}%`, background: `repeating-linear-gradient(135deg, ${HIS} 0 3px, transparent 3px 7px)`, borderRight: `2px solid ${HIS}`, boxSizing: "border-box" }} />;
}

/** The notch on a thing's bar where this turn's Fright makes it change its move (mechanics/cage/foes `brink`; 2026-12-23): none where it breaks first. */
export function Brink({ thing: x }: { readonly thing: Pick<CageThing, "nerve" | "foe"> }) {
  const at = x.foe?.brink;
  if (at === undefined || at >= x.nerve) return null;
  return <span data-brink={String(at)} style={{ position: "absolute", left: `${(100 * at) / Math.max(1, x.nerve)}%`, top: 0, bottom: 0, width: 3, marginLeft: -1.5, background: PALETTE.lemon, boxShadow: `0 0 0 1.5px ${PALETTE.ink}` }} />;
}

/** The nerve bar (2.1): Fright fills it in his chalk; past its nerve, a run past the end for the panic; a preview dashed. */
function NerveBar({ thing: x, preview, gives, up }: ThingPreview & { /** How far it has stood up (door.tsx `useRises`). */ readonly up: number; /** The Fright the end of the turn then gives it (`CageTurn.doors`). */ readonly gives: number }) {
  const { fright, nerve, panic } = x;
  const fig = thingFigure(x.uid);
  const full = Math.max(1, nerve);
  const fill = Math.min(1, Math.max(0, fright) / full);
  const ghost = preview === null ? null : Math.min(1, Math.max(0, preview.fright) / full);
  // Keep stripes for the panic the engine leaves. Only the part being calmed goes empty.
  const after = preview?.panic ?? panic;
  const over = Math.max(panic, after);
  const calming = after < panic;
  const overW = over > 0 ? Math.round(8 + 18 * Math.min(1, over / (full / 2))) : 0;
  return (
    <span style={{ flex: 1, display: "flex", alignItems: "center", minWidth: 30 }}>
      <span role="img" aria-label={`Fright ${fright} of ${nerve}`} data-nerve-bar={fig} style={{ ...filled(up), flex: 1, height: 12, background: "var(--hp-trough)", border: "1.5px solid var(--plate-frame)", boxSizing: "border-box", position: "relative", display: "block", overflow: "hidden" }}>
        <Fill share={fill} ink="var(--hp-fright)" />
        <LandsOn thing={x} />
        {ghost !== null && ghost > fill && <span data-preview="" style={{ position: "absolute", left: `${100 * fill}%`, top: 0, bottom: 0, width: `${100 * (ghost - fill)}%`, border: `1.5px dashed ${HIS}`, boxSizing: "border-box" }} />}
        <EndGives n={gives} from={preview?.fright ?? fright} nerve={nerve} />
        <Brink thing={x} />
      </span>
      {overW > 0 && (
        <span
          aria-hidden="true"
          data-panic-run={fig}
          data-preview={after !== panic ? "" : undefined}
          style={{ width: overW, height: 12, marginLeft: -2, overflow: "hidden", flex: "none", borderWidth: "1.5px 1.5px 1.5px 0", borderStyle: calming ? "dashed" : "solid", borderColor: "var(--plate-frame)" }}
        >
          <span style={{ display: "block", width: `${100 * after / over}%`, height: "100%", background: "repeating-linear-gradient(135deg, var(--hp-fright) 0 4px, var(--hp-trough) 4px 7px)" }} />
        </span>
      )}
    </span>
  );
}

/**
 * The mark on the line of a thing in the cage: its line stays where it stood, and says whose it is. Regression (T7 r10
 * p1, looker-rules 2, 2026-12-15): with the thing in the cage, its line stood over empty floor, and over a fallen body
 * there "12/8 +4" read as the body's.
 */
export const IN_CAGE_TIP = { title: "In your cage", line: "It's in your cage now. Its numbers stay here, where it stood." } as const;

/** One sign of a thing's plate, as its chip draws it and the fold reads it (plate-signs.ts). */
export type SignChip = PlateSign & {
  readonly glyph: GlyphName;
  readonly n: number | string | null;
  readonly tip: TipWords;
  readonly attrs: Readonly<Record<string, string>>;
  readonly field?: string;
  readonly tone?: "his" | "warn" | "exact";
  /** What the held card makes of its number. */
  readonly ghost?: number | null;
  readonly struck?: boolean;
};

/** Which of a thing's signs its plate shows now (plate-signs.ts), kept through the turn while the plate is drawn. `turn`: the turn, of whom, and what of his his figure wears, so another's plate or another stage begins again. `fits`: what its room holds. */
export function usePlateSigns<T extends PlateSign>(turn: string, signs: readonly T[], held: boolean, fits?: (up: readonly T[], more: boolean) => boolean): { readonly shown: readonly T[]; readonly folded: readonly T[] } {
  const plate = useRef<PlateUp | null>(null);
  plate.current = plateUp(plate.current, turn, signs, held);
  return foldSigns(plate.current, signs, fits);
}

/** A sign's name, without the number its own tooltip's title ends in. */
const nameOf = (s: SignChip): string => s.tip.title.replace(/:? \d+$/, "");

/** The signs a plate folds, a row each: its picture, its number and its first sentence. */
export function FoldedRows(props: { readonly signs: readonly SignChip[] }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "auto auto 1fr", columnGap: 6, rowGap: 4, alignItems: "baseline", fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
      {props.signs.map((s) => (
        <li key={s.key} data-folded-row={s.key} style={{ display: "contents" }}>
          <span style={{ alignSelf: "start" }}><Glyph name={s.glyph} style={{ width: "1.3em", height: "1.3em" }} /></span>
          <b className="display">{s.n}</b>
          <span><b>{nameOf(s)}</b>. {firstSentence(s.tip.line)}</span>
        </li>
      ))}
    </ul>
  );
}

/** How wide the list may stand: a row's sentence on one line, so that on a phone three rows fit between its top and the mark, clear of the hand. */
const LIST_W = 460;

/**
 * The signs a plate has no room for, behind one quiet mark that says how many. Pointed at, reached by the keys or tapped, it
 * lists them, each by its picture, its number and a line, where a tooltip stands: clear of the hand and the cage's prices.
 * What it holds folded is on it by the attributes a chip has, so the page's checks read it there.
 */
export function MoreSigns(props: { readonly figure: string; readonly name: string; readonly page: string | null; readonly signs: readonly SignChip[]; readonly size: number; readonly style?: CSSProperties; readonly pill?: CSSProperties }) {
  const n = props.signs.length;
  const title = `${n} more ${n === 1 ? "sign" : "signs"}`;
  // Its words stand by the mark itself, not by the finger's room round it.
  const mark = useRef<HTMLSpanElement | null>(null);
  const tip = useTip({ title, line: "", extra: { key: props.signs.map((s) => `${s.key}:${s.n}`).join(" "), node: <FoldedRows signs={props.signs} />, wide: LIST_W } }, { page: props.page, anchor: () => mark.current });
  return (
    <span {...tip} data-more-signs={props.figure} role="img" aria-label={`${title} on ${props.name}: ${props.signs.map((s) => `${nameOf(s)}${s.n === null ? "" : ` ${s.n}`}`).join(", ")}`} className="display" style={{ display: "inline-flex", alignItems: "center", flex: "none", minHeight: props.size + 6, padding: "0 2px", fontSize: props.size, lineHeight: 1, ...props.style }}>
      <span ref={mark} style={props.pill}>+{n}</span>
      <span className="sr-only">{props.signs.map((s) => <span key={s.key} {...s.attrs}>{s.n}</span>)}</span>
    </span>
  );
}

/** How tall the mark is that a stamp comes down on, which the shell sizes it by. */
export const STAMPS = 32;
/** The shell's stamp on a mark `h` tall (stage/fx/FxLayer.tsx): how large it is, and how far over the mark it stands. */
export const stampOn = (h: number): { readonly size: number; readonly over: number } => ({ size: Math.max(28, Math.min(48, h * 1.4)), over: 6 });
/** Where the stamp of one in the cage comes down: over the number that stands on its plate's edge. Inside the plate, whose top moves with its rows. */
export const StampsOver = (props: { readonly figure: string }) => <span data-numbers-of={props.figure} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: -40, height: STAMPS, pointerEvents: "none" }} />;

/**
 * Whether a thing's line is drawn: once the thing has come in, and from then on while the line keeps its place. It went out
 * as the thing ran into the cage and came in again half a second later where it had stood (2026-12-23).
 */
function useStood(arrived: boolean, box: Rect): boolean {
  const at = `${box.x} ${box.y}`;
  const stood = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (arrived) stood.current = at;
  }, [arrived, at]);
  return arrived || stood.current === at;
}

/** How wide a sign stands with no card held (`Count`), before the page has drawn it: on the plate itself, or in a ground of its own where it has one. */
const chipWide = ({ n, tone, glyph }: Pick<SignChip, "n" | "tone" | "glyph">, px: number, tight: boolean): number => px + 2 + (tone === undefined && glyph !== "winds" ? 0 : tight ? 7 : 13) + (n === null ? 0 : (tight ? 1 : 2) + widthOf(String(n), px, "loud"));
/**
 * What SCP-1779 has eaten of his money, as what he gets back for it, loose and in the cage alike (2026-12-24). Regression (played, 2026-12-24): the chip of
 * what it takes from him and that of what it gives back were the same yellow one, `$2` and `$4`, and what it had eaten stood nowhere.
 */
export const belly = (fig: FigureId, foe: NonNullable<CageThing["foe"]>): SignChip => ({ key: "belly", now: true, tone: "exact", glyph: "prize", n: `+${givesBack(foe)}`, attrs: { "data-gives-back": String(givesBack(foe)), "data-gives-back-of": fig }, tip: { title: `${givesBack(foe)} back`, line: `It has eaten ${eaten(foe).money} prize money. Shut a door on it, and you get ${givesBack(foe)} at once.` } });

/** Between two chips of a plate that folds some, in px. */
const FOLDED_GAP = 2;

/**
 * A thing's line under its figure (T3-cage-screen (2), (3), (5); T4-cage-marks): a pill with its Fright of its nerve and
 * the bar, then a row of chips: its push by its class mark, Cornered with the times it got out, its marks, its statuses
 * and the pick of the card held, after what that card would make of the thing (`breakPreview`). Its figure first: nothing of it
 * stands before the thing does (ui/presence.ts).
 */
export function ThingLine(props: ThingLineProps) {
  const up = useRises(props.rises === true);
  const x = rising(props.thing, up);
  const e = props.enemy;
  const pv = props.preview;
  const fig = props.figure ?? thingFigure(x.uid);
  const arrived = useStood(useAlong(fig), props.box);
  const block = useStore().game.words.block;
  const tip = useTip({ title: x.name, line: frightLine(x) });
  // In a crowded room let the bar use the whole row and put Block with the other chips.
  const compact = props.box.w < (e?.block ? 184 : 160);
  const read = useRead(!compact);
  const chipSize = props.box.w < 100 ? 12 : compact ? 14 : 16;
  const shield = e !== null && e.block > 0 && <BlockShield figure={fig} n={e.block} u={0.7} tip={BLOCK_TIP(e.block, block)} />;
  const statuses = Object.entries((e?.statuses ?? {}) as Readonly<Record<string, number>>).filter(([id, n]) => n !== 0 && id !== CORNERED && STATUS_GLYPH[id] !== undefined);
  // Its own signs, four at most and the rest behind one mark (plate-signs.ts). What the held card makes of it (its forecast,
  // its pick) stands beside them.
  const own: SignChip[] = [
    ...(props.signs ?? []).map((m) => ({ key: m.key, now: true, tone: "warn" as const, glyph: m.glyph, n: m.n, attrs: { "data-sign": m.glyph, "data-sign-on": fig, "data-preview": "" }, tip: m.tip })),
    { key: "push", glyph: "push", n: x.push, ghost: ghostOf(x.push, pv?.push), struck: idleNow(x, pv), field: VALUE.thingPush(fig), attrs: CLEAR, tip: { title: `Push: ${x.push}`, line: pushOfLine(x) } },
    ...(x.foe !== undefined && givesBack(x.foe) > 0 ? [belly(fig, x.foe)] : []),
    ...(x.inCage ? [{ key: "in-cage", tone: "his" as const, glyph: "cage" as const, n: null, attrs: { "data-line-in-cage": fig }, tip: tipOf(x.name, IN_CAGE_TIP) }] : []),
    ...(x.out > 0 ? [{ key: `status-${CORNERED}`, glyph: "cornered" as const, n: x.out, field: VALUE.out(fig), attrs: { "data-status-of": fig, "data-status": CORNERED, ...signThing(CORNERED) }, tip: tipOf(x.name, corneredTip(x.out)) }] : []),
    ...plateMarks(x, pv, props.onBody).map((m) => {
      const ghost = m.id === "spooked" ? ghostOf(m.n ?? 1, pv?.marks?.[m.id]) : null;
      return { key: `mark-${m.id}`, changed: ghost !== null, ...(m.id === "leftOver" ? { tone: "warn" as const } : {}), glyph: MARK_GLYPH[m.id], n: markN(m), ghost, attrs: { "data-mark": m.id, "data-mark-of": fig }, tip: tipOf(x.name, { title: m.name, line: m.tip }) };
    }),
    ...familyShown(x, pv).map((m) => ({ key: `mark-${m.id}`, now: m.lands, changed: m.ghost !== null, glyph: FAMILY_GLYPH[m.id], n: m.id === "guest" ? null : m.n, ghost: m.id === "guest" ? null : m.ghost, attrs: { "data-mark": m.id, "data-mark-of": fig, ...signThing(m.id), ...(m.n === null ? { "data-preview": "" } : {}) }, tip: tipOf(x.name, m.tip) })),
    ...statuses.map(([id, n]) => ({ key: `status-${id}`, glyph: STATUS_GLYPH[id]!, n: game.words?.statusCounts?.[id] === "none" ? null : game.words?.statusCounts?.[id] === "adds" ? `+${n}` : n, attrs: { "data-status-of": fig, "data-status": STATUS_GLYPH[id]!, ...signThing(id) }, tip: tipOf(x.name, statusWords(id, n, countedWhy(props.enemy?.enemy))) })),
  ];
  const px = read(chipSize);
  const gap = compact ? FOLDED_GAP : 7;
  const screwed = props.box.w >= SCREWED, side = screwed ? SCREW_SIDE : compact ? 3 : PLATE_SIDE;
  const rows = Math.max(1, Math.floor((props.box.h - (compact ? 40 : 28) - FOLDED_GAP) / 26));
  // On a wide plate its signs go on from the end of its bar, and the row the bar stands on is one more.
  const barW = 104 + (shield === false ? 0 : 30);
  const fits = (up: readonly SignChip[], more: boolean): boolean =>
    rowsOf([...(compact ? (shield === false ? [] : [28]) : [barW]), ...up.map((c) => chipWide(c, px, chipSize <= 14)), ...(more ? [widthOf("+9", px, "loud") + 4] : [])], props.box.w - 2 * side - (compact ? 3 : 4), more ? FOLDED_GAP : gap) <= (compact ? rows : rows + 1);
  const { shown, folded } = usePlateSigns(`${e?.enemy ?? ""} ${props.turn ?? 0}`, own, props.held === true || pv !== null, fits);
  return (
    <div data-plate-of={fig} data-plate-owner="enemy" data-thing-line={fig} data-stand={x.inCage ? "cage" : "loose"} {...(props.held === true ? { ...CLEAR, [TIP_OVER]: "" } : {})} className="plate" role="group" aria-label={`${x.name}, Fright ${x.fright} of ${x.nerve}`} style={{ ...at(props.box, { height: undefined, transform: `translateY(calc(${props.box.h - PLATE_FOOT}px - 100%))` }), ...enamel(compact), display: "flex", ...(compact ? { flexDirection: "column", gap: 1, padding: `1px ${side}px` } : { flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: `0 ${gap}px`, padding: `3px ${side}px`, minHeight: PILL_H }), zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      {screwed && <Screws />}
      <span {...tip} {...CLEAR} data-pill={fig} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between", gap: compact ? 2 : 5, minHeight: 24, ...(compact ? { padding: "1px 0 2px" } : { flex: `1 1 ${barW}px`, boxSizing: "border-box" }) }}>
        {!compact && shield}
        <span className="display" style={{ fontSize: read(compact ? chipSize : 17), lineHeight: 1, whiteSpace: "nowrap", flex: "none" }}>
          <span data-value-of={VALUE.fright(fig)}>{x.fright}</span>
          <span style={{ fontSize: read(compact ? 12 : 16) }}>/<span data-value-of={VALUE.nerve(fig)}>{x.nerve}</span></span>
        </span>
        <span style={compact ? { display: "flex", order: 1, flexBasis: "100%" } : { display: "contents" }}>
          <NerveBar thing={x} preview={pv} gives={props.gives ?? 0} up={up} />
        </span>
        {gateUp(x) && <BreakTarget x={x} compact={compact} lit={gateLit(x, pv) || gateLit(x, props.own ?? null)} />}
      </span>
      <span style={compact ? { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: folded.length > 0 ? FOLDED_GAP : gap, minHeight: 24 } : { display: "contents" }}>
        {compact && shield}
        <BreakPreview thing={x} preview={pv} compact={compact} calming={props.calming === true} />
        {shown.map((c) => (
          <Count key={c.key} glyph={c.glyph} {...(c.key === "push" ? { name: "Push" } : {})} chip={c.glyph === "winds"} size={chipSize} n={c.n} ghost={c.ghost ?? null} struck={c.struck === true} field={c.field} tone={c.tone ?? "plain"} attrs={c.attrs} tip={c.tip} />
        ))}
        {folded.length > 0 && <MoreSigns figure={fig} name={x.name} page={e === null ? null : foePage(e.enemy as string)} signs={folded} size={px} />}
        {props.pick !== null && <Count glyph="pick" tone="his" size={chipSize} n={null} attrs={{ "data-pick": props.pick, "data-pick-of": fig }} tip={tipOf(x.name, pickWords(props.pick))} />}
      </span>
      {props.play}
      {x.inCage && <StampsOver figure={fig} />}
    </div>
  );
}

// ---- the ends of the turn (T3-cage-screen (4); LN17, LN24, L61) -----------------------------------------------------------------

/**
 * The hits after an end, in a sentence that opens with `lead`. "When the turn ends. Then the things hit you for 15." read
 * cold as nobody's words (round 1's fixer, 2026-12-11).
 */
export function hitsLine(h: EndOffer["hits"], lead = "Then they", endsRun = false, doors: EndOffer["doors"] = null): string {
  const hidden = h.unknown ? " One of them hides its move, so it may be more." : "";
  const end = endsRun ? ` ${RUN_ENDS}` : "";
  const back = doorBackSays(doors);
  if (h.total === 0) return `${lead} make their moves${back}.${hidden}${end}`;
  // A4 r3 (LN704, LN719): the bars take their share first, and Block what is left of it; each share said, since the page's
  // one number is what is left after both (`EndOffer.costs`; 2026-12-22).
  const block = h.total - h.bars - h.afterBlock;
  const shares = [h.bars > 0 ? `the bars take ${h.bars}` : null, block > 0 ? `your Block takes ${block}` : null].filter((x) => x !== null);
  const split =
    shares.length === 0
      ? ""
      : h.afterBlock > 0
        ? `: ${shares.join(", ")}, and ${h.afterBlock} reaches you`
        : shares.length === 2
          ? `: ${shares[0]}, and your Block stops the rest`
          : h.bars > 0
            ? ": the bars take all of it"
            : ", and your Block stops all of it";
  return `${lead} ${lead === "It" ? "hits" : "hit"} you for ${h.total}${split}${back}.${hidden}${end}`;
}

/** Its words, for the hover of what is drawn. */
export function doorsTip(d: DoorsDo): { readonly title: string; readonly line: string } {
  const back = d.as === undefined ? null : `He unlocks the cell and comes back as ${game.content.enemies[d.as]!.name}.`;
  if (d.shuts) return { title: "His own door shuts on him", line: `Your Block stops his whole hit, so his door swings back with ${d.swings} Fright, and that breaks him. ${back ?? "He stays in for good."}` };
  if (back !== null) return { title: "He comes back changed", line: back };
  const ones = d.gives - d.swings;
  return { title: `${d.gives} Fright on him as your turn ends`, line: [d.swings > 0 ? "Your Block stops his whole hit, so his door swings back on him." : "", ones > 0 ? `What he let in is shut in, and that gives him ${ones}.` : ""].filter((s) => s !== "").join(" ") };
}

/** What the Doorman's own door then does to him, as the last clause of the hits (`EndOffer.doors`; 2026-12-22): nothing where it does not swing. */
const doorBackSays = (d: EndOffer["doors"]): string =>
  d === null || d.swings === 0 ? "" : !d.shuts ? `, so the Doorman's door gives him ${d.swings} Fright` : `, so the Doorman's door shuts on him${d.back ? " and he comes back changed" : " for good"}`;

/** What an end that takes his last health says (`EndOffer.endsRun`), as round 7's build said it. */
export const RUN_ENDS = "That takes all your health, and the run ends.";

/**
 * What the cell a door shuts takes of the bars, and why, as the module's own turn end on a copy splits them
 * (`EndOffer.barsLeft`, `cellBars`): every bar; only those it needs (Scaffolding), when it leaves every
 * bar it did not need; none under No Bar Wasted where it needs them all, said as their number; or half of those it did not need under The Perfect Lock (`padlock`, the view's; A3 r1: every door, no first). Then
 * any that go up as the door shuts (Folding Fence, Scaffolding past the first). Regression (A3 r2, the verifier): the
 * reason was read from the Padlock alone, so with another card that left the bars it named the Padlock for every one, and it
 * said the cell took only what it needed of bars Folding Fence put up.
 */
export function cellBarsLine(o: Pick<EndOffer, "barsLeft" | "cellBars">, padlock = false, it: "cell" | "door" = "cell"): string {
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

/**
 * What a door that shuts does: on whom, and what it takes of the bars. One that everything in the cage gets out of
 * (mechanics/cage/foes `slips`) shuts on nobody, and there is no cell. Regression (a fresh player, 2026-12-22): "The door
 * shuts on zero: one cell, out of the fight" stood on a door that kept nobody in.
 */
export function shutSays(o: Pick<EndOffer, "caught" | "clears" | "barsLeft" | "cellBars"> & Partial<Pick<EndOffer, "doors">>, padlock = false): { readonly title: string; readonly line: string } {
  if (o.clears) return { title: "The last of them", line: "The door shuts on the last of them, and the fight is won." };
  if (o.caught.length === 0) return { title: "The door shuts on nobody", line: `Everything in the cage gets out again. ${cellBarsLine(o, padlock, "door")}` };
  // The Doorman's first form unlocks the cell it is shut in, and what his second let in frightens him as it is shut in (2026-12-22).
  const doorman = doormanSays(o).trim();
  return { title: `The door shuts on ${numberWord(o.caught.length)}`, line: `${doorman === "" ? "One cell, out of the fight." : doorman} ${cellBarsLine(o, padlock)}` };
}

/** What a door that shuts does to the Doorman past his being shut in, with a space before it; nothing where it does nothing more. */
function doormanSays(o: Partial<Pick<EndOffer, "doors">>): string {
  const d = o.doors ?? null;
  if (d === null) return "";
  const ones = d.gives - d.swings;
  return `${d.back && !d.shuts ? " The Doorman unlocks the cell and comes back changed." : ""}${ones > 0 ? ` That gives the Doorman ${ones} Fright.` : ""}`;
}

const healthList = (ns: readonly number[]): string => (ns.length === 1 ? `${ns[0]} health` : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]} health`);

/** What an end does to the dares it judges, in sentences: each won and its pay, each lost and its forfeit, each owed. */
export function dareSaid(d: EndOffer["dare"]): string[] {
  const out: string[] = [];
  const many = (n: number): string => (n === 1 ? "the dare" : `${numberWord(n)} dares`);
  if (d.won.length > 0) out.push(`You win ${many(d.won.length)}: ${d.won.join(" and ")} ${MONEY}.`);
  if (d.lost.length > 0) out.push(`You lose ${many(d.lost.length)}: ${d.lost.length === 1 ? "its forfeit is" : "their forfeits are"} ${healthList(d.lost)}, at the start of your next turn.`);
  if (d.owed.length > 0) out.push(`Clearing the room loses ${many(d.owed.length)}: ${d.owed.length === 1 ? "its forfeit is" : "their forfeits are"} ${healthList(d.owed)}, owed at your next fight.`);
  return out;
}

/** What a burst does, in sentences: who gets out, and what comes through the bars and stays. */
const burstSaid = (o: Pick<EndOffer, "out" | "stays">, waned: string | null = null): string[] => [...(o.out.length === 0 ? [] : [`${cap(burstClause(o.out.length, waned))}.`]), ...(o.stays === undefined ? [] : [`${comesThrough(o.stays)}.`])];
/** The hits after an end, with what comes through the bars among them, so no number is said twice; "" once the door that ends it has shut. */
function hitsSaid(o: EndOffer, lead: string): string {
  if (o.stays === undefined || (o.does === "shut" && o.caught.length === 0) || o.does === "holds" || o.does === "open") return hitsLine(o.hits, lead, o.endsRun, o.doors);
  if (o.does === "shut") return "";
  return hitsLine(o.hits, o.hits.total === o.stays.breaks + o.stays.hits ? "It" : "With it, they", o.endsRun, o.doors);
}
/** The same burst with its hits left to `hitsSaid`. */
const andHits = (o: EndOffer): EndOffer => (o.stays === undefined ? o : { ...o, stays: { ...o.stays, hits: 0 } });

/** What an end does with only what stays in the cage in there, kept in by the bars or by him. */
function heldIn(o: Pick<EndOffer, "stays" | "barsLeft">): string {
  const { name, breaks } = o.stays!;
  return `${name} stays in${breaks === 0 ? "" : ` and breaks ${o.barsLeft === 0 ? "every bar" : `${breaks} ${bars(breaks)}`}`}.${o.barsLeft === 0 ? "" : ` ${cap(barsStay(o.barsLeft))}.`}`;
}

/** The trophy held that changes what a door does, as the cage's view says them (`CageView`). */
export type DoorTrophies = Pick<CageView, "padlock"> & { /** What a burst leaves one that gets out with less each time (words.ts `wanedSaid`). */ readonly waned?: string | null };
const NO_DOOR_TROPHIES: DoorTrophies = { padlock: false };

/** Who moves once the door has done its work: those it shut in make no more moves (2026-12-23: "The door shuts on two. Then they make their moves."). */
const thenWho = (o: Pick<EndOffer, "does" | "caught" | "tramples">): string => ((o.does === "shut" && o.caught.length > 0) || o.does === "open" || o.tramples !== undefined ? "Then the rest" : "Then they");
/** What Foot in the Door does at an end, and Stampede at a burst, as asked, 2026-12-24. */
const STAYS_OPEN = "The door stays open.";
const WAITS_THERE = "What is in the cage waits there for next turn.";
const tramplesSaid = (n: number): string => `The burst frightens everything ${n}, up to 1 short of breaking, and what got out makes no move.`;

/**
 * What an end does, in sentences, for its control's hover: the door, its price, who it shuts in or lets out, the hits
 * after it and the dares it judges. `held`: The Perfect Lock (a door leaves half the bars it did not need), as
 * the view has it. `noHold`: why the door is not his to hold (`heldOffLine`), said last on a press.
 */
export function endLine(o: EndOffer, held: DoorTrophies = NO_DOOR_TROPHIES, noHold: string | null = null): string {
  if (o.oneHand !== undefined) return roomEndLine(o, held, noHold);
  const out: string[] = [];
  if (o.does === "none") out.push(...(o.barsLeft > 0 && o.hits.bars === 0 ? ["Nothing is in your cage, so its bars stay up."] : []));
  else if (o.does === "open") out.push(STAYS_OPEN, WAITS_THERE, ...(o.stays === undefined ? [] : [heldIn(o)]));
  else if (o.does === "holds") out.push(o.payload === "hold" ? `You lose ${priceSaid(o.hype.pays, o.takes)}, and ${heldIn(o)}` : heldIn(o));
  else if (o.does === "shut") {
    const { title, line } = shutSays(o, held.padlock);
    const shuts = o.clears ? line : `${title}.${doormanSays(o)}${o.caught.length === 0 ? " Everything in the cage gets out again." : ""}${o.barsLeft > 0 ? ` ${cellBarsLine(o, held.padlock, o.caught.length === 0 ? "door" : "cell")}` : ""}${o.stays !== undefined && o.caught.length > 0 ? ` ${o.stays.name} goes back behind his door.` : ""}`;
    out.push(o.payload === "hold" ? `You lose ${priceSaid(o.hype.pays, o.takes)}, ${o.footOut === true ? "your foot comes out, " : ""}and ${shuts.charAt(0).toLowerCase()}${shuts.slice(1)}` : shuts);
  } else {
    out.push(...burstSaid(andHits(o), held.waned), ...(o.tramples === undefined ? [] : [tramplesSaid(o.tramples)]));
  }
  // The bars that break are in the hits' own split, and under the control with their own words (`DoorUnder`).
  if (o.does === "burst" && o.stays === undefined && o.hits.bars === 0 && breaksLine(o) !== "") out.push(breaksLine(o));
  if (!o.clears && o.still !== true) out.push(hitsSaid(o, out.length === 0 ? "They" : thenWho(o)));
  out.push(...dareSaid(o.dare));
  if (o.payload === "press" && noHold !== null) out.push(noHold);
  return out.filter((x) => x !== "").join(" ");
}

/** The same in a room one hand long: that the room is then over, what the door does, what he takes home and who still hits (as asked, 2026-12-24). */
function roomEndLine(o: EndOffer, held: DoorTrophies, noHold: string | null): string {
  const { walks, pays } = o.oneHand!;
  const door = walks ? `Nobody is awake and your cage is empty${walksFree(o) ? ", so walking on costs nothing" : ""}.` : o.does === "shut" ? `${o.payload === "hold" ? `You lose ${priceSaid(o.hype.pays, o.takes)}, and the` : "The"} door shuts on ${o.caught.length === 0 ? "nobody" : numberWord(o.caught.length)}.` : o.does === "burst" ? burstSaid(o, held.waned).join(" ") : o.does === "open" ? STAYS_OPEN : "Nothing is in your cage.";
  return [
    "You get one hand here, so this ends the room.",
    door,
    ...(pays.length === 0 ? [] : [`You take home ${nameList(pays.map(takesHome))}.`]),
    walksFree(o) || (o.hits.total === 0 && !o.hits.unknown) ? "" : hitsSaid(o, o.does === "none" ? "They" : thenWho(o)),
    ...dareSaid(o.dare),
    o.payload === "press" && noHold !== null ? noHold : "",
  ].filter((x) => x !== "").join(" ");
}

/**
 * Why HOLD DOOR is not beside the next-video disc while the bars are short, said in the disc's tooltip: holding would cost
 * the last of his health (the door's `holdOff`, T5 r7 F5), or keep nobody in (`keepsNobody`, 2026-12-22). Null where the
 * door can be held, or there is nothing to hold. Regression (T7 r11, left open, mended G2 r1, 2026-12-17): with 4 health
 * and a hold that costs 4, HOLD DOOR was gone and nothing on the page said why.
 */
export function heldOffLine(door: Pick<CageView["door"], "holdOff" | "keepsNobody">): string | null {
  if (door.keepsNobody === true) return "You can't hold the door: nobody would stay in.";
  return door.holdOff === null ? null : `You can't hold the door: it would cost ${door.holdOff} health, the last of yours.`;
}

/**
 * Each thing an end shuts in or lets out leaves where it is (page.ts `Says`), on the end's own key: the sweep holds it to
 * the step. One that walks in as the turn ends and gets out of the burst it meets is loose before and after. Regression
 * (2026-12-22): SCP-650 was said to leave the cage it was not in.
 */
export function endClaims(o: EndOffer): readonly Says[] {
  return [...o.caught, ...o.out].map((uid) => ({ what: o.out.includes(uid) && o.walksIn.includes(uid) ? "stays" : "leaves", of: WHERE.thing(uid), n: null, on: [o.key] }));
}

/** Children wrapped in one element a claim, each showing them (page.ts `saysAttrs`). */
function Claimed(props: { readonly claims: readonly Says[]; readonly children: ReactNode }) {
  return props.claims.reduceRight<ReactNode>(
    (inner, c, i) => (
      <span key={i} {...saysAttrs(c)} style={{ display: "contents" }}>
        {inner}
      </span>
    ),
    props.children,
  );
}

/** A move that hits after this end is hidden from him, so it may take more than it says. */
export const mayBeMore = (o: Pick<EndOffer, "clears" | "hits">): boolean => o.hits.unknown && !o.clears;

/** What stops an end's hits whole, by its sign, where the end then takes nothing: the bars, or his Block. */
export const stoppedBy = (o: EndOffer): "bars" | "block" | null => (o.clears || o.costs > 0 || o.hits.total === 0 || mayBeMore(o) ? null : o.hits.bars === o.hits.total ? "bars" : "block");

/** All an end of a room one hand long says on its button and under it. */
const roomEnd = (o: EndOffer): string => [o.payload, endWords(o), o.does, o.out.length, o.costs, o.hype.pays, o.hype.gets, mayBeMore(o), stoppedBy(o), homeKey(o)].join();

/**
 * The ends a card in the air changes (`PlayPreview.ends`) from what they are `now`, where every play of it says the same; in a
 * room one hand long those that would then say something else.
 */
export function endsAir(plays: readonly (PlayPreview | null)[], now: readonly EndOffer[]): readonly EndOffer[] {
  const [first, ...rest] = plays.map((p) => p?.ends ?? []), as = new Set(now.map((o) => JSON.stringify(o)));
  const same = (a: EndOffer, b: EndOffer): boolean => (b.oneHand === undefined ? a.payload === b.payload && a.costs === b.costs && a.hype.pays === b.hype.pays && a.hype.gets === b.hype.gets : roomEnd(a) === roomEnd(b));
  return (first ?? []).filter((o) => (o.oneHand === undefined ? !as.has(JSON.stringify(o)) : !now.some((x) => same(x, o))) && rest.every((ends) => ends.some((x) => same(x, o))));
}

/** Whether an end says a price in health: it takes some, or a hidden move may. */
export const pricedEnd = (o: EndOffer): boolean => o.costs > 0 || mayBeMore(o);

/**
 * Whether an end takes half or more of the `hp` he has (as asked, 2026-12-24: a held door for 54 of 58 looked like one for
 * 4): its price stands larger under its key, and what it leaves him stands on his battery without pointing at the key.
 */
export const takesHalf = (o: Pick<EndOffer, "costs">, hp: number): boolean => o.costs > 0 && 2 * o.costs >= hp;

/** What an end takes in this fight: his battery shows no health gone that still stands there after the press (`EndOffer.later`). */
const takenHere = (o: Pick<EndOffer, "costs" | "later">): number => o.costs - (o.later ?? 0);

/** The end whose price his battery shows: the one pointed at (`on`), or with none pointed at the dearest that takes half or more. */
export function endShown<O extends Pick<EndOffer, "payload" | "costs" | "later">>(ends: readonly O[], hp: number, on: EndOffer["payload"] | null): O | null {
  const at = ends.find((o) => o.payload === on);
  if (at !== undefined) return takenHere(at) > 0 ? at : null;
  return ends.filter((o) => takesHalf({ costs: takenHere(o) }, hp)).reduce<O | null>((most, o) => (most === null || takenHere(o) > takenHere(most) ? o : most), null);
}

/** What that leaves him, for his battery (battery.tsx): at most so much where part of the price is hidden. */
export function leftBy(o: EndOffer | null, hp: number): NonNullable<PlateModel["after"]> | undefined {
  return o === null ? undefined : { hp: Math.max(0, hp - takenHere(o)), ...(mayBeMore(o) ? { mark: "≤" } : {}) };
}

/** What an end's door does, in one short sentence: the sign beside its price, whose own hover says the rest. */
function doorSaid(o: EndOffer): string {
  if (o.does === "open") return `${STAYS_OPEN}${o.stays === undefined ? "" : ` ${heldIn(o)}`}`;
  if (o.stays !== undefined && o.does === "holds") return o.payload === "hold" ? "" : heldIn(o);
  if (o.stays !== undefined && o.does === "burst") return `${o.out.length === 0 ? "" : "The cage bursts and he gets out. "}${comesThrough(andHits(o).stays!)}.`;
  if (o.does === "burst") return `The cage bursts and ${numberWord(o.out.length)} ${o.out.length === 1 ? "gets" : "get"} out.`;
  if (o.does !== "shut") return "";
  const slips = o.slips === 0 ? "" : `${o.caught.length === 0 ? ":" : ", but"} ${numberWord(o.slips)} ${o.slips === 1 ? "slips" : "slip"} out of it`;
  return `The door shuts on ${o.caught.length === 0 ? "nobody" : numberWord(o.caught.length)}${slips}.`;
}

/** What a held door takes, for its price's own words. */
const doorTakes = (o: Pick<EndOffer, "takes" | "hype">): string => (o.hype.pays === 0 ? `${o.takes}, past your Block` : o.takes === 0 ? `${o.hype.pays} Hype` : `${priceSaid(o.hype.pays, o.takes)}, past your Block`);

/**
 * The words behind an end's price: the number, then what it is made of, and what the sign beside it stands for.
 * Regression (a fresh player on Hard, 2026-12-23): under END TURN stood a burst door with a 1 beside the health lost, and
 * the words told only of the health.
 */
export function costTip(o: EndOffer): TipWords {
  const what = o.payload === "hold" ? "Holding the door" : o.oneHand === undefined || o.does === "open" ? "Ending the turn" : o.oneHand.walks ? "Walking on" : "Shutting the door";
  const stop = stoppedBy(o);
  const title = stop !== null ? (stop === "bars" ? "The bars stop every hit" : "Your Block stops every hit") : o.costs === 0 ? `${what} may take health` : `${what} takes ${o.costs} health${mayBeMore(o) ? " or more" : ""}`;
  const does = doorSaid(o);
  const door = o.payload !== "hold" ? [does].filter((x) => x !== "") : [does.startsWith("The door ") ? `The door takes ${doorTakes(o)}, and ${does.slice("The door ".length)}` : `The door takes ${doorTakes(o)}.`];
  const hits = o.clears || o.still === true || (o.hits.total === 0 && !o.hits.unknown) ? [] : [hitsSaid(o, door.length === 0 ? "When the turn ends, they" : thenWho(o))];
  return { title, line: [...door, ...hits, ...dareSaid({ ...o.dare, won: [] })].join("\n") };
}

/**
 * What an end's price claims of his health, on the end's own key (page.ts `Says`): the sweep holds it to the step. None
 * where part of it is hidden, where the run ends on it, or where it wins the room, whose bonus may heal him in the same
 * step (The Padded Room's 7, off a door held for 20; 2026-12-23).
 */
export const costClaims = (o: EndOffer): readonly Says[] => (o.costs === 0 || mayBeMore(o) || o.endsRun || o.clears ? [] : [{ what: "costs", of: valueField.hp(HERO), n: o.costs, on: [o.key] }]);

/**
 * What an end takes of his health, in words under both ends: "−4 HEALTH". As asked, 2026-12-23: a cross stood before the
 * minus and read as "plus minus four". Part of it hidden, the number has "+?" after it, or is "?" alone.
 */
export const EndCostWords = ({ o, then = false, word, fist }: { readonly o: EndOffer; readonly then?: boolean; /** The size of the word after a larger number. */ readonly word?: string | number | undefined; /** The size of the fist that stands for the minus and the word (`hitOnly`). */ readonly fist: number }) => (
  <>
    {hitOnly(o) ? <Glyph name="hit" size={fist} /> : <span aria-hidden="true">−</span>}
    {o.costs > 0 && <span data-value-of={then ? undefined : VALUE.costs(o.payload)}>{o.costs}</span>}
    {mayBeMore(o) && <span aria-hidden="true">{o.costs > 0 ? "+?" : "?"}</span>}
    {!hitOnly(o) && <span aria-hidden="true" style={word === undefined ? undefined : { fontSize: word }}>&nbsp;HEALTH</span>}
  </>
);

/** What going in gives him back, on its own key: "+38 HEALTH" (`EndOffer.heals`; 2026-12-24, as asked: the open door says it). Nothing where he lacks none. */
export const EndHeals = ({ o, px }: { readonly o: EndOffer; readonly px: number }) => (o.heals === undefined ? null : <span data-heals={String(o.heals)} className="display" style={{ fontSize: px, lineHeight: 1, whiteSpace: "nowrap" }}>+{o.heals}&nbsp;HEALTH</span>);

/** That walking on, or away, costs nothing, under the words of its key (as asked, 2026-12-24: the same words in the same hand under both). */
export const CostsNothing = ({ px, line = 1 }: { readonly px: string | number; readonly line?: string | number }) => <span data-costs-nothing="" className="display" style={{ fontSize: px, lineHeight: line, whiteSpace: "nowrap" }}>{COSTS_NOTHING}</span>;

/** What a loss in SCP-3125's room takes, on GO IN in the colour of harm (as asked, 2026-12-24); its hover has the sentence (room-words.ts `LOST_THERE`). */
export const RISKS_WIN = "Risks your win";
export const RisksWin = ({ px }: { readonly px: number }) => <span data-risks="" className="display" style={{ ...WARN, padding: "0 3px", fontSize: px, lineHeight: `${px + 1}px`, whiteSpace: "nowrap" }}>{RISKS_WIN}</span>;

/** How many bars are there to take a hit on him while he hides in the cage: those up, less what the door at the turn's end takes (`CageView.heHides`; 2026-12-24). Null where he is not in there. */
export const barsForHim = (c: Pick<CageView, "bars" | "door" | "heHides"> | null): number | null => (c?.heHides !== true ? null : Math.max(0, (c.door.then?.bars ?? c.bars) - c.door.takes));

/** What is said of that, at his shield and on the cage over him. */
export const HE_HIDES = { title: "You are in the cage", line: "Until your next turn each hit on you breaks bars first, one for each point, and the rest is for your Block. A door that shuts takes its bars before that." } as const;

/** What is drawn only for a card in the air, dashed in his chalk as a meter's preview is (`Ghost`). */
export const IN_THE_AIR: CSSProperties = { outline: `1.5px dashed ${HIS}`, outlineOffset: 2 };

/** A price on a desk, and the number of one that takes half or more, at the normal size of the player's words. */
const PRICE_PX = 15, HALF_PX = 28;
/** How tall the letters of one stand at the most: under one more row, of which the tallest is a card's name (behind.tsx `SinksUnder`, 25), it ends above the page's foot. */
const PRICE_MOST = UNDER_ROOM - 25 - 3;
/** The room at each side of a price's words, and the fist that stands for them (`hitOnly`): `half` for a price that takes half or more. */
const PRICE_SIDE = { less: 8, half: 4 } as const, FIST = { less: 17, half: 26 } as const;

/**
 * The letters of an end's price on a desk: its number at `px` and its word at `word`, or as much smaller as the whole of it
 * needs to stand in its key's column, `w` wide; never under READ.
 */
function priceLetters(o: EndOffer, size: keyof typeof FIST, at: { readonly px: number; readonly word: number; readonly w: number }): { readonly n: number; readonly word: number } {
  const said = `${o.costs > 0 ? o.costs : ""}${mayBeMore(o) ? (o.costs > 0 ? "+?" : "?") : ""}`;
  const wide = (n: number): number => 2 * PRICE_SIDE[size] + (hitOnly(o) ? FIST[size] + 3 + widthOf(said, n, "loud") : widthOf(`−${said}`, n, "loud") + widthOf(" HEALTH", Math.min(n, at.word), "loud"));
  let n = Math.min(at.px, PRICE_MOST);
  while (n > READ && wide(n) > at.w) n = Math.max(READ, n - 0.5);
  return { n, word: Math.min(n, at.word) };
}

function EndCosts(props: { readonly o: EndOffer; readonly said: TipWords; readonly hp: number; readonly then?: boolean; /** Its key's column. */ readonly w: number }) {
  const tip = useTip(props.said);
  const read = useRead(true), half = takesHalf(props.o, props.hp);
  const size = half ? "half" : "less", { n, word } = priceLetters(props.o, size, { px: read(half ? HALF_PX : PRICE_PX), word: read(PRICE_PX), w: props.w });
  return (
    <span {...tip} data-costs={props.o.payload} data-takes-half={half ? "" : undefined} data-preview={props.then === true ? "" : undefined} role="img" aria-label={`${props.said.title}. ${props.said.line}`} className="display" style={{ ...WARN, ...(props.then === true ? IN_THE_AIR : {}), display: "inline-flex", alignItems: half && !hitOnly(props.o) ? "baseline" : "center", gap: hitOnly(props.o) ? 3 : 0, flex: "none", padding: `${half ? 1 : 2}px ${PRICE_SIDE[size]}px`, minHeight: 21, boxSizing: "border-box", fontSize: n, lineHeight: 1, whiteSpace: "nowrap" }}>
      <EndCostWords o={props.o} then={props.then === true} word={half ? word : undefined} fist={FIST[size]} />
    </span>
  );
}

/**
 * What an end costs him in health, under its control: one number, the same chip for END TURN and HOLD DOOR, so the two
 * can be weighed. Nothing where it costs nothing; the sign of what stops the hits where they are stopped whole; and over it
 * a mark of its own where it takes the last of his health (`DiesUnder`). Regression (a fresh player, three times, 2026-12-22): under END TURN
 * "12" and "✚−8" stood side by side, and whether the turn cost 12, 8 or 20 was not plain, beside HOLD DOOR's "✚−10".
 * `then`: the same end as the card in the air leaves it (`endsAir`), whose cost stands in its place.
 */
function CostUnder(props: { readonly o: EndOffer; readonly hp: number; readonly then?: EndOffer | undefined; /** Its key's column. */ readonly w: number; /** `Count`'s. */ readonly keeps: boolean }) {
  const o = props.then ?? props.o;
  if (props.then !== undefined && pricedEnd(o)) return <EndCosts o={o} hp={props.hp} said={costTip(o)} then w={props.w} />;
  const stop = stoppedBy(o);
  const tip = costTip(o);
  if (stop !== null) return <Count glyph={stop} size={15} keeps={props.keeps} n={null} attrs={{ "data-stops-hits": o.payload }} tip={tip} />;
  if (!pricedEnd(o)) return null;
  return (
    <Claimed claims={costClaims(o)}>
      <EndCosts o={o} hp={props.hp} said={tip} w={props.w} />
    </Claimed>
  );
}

/** The mark of an end that takes the last of his health, over its price. */
const DiesUnder = ({ o }: { readonly o: EndOffer }) => <Count glyph="runEnds" tone="warn" size={18} keeps n={null} attrs={{ "data-ends-run": o.payload }} tip={{ title: "The run ends", line: costTip(o).line }} />;

/** What an end does to his Hype, by its sign (`EndOffer.hype`): what the held door takes of it, and what the hits give. As it would be with the card in the air, where that changes it. */
function HypeUnder(props: { readonly o: EndOffer; readonly then?: EndOffer | undefined; readonly fit: SignFit }) {
  const o = props.then ?? props.o;
  const air = props.then === undefined ? {} : { "data-preview": "" };
  const { pays, gets } = o.hype;
  const count = (
    <>
      {pays > 0 && <Count glyph="hype" {...props.fit} prefix="−" n={pays} attrs={{ "data-end-pays": o.payload, ...air }} tip={{ title: `Holding the door takes ${pays} Hype`, line: "Crowd Barrier: your Hype pays first, and your health only for the rest." }} />}
      {gets > 0 && <Count glyph="hype" {...props.fit} prefix="+" n={gets} attrs={{ "data-end-gets": o.payload, ...air }} tip={{ title: `The hits give you ${gets} Hype`, line: "Reaction Shot: each hit on you gives Hype, blocked or not." }} />}
    </>
  );
  return props.then === undefined || pays + gets === 0 ? count : <span style={{ display: "inline-flex", alignItems: "center", gap: signsGap(props.fit), ...IN_THE_AIR }}>{count}</span>;
}

/** How many signs an end's Hype has. */
const hypeSigns = (o: EndOffer): number => (o.hype.pays > 0 ? 1 : 0) + (o.hype.gets > 0 ? 1 : 0);
/** Whether they stand on the line of its price: there is room for two lines under an end, and the signs have the other. A price of half his health or more has its line alone. */
const hypeByPrice = (o: EndOffer, hp: number): boolean => hypeSigns(o) > 0 && pricedEnd(o) && !takesHalf(o, hp);
/** How wide one of them is there, with the room before it. */
const HYPE_W = 40;

/** What an end costs in health, with what it does to his Hype behind it where the two share a line (`hypeByPrice`). */
function PaysUnder(props: Parameters<typeof CostUnder>[0]) {
  const o = props.then ?? props.o;
  if (!hypeByPrice(o, props.hp)) return <CostUnder {...props} />;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, flex: "none" }}>
      <CostUnder {...props} w={props.w - hypeSigns(o) * HYPE_W} />
      <HypeUnder o={props.o} then={props.then} fit={{ keeps: true, size: 14 }} />
    </span>
  );
}

/** Whether an end does something else to the Doorman by his own door as the card in the air would have it. */
export const doorsOther = (o: EndOffer, then: EndOffer | undefined): boolean => then !== undefined && (then.doors?.swings !== o.doors?.swings || then.doors?.shuts !== o.doors?.shuts || then.doors?.back !== o.doors?.back);

/** What an end does to the Doorman by his own door, beside the hits that Block stops: the Fright, or the door shut on him; and his cell opened from inside where he comes back (2026-12-22). `then`: as `DoorUnder` has it. */
function DoorsUnder(props: { readonly o: EndOffer; readonly then?: EndOffer | undefined; /** `Count`'s. */ readonly keeps: boolean }) {
  if (doorsOther(props.o, props.then)) return <span data-preview="" style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 3, ...IN_THE_AIR }}><DoorsUnder o={props.then!} keeps={props.keeps} /></span>;
  const d = props.o.doors;
  if (d === null || (d.swings === 0 && !d.back)) return null;
  const tip = doorsTip(d);
  return (
    <>
      {d.shuts ? <Count glyph="shut" size={16} keeps={props.keeps} n={null} attrs={{ "data-own-door-under": "shuts" }} tip={tip} /> : d.swings > 0 && <Count glyph="swing" size={16} keeps={props.keeps} n={d.swings} attrs={{ "data-own-door-under": "swings" }} tip={tip} />}
      {d.back && <Count glyph="opensOwn" size={16} keeps={props.keeps} n={null} attrs={{ "data-comes-back-under": "" }} tip={tip} />}
    </>
  );
}

/** What an end does to the cage, under it: the door shut (his chalk), the cage burst (a warning, with how many get out). `then`: as the card in the air would have it, dashed, where that is something else. */
function DoorUnder(props: { readonly o: EndOffer; readonly then?: EndOffer | undefined; readonly held: DoorTrophies; readonly fit: SignFit }) {
  const { o, then, held, fit } = props;
  if (then?.oneHand !== undefined && (then.does === "none" || then.does === "shut") && then.hits.bars === 0) return null;
  if (then === undefined || (then.does === o.does && then.tramples === o.tramples && barsGone(then) === barsGone(o))) return <DoorDoes o={o} held={held} fit={fit} />;
  if (!doorShown(then)) return null;
  return <span data-door-then={then.does} data-preview="" style={{ display: "inline-flex", alignItems: "center", gap: signsGap(fit), borderRadius: 3, ...IN_THE_AIR }}><DoorDoes o={then} held={held} fit={fit} air /></span>;
}

/** How a sign under an end is drawn (`Count`): as large as the player has the words; as at the normal ones, where a row stands under it; or narrower too, where three or more share that row. */
type SignFit = { readonly keeps: boolean; readonly size: 15 | 14 };
const signsGap = (fit: SignFit): number => (fit.size === 14 ? 4 : 6);

/** The bars that break at an end. */
const barsGone = (o: EndOffer): number => (o.does === "holds" || (o.does === "open" && o.stays !== undefined) ? o.stays!.breaks : o.hits.bars);

function DoorDoes(props: { readonly o: EndOffer; readonly held: DoorTrophies; readonly fit: SignFit; /** Only as the card in the air would have it: nothing is claimed of the end as it is. */ readonly air?: boolean }) {
  const { o, fit } = props;
  // Bars put up with nothing in the cage wait for his next turn: END TURN's own words say it (`endLine`), and a count
  // stands here only of what the end changes. Regression (the first player, shot 0085, 2026-12-22): six bars stood again on his next turn, and nothing had told him.
  // A4 r3 (LN719): the bars that will break, beside what the door does, so the cut is on the screen before the press.
  const gone = barsGone(o);
  const breaks = gone === 0 ? null : <Count glyph="bars" tone="warn" {...fit} prefix="−" n={gone} field={VALUE.breaks(o.payload)} attrs={{ "data-door-breaks": String(gone) }} tip={{ title: `${gone} ${gone === 1 ? "bar breaks" : "bars break"}`, line: o.does === "holds" ? heldIn(o) : o.stays !== undefined ? burstSaid(o, props.held.waned).join(" ") : breaksLine(o) }} />;
  if (o.does === "none" || o.does === "holds") return breaks;
  if (o.does === "open")
    return (
      <>
        <Count glyph="waits" tone="his" {...fit} n={null} attrs={{ "data-door-does": "open" }} tip={{ title: STAYS_OPEN.slice(0, -1), line: WAITS_THERE }} />
        {breaks}
      </>
    );
  const claims = props.air === true ? [] : endClaims(o);
  if (o.does === "burst" && o.out.length === 0)
    return (
      <>
        {breaks}
        {o.stays?.loosens === true && <Count glyph="chain" tone="warn" {...fit} n={null} attrs={{ "data-tears-off": "" }} tip={{ title: "One more chain", line: `${o.stays.name} tears it off as the bars give, so it pushes harder next turn.` }} />}
      </>
    );
  if (o.does === "burst")
    return (
      <Claimed claims={claims}>
        <Count glyph="burst" tone="warn" {...fit} n={o.out.length} field={VALUE.lets(o.payload)} attrs={{ "data-door-does": "burst" }} tip={{ title: `${cap(numberWord(o.out.length))} ${o.out.length === 1 ? "gets" : "get"} out`, line: o.stays === undefined ? `${cap(burstClause(o.out.length, props.held.waned))}. ${breaksLine(o)}`.trim() : burstSaid(o, props.held.waned).join(" ") }} />
        {o.tramples !== undefined && <Count glyph="scare" tone="his" {...fit} n={o.tramples} attrs={{ "data-tramples": String(o.tramples) }} tip={{ title: `${o.tramples} Fright on everything`, line: tramplesSaid(o.tramples) }} />}
        {breaks}
      </Claimed>
    );
  return (
    <Claimed claims={claims}>
      {/* In a room one hand long the button itself says that the door shuts. */}
      {o.oneHand === undefined && <Count glyph="shut" tone={o.clears || o.caught.length > 0 ? "his" : "warn"} {...fit} n={null} attrs={{ "data-door-does": "shut" }} tip={shutSays(o, props.held.padlock)} />}
      {breaks}
    </Claimed>
  );
}

/** Under the button of a room one hand long: the prizes he takes home, or that walking on costs nothing (as asked, 2026-12-24). `then`: as the card in the air would have it, dashed, where that is something else. */
function RoomUnder(props: { readonly o: EndOffer; readonly then: EndOffer | undefined }) {
  const o = props.then ?? props.o;
  const read = useRead(true), pays = o.oneHand?.pays ?? [];
  if (pays.length === 0 && !walksFree(o)) return null;
  const said = (
    <>
      {pays.map((r) => <HomeSign key={`${r.heads ?? ""}/${r.push ?? ""}/${r.pays}`} r={r} size={18} />)}
      {walksFree(o) && <CostsNothing px={read(PRICE_PX)} line="21px" />}
    </>
  );
  return homeKey(o) === homeKey(props.o) ? said : <span data-preview="" style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 4, borderRadius: 3, ...IN_THE_AIR }}>{said}</span>;
}

/** Whether what an end does to the cage draws anything (`DoorDoes`). */
const doorShown = (o: EndOffer): boolean => (o.does === "holds" ? o.stays!.breaks > 0 : o.does !== "none" || o.hits.bars > 0);

/** How many signs END TURN has beside its price of so much of `hp`: the prizes of a room one hand long, what the door does (there the button says that it shuts), Stampede's Fright, the bars that break, the Doorman's own door and his cell opened from inside, what stops the hits, the skull, his Hype. */
const signsBeside = (o: EndOffer, hp: number): number =>
  (o.oneHand?.pays.length ?? 0) + (hypeByPrice(o, hp) ? 0 : hypeSigns(o)) + [o.does === "burst" || o.does === "open" || (o.does === "shut" && o.oneHand === undefined), o.tramples !== undefined, barsGone(o) > 0, o.doors !== null && o.doors.swings > 0, o.doors?.back === true, stoppedBy(o) !== null, o.endsRun].filter((on) => on).length;

/**
 * The signs over an end's price, or over the card SCP-106 takes (`under`): all in one row, for the page has no room for three.
 * Regression (1728 by 934, 2026-12-24): the skull took a row of its own, and the price of a turn that ended the run was cut by the page's foot.
 */
const SignsOver = (props: { readonly under: boolean; readonly gap: number; readonly children: ReactNode }) => (props.under ? <span data-signs-over="" style={{ display: "inline-flex", alignItems: "center", gap: props.gap, flex: "none" }}>{props.children}</span> : <>{props.children}</>);

/**
 * What an end does, under its own key and in that key's column, with no frame, for it is read.
 * Regression (T7 r10 p1, looker-screen 5, 2026-12-15): under HOLD DOOR and END TURN the rows stood side by side as
 * "✚−12 ✷4+? ▥1 ✷10+?", and which numbers were whose was not plain.
 *
 * Its chips never leave the control's own column: a long row breaks in two. Regression (the first player, shot 0102,
 * 2026-12-22): END TURN's row was wider than its column, and its "2 get out" stood under HOLD DOOR.
 *
 * The counts with no figure of their own (this, the cage's plate,
 * the counts and dares by his plate) wait for him to stand in his place, as a figure's plate waits for its figure.
 * Regression (G2 r1 p1, the first-timer, 2026-12-17): the cage's plate, the Hype chip and END TURN's "✸12" stood on the
 * page for about 600 ms before he and the things walked in.
 */
function EndUnder(props: { readonly o: EndOffer; readonly waits?: boolean; readonly children: ReactNode }) {
  const arrived = useArrived(HERO);
  return (
    <span style={{ width: "100%", height: ENDS_UNDER, display: "flex", alignItems: "flex-start", justifyContent: "center", flex: "none" }}>
      <span data-end-under={props.o.payload} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", columnGap: 6, rowGap: 1, maxWidth: "100%", minHeight: 24, ...arrivedStyle(arrived) }}>
        {props.waits !== true && props.children}
      </span>
    </span>
  );
}

/** The next-video disc's label: the shell's capitals for a control's words (LN24: it keeps its plain words; gfx/input/dress.spec.ts reads exactly these). */
export const END_TURN_WORDS = "END TURN";
/**
 * The same disc's in a room one hand long, in these words as asked, 2026-12-24: he walks on while nobody is awake and nothing
 * is in the cage, and shuts the door as soon as somebody is. A foot in the door leaves it open, and the turn just ends.
 */
export const WALK_ON_WORDS = "WALK ON";
export const SHUT_DOOR_WORDS = "SHUT THE DOOR";
export const endWords = (o: Pick<EndOffer, "oneHand" | "does">): string => (o.oneHand === undefined || o.does === "open" ? END_TURN_WORDS : o.oneHand.walks ? WALK_ON_WORDS : SHUT_DOOR_WORDS);
/** What walking on costs, under it, as asked, 2026-12-24. */
export const COSTS_NOTHING = "Costs nothing";
export const walksFree = (o: EndOffer): boolean => o.oneHand?.walks === true && !pricedEnd(o);
/** What an end of such a room brings home, to be told from another's. */
const homeKey = (o: EndOffer): string => `${walksFree(o)} ${(o.oneHand?.pays ?? []).map((r) => `${r.heads ?? ""}/${r.push ?? ""}/${r.pays}`).join()}`;
/** Whether an end's price is only the hit that still comes: in such a room it stands under the button as the fist it has over the thing's head (as asked, 2026-12-24). */
export const hitOnly = (o: EndOffer): boolean => o.oneHand !== undefined && o.costs > 0 && o.costs === o.hits.afterBlock;
/** The held door's words, as plain. */
export const HOLD_WORDS = "HOLD DOOR";
/** A4 r3 (LN697): at the open door of SCP-3125's room, the end that goes in, and the one that walks away (its words as asked, 2026-12-23). */
export const GO_IN_WORDS = "GO IN";
export const WALK_AWAY_WORDS = "WALK AWAY";

const { labelH: LABEL_H, gap: GAP } = ENDS;

const LABEL: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: LABEL_H, padding: "0 6px", boxSizing: "border-box", whiteSpace: "nowrap", ...MAIN_FACE, fontSize: "var(--fs-lg)", flex: "none" };

/**
 * When an end of the turn the player pressed was last taken, on the clock a press's `timeStamp` reads
 * (`performance.now()`): set once the press's step has run, which holds the page for seconds while the things take their
 * turn. A press made before then was made while the turn was ending, and is dropped (`endGate`), wherever it lands.
 * Regression (the kit's shell-touch verifier, 2026-12-19): a quick double tap on END TURN ended two turns, the second
 * tap running after the things' turn and pressing the next turn's END TURN.
 */
let endTaken = Number.NEGATIVE_INFINITY;

/** The handlers round the ends' controls that drop a press made while the turn was ending (`endTaken`). */
export type EndGate = {
  readonly onPointerDownCapture: (e: { readonly timeStamp: number }) => void;
  readonly onClickCapture: (e: { readonly timeStamp: number; preventDefault(): void; stopPropagation(): void }) => void;
  readonly onClick: (e: { readonly target: EventTarget | null }) => void;
};

/**
 * The ends' gate (`endTaken`): a press stamped before the last end was taken goes nowhere; a press taken stamps it. And a
 * press begun while the turn was not his (`live` false: the foe's replay playing) goes nowhere either, though its click
 * comes once the turn is his. Regression (the phone unit's second player, 2026-12-19): a tap during the foe's replay
 * skipped it, and its click ended the turn just begun.
 */
export function endGate(now: () => number = () => performance.now(), live: () => boolean = () => true): EndGate {
  // Whether the press the next click ends began on his turn; null for a click with no press (the keys).
  let pressLive: boolean | null = null;
  return {
    onPointerDownCapture: () => {
      pressLive = live();
    },
    onClickCapture: (e) => {
      const began = pressLive;
      pressLive = null;
      if (e.timeStamp >= endTaken && began !== false) return;
      e.preventDefault();
      e.stopPropagation();
    },
    // After the control's own press has run its step (the click's bubble, past the control).
    onClick: (e) => {
      const t = e.target as Element | null;
      if (t !== null && typeof t.closest === "function" && t.closest("[data-action-key]") !== null) endTaken = now();
    },
  };
}

/** The ends' gate for a page's END TURN and HOLD DOOR, kept across its renders: a press begun while the foe's replay plays is not his. */
export function useEndGate(): EndGate {
  const store = useStore();
  return useMemo(() => endGate(undefined, () => store.getSnapshot().shell.replayKind !== "other"), [store]);
}

/** Which end's key the pointer is on, or a finger is held on, told to `point` as it changes: for the ends' own box. */
export function useEndPointed(point: ((on: EndOffer["payload"] | null) => void) | undefined): Pick<HTMLAttributes<HTMLElement>, "onPointerOver" | "onPointerLeave" | "onPointerDown"> {
  const holding = useRef<(() => void) | null>(null);
  useEffect(() => () => holding.current?.(), []);
  return useMemo(() => {
    if (point === undefined) return {};
    const of = (t: EventTarget): EndOffer["payload"] | null => {
      const key = (t as Element).closest?.("[data-control]")?.getAttribute("data-control");
      return key === CONTROL.endTurn ? "press" : key === CONTROL.holdDoor ? "hold" : null;
    };
    return {
      onPointerOver: (e) => void (e.pointerType !== "touch" && point(of(e.target))),
      onPointerLeave: (e) => void (e.pointerType !== "touch" && point(null)),
      onPointerDown: (e) => {
        const on = of(e.target);
        if (e.pointerType !== "touch" || on === null) return;
        holding.current?.();
        holding.current = holdReads(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, () => true, { show: () => point(on), done: () => point(null) });
      },
    };
  }, [point]);
}

/** Whether a key's press was made while the turn was ending (`endTaken`), and marks one taken (the fight's E and H). */
export const endKeyStale = (timeStamp: number): boolean => timeStamp < endTaken;
export const endKeyTaken = (now: () => number = () => performance.now()): void => void (endTaken = now());

/**
 * END TURN's face: the next-video disc in a light ring, found first on the dark band in a blurred picture. `lit`: no card
 * in his hand can be played, so it swells once, and stays filled with his chalk (both asked 2026-12-23).
 */
export function EndFace(props: { readonly size: number; readonly lit: boolean }) {
  const moves = levelOf(useSnap().shell.settings.motion) !== "off";
  const { size, lit } = props;
  const ring = Math.max(2, Math.round(size * 0.055));
  return (
    <span {...(lit ? { "data-nothing-left": "" } : {})} style={{ display: "block", flex: "none", borderRadius: "50%", boxShadow: `0 0 0 ${ring}px var(--chip)${lit ? `, 0 0 ${ring * 5}px ${ring * 2}px var(--chip)` : ""}`, ...(lit && moves ? { animation: "beast-end-lights 460ms ease-out" } : {}) }}>
      {lit && moves && <style>{END_LIGHTS}</style>}
      <DiscFace size={size} mark="next" lit={lit} />
    </span>
  );
}
const END_LIGHTS = "@keyframes beast-end-lights { 35% { transform: scale(1.16); } }";

/**
 * The ends of the turn (2.5, 2.6): the next-video disc, which presses (`CONTROL.endTurn`, `endTurn:press`), its label "END
 * TURN", its tooltip and accessible name its offer's name ("End turn: shut the door on two"); while the pack offers
 * `hold`, the held door beside it (`CONTROL.holdDoor`), its own name and price. Under each, what it does to the cage and
 * the hits after it. `disabled`: drawn, and taking nothing.
 */
export function Ends(props: EndsProps) {
  const press = props.ends.find((o) => o.payload === "press") ?? null;
  const hold = props.ends.find((o) => o.payload === "hold") ?? null;
  // A4 r3: going in stands where the held door does; the cage is empty at the open door, so the two never stand together.
  const enter = hold === null ? (props.ends.find((o) => o.payload === "enter") ?? null) : null;
  const cage = (useSnap().obs as BeastObs | null)?.turn?.cage ?? null;
  const gate = useEndGate(), points = useEndPointed(props.point);
  const held: DoorTrophies = { padlock: cage?.padlock === true, waned: cage === null ? null : wanedSaid(cage) };
  // A short cage's hold not offered: the next-video disc says why.
  const noHold = cage === null ? null : heldOffLine(cage.door);
  const b = props.box;
  if (press !== null && enter !== null) return <DoorChoices press={press} enter={enter} box={b} disabled={props.disabled} />;
  if (press === null && hold === null) return null;
  // END TURN's own column at the box's right, whether or not the held door stands beside it: it is always in one place, and
  // UNDO at its right hand (asked 2026-12-23). Regression: it stood 60 px to the left on a turn with no door to hold.
  const discW = endTurnColumn(b);
  const holdW = b.w - discW - GAP;
  const disc = endDisc(b).w;
  return (
    <div data-region="ends" role="group" aria-label="The end of your turn" {...gate} {...points} style={{ ...at(b), display: "flex", flexDirection: "row-reverse", alignItems: "flex-end", gap: GAP, zIndex: "var(--z-live)" }}>
      {press !== null && <EndTurnDisc o={press} alone={hold === null} then={props.then?.find((o) => o.payload === "press")} free={props.free} lit={props.lit === true} waits={props.waits ?? null} hp={props.hp} w={discW} disc={disc} held={held} noHold={noHold} disabled={props.disabled} />}
      {hold !== null && <HoldDoor o={hold} then={props.then?.find((o) => o.payload === "hold")} waits={props.waits ?? null} hp={props.hp} w={holdW} h={disc + LABEL_H + GAP} held={held} disabled={props.disabled} />}
    </div>
  );
}

/**
 * The two ends at the open door of SCP-3125's room: choices of one size, each saying what it does (as asked, 2026-12-23).
 * Regression: GO IN stood small beside the END TURN of every other turn, which never said that it walked away from the room.
 */
function DoorChoices(props: { readonly press: EndOffer; readonly enter: EndOffer; readonly box: Rect; readonly disabled: boolean }) {
  const b = props.box;
  const gate = useEndGate();
  const goes = useTip({ ...ENTER_TIP, key: GO_IN_KEY }), leaves = useTip({ title: props.press.name, line: "", key: PRESS_KEY });
  const h = Math.min(84, Math.floor((b.h - GAP) / 2));
  const face: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: b.w, height: h, padding: "0 6px", minHeight: 0, boxSizing: "border-box", whiteSpace: "nowrap", fontSize: LOUD_FS.lg };
  const icon = Math.min(34, h - 16);
  return (
    <div data-region="ends" role="group" aria-label="The end of your turn" {...gate} style={{ ...at(b), display: "flex", flexDirection: "column", justifyContent: "center", gap: GAP, zIndex: "var(--z-live)" }}>
      <ActionButton actionKey={props.disabled ? null : props.enter.key} moveOn="go-in" control={CONTROL.goIn} tip={goes} attrs={MAIN_KEY} style={face}>
        <Glyph name="gate" size={icon} />
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, lineHeight: 1 }}>
          <span className="display">{GO_IN_WORDS}</span>
          <EndHeals o={props.enter} px={17} />
          <RisksWin px={17} />
        </span>
      </ActionButton>
      <ActionButton actionKey={props.disabled ? null : props.press.key} moveOn="end-turn" control={CONTROL.endTurn} tip={leaves} style={face}>
        <DiscFace size={icon} mark="next" />
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, lineHeight: 1 }}>
          <span className="display">{WALK_AWAY_WORDS}</span>
          {props.press.costs === 0 && <CostsNothing px={17} />}
        </span>
      </ActionButton>
    </div>
  );
}

/** The open door of SCP-3125's room, pressed, goes in as GO IN does (as asked, 2026-12-23). `box`: the door as it is drawn. Nothing on any other turn. */
export function DoorWay(props: { readonly ends: readonly EndOffer[]; readonly box: Rect | null }) {
  const enter = props.ends.find((o) => o.payload === "enter");
  const gate = useEndGate();
  const tip = useTip({ ...ENTER_TIP, key: GO_IN_KEY });
  if (enter === undefined || props.box === null) return null;
  return (
    <div {...gate} style={{ ...at(props.box), zIndex: "var(--z-live)" }}>
      <ActionButton actionKey={enter.key} control={CONTROL.openDoor} tip={tip} label={GO_IN_WORDS} style={{ width: "100%", height: "100%", padding: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>
        {null}
      </ActionButton>
    </div>
  );
}

/**
 * The cards of a hand he can play now. None where the run's deal says how many a turn (fight.tsx `playsLeft`): that count
 * stands in the draw pile's place, and "your whole hand, every turn" is untrue there. None either from the press of END TURN
 * until his new hand lies there (`theirs`). Regression (his run filmed to its end, 2026-12-24): over the one card left it
 * said "1 OF 5 FREE TO PLAY" through all the things did, of the hand that was still to come, and then counted that up.
 */
export function freeNow(hand: readonly { readonly playable: boolean }[], theirs: boolean, toPlay: { readonly left: number } | null = null): Free | null {
  const n = hand.filter((h) => h.playable).length;
  return theirs || toPlay !== null || n === 0 ? null : { n, of: hand.length };
}

/**
 * On his own turn, whether all that is left to press is END TURN: no card of his hand can be played, and no other end is
 * offered (`EndFace` is lit). Never while the things take theirs, when his hand is gone. Regression (a stranger on Hard,
 * 2026-12-24): over a cage four bars short it was lit, which would have let the cage burst, and HOLD DOOR beside it was not.
 */
export const nothingLeft = (hand: readonly { readonly playable: boolean }[], theirs: boolean, ends: readonly Pick<EndOffer, "payload">[]): boolean => !theirs && !hand.some((h) => h.playable) && ends.every((o) => o.payload === "press");

/** What the count of the free cards says; on a phone END TURN's own hold says it, where its press has nothing else to say. */
export const FREE_TIP: TipWords = { title: "Every card is free", line: "You can play your whole hand, every turn." };

/**
 * The cards he can still play, over END TURN: every card is free, and nothing on the page said so.
 * 2026-12-22 (the owner, BRIEF 5.99): "a short reminder stays by the button". Gone with the last card he can play.
 * `inControl`: drawn small inside a phone's END TURN, at `px`, whose own hold is read there; "narrow" beside its disc.
 */
export function FreeCards(props: { readonly free: Free | null; readonly inControl?: "wide" | "narrow"; readonly px?: number }) {
  const tip = useTip(FREE_TIP);
  if (props.free === null) return null;
  const { n, of } = props.free;
  // Of how many, and that they can be played: "5 CARDS FREE" was read as a price alone, and whether it was the whole hand was a guess (a first look, 2026-12-23).
  const [lead, words] = props.inControl === "narrow" ? ["", " FREE"] : of > n ? ["", ` OF ${of} FREE TO PLAY`] : [of > 1 ? "ALL " : "", " FREE TO PLAY"];
  return (
    <span {...(props.inControl === undefined ? tip : {})} data-free-cards={String(n)} className="display" style={{ ...(props.inControl === undefined ? { fontSize: "var(--fs-md)", lineHeight: 1.1 } : { fontSize: props.px ?? 14, lineHeight: 1 }), whiteSpace: "nowrap", flex: "none" }}>
      {lead}
      <span data-value-of={VALUE.free}>{n}</span>
      {words}
    </span>
  );
}

/**
 * The next card, face down beside the one he holds (deals/one-more-crisp.ts), with the odds that it is Buffering on its
 * back: lit while something is in the cage to lose. Where no card is left to come up, only its place. `small`: a phone's tab.
 */
export function NextUp(props: { readonly next: NonNullable<CageView["next"]>; readonly risks: boolean; readonly box: Rect; readonly small?: boolean }) {
  const { of, stops, safe } = props.next;
  const small = props.small === true;
  const tip = useTip({ title: of === 0 ? "No next card" : "The next card", line: `${nextSaid(props.next)}${of === 0 ? "" : ` It comes up as you play the one you hold${stops > 0 ? ": Buffering ends your turn, and the cage bursts" : ""}.`}` });
  const hot = props.risks && stops > 0;
  const [odds, on] = of === 0 ? ["LAST CARD", null] : stops === 0 ? ["SAFE", `NEXT ${safe}`] : [`${stops} IN ${of}`, "BUFFERING"];
  return (
    <div {...tip} data-next-card={`${stops}/${of}`} role="img" aria-label={nextSaid(props.next)} style={{ position: "absolute", left: props.box.x, top: props.box.y, width: props.box.w, height: props.box.h, boxSizing: "border-box", borderRadius: "var(--radius-card)", ...(of === 0 ? { border: "var(--stroke-hair) dashed var(--line)" } : { border: "var(--stroke) solid var(--card-frame)", background: "var(--back)" }) }}>
      <span className="display" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: small ? 1 : 4, padding: small ? "2px 6px" : "8px 10px", borderRadius: 4, whiteSpace: "nowrap", lineHeight: 1, ...(of === 0 ? { color: "var(--paper)" } : hot ? { background: "var(--hot)", color: "var(--on-hot)" } : { background: "var(--card)", color: "var(--on-card)" }) }}>
        <span style={{ fontSize: small ? 16 : of === 0 ? 24 : 26 }}>{odds}</span>
        {on !== null && <span style={{ fontSize: small ? 14 : 20 }}>{on}</span>}
      </span>
    </div>
  );
}

/** The letters of the disc's words, as large as END TURN's where `room` has them: a room one hand long says more in as wide a place, and beside HOLD DOOR in its own column. */
const wordsPx = (words: string, room: number): number => [LOUD_FS.lg, LOUD_FS.md].find((px) => widthOf(words, px, "loud") + LABEL_SIDES <= room) ?? LOUD_FS.sm;
const LABEL_SIDES = 16;
/** How far past its column the disc's words may stand at each side with no other end beside it: UNDO stands higher (table.tsx `endDisc`). */
const PAST = 22;

/**
 * Round an end's key: while the price or the door under it is as the card that is up would have it (`then`), a finger's press
 * lays that card back, for the press would play none, and the next one ends the turn for what it says (ui/hand/TurnEnds.tsx).
 * A mouse needs no such press: with it on the key nothing counts a card (fight.tsx `onEnd`).
 */
export const EndsAsSaid = ({ o, then, children }: { readonly o: EndOffer; readonly then: EndOffer | undefined; readonly children: ReactNode }) => (
  <TurnEnds held={then !== undefined && (then.costs !== o.costs || then.hype.pays !== o.hype.pays || then.does !== o.does || endWords(then) !== endWords(o) || homeKey(then) !== homeKey(o))}>{() => children}</TurnEnds>
);

/** An end's words where the player has them larger: as large as stand in `w`, the key's own width, and never under `px`. */
const wordsMost = (words: string, px: number, w: number): number => Math.max(px, Math.floor(w / widthOf(words, 1, "loud")));

// The next-video mark is only the face. The control keeps its plain label, the pack's name and the press key.
function EndTurnDisc(props: { readonly o: EndOffer; /** No other end stands beside it. */ readonly alone: boolean; readonly then: EndOffer | undefined; readonly free: Free | null; readonly lit: boolean; readonly waits: Awaited; readonly hp: number; readonly w: number; readonly disc: number; readonly held: DoorTrophies; readonly noHold: string | null; readonly disabled: boolean }) {
  const o = props.o;
  const waits = useAwaited(props.waits);
  const tip = useTip({ title: o.name, line: waits ? "" : endLine(o, props.held, props.noHold), key: PRESS_KEY });
  const said = props.then ?? o, priced = pricedEnd(said), sinks = o.sinks?.name, keeps = priced || sinks !== undefined;
  // The card he takes stands under all else by its name, or among the signs where they and a price have both rows.
  const signs = signsBeside(said, props.hp), named = sinks !== undefined && !(priced && signs > 0), row = signs + (sinks === undefined || named ? 0 : 1);
  const fit: SignFit = { keeps, size: keeps && row > 2 ? 14 : 15 };
  const cost = <PaysUnder o={o} hp={props.hp} then={props.then} w={props.w} keeps={keeps} />;
  const words = endWords(said), px = wordsPx(words, props.w + (props.alone ? 2 * PAST : 0)), larger = useLarger();
  return (
    <div style={{ width: props.w, display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, flex: "none" }}>
      <FreeCards free={props.free} />
      <EndsAsSaid o={o} then={waits ? undefined : props.then}>
        <ActionButton actionKey={props.disabled ? null : o.key} moveOn="end-turn" control={CONTROL.endTurn} tip={tip} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, padding: 0, minHeight: 0, background: "transparent", border: "none", ...HOLDS }}>
          <EndFace size={props.disc} lit={props.lit} />
          <span {...(words === endWords(o) ? {} : { "data-preview": "" })} className="display" style={{ ...LABEL, fontSize: px < LOUD_FS.lg && !larger ? px : `min(var(--fs-lg), ${wordsMost(words, px, props.w - 14)}px)`, ...(words === endWords(o) ? {} : IN_THE_AIR) }}>
            {words}
          </span>
        </ActionButton>
      </EndsAsSaid>
      <EndUnder o={o} waits={waits}>
        <SignsOver under={keeps && row > 0} gap={signsGap(fit)}>
          {o.oneHand !== undefined && <RoomUnder o={o} then={props.then} />}
          <DoorUnder o={o} then={props.then} held={props.held} fit={fit} />
          <DoorsUnder o={o} then={props.then} keeps={keeps} />
          {priced && said.endsRun && <DiesUnder o={said} />}
          {!priced && cost}
          {!hypeByPrice(said, props.hp) && <HypeUnder o={o} then={props.then} fit={fit} />}
          {sinks !== undefined && !named && <SinksUnder name={sinks} w={props.w} narrow />}
        </SignsOver>
        {priced && cost}
        {named && <SinksUnder name={sinks} w={props.w} narrow={false} />}
      </EndUnder>
    </div>
  );
}

/** His Hype under HOLD DOOR, which has few signs. */
const HOLD_FIT: SignFit = { keeps: true, size: 15 };

function HoldDoor(props: { readonly o: EndOffer; readonly then: EndOffer | undefined; readonly waits: Awaited; readonly hp: number; readonly w: number; readonly h: number; readonly held: DoorTrophies; readonly disabled: boolean }) {
  const o = props.o;
  const waits = useAwaited(props.waits);
  const tip = useTip({ title: o.name, line: waits ? "" : endLine(o, props.held), key: HOLD_KEY });
  const said = props.then ?? o, priced = pricedEnd(said), over = priced && !hypeByPrice(said, props.hp) && hypeSigns(said) > 0, icon = Math.max(24, Math.min(44, props.h - LABEL_H - 2 * GAP));
  return (
    <div style={{ width: props.w, display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, flex: "none" }}>
      <EndsAsSaid o={o} then={waits ? undefined : props.then}>
        <ActionButton actionKey={props.disabled ? null : o.key} moveOn="hold-door" control={CONTROL.holdDoor} tip={tip} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: GAP, width: "100%", height: props.h, padding: "4px 2px 0", minHeight: 0, boxSizing: "border-box", ...HOLDS }}>
          <Glyph name="hold" size={icon} />
          <span className="display" style={{ height: LABEL_H, display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", fontSize: `min(var(--fs-md), ${wordsMost(HOLD_WORDS, LOUD_FS.md, props.w - 16)}px)`, flex: "none" }}>
            {HOLD_WORDS}
          </span>
        </ActionButton>
      </EndsAsSaid>
      <EndUnder o={o} waits={waits}>
        <SignsOver under={priced && (said.endsRun || (said.oneHand?.pays.length ?? 0) > 0 || over)} gap={6}>
          {o.oneHand !== undefined && <RoomUnder o={o} then={props.then} />}
          {priced && said.endsRun && <DiesUnder o={said} />}
          {over && <HypeUnder o={o} then={props.then} fit={HOLD_FIT} />}
        </SignsOver>
        <Claimed claims={endClaims(o)}>
          <PaysUnder o={o} hp={props.hp} then={props.then} w={props.w} keeps={false} />
          {!priced && <HypeUnder o={o} then={props.then} fit={HOLD_FIT} />}
        </Claimed>
      </EndUnder>
    </div>
  );
}

// ---- the counts a card brings (T3-noise-count (1), T5-chalk-shown; LN175) --------------------------------------------------------

/** The cards still at work, for their chip's hover: this fight, and this turn. */
export function powersLine(cage: CageCountsProps["cage"]): string {
  const said = (lead: string, xs: readonly string[]): string => (xs.length === 0 ? "" : `${lead}, ${xs.join("; ")}.`);
  return [said("This fight", cage.fight), said("This turn", cage.turn)].filter((s) => s !== "").join(" ");
}

/**
 * The counts by his plate that a card brings (2.9): Hype once a card in the deck names it (LN175: as built); the turn's
 * Loud on the speaker in a deck that reads it (T3-noise-count (1)); the Stick of Chalk's Fright while it waits for his
 * next card (T5-chalk-shown); the cards still at work, their words behind a hover. Nothing while none is drawn.
 */
export function CageCounts(props: CageCountsProps) {
  const arrived = useArrived(HERO);
  const c = props.cage;
  const pv = props.preview;
  const powers = c.fight.length + c.turn.length;
  const hype = hypeDrawn(c, props.held);
  // A card held or pointed at shows what it makes his Hype, read or not, and from none too (LN675): with none drawn yet,
  // the count stands with no number of its own while the card's ghost says what it would be.
  const hypeGhost = ghostOf(hype?.n ?? props.held ?? 0, pv?.hype);
  const chalkGhost = ghostOf(props.chalk, pv?.chalk);
  if (hype === null && hypeGhost === null && c.noise === null && props.chalk <= 0 && powers === 0) return null;
  return (
    <div data-region="cage-counts" style={{ ...at(props.box), display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", gap: 6, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      {hype !== null && <Count glyph="hype" chip="glass" n={hype.n} field={VALUE.hype} ghost={hypeGhost} attrs={CLEAR} tip={{ title: `Hype: ${hype.n}`, line: hype.read ? says("hype") : HYPE_UNREAD }} />}
      {hype === null && hypeGhost !== null && <Count glyph="hype" chip="glass" n={null} ghost={hypeGhost} attrs={{ ...CLEAR, "data-hype-after": String(hypeGhost) }} tip={{ title: `Hype after this card: ${hypeGhost}`, line: HYPE_UNREAD }} />}
      {c.noise !== null && <Count glyph="noise" chip="glass" n={c.noise} field={VALUE.noise} ghost={ghostOf(c.noise, pv?.noise)} attrs={CLEAR} tip={{ title: `Loud this turn: ${c.noise}`, line: firstSentence(says("noise")) }} />}
      {props.chalk > 0 && <Count glyph="chalk" tone="his" chip="glass" n={props.chalk} field={VALUE.chalk} ghost={chalkGhost} attrs={CLEAR} tip={{ title: `${TROPHIES.chalk.name}: ${props.chalk}`, line: `Your next card also gives every loose thing ${props.chalk} Fright.` }} />}
      {powers > 0 && <Count glyph="power" chip="glass" n={null} attrs={{ "data-powers": String(powers) }} tip={{ title: powers === 1 ? "A card still at work" : `${cap(numberWord(powers))} cards still at work`, line: powersLine(c) }} />}
    </div>
  );
}

/** What Hype says while no card in the deck reads it: what the cards that read it do with it (Worth the Hype, Cool Down, The Big Reveal, Crowd Barrier), and that none is held yet. */
export const HYPE_UNREAD = "Some cards turn it into Fright, Block or cards, or hold the door with it. You have none yet, and it never falls by itself.";

/**
 * Hype as the page draws it: the cage's view's, once a card in the deck reads it (`read`); else his Hype as the cage
 * holds it, once a card or a trophy has raised it, with what turns it into something behind its hover. Null while there
 * is none to show. Regression (G2 r1 p1, the first-timer, 2026-12-17): with The Tickle Monster ("Start each fight with 3
 * Hype") and Wait For It ("Gain 2 Hype") in a deck that read none, no Hype was on the page, and both looked broken.
 */
export function hypeDrawn(cage: Pick<CageView, "hype"> | null, held: number | undefined): { readonly n: number; readonly read: boolean } | null {
  if (cage?.hype !== null && cage?.hype !== undefined) return { n: cage.hype, read: true };
  return held !== undefined && held > 0 ? { n: held, read: false } : null;
}

// ---- the dares (6) -----------------------------------------------------------------------------------------------------------------

/** The Stunt Mat's line, said beside a forfeit while it waits. */
const matSaid = (mat: DareView["mat"]): string => (mat === true ? ` ${TROPHIES.stunt_mat.name} takes the first forfeit this fight.` : "");

/** An open dare's words for its hover, as the dare's own narration says it, by what this turn's doors have made of it. */
export function dareWords(d: DareView["open"][number], mat: DareView["mat"] = null): TipWords {
  if (d.clean !== undefined) {
    if (d.now === "won") return { title: "Dare met", line: `Your door shut on a calm cage. It pays ${d.pays} ${MONEY} as the turn ends.` };
    if (d.now === "lost") return { title: "Dare lost", line: `The cage was not calm as the door shut, or it burst. A forfeit of ${d.forfeit} health lands at the start of your next turn.${matSaid(mat)}` };
    return { title: `Dare: ${CLEAN_DOOR}`, line: `If it does, you get ${d.pays} ${MONEY}. If it doesn't, you lose ${d.forfeit} health at the start of your next turn.${matSaid(mat)}` };
  }
  if (d.empty !== undefined) {
    if (d.now === "won") return { title: "Dare met", line: `Your door shut with your hand empty. It pays ${d.pays} ${MONEY} as the turn ends.` };
    if (d.now === "lost") return { title: "Dare lost", line: `Your hand was not empty as the door shut, or the cage burst. A forfeit of ${d.forfeit} health lands at the start of your next turn.${matSaid(mat)}` };
    return { title: `Dare: ${EMPTY_DOOR}`, line: `${d.empty === 0 ? "It's empty now." : d.empty === 1 ? "One card is in it now." : `${cap(numberWord(d.empty))} cards are in it now.`} If the door shuts with none, you get ${d.pays} ${MONEY}. With any, you lose ${d.forfeit} health at the start of your next turn.${matSaid(mat)}` };
  }
  const spare = `with ${d.bet} or fewer to spare`;
  const pays = `${d.pays} ${MONEY}`;
  if (d.now === "won") return { title: "Dare met", line: `Your door${d.tight === true ? `'s bars held ${spare}` : ` shut on ${headWord(d.bet)} or more`}. As the turn ends it pays ${pays}.` };
  if (d.now === "lost") return { title: "Dare lost", line: `Your door${d.tight === true ? `'s bars did not hold ${spare}` : ` shut on fewer than ${headWord(d.bet)}`}. A forfeit of ${d.forfeit} health lands at the start of your next turn.${matSaid(mat)}` };
  return { title: `Dare: the next door${d.tight === true ? `'s bars hold ${spare}` : ` shuts on ${headWord(d.bet)} or more`}`, line: `If ${d.tight === true ? "they do" : "it does"}, you get ${pays}. If ${d.tight === true ? "they don't" : "it doesn't"}, you lose ${d.forfeit} health at the start of your next turn.${matSaid(mat)}` };
}

const DARE_CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 6px", minHeight: 24, boxSizing: "border-box", background: GLASS, color: PALETTE.paper, fontSize: READ, whiteSpace: "nowrap", flex: "none" };

/** A dare's end, on its chip, as its sound is heard. */
const DARE_ENDS = { ms: 240, frames: "@keyframes beast-struck { from { transform: rotate(-5deg) scaleX(0); } } @keyframes beast-dare-paid { from { transform: scale(1.35); } }" } as const;

/**
 * The chip of a dare the replay has told judged (coordinator, 2026-12-23: "A dare that is lost is struck through or falls
 * off as its sound is heard, a dare that is won is seen paid."): a lost one is struck through, a won one is filled with his
 * chalk and says what it paid. Its words keep their place under the pay, so the chips beside it stand still.
 */
function DareEnds(props: { readonly now: "won" | "lost"; readonly pays: number }) {
  const moves = useMoves();
  const anim = (name: string): CSSProperties => (moves ? { animation: `${name} ${DARE_ENDS.ms}ms ease-out backwards` } : {});
  return (
    <>
      {moves && <style>{DARE_ENDS.frames}</style>}
      {props.now === "lost" ? (
        <span data-struck="" style={{ position: "absolute", left: -3, right: -3, top: "calc(50% - 1.5px)", height: 3, borderRadius: 2, background: "currentColor", transform: "rotate(-5deg)", transformOrigin: "left", ...anim("beast-struck") }} />
      ) : (
        <span data-paid-dare="" style={{ position: "absolute", inset: -1.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, background: HIS, color: "var(--paper)", ...anim("beast-dare-paid") }}>
          <Glyph name="shut" size={16} />
          <Glyph name="prize" size={14} />
          <span>+{props.pays}</span>
        </span>
      )}
    </>
  );
}

function DareChip(props: { readonly i: number; readonly d: DareView["open"][number]; readonly mat: DareView["mat"]; /** It is open and out of reach. */ readonly noWin: NoWin | null; /** The replay has told it judged. */ readonly told: boolean; /** It is as the card in the air would leave it. */ readonly then: boolean }) {
  const d = props.d;
  const w = props.noWin === null ? dareWords(d, props.mat) : { title: NO_WIN, line: props.noWin.line };
  const tip = useTip(w);
  const lost = d.now === "lost";
  return (
    <span {...tip} {...CLEAR} data-thing="t:dare" data-dare={String(props.i)} data-dare-now={d.now} role="img" aria-label={`${w.title}. ${w.line}`} className="display" style={{ ...DARE_CHIP, ...(lost ? WARN : {}), ...(props.told ? { position: "relative" } : {}), border: `1.5px ${d.now === "open" ? "dashed color-mix(in srgb, var(--paper) 60%, transparent)" : "solid transparent"}`, ...(d.now === "won" ? { color: PALETTE.chalkLight } : {}) }}>
      {props.noWin === null ? <Glyph name={d.now === "won" ? "shut" : "dare"} size={16} /> : <NoWinMark of={props.noWin} />}
      {d.tight === true && "≤"}
      {d.clean !== undefined ? <Glyph name="into" size={14} /> : <span {...(props.then ? { "data-preview": "dare" } : { "data-value-of": VALUE.dareBet(props.i) })} style={d.empty === 0 ? { color: PALETTE.chalkLight } : undefined}>{d.empty ?? d.bet}</span>}
      {d.tight === true && <Glyph name="bars" size={14} />}
      {d.empty !== undefined && <Glyph name="deck" size={14} />}
      <Glyph name="forfeit" size={14} />
      <span data-value-of={VALUE.dareForfeit(props.i)}>{d.forfeit}</span>
      <Glyph name="prize" size={14} />
      <span data-value-of={VALUE.darePays(props.i)}>{d.pays}</span>
      {props.told && d.now !== "open" && <DareEnds now={d.now} pays={d.pays} />}
    </span>
  );
}

function ForfeitChip(props: { readonly n: number; readonly owed: boolean; readonly mat: DareView["mat"] }) {
  const line = props.owed ? `A dare lost as the last room cleared: a forfeit of ${props.n} health lands at this fight's first turn.` : `A forfeit of ${props.n} health lands at the start of your next turn.${matSaid(props.mat)}`;
  const tip = useTip({ title: props.owed ? "Forfeit owed" : "Forfeit due", line });
  return (
    <span {...tip} data-thing="t:forfeit" data-forfeit={props.owed ? "owed" : "due"} role="img" aria-label={line} className="display" style={{ ...DARE_CHIP, ...WARN }}>
      <Glyph name="forfeit" size={14} />
      {props.n}
    </span>
  );
}

/**
 * The open dares as the replay has judged them so far (`CageTold.dares`), so a dare met by the door that ends the fight is
 * drawn met before the page cuts. The dare tells them in the order it holds them, those a door of his own judged in the
 * turn among them, and those stand first: the first told is the first here.
 */
export function judgedSoFar(open: DareView["open"], told: readonly DareTold[]): DareView["open"] {
  return open.map((d, i) => {
    const t = told[i];
    return t === undefined ? d : { ...d, now: t.now, ...(t.now === "won" ? { pays: t.n } : {}) };
  });
}

const FORFEIT_CSS = `@keyframes beast-dare-snaps { 0%, 100% { transform: none; } 20% { transform: translateX(-3px) rotate(-3deg); } 60% { transform: translateX(3px) rotate(3deg); } }
@keyframes beast-dare-left { ${(50 * FORFEIT.snaps) / FORFEIT.breaks}% { transform: none; opacity: 1; } 100% { transform: translate(-9px, 26px) rotate(-24deg); opacity: 0; } }
@keyframes beast-dare-right { ${(50 * FORFEIT.snaps) / FORFEIT.breaks}% { transform: none; opacity: 1; } 100% { transform: translate(9px, 30px) rotate(28deg); opacity: 0; } }
@keyframes beast-forfeit-goes { 0%, 14% { transform: scale(.5); opacity: 0; } 25% { transform: scale(1); opacity: 1; animation-timing-function: cubic-bezier(.5,0,.8,.6); } 56% { transform: translate(var(--to-x), var(--to-y)) scale(1.7); opacity: 1; } 62%, 86% { transform: translate(var(--to-x), var(--to-y)) scale(1.5); opacity: 1; } 100% { transform: translate(var(--to-x), var(--to-y)) scale(1.5); opacity: 0; } }`;
/** How long a move of the page's own takes, at the speed the replay plays at. */
const usePaced = (ms: number): string => `${Math.round(ms * speedFactor[useSnap().shell.settings.speed])}ms`;

/** The sign of a dare whose forfeit lands: it snaps in two and falls, and is gone. */
function Breaks(props: { readonly how: "now" | "gone" | null; readonly children: ReactNode }) {
  const moves = useMoves();
  const ms = usePaced(FORFEIT.breaks), falls = usePaced(FORFEIT.breaks * 2);
  if (props.how === null) return props.children;
  // It keeps its place, so the chips beside it stand still.
  if (props.how === "gone" || !moves) return <span data-dare-broken="" style={{ display: "inline-flex", visibility: "hidden" }}>{props.children}</span>;
  const half = (name: string, cut: string): CSSProperties => ({ display: "inline-flex", clipPath: cut, animation: `beast-dare-${name} ${falls} ease-in both` });
  return (
    <span data-dare-broken="now" aria-hidden="true" style={{ position: "relative", display: "inline-flex", animation: `beast-dare-snaps ${ms} linear` }}>
      <style>{FORFEIT_CSS}</style>
      <span style={half("left", "polygon(-9% -30%, 58% -30%, 44% 48%, 55% 52%, 42% 130%, -9% 130%)")}>{props.children}</span>
      <span style={{ ...half("right", "polygon(58% -30%, 109% -30%, 109% 130%, 42% 130%, 55% 52%, 44% 48%)"), position: "absolute", inset: 0 }}>{props.children}</span>
    </span>
  );
}

/**
 * The loss of a lost dare on its way to him: from the sign that breaks, or on a fight's first turn from the note that says
 * whose it was (fight.tsx `ForfeitNote`), to `to`, where it stands while his health falls. Nothing with motion off: the number pops on him.
 */
export function ForfeitFlies(props: { readonly landed: readonly number[]; readonly to: { readonly x: number; readonly y: number } }) {
  const { landed, to } = props;
  const moves = useMoves();
  const here = useRef<HTMLSpanElement>(null);
  const [from, setFrom] = useState<{ readonly x: number; readonly y: number } | null>(null);
  const time = usePaced(FORFEIT.breaks + FORFEIT.flies + FORFEIT.stands);
  const n = landed.at(-1);
  useLayoutEffect(() => {
    const own = here.current?.getBoundingClientRect();
    const sign = (document.querySelector("[data-dare-broken=now]") ?? document.querySelector("[data-forfeit-landed]"))?.getBoundingClientRect();
    if (own === undefined || own.width === 0 || sign === undefined) return setFrom(null);
    const k = 100 / own.width;
    setFrom({ x: (sign.x + sign.width / 2 - own.x) * k, y: (sign.y + sign.height / 2 - own.y) * k });
  }, [landed.length]);
  if (n === undefined || !moves) return null;
  return (
    <>
      <style>{FORFEIT_CSS}</style>
      <span ref={here} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 100, height: 1, visibility: "hidden", pointerEvents: "none" }} />
      {from !== null && (
        <span key={landed.length} data-forfeit-goes={String(n)} aria-hidden="true" style={{ position: "absolute", left: from.x, top: from.y, zIndex: "var(--z-live)", pointerEvents: "none", "--to-x": `${to.x - from.x}px`, "--to-y": `${to.y - from.y}px`, animation: `beast-forfeit-goes ${time} linear both` } as CSSProperties}>
          <span className="display" style={{ ...DARE_CHIP, ...WARN, transform: "translate(-50%, -50%)", fontSize: 18 }}>
            <Glyph name="forfeit" size={18} />−{n}
          </span>
        </span>
      )}
    </>
  );
}

/**
 * His open dares and the forfeits due, as chips by his plate (2.9: "an open dare is a chip with its bet and its
 * forfeit"): the head count it bets on (the exact break's mark for one on a clean cage; for one on an empty hand the cards
 * in his hand, less the one in the air, 2026-12-24), its forfeit and its pay; a met one in his chalk, a lost one a warning; each
 * forfeit due at the next turn's start, and each owed from the last room, a chip of its own.
 */
export function DareChips(props: DareChipsProps) {
  const arrived = useArrived(HERO);
  const v = props.dare;
  if (v.open.length + v.due.length + props.owed.length === 0) return null;
  const told = props.told ?? [];
  const open = judgedSoFar(v.open, told);
  // The forfeits land in the order they were booked: those due before, then those of the dares lost since (mechanics/dare `settle`).
  const bills = [...v.due.map((_, i) => `d${i}`), ...open.flatMap((d, i) => (d.now === "lost" ? [`o${i}`] : []))];
  const landed = props.landed ?? 0;
  const breaks = (key: string): "now" | "gone" | null => {
    const k = bills.indexOf(key);
    return k < 0 || k >= landed ? null : k === landed - 1 ? "now" : "gone";
  };
  return (
    <div data-region="dares" style={{ ...at(props.box), display: "flex", flexWrap: "wrap", alignItems: "flex-start", alignContent: "flex-start", gap: 4, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      {open.map((lies, i) => {
        // A bet on his hand counts what he holds on the page: the card just let go is out of it before the fight's next word (2026-12-24: the sign counted it again till its replay was over).
        const byHand = lies.empty !== undefined && lies.now === "open", later = byHand ? props.then?.[i] : undefined, d = later ?? (byHand && props.hand !== undefined ? { ...lies, empty: props.hand } : lies);
        const noWin = later !== undefined ? null : d.empty !== undefined ? handNoWin(d, props.stuck === true) : d.now !== "open" || d.tight === true || d.clean !== undefined ? null : noWinOf(d.bet, v, props.things);
        return (
          <Breaks key={`o${i}`} how={breaks(`o${i}`)}><DareChip i={i} d={d} mat={v.mat} noWin={noWin} told={i < told.length} then={later !== undefined} /></Breaks>
        );
      })}
      {v.due.map((n, i) => (
        <Breaks key={`d${i}`} how={breaks(`d${i}`)}><ForfeitChip n={n} owed={false} mat={v.mat} /></Breaks>
      ))}
      {props.owed.map((n, i) => (
        <ForfeitChip key={`w${i}`} n={n} owed mat={v.mat} />
      ))}
    </div>
  );
}
