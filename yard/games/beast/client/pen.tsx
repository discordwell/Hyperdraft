// The pen's furniture on the fight page (the T7 fight unit, 2026-12-11; synthesis 2.4 and 2.8; asks T3-pen-screen,
// T3-pen-cage, T3-pen-push): one plate by the play disc with the pen's numbers (its bars over the push at the press,
// the days as his tally, the pot and Hype, the powers down, the bursts so far, what the press will do), the door's
// switch, the play disc that ends the turn, the hits after the press, and the hero's open dares. Numbers and glyphs at
// rest; every sentence is behind a hover (L74). The play disc's label says "End turn" (LN17, LN24); its tooltip and its
// accessible name say what the press will do ("End turn: shut the door on two", ask T4-door-heads met on the screen).
//
// Colours are the skin's: the shell's tokens, his chalk as the frame's mark (`--frame-mark`, the face's ring and the Route
// line's ink, which is his), the Site's steel as a button's own inks.

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/pen/words.ts";
import { look } from "./art.tsx";
import type { DareView, Door, DoorPlan, GlyphName, PenShown, PenTurn, PlayPreview, Shape, ThingLine } from "./shape.tsx";
import { CONTROL, KEY, VALUE } from "./shape.tsx";
import { pressTitle } from "./turn.tsx";

/** The run's money in the game's words (content `words.money`, LN124). */
const MONEY = "prize money";

/** His chalk: the frame's mark (his pink), else the skin's hot ink. */
export const CHALK = "var(--frame-mark, var(--hot))";

/** The key that presses the play disc (fight.tsx `fightKeys`), named in its tooltip. */
export const PRESS_KEY = "E";

const bars = (n: number): string => (n === 1 ? "bar" : "bars");
const days = (n: number): string => (n === 1 ? "day" : "days");
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/**
 * "the moth", "the moth and a chair", "both Night Guards", "two Hall Moths and a Drain Hands", "five things": a list of
 * names as a person says it, things of one name counted once. Regression (the looker-rules, T7 r1 p1, 2026-12-11): the
 * play disc said "Night Guard and Night Guard run into the pen".
 */
export function namesSaid(names: readonly string[], onBoard: ReadonlyMap<string, number> = new Map()): string {
  if (names.length === 0) return "";
  if (names.length > 3) return `${numberWord(names.length)} things`;
  const counts = new Map<string, number>();
  for (const x of names) counts.set(x, (counts.get(x) ?? 0) + 1);
  // A name that opens with its own "The" takes no second one, and the list says it in lower case: "the Counting Man".
  // Regression (all three lookers, T7 r7, 2026-12-12): "The The Counting Man runs into the pen."
  const bare = (x: string): string => x.replace(/^the\s+/i, "");
  const plural = (x: string): string => (/s$/i.test(bare(x)) ? bare(x) : `${bare(x)}s`);
  // Some of several of one name are said as some of them: "one of the Hall Moths". Regression (the looker-rules, T7 r2,
  // 2026-12-11): with two moths alike, "Hall Moth runs into the pen" did not say which, nor that the other did not.
  // One of its name is "the Office Chair": "Office Chair and two Hall Moths run into the pen" read with no article (the
  // looker-screen, T7 r6, 2026-12-12).
  const said = [...counts].map(([x, k]) => ((onBoard.get(x) ?? k) > k ? `${numberWord(k)} of the ${plural(x)}` : k === 1 ? `the ${bare(x)}` : `${counts.size === 1 && k === 2 ? "both" : numberWord(k)} ${plural(x)}`));
  return said.length === 1 ? said[0]! : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]!}`;
}

/** A drawing made in code (art.tsx `look`), as markup in a box: his tally, the open door over a held thing. */
export function DrawnBox(props: { readonly svg: string; readonly w: number; readonly h: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> }) {
  return <span {...props.attrs} aria-hidden="true" style={{ display: "inline-block", width: props.w, height: props.h, lineHeight: 0, flex: "none", pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.svg }} />;
}

/**
 * Danger, as packet section 16 draws it: a small chip of the Site's hazard yellow (the skin's highlighter, `--hot`) with
 * the ink on it, never a panel. His pink is only what he has done. Regression (the looker-rules, T7 r1 p1, 2026-12-11): a
 * burst coming, a push past the bars and a thing's panic were drawn in his pink.
 */
export const DANGER: CSSProperties = { background: "var(--hot)", color: "var(--on-hot)", borderRadius: 4, padding: "0 3px" };

/**
 * A glyph and its number, its words a tooltip; a number the page draws for the engine names its field (`field`). With
 * the NAMES setting on, the glyph's name stands under it, as the shell's intent and status chips do. Regression (the
 * first-timer, T7 r1 p1, 2026-12-11): with NAMES on, the pen's row, the class marks and the ticks stayed unnamed.
 */
export function Count(props: { readonly glyph: GlyphName; readonly n: number | string | null; readonly tip: TipWords; readonly field?: string | undefined; readonly hot?: boolean; readonly danger?: boolean; readonly ghost?: number | null; readonly attrs?: Readonly<Record<string, string>>; readonly lead?: ReactNode; readonly size?: number; readonly name?: string }) {
  const tip = useTip(props.tip);
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(props.glyph);
  const label = props.n === null ? props.tip.title : `${props.tip.title}. ${props.tip.line}`;
  const chip = (
    <span {...(labels ? {} : { ...tip, ...props.attrs, role: "img", "aria-label": label })} data-danger-chip={props.danger === true ? "" : undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap", color: props.hot === true ? CHALK : "inherit", ...(props.danger === true ? DANGER : {}) }}>
      {props.lead ?? <Glyph name={props.glyph} size={props.size ?? 20} />}
      {props.n !== null && <span data-value-of={props.field}>{props.n}</span>}
      {props.ghost !== undefined && props.ghost !== null && <Ghost n={props.ghost} />}
    </span>
  );
  if (!labels) return chip;
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={label} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      {chip}
      <span className="small" data-label-of={props.glyph} style={{ fontSize: 11, whiteSpace: "nowrap" }}>
        {props.name ?? title}
      </span>
    </span>
  );
}

/**
 * A count's glyph name written under it while the NAMES setting is on, as `Count` writes its own: the piles, the cards
 * played and the hits coming. Regression (the looker-screen and the first-timer, T7 r2, 2026-12-11): with NAMES on,
 * the pen's counts were named and the piles and the hits coming were not.
 */
export function NamedUnder(props: { readonly glyph: GlyphName; readonly name?: string; readonly children: ReactNode }) {
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(props.glyph);
  if (!labels) return <>{props.children}</>;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      {props.children}
      <span className="small" data-label-of={props.glyph} style={{ fontSize: 11, whiteSpace: "nowrap" }}>
        {props.name ?? title}
      </span>
    </span>
  );
}

/** What a card held or pointed at would make a number (`PlayPreview`): drawn after it, dashed, and never read as the number. */
export function Ghost(props: { readonly n: number; readonly style?: CSSProperties }) {
  return (
    <span data-preview="" style={{ fontSize: "0.8em", padding: "0 3px", border: `1.5px dashed ${CHALK}`, borderRadius: 4, color: "inherit", ...props.style }}>
      →{props.n}
    </span>
  );
}

// ---- the press, in words ---------------------------------------------------------------------------------------------

/** What the press will do with a door, in a sentence or two, for the play disc's tooltip: who runs, the pen, the door, the hits. */
export function forecastLine(plan: DoorPlan, pen: Pick<PenShown, "bars" | "holds" | "pushAtPress" | "short" | "forcedShut"> & Partial<Pick<PenShown, "scareNext" | "walksOut" | "things" | "barsNext" | "pushNext">>, nameOf: (uid: number) => string, onBoard: ReadonlyMap<string, number> = new Map(), mat = false, owing: Owing = OWING_PLAIN, met: string | null = null, hp: number | null = null): string {
  const out: string[] = [];
  const namesSaid$ = (xs: readonly string[]) => namesSaid(xs, onBoard);
  const runs = plan.runs.filter((u) => !plan.lured.includes(u)).map(nameOf);
  if (runs.length > 0) out.push(`${cap(namesSaid$(runs))} ${runs.length === 1 ? "runs" : "run"} into the pen.`);
  if (plan.lured.length > 0) out.push(`The pot brings in ${namesSaid$(plan.lured.map(nameOf))}.`);
  if (plan.locks) out.push("The door has a hundred days on it, so it locks by itself.");
  // What the burst leaves, said before the press (LN156 (3), T7 r4): the bars go, and what gets out is back down to half
  // its nerve. Regression (the owner, 2026-12-12): "everything in it gets out" left out that the bars go to none.
  else if (plan.bursts) out.push(`The pen breaks open: a push of ${pen.pushAtPress} against ${pen.holds} ${bars(pen.holds)}. The bars go to none, and everything in it gets out riled, back down to half its nerve.`);
  // Under the Ceiling: what a short pen does, and what walks out, said before the press (LN156 (3) for the Ceiling's leak;
  // the looker-rules, T7 r5, 2026-12-12: it said only the push against the bars).
  else if (pen.short) out.push(`The pen can't hold: a push of ${pen.pushAtPress} against ${pen.holds} ${bars(pen.holds)}. What's in it keeps its move and rattles off twice the bars${pen.walksOut === true ? ", and once the last bar goes, it walks out, back down to half its nerve" : ""}.`);
  else if (plan.runs.length + plan.held.length + plan.caught.length > 0) out.push(`The pen holds: ${pen.holds} ${bars(pen.holds)} against a push of ${pen.pushAtPress}.`);
  if (plan.caught.length > 0) out.push(`The door shuts on ${namesSaid$(plan.caught.map(nameOf))}${pen.forcedShut && plan.door === "hold" ? ", whatever you choose" : ""}.`);
  if (plan.held.length > 0) out.push(`${cap(namesSaid$(plan.held.map(nameOf)))} ${plan.held.length === 1 ? "stays" : "stay"} behind the door and ${plan.held.length === 1 ? "loses its" : "lose their"} next move.`);
  if (plan.clears) out.push("That clears the room.");
  else if (plan.hits.total > 0 || plan.hits.unknown) out.push(hitsLine(plan.hits, "Then they"));
  // A press whose hits take all his health says the run ends. Regression (the looker-screen, T7 r6, 2026-12-12): at 10
  // health it read only "Then they hit you for 24.", and the press ended the run.
  if (hp !== null && !plan.clears && plan.hits.afterBlock >= hp) out.push("That takes all your health, and the run ends.");
  const scared = { scareNext: pen.scareNext ?? 0, ...(pen.things === undefined ? {} : { things: pen.things }), ...(pen.pushNext === undefined ? {} : { pushNext: pen.pushNext }) };
  const reach = scaredIn(scared, plan).map((x) => nameOf(x.uid));
  const then = pen.barsNext === undefined ? null : pushOnceScared(scared, plan);
  const scare = plan.door === "hold" && !plan.clears && !plan.bursts ? scareLine({ scareNext: pen.scareNext ?? 0 }, { said: namesSaid$(reach), n: reach.length, ...(then === null || pen.barsNext === undefined ? {} : { push: then, bars: pen.barsNext }) }) : null;
  if (scare !== null) out.push(scare);
  out.push(...dareSaid(plan.dare, mat, owing));
  if (met !== null) out.push(met);
  return out.length === 0 ? "Nothing runs in, and nothing is in the pen." : out.join(" ");
}

const healthList = (ns: readonly number[]): string => (ns.length === 1 ? `${ns[0]} health` : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]} health`);

/**
 * The open dares a press meets without judging them: due next turn, not met yet, and a door this press shuts catches as
 * many as each bets on (a dare is met by the most one shut door catches). Regression (the looker-rules, T7 r5,
 * 2026-12-12): shutting the door on two moths met I Bet I Can, and the forecast said nothing of the dare; the chip said
 * "Dare met" only the next turn.
 */
export function metSaid(open: DareView["open"], pays: DareView["pays"], plan: Pick<DoorPlan, "caught" | "clears">): string | null {
  if (plan.clears) return null;
  const met = open.filter((d) => !d.met && d.turns > 0 && plan.caught.length >= d.bet);
  if (met.length === 0) return null;
  const what = met.map((d) => payWords(d.pays, pays)).join(" and ");
  return `That meets ${met.length === 1 ? "the dare" : `${numberWord(met.length)} dares`}: you get ${what} at the end of next turn.`;
}

/**
 * What a forfeit owed at the next fight costs, as the dare's rules land it (mechanics/dare `turnStart`): `matHeld`, the
 * Stunt Mat takes the first to land each fight, so the first owed costs nothing; `ahead`, the run has a next fight
 * (behind.ts `moreAhead`), else it is never paid.
 */
export type Owing = { readonly matHeld: boolean; readonly ahead: boolean };
const OWING_PLAIN: Owing = { matHeld: false, ahead: true };

/**
 * What the press does to the dares, in sentences: each won and what it pays, each lost and its forfeit, landing at the
 * next turn's start or owed at the next fight as the room clears. `mat`: the Stunt Mat will take the first forfeit to land
 * this fight (no forfeit is booked before it). `owing`: what an owed forfeit costs. Regression (the looker-rules and the
 * first-timer, T7 r5, 2026-12-12): with the Stunt Mat held, and on the run's last fight, it said "a forfeit of 7 health is
 * owed at your next fight".
 */
export function dareSaid(d: DoorPlan["dare"], mat = false, owing: Owing = OWING_PLAIN): string[] {
  const out: string[] = [];
  const many = (n: number, one: string): string => (n === 1 ? `the ${one}` : `${numberWord(n)} ${one}s`);
  if (d.won.length > 0) out.push(`You win ${many(d.won.length, "dare")}: ${d.won.join(" and ")} ${MONEY}.`);
  // With the Stunt Mat, what it takes is said first and what is left after it, never a forfeit "lands" that does not.
  // Regression (the first-timer, T7 r6, 2026-12-12): "a forfeit of 10 health lands at the start of your next turn. The
  // Stunt Mat takes the first." and nothing was lost.
  const after = (ns: readonly number[], one: string, more: string): string => (ns.length === 1 ? `${healthList(ns)} ${one}` : `${healthList(ns)} ${more}`);
  if (d.lost.length > 0) {
    const what = d.lost.length === 1 ? `a forfeit of ${healthList(d.lost)} lands` : `forfeits of ${healthList(d.lost)} land`;
    const rest = d.lost.slice(1);
    if (!mat) out.push(`You lose ${many(d.lost.length, "dare")}: ${what} at the start of your next turn.`);
    else if (rest.length === 0) out.push(`You lose the dare, but the Stunt Mat takes its forfeit of ${healthList(d.lost)}.`);
    else out.push(`You lose ${many(d.lost.length, "dare")}: the Stunt Mat takes the first forfeit, and ${after(rest, "lands", "land")} at the start of your next turn.`);
  }
  if (d.owed.length > 0) {
    const what = d.owed.length === 1 ? `a forfeit of ${healthList(d.owed)} is` : `forfeits of ${healthList(d.owed)} are`;
    const rest = d.owed.slice(1);
    if (!owing.ahead) out.push(`Clearing the room loses ${many(d.owed.length, "dare")}, but the run ends with this fight, so no forfeit is paid.`);
    else if (!owing.matHeld) out.push(`Clearing the room loses ${many(d.owed.length, "dare")}: ${what} owed at your next fight.`);
    else if (rest.length === 0) out.push(`Clearing the room loses the dare, but the Stunt Mat takes its forfeit of ${healthList(d.owed)} at your next fight.`);
    else out.push(`Clearing the room loses ${many(d.owed.length, "dare")}: at your next fight the Stunt Mat takes the first forfeit, and you pay ${healthList(rest)}.`);
  }
  return out;
}

/**
 * The hits after the press, in a sentence that opens with `lead` ("Then they", "When you end the turn, they"). "When the
 * turn ends. Then the things hit you for 15." read cold as nobody's words (the fixer, 2026-12-11).
 */
export function hitsLine(h: DoorPlan["hits"], lead = "When you end the turn, they"): string {
  const hidden = h.unknown ? " One of them hides its move, so it may be more." : "";
  if (h.total === 0) return `${lead} make their moves.${hidden}`;
  if (h.afterBlock === h.total) return `${lead} hit you for ${h.total}.${hidden}`;
  if (h.afterBlock === 0) return `${lead} hit you for ${h.total}, and your Block stops all of it.${hidden}`;
  return `${lead} hit you for ${h.total}, and ${h.afterBlock} gets past your Block.${hidden}`;
}

/**
 * What the pen's view says of the turn after a held press, and of the next shut (T5 r4, M5 and M3; the module unit adds
 * these to `PenView`): read where present, so the page says them as soon as the pen does.
 */
export type PenAhead = { readonly cutNext?: number; readonly rattleNext?: number; readonly barsNext?: number; readonly pushNext?: number; readonly shutKeepsBars?: boolean };

/**
 * Each setting of the door, as its switch says it: its words, its glyph, and what it does. The switch said "Held" and
 * "Shut", which three cold readers of three could not read (the fixer, 2026-12-11): each says what it does to the door.
 */
export const DOOR: Readonly<Record<Door, { readonly word: string; readonly glyph: GlyphName; readonly tip: TipWords }>> = {
  hold: { word: "Hold door", glyph: "held", tip: { title: "Hold the door", line: "What's in the pen stays in it. Each one loses its next move and rattles bars off, and you chalk a day on the door for each bar it rattles off." } },
  shut: { word: "Shut door", glyph: "shut", tip: { title: "Shut the door", line: "Everything in the pen is locked in a cell, out of the fight for good. Its bars go with it, and a new pen starts with none." } },
};

/**
 * With the door held, what is in the pen scares every loose thing at the next turn's start (the pen's scarecrow rule,
 * `PenView.scareNext`), or null when it gives none. Regression (the first-timer, T7 r2, 2026-12-11): a loose thing went
 * from 7 to 8 Fright with nothing played and ran in at the next press, and no word on the screen said why.
 */
export function scareLine(pen: Pick<PenShown, "scareNext">, reach: { readonly said: string; readonly n: number; readonly push?: number; readonly bars?: number } | null = null): string | null {
  const n = pen.scareNext ?? 0;
  if (n <= 0) return null;
  const one = reach?.n === 1;
  // What the pen meets once they are in, said with them. Regression (the first-timer, T7 r7, 2026-12-12): the hold named
  // two moths the scare sends in, and the bars stood "against a push of 9"; with them it was 21 against 20, and it burst.
  const meets = reach?.push === undefined || reach.bars === undefined ? "." : `, and the pen pushes ${reach.push} against ${reach.bars} ${bars(reach.bars)}${reach.push > reach.bars ? ": enough to burst it, unless you put up more bars first" : ""}.`;
  const runs = reach === null || reach.n === 0 ? "" : ` That takes ${reach.said} to ${one ? "its" : "their"} nerve, so ${one ? "it runs" : "they run"} in when you end that turn${meets}`;
  return `What's in the pen scares the rest: at your next turn, every loose thing takes ${n} Fright.${runs}`;
}

/**
 * The loose things the pen's scare at the next turn takes to their nerve: each stays loose through this press, short of
 * its nerve, and the scare closes the gap (`ThingLine.frightAtRun`, its Fright once the press is done). Regression (the
 * looker-screen and the first-timer, T7 r6, 2026-12-12): with one moth held, the scare took two more to their nerve, they
 * ran in at the next press and burst the pen, and the hold's forecast said only "every loose thing takes 1 Fright".
 */
export function scaredIn(pen: Pick<PenShown, "scareNext"> & { readonly things?: readonly ThingLine[] }, plan: Pick<DoorPlan, "caught" | "runs" | "lured">): readonly ThingLine[] {
  const n = pen.scareNext ?? 0;
  if (n <= 0) return [];
  return (pen.things ?? []).filter((x) => !x.inside && !x.porter && x.runs === null && !plan.runs.includes(x.uid) && !plan.lured.includes(x.uid) && !plan.caught.includes(x.uid) && x.frightAtRun < x.nerve && x.frightAtRun + n >= x.nerve);
}

/**
 * With the door held, the push the pen meets at the next press once the things its scare takes to their nerve have run
 * in, before any card of that turn: what is in it then (`pushNext`), and each runner's push with the Fright the scare
 * takes past its nerve. Null when the scare sends nothing in.
 */
export function pushOnceScared(pen: Pick<PenShown, "scareNext"> & { readonly things?: readonly ThingLine[]; readonly pushNext?: number }, plan: Pick<DoorPlan, "caught" | "runs" | "lured">): number | null {
  const n = pen.scareNext ?? 0;
  const reach = scaredIn(pen, plan);
  if (reach.length === 0 || pen.pushNext === undefined) return null;
  return reach.reduce((a, x) => a + x.push + Math.max(0, x.frightAtRun + n - x.nerve), pen.pushNext);
}

/** A setting's words for this pen: a shut says whether its bars go with the cell (M3: said before the shut); a hold, what the pen scares. */
export function doorTip(door: Door, pen: PenShown & PenAhead): TipWords {
  if (door === "shut" && pen.shutKeepsBars === true) return { title: DOOR.shut.tip.title, line: "Everything in the pen is caught as one cell. The Old Padlock keeps its bars standing for the next pen." };
  const scare = door === "hold" ? scareLine(pen) : null;
  return scare === null ? DOOR[door].tip : { title: DOOR.hold.tip.title, line: `${DOOR.hold.tip.line} ${scare}` };
}

/** With the door held, what the things' turn does to the bars before your next turn (M5), or null when the pen does not say. */
export function nextTurnLine(pen: PenShown & PenAhead, plan: Pick<DoorPlan, "caught" | "runs" | "lured"> | null = null): string | null {
  if (pen.barsNext === undefined || pen.pushNext === undefined) return null;
  const off: string[] = [];
  if ((pen.cutNext ?? 0) > 0) off.push(`${pen.cutNext} cut down`);
  if ((pen.rattleNext ?? 0) > 0) off.push(`${pen.rattleNext} rattled off, with a day chalked for each`);
  const lost = off.length === 0 ? "" : ` (${off.join(", ")})`;
  // The things the pen's scare sends in then push too. Regression (the first-timer, T7 r7, 2026-12-12): it said 20 bars
  // "against a push of 9", and with the two moths the scare sent in, the next press burst at 21.
  const then = plan === null ? null : pushOnceScared(pen, plan);
  const more = then === null || then === pen.pushNext ? "" : `, and ${then} once the things the pen scares run in${then > pen.barsNext ? ", enough to burst it" : ""}`;
  return `If you hold the door, ${pen.barsNext} ${bars(pen.barsNext)} will stand at your next turn${lost}, against a push of ${pen.pushNext}${more}.`;
}

/** Why the menu offers one setting only, for its hover. */
export function oneDoorWhy(door: Door, pen: Pick<PenShown, "locks" | "forcedShut" | "short" | "bursts">, plan: DoorPlan | null): string {
  if (door === "shut") {
    if (plan?.locks === true || pen.locks) return "The door has a hundred days on it, so it locks by itself when you end the turn.";
    if (pen.forcedShut) return "The Hall Monitor shuts the door when you end this turn, whatever you choose.";
    return "The door shuts when you end this turn.";
  }
  if (plan?.bursts === true || pen.bursts) return "The pen will burst when you end the turn, so the door can't be shut.";
  if (pen.short) return "The pen is short of its push, so the door can't be shut.";
  return "Nothing is in the pen or running in, so there's nothing to shut.";
}

// ---- the pen's plate -------------------------------------------------------------------------------------------------------

/** What the press will do to the pen with the door in force, as a glyph at the plate's end, or null for a pen that holds. */
export function outcomeOf(pen: Pick<PenShown, "short" | "walksOut">, plan: DoorPlan | null, preview: PlayPreview | null): { readonly glyph: GlyphName; readonly tip: TipWords } | null {
  const locks = preview?.locks ?? plan?.locks ?? false;
  const bursts = preview?.bursts ?? plan?.bursts ?? false;
  if (locks) return { glyph: "lock", tip: { title: "The door locks", line: "It has a hundred days on it: when you end the turn it locks by itself on whatever is in the pen." } };
  if (bursts) return { glyph: "burst", tip: { title: "The pen breaks open", line: "When you end the turn, the push beats the bars: they go to none, and everything in the pen gets out riled, back down to half its nerve." } };
  if (pen.short) return { glyph: "still", tip: { title: "The pen can't hold", line: pen.walksOut ? "It can't hold its push and won't burst. Its rattle takes the last bar, so everything in it walks out, back down to half its nerve." : "It can't hold its push and won't burst: the door can't be shut, and what's in it keeps its move." } };
  if (plan?.clears === true) return { glyph: "cage", tip: { title: "This ends the fight", line: "When you end the turn, the door shuts on the last of them." } };
  return null;
}

/**
 * The pen's one plate (2.8: "the pen is one however many stand in it"): its bars over the push at the press, the days
 * as his tally, the pot and Hype once the deck names them, the powers down, the cells shut, the bursts so far, and what
 * the press does. A card held or pointed at shows what it would make the bars and the push (`preview`).
 */
/**
 * Whether the pen's plate holds more counts than stand in one row at their full size (the bars and the push, the days,
 * and three more): then its counts are drawn smaller, closer, and in two rows where one does not hold them. Regression
 * (the looker-screen, T7 r2, 2026-12-11): with the bars at two digits and the pot, Everybody Back In or the bursts up,
 * the row was 303 to 339 px wide in a 294 px plate, its last count drawn past the plate's edge, dark on the dark green.
 */
export function penDense(p: PenShown, outcome: boolean): boolean {
  const optional = [p.pot > 0 || p.potNamed, p.hype > 0 || p.hypeNamed, p.megaphone, p.chain > 0, p.still, p.cells > 0, (p.burstsSoFar ?? 0) > 0, outcome].filter(Boolean).length;
  return optional >= PEN_ROOM_MORE;
}

/** How many counts past the bars, the push and the days the plate holds in one row at full size. */
const PEN_ROOM_MORE = 2;

export function PenPlate(props: { readonly pen: PenShown; readonly plan: DoorPlan | null; readonly preview: PlayPreview | null; readonly spot: Rect }) {
  const p = props.pen;
  const pv = props.preview;
  const ghost = (now: number, then: number | undefined) => (then === undefined || then === now ? null : then);
  const holdsMore = p.holds > p.bars ? ` The days on the door add ${p.holds - p.bars} more that can't be rattled off.` : "";
  const bursting = (pv?.bursts ?? props.plan?.bursts ?? p.bursts) === true;
  const ahead = (props.plan?.door ?? "hold") === "hold" && !bursting ? nextTurnLine(p, props.plan) : null;
  const out = outcomeOf(p, props.plan, pv);
  const lockSaid = p.lockAt === null ? `Every ${p.barEvery ?? 10} days add a bar that can't be rattled off.` : p.days >= p.lockAt ? "When you end the turn, the door locks by itself on whatever is in the pen." : `At ${p.lockAt} days, the door locks by itself on whatever is in the pen.`;
  const dense = penDense(p, out !== null);
  const size = dense ? 16 : 20;
  return (
    <div data-region="pen" data-pen-dense={dense ? "" : undefined} role="group" aria-label="The pen" className="plate" style={{ ...at(props.spot), display: "flex", alignItems: "center", alignContent: "center", flexWrap: dense ? "wrap" : "nowrap", gap: dense ? "0 8px" : 14, padding: dense ? "2px 8px" : "4px 12px", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke-hair) solid var(--plate-frame)", borderRadius: "var(--radius)", fontSize: dense ? "var(--fs-md)" : "var(--fs-lg)", zIndex: "var(--z-live)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Count size={size} glyph="bars" n={p.bars} field={VALUE.bars} ghost={ghost(p.bars, pv?.bars)} tip={{ title: `Bars: ${p.bars}`, line: `The pen holds as long as its bars are at least as strong as the push of what's inside.${holdsMore}${ahead === null ? "" : ` ${ahead}`}` }} />
        <span aria-hidden="true" style={{ opacity: 0.6 }}>
          /
        </span>
        <Count size={size} glyph="push" n={p.pushAtPress} field={VALUE.pushAtPress} danger={bursting} ghost={ghost(p.pushAtPress, pv?.pushAtPress)} tip={{ title: `Push when you end the turn: ${p.pushAtPress}`, line: `How hard everything in the pen will push on the bars once you end the turn: ${p.push} now, plus whatever runs in.` }} />
      </span>
      <Count size={size} glyph="days" n={p.days} field={VALUE.days} lead={p.days === 0 ? undefined : <DrawnBox svg={look.tally(Math.min(p.days, 10))({ w: 30, h: 22 })} w={30} h={22} />} tip={{ title: `Days on the door: ${p.days}`, line: `You chalk a day on the door for each bar a thing in the pen rattles off. ${lockSaid}` }} />
      {(p.pot > 0 || p.potNamed) && <Count size={size} glyph="pot" n={p.pot} field={VALUE.pot} tip={{ title: `The pot: ${p.pot}`, line: "When you end the turn, it pays a loose thing what it is still short of its nerve, nearest first, and that thing comes into the pen." }} />}
      {(p.hype > 0 || p.hypeNamed) && <Count size={size} glyph="hype" n={p.hype} field={VALUE.hype} tip={{ title: `Hype: ${p.hype}`, line: "A card that says \"gain Hype\" adds to it, and it lasts the fight. The cards that read Hype grow with it." }} />}
      {p.megaphone && <Count size={size} glyph="megaphone" n={null} tip={{ title: "Megaphone", line: "For the rest of the fight, each card you aim at a thing also frightens it by your Hype." }} />}
      {p.chain > 0 && <Count size={size} glyph="chain" n={p.chain} tip={{ title: "Everybody Back In", line: `For the rest of the fight, each thing that runs in frightens every loose thing ${p.chain} for each thing in the pen.` }} />}
      {p.still && <Count size={size} glyph="still" n={null} tip={{ title: "Hold the Door", line: "Nothing rattles this turn." }} />}
      {p.cells > 0 && <Count size={size} glyph="cage" n={p.cells} field={VALUE.cells} tip={{ title: `Cells locked this fight: ${p.cells}`, line: `Things locked up in them: ${p.caught}.` }} />}
      {p.burstsSoFar !== undefined && p.burstsSoFar > 0 && <Count size={size} glyph="burst" n={p.burstsSoFar} field={VALUE.bursts} attrs={{ "data-bursts": String(p.burstsSoFar) }} tip={{ title: `The pen has burst ${p.burstsSoFar === 1 ? "once" : `${numberWord(p.burstsSoFar)} times`}`, line: burstCostLine(p.burstsSoFar) }} />}
      {out !== null && (
        <span style={{ marginLeft: "auto" }}>
          <Count size={size} glyph={out.glyph} n={null} hot={out.glyph === "lock"} danger={out.glyph === "burst"} attrs={{ "data-at-press": out.glyph }} tip={out.tip} />
        </span>
      )}
    </div>
  );
}

// ---- the door's switch, the play disc and the hits after it -------------------------------------------------------------

const SEG: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 5, width: "100%", minHeight: 0, flex: 1, padding: "0 6px", fontSize: "var(--fs-md)", whiteSpace: "nowrap", textTransform: "none", borderRadius: "var(--radius)" };

/**
 * The door's two settings on the pen (2.4): with two offered, each a control that sets it (`door:<d>`), the one in
 * force drawn pressed and taking nothing; with one offered, that one drawn plain, its reason behind a hover.
 */
export function DoorSwitch(props: { readonly turn: PenTurn; readonly legal: readonly Legal<Shape>[]; readonly spot: Rect }) {
  const t = props.turn;
  const plan = t.plans[t.door] ?? null;
  return (
    <div data-region="door" role="group" aria-label="The door" style={{ ...at(props.spot), display: "flex", flexDirection: "column", gap: 4 }}>
      {t.menu.length < 2 ? <OneDoor door={t.door} why={oneDoorWhy(t.door, t.pen, plan)} bursts={plan?.bursts === true || t.pen.bursts} /> : (["hold", "shut"] as const).map((d) => (d === t.door ? <DoorSet key={d} door={d} tip={doorTip(d, t.pen)} /> : <DoorPick key={d} door={d} tip={doorTip(d, t.pen)} legal={props.legal} />))}
    </div>
  );
}

/** The setting in force, as a person says it. */
const SET_SAID: Readonly<Record<Door, string>> = { hold: "The door will be held when you end the turn", shut: "The door will be shut when you end the turn" };

/** The setting in force, of two: drawn pressed, taking nothing. */
function DoorSet(props: { readonly door: Door; readonly tip: TipWords }) {
  const d = DOOR[props.door];
  // "Hold the door: set" read cold as nobody's words (the fixer, 2026-12-11).
  const said = SET_SAID[props.door];
  const tip = useTip({ title: said, line: props.tip.line });
  return (
    <span {...tip} data-door={props.door} data-door-set="" role="img" aria-label={said} className="display" style={{ ...SEG, background: "var(--chip)", color: "var(--on-chip)", border: `var(--stroke-heavy) solid ${CHALK}` }}>
      <Glyph name={d.glyph} size={18} />
      {d.word}
    </span>
  );
}

/** The other setting, of two: a control that sets the door to it for the coming press. */
function DoorPick(props: { readonly door: Door; readonly tip: TipWords; readonly legal: readonly Legal<Shape>[] }) {
  const d = DOOR[props.door];
  const key = KEY.door(props.door);
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.legal.some((l) => l.key === key) ? key : null} tip={tip} attrs={{ "data-door": props.door }} className="display" style={{ ...SEG, border: "var(--stroke) solid var(--btn-frame)" }}>
      <Glyph name={d.glyph} size={18} />
      {d.word}
    </ActionButton>
  );
}

/**
 * The one setting offered, as a state and not an order (no button says "Hold door" here): what the door will be when the
 * turn ends. Regression (the looker-screen, T7 r1 p1, 2026-12-11): a lone "Hold door" read as a button that did nothing.
 */
export const ONE_DOOR_WORD: Readonly<Record<Door, string>> = { hold: "Door stays open", shut: "Door will shut" };

/**
 * The one setting's words and glyph: the door's state, or, when the press bursts the pen whatever the door, that; its
 * tooltip is titled with the same words. Regression (the looker-rules, T7 r4, 2026-12-12): at rest it read "Door stays
 * open" under a tooltip titled "Hold the door", and over a press that bursts the pen it still said "Door stays open".
 */
export function oneDoorWord(door: Door, bursts: boolean): { readonly words: string; readonly glyph: GlyphName } {
  return bursts ? { words: "Pen will burst", glyph: "burst" } : { words: ONE_DOOR_WORD[door], glyph: DOOR[door].glyph };
}

/** The one setting offered, drawn plain and flat: its glyph and its state, and why behind a hover. */
function OneDoor(props: { readonly door: Door; readonly why: string; readonly bursts: boolean }) {
  const d = oneDoorWord(props.door, props.bursts);
  const tip = useTip({ title: d.words, line: props.why });
  return (
    <span {...tip} data-door={props.door} data-door-set="" role="img" aria-label={props.why} className="small" style={{ display: "flex", alignItems: "center", gap: 6, flex: "none", height: 40, padding: "0 4px", fontSize: "var(--fs-md)", border: "none", background: "transparent" }}>
      <Glyph name={d.glyph} size={18} />
      {d.words}
    </span>
  );
}

/** The play disc's face: the Site's riveted steel and his chalk triangle, drawn in code (packet section 3). */
export function DiscFace(props: { readonly size: number }) {
  const s = props.size;
  const rivets = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return <circle key={i} cx={50 + Math.cos(a) * 42} cy={50 + Math.sin(a) * 42} r={2.4} style={{ fill: "var(--btn-frame)" }} />;
  });
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden="true" style={{ display: "block" }}>
      <circle cx={50} cy={50} r={48} style={{ fill: "var(--btn)", stroke: "var(--btn-frame)", strokeWidth: 3 }} />
      {rivets}
      <circle cx={50} cy={50} r={34} style={{ fill: "none", stroke: "var(--btn-frame)", strokeWidth: 1.5, opacity: 0.6 }} />
      <path d="M40 30 L72 50 L40 70 Z" style={{ fill: CHALK, stroke: CHALK, strokeWidth: 3, strokeLinejoin: "round" }} />
    </svg>
  );
}

/**
 * The play disc (2.4, LN17): the control that ends the turn with the door in force, carrying the press's key. Its chip
 * says END TURN, in the shell's capitals for a control's words (LN24: the control keeps its plain words; the shell's
 * dress spec reads exactly that); its tooltip and accessible name are what the press will do.
 * Its face is the dress's drawing of the disc (dress.tsx `endTurn`), else the disc drawn here. During a pending choice
 * DONE stands in its place (fight.tsx).
 */
/**
 * Where the play disc's tooltip opens: over the pen's plate, never on it, so the press's forecast is read beside the
 * numbers it is about. Regression (the lookers, T7 r1 p1, 2026-12-11): opened over the disc, it covered the pen's plate
 * and the door's switch, so the forecast could not be read against them.
 */
export const discTipAnchor = (): HTMLElement | null => (typeof document === "undefined" ? null : document.querySelector<HTMLElement>('[data-region="pen"]'));

/**
 * The play disc's title: the press's name, or, with one setting offered, the door as its switch says it. Regression (the
 * looker-rules, T7 r5, 2026-12-12): under the Ceiling, with the pen short, the switch said "Door stays open" and the
 * disc's forecast was titled "End turn: hold the door".
 */
export function discTitle(turn: PenTurn | null): string {
  return turn === null ? "End turn" : pressTitle(turn);
}

/**
 * The play disc. The shell closes its tooltip at the press and keeps every tooltip shut while the press plays out (Tip.tsx
 * `pressed` and `quiet`; LN160): with the pointer left on the disc after END TURN, its tooltip stood over the thing being
 * caged through the things' turn (the lookers, T7 r2 and r3).
 */
export function PlayDisc(props: { readonly pressKey: ActionKey | null; readonly title: string; readonly line: string; readonly disc: Rect; readonly label: Rect; readonly face?: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line, key: PRESS_KEY }, { anchor: discTipAnchor });
  const box: Rect = { x: Math.min(props.disc.x, props.label.x), y: props.disc.y, w: Math.max(props.disc.w, props.label.w), h: props.label.y + props.label.h - props.disc.y };
  const size = Math.min(props.disc.w, props.disc.h);
  return (
    <ActionButton actionKey={props.pressKey} moveOn="end-turn" control={CONTROL.endTurn} tip={tip} style={{ ...at(box), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: props.label.y - props.disc.y - size, padding: 0, minHeight: 0, background: "transparent", border: "none", textTransform: "none" }}>
      <span style={{ width: size, height: size, display: "grid", placeItems: "center", flex: "none" }}>{props.face ?? <DiscFace size={size} />}</span>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height: props.label.h, padding: "0 8px", boxSizing: "border-box", maxWidth: props.label.w, whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: props.label.h / 2, fontSize: "var(--fs-lg)" }}>END TURN</span>
    </ActionButton>
  );
}

/**
 * The things' hits after the press with the door in force (2.4; VALUE.hits): all of it, then, where his Block stops some,
 * what reaches his health, by its glyph. Regression (the looker-rules, T7 r3, 2026-12-12): drawn "✱ 8 /14" (8 past his
 * Block, of 14), it took the form of a nerve bar's "7/14", which means something else.
 */
export function HitsAfter(props: { readonly plan: DoorPlan; readonly spot: Rect; readonly preview?: PlayPreview | null }) {
  const h = props.plan.hits;
  // What a card held would make of what gets past his Block, as the plates preview theirs: dashed after the number.
  const then = props.preview?.hits;
  const ghost = then === undefined || then.afterBlock === h.afterBlock ? null : then.afterBlock;
  const tip = useTip({ title: "Hits coming", line: hitsLine(h) });
  // No hit coming is no count: "✸ 0" and "✚ −0" said nothing and counted as words at rest (the looker-screen, T7 r6,
  // 2026-12-12). A Block that stops all of it shows the hit and his shield, never "−0".
  if (props.plan.clears || (h.total === 0 && !h.unknown)) return null;
  const blocked = h.afterBlock !== h.total;
  const stopped = blocked && h.afterBlock === 0;
  return (
    <span {...tip} data-region="hits" role="img" aria-label={hitsLine(h)} className="display" style={{ ...at(props.spot), display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
      <NamedUnder glyph="hit">
        <Glyph name="hit" size={20} />
      </NamedUnder>
      {blocked ? <span data-value-of={VALUE.hits}>{h.total}</span> : <span data-value-of={VALUE.hitsPast}>{h.afterBlock}</span>}
      {stopped && (
        <span data-hits-stopped="" style={{ display: "inline-flex", alignItems: "center", marginLeft: 4 }}>
          <Glyph name="block" size={18} />
        </span>
      )}
      {blocked && !stopped && (
        <span data-hits-reach="" style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: 4 }}>
          <Glyph name="health" size={18} />
          <span>−</span>
          <span data-value-of={VALUE.hitsPast}>{h.afterBlock}</span>
        </span>
      )}
      {h.unknown && <span style={{ fontSize: "0.75em" }}>+?</span>}
      {ghost !== null && <Ghost n={ghost} style={{ marginLeft: 4 }} />}
    </span>
  );
}

// ---- the dares ---------------------------------------------------------------------------------------------------------------

const payWords = (n: number, pays: DareView["pays"]): string => (pays === "gold" ? `${n} ${MONEY}` : `${n} more cards next turn`);
const byWords = (turns: number): string => (turns <= 0 ? "this turn" : "next turn");

/**
 * An open dare's words for its hover, as the dare's own narration says it; one the room can no longer meet (`left`: the
 * things still in it, loose or held, fewer than its bet) says so. Regression (the first-timer, T7 r3, 2026-12-12): I Bet I
 * Can, "shut the door on two", was taken in a room of one, and nothing said it could not be won.
 */
export function dareLine(d: DareView["open"][number], pays: DareView["pays"], left = Infinity, mat: DareView["mat"] = null): { readonly title: string; readonly line: string } {
  // The bet, never the count the door shut on, which may be more (the looker-rules, T7 r4, 2026-12-12: "You shut the door
  // on one" after it shut on two).
  if (d.met) return { title: "Dare met", line: `You shut the door on ${d.bet === 1 ? "one or more" : `${numberWord(d.bet)} or more`}. You get ${payWords(d.pays, pays)} at the end of ${byWords(d.turns)}.` };
  // The Stunt Mat takes the first forfeit to land each fight (the looker-rules, T7 r5, 2026-12-12: the chip said "You
  // lose 7 health" with it held).
  const matSays = mat === null ? "" : " The Stunt Mat takes the first forfeit each fight.";
  if (left < d.bet) return { title: `Dare: shut the door on ${numberWord(d.bet)}`, line: `${leftWords(left)}, so this dare can't be won. You lose ${d.forfeit} health when it ends.${matSays}` };
  return { title: `Dare: shut the door on ${numberWord(d.bet)} by the end of ${byWords(d.turns)}`, line: `Do it and you get ${payWords(d.pays, pays)}. Miss it and you lose ${d.forfeit} health.${matSays}` };
}

/** How many things are still in the room, as a person says it. */
export const leftWords = (left: number): string => (left <= 0 ? "Nothing is left in the room" : left === 1 ? "Only one thing is left in the room" : `Only ${numberWord(left)} things are left in the room`);

/**
 * A dare card in the hand whose bet the room can no longer meet, marked on its corner with why behind a hover: playing it
 * takes a dare that cannot be won (the first-timer, T7 r3, 2026-12-12).
 */
export function DareNoWin(props: { readonly bet: number; readonly left: number }) {
  const tip = useTip({ title: "This dare can't be won", line: `It bets on shutting the door on ${numberWord(props.bet)}. ${leftWords(props.left)}.` }, { focusable: false });
  return (
    <span {...tip} data-dare-no-win={String(props.bet)} role="img" aria-label="This dare can't be won" style={{ ...DANGER, position: "absolute", left: 4, top: 30, display: "inline-flex", alignItems: "center", gap: 2, height: 22, borderRadius: 11, padding: "0 5px", pointerEvents: "auto", zIndex: 1 }}>
      <Glyph name="dare" size={16} />
      <Glyph name="forfeit" size={14} />
    </span>
  );
}

/**
 * The hero's open dares, each a chip beside his plate (2.8: "an open dare is a chip with its bet and its forfeit"): the
 * head count it bets on, its forfeit and its pay; one due this turn is drawn whole, one due next turn dashed. A forfeit
 * booked for the next turn's start is a chip of its own.
 */
export function Dares(props: { readonly dare: DareView; readonly spot: Rect; readonly left?: number }) {
  const v = props.dare;
  if (v.open.length + v.due.length === 0 || props.spot.w < 60) return null;
  return (
    <div data-region="dares" style={{ ...at(props.spot), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
      {v.open.map((d, i) => (
        <DareChip key={`o${i}`} i={i} d={d} pays={v.pays} left={props.left ?? Infinity} mat={v.mat} />
      ))}
      {v.due.map((n, i) => (
        <Forfeit key={`d${i}`} n={n} />
      ))}
    </div>
  );
}

/**
 * What the next burst costs, after `soFar` this fight (mechanics/pen/port.ts `rile`: a burst lets everything in the pen
 * out riled by half its hit for each burst of the fight, its own included). Regression (the first-timer, T7 r1 p1,
 * 2026-12-11): the count said each burst "costs more than the last" and never what it costs.
 */
export function burstCostLine(soFar: number): string {
  const halves = soFar + 1;
  const times = halves === 1 ? "half again as hard" : halves % 2 === 0 ? `${halves === 2 ? "twice" : `${numberWord(1 + halves / 2)} times`} as hard` : `${numberWord(1 + (halves - 1) / 2)} and a half times as hard`;
  return `Each time it bursts, everything in it gets out riled and hits harder than the time before. Next time, each of them hits ${times}.`;
}

/** An open dare's slip, as wide as its bet, its forfeit and its pay stand on one line: the layout keeps it that room (table.tsx). */
export const DARE_W = 124;

const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 6px", background: "var(--chip)", color: "var(--on-chip)", borderRadius: 6, fontSize: "var(--fs-md)", whiteSpace: "nowrap" };

function DareChip(props: { readonly i: number; readonly d: DareView["open"][number]; readonly pays: DareView["pays"]; readonly left: number; readonly mat: DareView["mat"] }) {
  const d = props.d;
  const w = dareLine(d, props.pays, props.left, props.mat);
  const tip = useTip(w);
  const lost = !d.met && props.left < d.bet;
  return (
    <span {...tip} data-dare={String(props.i)} data-dare-due={d.turns <= 0 ? "now" : "next"} {...(lost ? { "data-dare-no-win": String(d.bet) } : {})} role="img" aria-label={`${w.title}. ${w.line}`} className="display" style={{ ...CHIP, ...(lost ? DANGER : {}), width: DARE_W, boxSizing: "border-box", justifyContent: "space-between", border: `var(--stroke) ${d.turns <= 0 ? "solid" : "dashed"} ${d.met ? CHALK : "var(--chip-frame)"}` }}>
      <Glyph name={d.met ? "shut" : "dare"} size={18} />
      <span data-value-of={VALUE.dareBet(props.i)}>{d.bet}</span>
      <Glyph name="forfeit" size={16} />
      <span data-value-of={VALUE.dareForfeit(props.i)}>{d.forfeit}</span>
      <Glyph name="prize" size={16} />
      <span data-value-of={VALUE.darePays(props.i)}>{d.pays}</span>
    </span>
  );
}

function Forfeit(props: { readonly n: number }) {
  const line = `A forfeit of ${props.n} health lands at the start of next turn.`;
  const tip = useTip({ title: "Forfeit due", line });
  return (
    <span {...tip} data-forfeit-due={String(props.n)} role="img" aria-label={line} className="display" style={{ ...CHIP, border: `var(--stroke) solid ${CHALK}` }}>
      <Glyph name="forfeit" size={16} />
      {props.n}
    </span>
  );
}
