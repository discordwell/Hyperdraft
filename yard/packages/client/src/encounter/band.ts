// What the case band draws, as plain data read from the observation (ui-v2 D9
// to D11, ui-v2-additions sections 2 and 3; audit 5.3 C2). The owner,
// 2026-12-04 (BRIEF 5.4): "there are way too many words", "I don't want a
// timer", and "for each case you have to decide also whether the actions need
// to be done concurrently or they can be done in parallel". So the band is the
// case's beats left to right (rule 183): a beat of several steps is one tray,
// open together; a step is a tile of symbols and pips, named only while its
// beat is open; a Defeat is a man on the floor with its enemy's face; a filled step is
// stamped; the fist is lit once beating those who stand closes the case (ruling 5) and barred until then. Every
// count is the engine's (the pips are `placed`, the ghosts its own landing,
// endTurnPlan's `landing`), and every sentence a step used to print is its
// tooltip, in the wiki's words (wiki/src/site/pages.ts: the step's text, its
// on-fill line).

import type { CardSymbol, EncounterView, EnemyId, GoalView, IntentView, PartView, SpendLanding, StepKey, StepView, TellView, TrackBeat } from "@yard/core";
import { EVERYTHING, SYMBOLS, answerThing, capitalize, empties, openBeatIndex, orList } from "@yard/core";
import { foundIn, noirWords } from "@yard/content-noir";
import type { CaseView } from "@yard/mechanics";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { grantMark, mechNumber, partSymbol, words } from "../shared/theme/symbols.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { plainLine } from "../shared/ui/flags.ts";
import { pageOfCase, pageOfStep } from "../shared/wiki/pages.ts";
import type { Laid } from "./laid.ts";
import { laidOf } from "./laid.ts";
import { clearedFlags, rewriteDelta, rewriteLine, signed } from "./chips.ts";

/** One way a step fills (rule 37): symbols with their pips, or one enemy down. */
export type Way =
  | { readonly way: "symbols"; readonly accepts: readonly CardSymbol[]; readonly count: number; readonly placed: number; readonly ghost: number; /** Promised on top of these: what whoever you have pinned it on puts there as he falls. */ readonly owed: number }
  | { readonly way: "defeat"; readonly enemy: EnemyId; readonly cast: string | null; readonly done: boolean }
  /** Any symbol on the man himself (laid.ts): how many more put him down, no circles, and `then` with what is in hand let go; `toGo` null until he takes any, where that hand opens it. */
  | { readonly way: "laid"; readonly toGo: number | null; readonly then: number | null }
  /** Something done (core DeedGoal): whom it is about, its mark, and how often of how often. */
  | { readonly way: "deed"; readonly enemy: EnemyId | null; readonly mark: string; readonly pic?: { readonly pic: string; readonly n?: number }; readonly count: number; readonly placed: number; /** Done as this turn ends. */ readonly ghost: number; readonly missed: boolean };

/** One glyph of an on-fill tab (ui-v2 D9), with the faces it is about: who comes in, who leaves, whose move changes; `n` how much of it. */
export type TabPart = { readonly sym: SymbolName; readonly faces: readonly EnemyId[]; readonly n?: string };

export type TileState = "done" | "open" | "locked";

export type Tile = {
  readonly key: StepKey;
  /** Done (filled, stamped, even while its beat is still open), open (takes symbols now) or locked (a later beat). */
  readonly state: TileState;
  /** The step's two-to-four-word name, drawn only while it is open (ui-v2 D10), and never on a Defeat alone. */
  readonly name: string | null;
  readonly ways: readonly Way[];
  readonly tab: readonly TabPart[];
  /** Whose life the step is (core StepLife): who gets up once it is lost, whether it is, and what can still be dealt before it is, for the next to go; null on a plain step. */
  readonly life: { readonly rises: EnemyId; readonly lost: boolean; readonly left: number | null } | null;
  /** Done with and never filled: another of its beat was enough (core BeatDef `any`), or it went by. It keeps its symbols, struck, where a filled one has its tick. */
  readonly over: boolean;
  /** The optional step's reward after its tile (ui-v2 D9, mock r-rain): each part's glyph and number ("coin", "+10"); empty on a main step. */
  readonly reward: readonly { readonly sym: SymbolName; readonly n: string | null }[];
  /** How many of its circles the room empties as this turn ends, with what is on the clip (the tide). */
  readonly ebbs: number;
  /** The staged spend fills it (its last pips are ghosts). */
  readonly ghostDone: boolean;
  /** The next press closes the case and this step is not filled, so what it pays is lost: struck in pencil. The optional step's alone. */
  readonly leaves: boolean;
  /** Rule 193 (Her Mark 4c, K4): the kit's piece the step is worked with, worn on its tile; null for a step with none. */
  readonly piece: { readonly kind: string; readonly name: string; readonly picture: string } | null;
  /**
   * Rules 105, 141 (BUILD-WORDS C8): what gave the step its start, each by its name, under the pointer (the exhibits on
   * Serve the papers); empty when nothing did.
   */
  readonly startedBy: readonly string[];
  /** The relic of yours that began it; its picture stands on the step through the first turn. */
  readonly startRelic: string | null;
  /** What the step told him, once it is filled (story/found.ts); null before, and for one that asks nothing. */
  readonly found: string | null;
  /** It would tell him something, and has not yet. */
  readonly asks: boolean;
  readonly tip: TipWords;
  /** The engine's sentence for a screen reader: its name, its text, its state and its on-fill line. */
  readonly label: string;
};

export type BandBeat = { readonly state: TileState; /** Any one of them is enough. */ readonly any: boolean; /** It opens as a turn starts, and has yet to (core BeatView `nextTurn`). */ readonly waits: boolean; readonly tiles: readonly Tile[] };

export type Band = {
  /** The case's name: the band's tooltip title (the title block's words, audit 5.3 C2). */
  readonly name: string;
  readonly beats: readonly BandBeat[];
  /** Rules 41-43: never lit and never needed, so its state is only done or not (`locked`). */
  readonly optional: Tile | null;
  /**
   * Rule 60, ui-v2-additions section 3: the face of whoever fills it, the boxes, the ones the Advance shown now would
   * fill, and the glyph of what a full meter does.
   */
  readonly meter: { readonly face: EnemyId | null; readonly filled: number; readonly size: number; readonly next: number; readonly end: SymbolName | null; readonly tip: TipWords } | null;
  /**
   * The way through by fighting (rule 181); null in a case that has none. `sets`: passing the case by it puts these in the
   * casebook (IfClearedView.text), drawn as the clue under the fist. `waits`: beating those who stand now closes nothing, so
   * it stands barred.
   */
  readonly fist: { readonly waits: boolean; readonly standing: number; readonly sets: readonly string[]; readonly tip: TipWords } | null;
  readonly tip: TipWords;
};

/** What the band reads besides the newest observation: the presented progress, and the staged spend's landing. */
export type BandInputs = {
  /** The presented View's beats (they lag the observation while a replay runs), or empty to read the observation's. */
  readonly shown: readonly TrackBeat[];
  /** The presented meter, or null to read the observation's. */
  readonly meter: number | null;
  /** Symbols still flying to a step: its pips stay empty until each lands (fx.ts `incoming`). */
  readonly landing: (key: StepKey) => number;
  /** What a spend under way has still to show of the optional step, which the presented View does not keep. */
  readonly ahead?: { readonly symbols: number; readonly fills: boolean };
  /** The staged spend's landing (core's endTurnPlan `landing`): each step's count after it, and the steps it fills. */
  readonly preview: SpendLanding | null;
  /** The steps what your relics gave goes on as things stand (EncounterView `given`). */
  readonly given?: ReadonlySet<StepKey> | undefined;
  /** How many symbols lie on a step once the card in hand is played where it is held (targeting.ts `putOn`): penciled in as a spend's are. */
  readonly put?: ReadonlyMap<StepKey, number>;
  /** How many more a step gets once whoever you have pinned it on is down (session `pinsOwe`): promised, and not there yet. */
  readonly owes?: ReadonlyMap<StepKey, number>;
  /** Where the rival's meter stands once the turn is ended as it is planned (core's endTurnPlan `meter`), or null where nothing is planned. */
  readonly meterNext?: number | null;
  /** The next press closes the case with its optional step not filled (targeting.ts `leftBehind`). */
  readonly leaves?: boolean;
  readonly meanings: Readonly<Record<string, string>>;
  /** The case's name as the run says it (the lead followed into it: Session.caseTitle), or null for the case's own. */
  readonly title?: string | null;
  /** What lies on the man himself as the page shows it (laid.ts); left out, as the observation has it. */
  readonly laid?: Laid | null;
};

/** What a part of a result or a reward does, in a player's words, from its data: a flag in the content's own words. */
export function partLine(p: PartView, stepName: (key: StepKey) => string, who: (enemy: EnemyId, cast: string | null) => string = (_e, cast) => cast ?? "that one"): string | null {
  switch (p.part) {
    case "flag":
      return `In the casebook: ${p.meaning}`;
    case "reward":
      return sentence(p.says.slice(0, 1).toUpperCase() + p.says.slice(1));
    case "tip":
      return p.gold === null ? words("tip").line : `$${p.gold}.`;
    case "heal":
      return words("heal", { n: p.amount }).line;
    case "rewrite":
      return rewriteLine(p, stepName(p.step), who);
    case "hesitate":
      return "Nobody swings this turn.";
    default:
      return null;
  }
}

/**
 * The glyphs and numbers a reward is drawn with after its tile, every part of it (gameplay-client-asks.md; the owner,
 * BRIEF 5.14: every optional step pays something small, its flag kept beside it): the coin and "+10", a card for an
 * extra card, the heart and "+3", a relic, the hot tip's lead card and clock (or its coin and "+15"); then the clue of
 * a flag it sets.
 */
export function rewardMarks(parts: readonly PartView[]): Tile["reward"] {
  const mark = (p: PartView): Tile["reward"][number] => {
    if (p.part === "reward") return p.grant.grant === "gold" ? { sym: "coin", n: `+${p.grant.amount}` } : grantMark(p.grant);
    if (p.part === "heal") return { sym: "heal", n: `+${p.amount}` };
    // The hot tip: a lead card with a clock, or, with no elite left for it, its gold.
    if (p.part === "tip") return p.gold === null ? { sym: "tip", n: null } : { sym: "coin", n: `+${p.gold}` };
    return { sym: partSymbol(p), n: p.part !== "mech" ? null : p.ev === "crash" ? `${p.n}` : `+${p.n}` };
  };
  return [...parts.filter((p) => p.part !== "flag"), ...parts.filter((p) => p.part === "flag")].map(mark);
}

/** A step's count after the staged spend, or undefined when the spend puts nothing on it. */
const afterOf = (l: SpendLanding | null, key: StepKey, optional: boolean): number | undefined => l?.theirs?.find((x) => x.step === key)?.after ?? l?.steps.find((x) => x.step === key && x.optional === optional)?.after;

/** Whether the staged spend fills the step. */
const fills = (l: SpendLanding | null, key: StepKey, optional: boolean): boolean => l?.filled.some((x) => x.step === key && x.optional === optional) === true;

/** "A, B and C". */
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

const sentence = (s: string): string => (/[.!?]$/.test(s) ? s : `${s}.`);

/**
 * The glyphs of an on-fill tab, in the order the effect runs, each with the faces it is about. Glyphs alike in a row are
 * one with all their faces (three who leave; the Ledger Cage's two swaps of the Ragman); the tooltip's sentence says each.
 * Regression (seen on the Mayor's Special, 2026-12-24): one a face, the tab was twice its step's width and ran into the next step's.
 * `crowd`: who is there now to turn on him as it fills (mechanics rooms/act2/clapped.ts), one for each: their faces, and how many hits it is.
 * Absent: what each of them does, as while the symbol that fills it is still on its way.
 */
function tabOf(parts: readonly PartView[], crowd?: readonly EnemyId[]): TabPart[] {
  const all = parts.map((p): TabPart => {
    switch (p.part) {
      case "arrives":
      case "call":
        return { sym: partSymbol(p), faces: [...new Set(p.arrivals.map((a) => a.enemy))] };
      case "flees":
        return { sym: "flee", faces: p.who === "self" || p.who === "all" ? [] : [p.who] };
      case "swap":
        // The sign those who turn on you have below: two arrows and a face said that something changes, and it was his blow (a stranger on a phone, 2026-12-28).
        return { sym: p.blow === true ? "fist" : "swap", faces: p.actor === null ? [] : [p.actor] };
      default: {
        if (p.part === "mech" && p.ev === "turns") return { sym: partSymbol(p), faces: [...new Set(crowd)], n: crowd === undefined ? `${p.n}` : crowd.length === 0 ? "0" : `${crowd.length}\u00d7${p.n}` };
        const n = tabNumber(p);
        return { sym: partSymbol(p), faces: [], ...(n === null ? {} : { n }) };
      }
    }
  });
  return all.reduce<TabPart[]>((out, t) => {
    const last = out.at(-1);
    if (last?.sym !== t.sym || last.n !== t.n) return [...out, t];
    return [...out.slice(0, -1), { ...last, faces: [...new Set([...last.faces, ...t.faces])] }];
  }, []);
}

/** How much of it: the number beside its glyph on the tab, null where there is none to say. */
function tabNumber(p: PartView): string | null {
  switch (p.part) {
    case "reward":
      return grantMark(p.grant).n;
    case "status":
      return `${p.stacks}`;
    case "hit":
      return p.hits === 1 ? `${p.perHit}` : `${p.hits}\u00d7${p.perHit}`;
    case "block":
    case "harm":
      return `${p.amount}`;
    case "heal":
    case "mend":
      return `+${p.amount}`;
    case "energy":
    case "advance":
    case "fill":
      return `+${p.n}`;
    case "drinks":
      return `${p.n}`;
    case "drain":
      return `\u2212${p.n}`;
    case "tip":
      return p.gold === null ? null : `${p.gold}`;
    case "mech":
      return mechNumber(p.ev, p.n);
    default:
      return null;
  }
}

/** Who a Defeat step names, in words, from what the observation shows of them: their cast, or their name on the board or where they wait. */
function defeatWho(enc: EncounterView, enemy: EnemyId, cast: string | null): string | null {
  if (cast !== null) return cast;
  const on = enc.enemies.find((e) => e.enemy === enemy) ?? enc.stage.waiting.find((w) => w.enemy === enemy);
  return on === undefined ? null : on.name.replace(/^The /, "the ");
}

/**
 * A step's ways as its tile draws them. Once its Defeat way is done (rule 35: the enemy is down, before or after the
 * step opens) the step needs nothing more and fills as its beat opens, so its symbol way is not drawn: the Water Tower's
 * fence read "0 of 3" beside the ticked burst while the gate bull lay on the floor (game2-check), and its symbols are
 * lost, not held, if spent for it (rule 28).
 */
function ways(goals: StepView["goals"], placed: number, after: number | undefined, laid: Laid | null = null, owes = 0, times = 0, then = 0): Way[] {
  const settled = goals.some((g) => g.goal === "defeat" && g.done);
  const his: Way[] = settled || laid === null ? [] : [{ way: "laid", toGo: laid.open ? laid.toGo : null, then: laid.then?.toGo ?? null }];
  return [...goals.filter((g) => !(settled && g.goal === "symbols") && !(g.goal === "symbols" && g.worth !== undefined)).map((g): Way => {
    if (g.goal === "deed") return { way: "deed", enemy: g.enemy, mark: g.mark, ...(g.pic === undefined ? {} : { pic: g.pic }), count: g.count, placed: g.done, ghost: Math.max(0, Math.min(g.count, times) - g.done), missed: g.missed };
    if (g.goal === "defeat") return { way: "defeat", enemy: g.enemy, cast: g.cast, done: g.done };
    // Regression (a newcomer, 2026-12-28): one step filled had the next ask 4 more in the same spend, and its nine rings stood full.
    const count = after !== undefined && after >= g.count ? Math.max(g.count, then) : g.count;
    const ghost = after === undefined ? 0 : Math.max(0, Math.min(count, after) - placed);
    return { way: "symbols", accepts: g.accepts, count, placed: Math.min(placed, count), ghost, owed: Math.max(0, Math.min(owes, count - placed - ghost)) };
  }), ...his];
}

/** What a step takes, said as a sentence: "It takes 3 symbols: lens or book." The rule's own "1 of lips" is no sentence (2026-12-24, a first player). */
function takesWords(g: Extract<StepView["goals"][number], { readonly goal: "symbols" }>): string {
  const n = `${g.count} ${g.count === 1 ? "symbol" : "symbols"}`;
  return `It takes ${g.accepts.length === SYMBOLS.length ? `any ${n}` : `${n}: ${orList(SYMBOLS.filter((x) => g.accepts.includes(x)))}`}.`;
}

/** What the step that closes the case says of the swings that are coming then, on Hard, where that is not the same in every case (core `EncounterView.lastSwings`). */
const LAST_SWINGS: Readonly<Record<NonNullable<EncounterView["lastSwings"]>, string>> = {
  land: "A swing that's coming still lands as this case closes.",
  stop: "Closing this case stops every swing.",
};

/**
 * What the room's own rule says of a step by its name. Regression (a new player on a phone, 2026-12-28): each card played filled a
 * ring of Wake the ward, and only what the rule's sign has under it said so, not the step that was pressed.
 */
function ruleOf(enc: EncounterView, step: string): string | null {
  const says = (enc.mech?.["case"] as CaseView | undefined)?.says;
  if (says === undefined || !step.includes(" ")) return null;
  const said = `${says.line} ${says.more ?? ""}`.split(/(?<=[.!?])\s+/).filter((x) => x.includes(step));
  return said.length === 0 ? null : said.join(" ");
}

function tileTip(enc: EncounterView, s: StepView, any: boolean, state: TileState, ghost: number, meanings: Readonly<Record<string, string>>, found: string | null, waits: string | null, laid: Laid | null, last: boolean, owed: number, placed: number): TipWords {
  if (found !== null) return { page: pageOfStep(enc.case.id, s.key), title: s.name, line: found };
  const defeat = s.goals.find((g) => g.goal === "defeat");
  const onHim = defeat?.goal === "defeat" ? defeat.symbolWorth : undefined;
  const opened = laid?.open === true ? laid : null;
  const twoWay = s.goals.length > 1 && onHim === undefined;
  const lines: string[] = [];
  if (s.life?.lost === true) lines.push(sentence(`${s.life.risen} got up as his`));
  else if (s.over === true) lines.push(any ? "The other way was enough." : "It went by.");
  else if (state === "done") lines.push("Done.");
  else if (twoWay) lines.push(`${s.text}: whichever comes first.`);
  else if (opened !== null) lines.push(`Any symbol goes here, each worth ${opened.worth} health. What you hit and what you put here add up.`);
  else if (defeat !== undefined && defeat.goal === "defeat") {
    const who = defeatWho(enc, defeat.enemy, defeat.cast);
    // Rule 35: one already down fills it the moment its beat opens.
    if (defeat.done) lines.push(`${s.text}: done already, so this fills when it opens.`);
    else lines.push(who === null ? "Beat that enemy." : words("ko", { name: who }).line);
    if (onHim !== undefined && !defeat.done) lines.push(`Once every other step is full, any symbol goes here too, each worth ${onHim} health.`);
  } else {
    const symbols = s.goals.find((g) => g.goal === "symbols");
    lines.push(symbols?.goal === "symbols" ? takesWords(symbols) : sentence(s.text));
    // Regression (a newcomer, 2026-12-28): the tile said 2 and its words 4, for his piece of evidence had put 2 there.
    if (symbols?.goal === "symbols" && placed > 0) lines.push(`${placed === 1 ? "1 is" : `${placed} are`} in already.`);
  }
  // The tray draws which steps are open together and which wait (rule 183), so the tooltip no longer says it: the words
  // build's cold look (2026-12-09) read "Open together with ..., in any order. Opens when The tickets is done." as a
  // state machine's notes.
  if (s.life !== undefined && state !== "done") lines.push(`${s.life.name} loses ${s.life.each} health with that.${s.life.left === null ? "" : ` Deal him ${s.life.left} more first, and ${s.life.risen} gets up as his.`}`);
  const rule = state === "done" ? null : ruleOf(enc, s.name);
  if (rule !== null) lines.push(rule);
  if (waits !== null) lines.push(`It opens the turn after ${waits} is done.`);
  if (s.onFill !== null) lines.push(sentence(plainLine(s.onFill, meanings)));
  if (owed > 0) lines.push(`${owed} more go${owed === 1 ? "es" : ""} here when whoever you pinned it on falls.`);
  if (last && state !== "done" && enc.lastSwings !== undefined) lines.push(LAST_SWINGS[enc.lastSwings]);
  return { page: pageOfStep(enc.case.id, s.key), title: opened !== null ? `${s.name} · ${opened.toGo} to go` : twoWay ? `${s.name} · either way` : s.name, line: lines.join(" "), math: ghost > 0 ? `Ending your turn now fills ${ghost} more.` : null };
}

function tileLabel(s: StepView, state: TileState, placed: number, meanings: Readonly<Record<string, string>>, found: string | null): string {
  if (found !== null) return `${s.name}: ${found}`;
  const progress = s.size === null || s.goals.some((g) => g.goal === "symbols" && g.worth !== undefined) ? "" : ` ${Math.min(placed, s.size)} of ${s.size} placed.`;
  const now = s.life?.lost === true ? "Lost." : s.over === true ? "Gone by." : state === "done" ? "Done." : state === "open" ? "Open now." : "Waiting.";
  return `${s.name}: ${s.text}.${progress} ${now}${s.onFill === null ? "" : ` ${plainLine(s.onFill, meanings)}`}`;
}

/**
 * The way through by fighting, in an ordinary case there from first to last: lit where beating
 * everybody who stands now closes the case, else struck, and its words say why. Regressions: with no fist beside the steps
 * a case was read as one that cannot be won by fighting (a first half hour, 2026-12-23); and the struck fist went without a
 * word in Down in the Third as the bell rang for his round, the very turn beating him closed the case (a stranger, 2026-12-24).
 */
function fistOf(enc: EncounterView): Band["fist"] {
  const f = enc.fightThrough;
  if (f !== null) {
    // act1-tuned (gameplay-client-asks.md): fighting Sorkin's room through warns the Ragman and changes the boss; the fist
    // says so (break-bleed lost 30 HP to the Roofs without a word on any screen). The words build's cold look (2026-12-09):
    // "In the casebook: The Ragman was warned." read as a penalty for winning, so it says the flag comes of closing it this way.
    const sets = clearedFlags(enc.ifCleared);
    // Where it closes as its last step fills, it pays as a step's case does.
    const extra = sets.length > 0 ? ` Closing it by fighting: ${sets.map(sentence).join(" ")}` : enc.ifCleared?.then === "cracked" ? "" : " Nothing extra for it.";
    return { waits: false, standing: f.standing, sets, tip: { page: "t:passed", title: `${f.standing} left to beat`, line: `Beat ${f.standing === 1 ? "this one" : `these ${f.standing}`} and the case closes.${extra}` } };
  }
  return enc.fightWaits === undefined ? null : { waits: true, standing: 0, sets: [], tip: { page: "t:passed", title: "Not by fighting yet", line: noirWords.fightWaits![enc.fightWaits] } };
}

/** The case band of one snapshot. */
export function bandOf(enc: EncounterView, inp: BandInputs): Band {
  // What the room's own rule says of its steps: how much more one that comes back asks, and who turns as one fills.
  const room = (enc.mech?.["case"] as CaseView | undefined)?.now as { readonly regrows?: number; readonly crowd?: readonly EnemyId[]; readonly empties?: StepKey } | null | undefined;
  // Progress as presented: a replay stamps steps as their symbols land, not ahead of them.
  const shown = new Map(inp.shown.flatMap((b) => b.steps).map((s) => [s.key, s]));
  const progress = inp.shown.length > 0 ? inp.shown : enc.beats.map((b) => ({ steps: b.steps.map((s) => ({ key: s.key, placed: s.placed, size: s.size, filled: s.filled, ...(s.life?.lost === true ? { lost: true as const } : {}), ...(s.over === true ? { over: true as const } : {}) })) }));
  const open = openBeatIndex(progress);
  const here = inp.laid !== undefined ? inp.laid : laidOf(enc, { beats: progress, enemies: enc.enemies }, (uid) => enc.enemies.find((e) => e.uid === uid)?.enemy ?? null, inp.landing, { landing: inp.preview, cuts: new Map(), put: new Map(), owes: new Map() });
  const beats = enc.beats.map((b, bi): BandBeat => {
    const beatState: TileState = bi < open ? "done" : bi === open && b.nextTurn !== true ? "open" : "locked";
    const waits = b.nextTurn === true ? (enc.beats[bi - 1]?.steps.at(-1)?.name ?? null) : null;
    const tiles = b.steps.map((s): Tile => {
      const p = shown.get(s.key);
      const filled = p?.filled ?? s.filled;
      const placed = Math.max(0, (p?.placed ?? s.placed) - inp.landing(s.key));
      const state: TileState = filled || beatState === "done" ? "done" : beatState;
      const after = afterOf(inp.preview, s.key, false);
      const laid = here?.step === s.key && state !== "done" ? here : null;
      const played = inp.put?.get(s.key);
      const w = ways(s.goals, placed, played === undefined ? after : Math.max(played, after ?? 0), laid, inp.owes?.get(s.key), inp.preview?.deeds?.find((x) => x.step === s.key)?.times, inp.preview?.asks?.find((x) => x.step === s.key)?.size);
      const ghost = ways(s.goals, placed, after).reduce((n, x) => n + (x.way === "symbols" ? x.ghost : 0), 0);
      const over = filled && (p === undefined ? s.over : p.over) === true;
      const lost = filled && (p?.lost === true || (p === undefined && s.life?.lost === true));
      const found = filled && !over && !lost ? foundIn(enc.case.id, s.key) : null;
      return {
        key: s.key,
        state,
        // A Defeat alone is its burst and face, no name (mock 4); a two-way step keeps its name over the split (ui-v2-additions 2).
        name: state === "open" && !s.goals.every((g) => g.goal === "defeat" || (g.goal === "symbols" && g.worth !== undefined)) ? s.name : null,
        ways: w,
        // Who goes home is in the picture itself: a life's own tab is how near they are to going.
        tab: tabOf(s.life === undefined ? s.onFillParts : s.onFillParts.filter((x) => x.part !== "flag"), s.filled ? undefined : room?.crowd),
        life: s.life === undefined ? null : { rises: s.life.rises, lost, left: filled ? null : s.life.left },
        over,
        reward: [],
        ebbs: room?.empties === s.key && !w.some((x) => x.way === "symbols" && x.ghost > 0) ? 1 : 0,
        ghostDone: state !== "done" && fills(inp.preview, s.key, false),
        leaves: false,
        piece: s.piece === undefined ? null : { kind: s.piece.kind, name: s.piece.name, picture: s.piece.picture },
        startedBy: s.startedBy ?? [],
        startRelic: s.startRelic ?? (inp.given?.has(s.key) === true ? (enc.given?.at(-1)?.relic ?? null) : null),
        found,
        asks: !filled && foundIn(enc.case.id, s.key) !== null,
        tip: tileTip(enc, s, b.any === true, state, ghost, inp.meanings, found, waits, laid, bi === enc.beats.length - 1, w.reduce((n, x) => n + (x.way === "symbols" ? x.owed : 0), 0), placed),
        label: tileLabel(s, state, placed, inp.meanings, found),
      };
    });
    return { state: beatState, any: b.any === true, waits: b.nextTurn === true, tiles };
  });

  const now = enc.optional;
  const ahead = inp.ahead ?? { symbols: 0, fills: false };
  const o = now === null ? null : { ...now, placed: Math.max(0, now.placed - ahead.symbols - inp.landing(now.key)), filled: now.filled && !ahead.fills };
  const optional: Tile | null =
    o === null
      ? null
      : (() => {
          const after = afterOf(inp.preview, o.key, true);
          const played = inp.put?.get(o.key);
          const w = ways(o.goals, o.placed, played === undefined ? after : Math.max(played, after ?? 0));
          const ghost = w.reduce((n, x) => n + (x.way === "symbols" ? x.ghost : 0), 0);
          const stepName = (k: StepKey) => enc.beats.flatMap((b) => b.steps).find((x) => x.key === k)?.name ?? k;
          const found = o.filled ? foundIn(enc.case.id, o.key) : null;
          const reward = o.rewardParts.map((p) => partLine(p, stepName)).filter((x): x is string => x !== null).join(" ") || sentence(o.reward);
          return {
            key: o.key,
            state: o.filled ? "done" : "locked",
            // One that pays nothing on the side does something by the case's rule, so it says what it is.
            name: o.rewardParts.length === 0 && !o.filled ? o.name : null,
            ways: w,
            tab: tabOf(o.onFillParts),
            // One that comes back once filled, asking more, says so by its pencil. Regression (2026-12-24, a first player):
            // the wheel asked 3, was filled, and stood there asking 4 without a word.
            ebbs: 0,
            reward: [...rewardMarks(o.rewardParts), ...(room?.regrows === undefined ? [] : [{ sym: "rewrite" as const, n: `+${room.regrows}` }])],
            life: null,
            over: false,
            piece: null,
            startedBy: [],
            startRelic: null,
            found,
            // Nobody is told of an optional step left alone (session/found.ts).
            asks: false,
            ghostDone: !o.filled && fills(inp.preview, o.key, true),
            leaves: !o.filled && inp.leaves === true,
            // R7 (story v3 10.3, 2026-12-09): an optional step pays, so its words no longer say the case never needs it.
            // What one does with it they do say (a first half hour, 2026-12-23: the dashed box in the Dance with lips, a ring and a heart was explained by nothing).
            tip: { page: pageOfStep(enc.case.id, o.key), title: `${o.name} · optional`, line: found !== null ? `${found} ${capitalize(reward)}` : o.filled ? `Done: ${reward}` : `${o.size === null ? sentence(o.text) : `Beside the case: spend ${o.text} here before it closes.`} If it fills: ${reward}`, math: !o.filled && inp.leaves === true ? "The case closes without it now." : ghost > 0 ? `Ending your turn now fills ${ghost} more.` : null },
            label: `Optional step ${o.name}: ${o.text}. ${o.placed} of ${o.size ?? 0} done. If it fills: ${reward}`,
          };
        })();

  const m = enc.meter;
  const meter =
    m === null
      ? null
      : (() => {
          const filled = inp.meter ?? m.filled;
          // Regression (a reader, 2026-12-24, Women at the Gate): the boxes were added up from the moves shown, and three men
          // just in, who sit the turn out, promised three. They are read off the turn itself.
          const next = Math.max(0, Math.min(m.size, inp.meterNext ?? 0) - filled);
          const stepName = (k: StepKey) => enc.beats.flatMap((b) => b.steps).find((x) => x.key === k)?.name ?? k;
          const result = m.resultParts.map((p) => partLine(p, stepName, (e, cast) => defeatWho(enc, e, cast) ?? "that one")).filter((x): x is string => x !== null).join(" ") || sentence(m.result);
          // Rule 62: only an enemy it names fills it, so beating them stops it, where cards touch them at all.
          const face = m.by.find((e) => enc.enemies.some((x) => x.enemy === e)) ?? m.by[0] ?? null;
          const who = face === null || enc.enemies.some((x) => x.enemy === face && x.untouchable === true) ? null : defeatWho(enc, face, null);
          const stops = who === null ? "" : ` ${noirWords.meterStops!.replace("{who}", who)}`;
          const end = m.resultParts.find((p) => p.part === "getOut" && p.paid) ?? m.resultParts.find((p) => p.part === "flag") ?? m.resultParts[0];
          // A page you owe on: nobody races you, so its words are its own and a full one is a blow.
          if (m.page === true) return { face, filled, size: m.size, next: 0, end: "fist" as const, tip: { title: `${m.name} · you owe ${filled}`, line: m.result } };
          return { face, filled, size: m.size, next, end: end === undefined ? null : partSymbol(end), tip: { page: "t:rival", title: `${m.name} · ${filled} of ${m.size}`, line: `If it fills: ${result}${stops}${next > 0 ? ` It fills ${next} more if you end your turn now.` : ""}` } };
        })();

  const fist = fistOf(enc);

  const summary = enc.beats.map((b) => and(b.steps.map((s) => s.name))).join(", then ");
  const name = inp.title ?? enc.case.name;
  return { name, beats, optional, meter, fist, tip: { page: pageOfCase(enc.case.id), title: name, line: sentence(summary) } };
}

/** A move somebody shows, whose it is (null: the room's), and whether he makes it only in the turn after. */
export type ComingMove = { readonly intent: IntentView | null; readonly by: string | null; readonly later: boolean };

/** What a coming move does to a step: how many more it will ask (null: as many); how many of its circles it empties, which is no number of what it asks; next turn's; what stops it, where one symbol does; and a line of words. */
export type ComingRewrite = { readonly n: number | null; readonly empties?: number | "all"; readonly later: boolean; readonly stop: CardSymbol | null; /** It makes the step longer, or empties it. */ readonly against: boolean; readonly says: string | null };

/**
 * The steps coming moves rewrite: the moves of the Scene and of everybody in the room, and what the told wave does as it
 * first comes in (rule 176, ruling 27: the car barn as the motorman's friend boards). Two at one step in one turn add up;
 * next turn's shows where nothing comes this turn.
 */
export function comingRewrites(m: { readonly enc: EncounterView }, moves: readonly ComingMove[], tell: TellView | null): ReadonlyMap<string, ComingRewrite> {
  const out = new Map<string, ComingRewrite>();
  const steps = m.enc.beats.flatMap((b) => b.steps);
  const parts = [
    ...moves.flatMap(({ intent: i, by, later }) => (i === null || i.hesitate || i.nothing !== null ? [] : i.parts.map((p) => ({ p, by, later, stop: i.stop?.symbol ?? null })))),
    ...(tell?.onIn ?? []).map((p) => ({ p, by: null, later: false, stop: null })),
  ];
  for (const { p, by, later, stop } of [...parts].sort((a, b) => Number(a.later) - Number(b.later))) {
    if (p.part !== "rewrite") continue;
    const was = out.get(p.step);
    if (was !== undefined && later && !was.later) continue;
    // As many as it can empty, whatever stands there now: more may be laid before it comes.
    const goes = p.upTo === undefined ? undefined : p.upTo >= EVERYTHING ? "all" : p.upTo;
    const n = (p.upTo === undefined ? (p.grows ?? rewriteDelta(p, steps)) : p.grows) || null;
    const says = by === null || stop === null ? null : `${later ? "Next turn" : "As this turn ends"} ${by}: ${goes !== undefined ? empties(p.upTo!, "it") : n === null ? "it changes" : signed(n)}. ${capitalize(answerThing({ symbol: stop }, {}))} ${stop === "lips" ? "stop" : "stops"} it.`;
    const against = (n ?? 0) > 0 || goes !== undefined || was?.against === true;
    const both = goes === undefined ? was?.empties : was?.empties === undefined ? goes : was.empties === "all" || goes === "all" ? "all" : was.empties + goes;
    out.set(p.step, { n: (was?.n ?? 0) + (n ?? 0) || null, ...(both === undefined ? {} : { empties: both }), later, stop: was === undefined || was.stop === stop ? stop : null, against, says: [was?.says ?? null, says].filter((x) => x !== null).join(" ") || null });
  }
  return out;
}

/**
 * The steps that turn into another by what a spend fills, before they take anything of it (the Ball's side door, once the
 * papers are served): what each took, what it takes then, and the words for it.
 */
export function turnedBy(landing: SpendLanding | null, enc: EncounterView): readonly { readonly step: StepKey; readonly was: readonly CardSymbol[]; readonly now: readonly CardSymbol[]; readonly says: string }[] {
  const steps = enc.beats.flatMap((b) => b.steps);
  const takes = (gs: readonly GoalView[]): readonly CardSymbol[] => gs.flatMap((g) => (g.goal === "symbols" ? g.accepts : []));
  return (landing?.filled ?? []).flatMap((f) => steps.find((s) => s.key === f.step)?.onFillParts ?? []).flatMap((p) => {
    const step = p.part !== "rewrite" || p.grows !== undefined ? undefined : steps.find((s) => s.key === p.step);
    if (p.part !== "rewrite" || step === undefined || step.name === p.name) return [];
    return [{ step: p.step, was: takes(step.goals), now: takes(p.goals), says: rewriteLine(p, step.name, (_, cast) => cast ?? "him") }];
  });
}

/**
 * The steps that will ask another number once the turn is over, with the cards on the clip, beside what coming moves do to
 * them (`comingRewrites`). Regression (somebody at Down Number Nine on Hard, 2026-12-25): a step filled in the same spend
 * brought one more man, and the cage asked for 4 as five came up.
 */
export function askedBy(landing: SpendLanding | null, enc: EncounterView, coming: ReadonlyMap<string, ComingRewrite>): ReadonlyMap<string, ComingRewrite> {
  const out = new Map(coming), steps = enc.beats.flatMap((b) => b.steps);
  for (const t of turnedBy(landing, enc)) if (!out.has(t.step)) out.set(t.step, { n: null, later: false, stop: null, against: false, says: t.says });
  for (const { step, size } of landing?.asks ?? []) {
    const n = size - (steps.find((s) => s.key === step)?.size ?? size), was = coming.get(step);
    if (n !== 0) out.set(step, was !== undefined && !was.later ? { ...was, n } : { n, later: false, stop: null, against: false, says: `It asks ${size} once this turn is over.` });
  }
  return out;
}

