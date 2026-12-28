// What the combat screen draws for an intent, a body's statuses and the coming
// enemy turn, as plain data read from the observation (ui-v2 D1 to D8; audit
// 5.3 C1). The owner, 2026-12-04 (BRIEF 5.4): an intent is "a symbol and then
// 2x10", "the symbol that shows the status condition that they're going to
// inflict", statuses "under your character" with a count, and "if you hover
// over it you get a tooltip". Every number here is the engine's (an intent's
// parts are the numbers that land if you end your turn now, rule 47); nothing
// is computed, rounded or guessed. The tooltip words come from the symbol
// table (theme/symbols.ts) filled from the same observation, so the glyph and
// the sentence cannot say two things.

import type { ArrivalView, EncounterView, EnemyId, IfClearedView, IntentView, PartView, StatusId, Statuses, StepView, Sym, TellView } from "@yard/core";
import { EVERYTHING, HESITATE, SYMBOLS, capitalize, empties, orList } from "@yard/core";
import { noirWords } from "@yard/content-noir";
import type { ChipFamily } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import type { SymbolName } from "../shared/theme/symbols.ts";
import type { CalledIn } from "./targeting.ts";
import { STATUS_SYMBOL, SYMBOL_PAGE, grantMark, mechHarms, mechNumber, partSymbol, words } from "../shared/theme/symbols.ts";

export type { TipWords };

/** A status an intent puts on you, riding on its hit's chip (ui-v2 D4): drawn as the chip it becomes. */
export type Rider = { readonly status: StatusId; readonly stacks: number };

export type Chip = {
  /** Whom it touches (ui-v2 D1): harm, self, board, case, or none for an action that does nothing now. */
  readonly family: ChipFamily;
  readonly sym: SymbolName;
  /** Hits, drawn small before the number when more than one ("2×", ui-v2 D3). */
  readonly times: number | null;
  /** The big number, as the engine gives it ("10", "+1", "0"), or null for a chip with none. */
  readonly n: string | null;
  /** What it says comes by the card held out, before it is let go: it wears the aim's rim. */
  readonly now?: true;
  /** It is nothing he is about to do, so it stands as it is over one who sits the turn out. */
  readonly stays?: true;
  /** It comes of the chip before it: the arrow stands between the two. */
  readonly follows?: true;
  /**
   * Rule 47 / ui-v2 D5: the status, not as the screen shows it now, that its number counts, and its count by then (0:
   * gone). Drawn on the number's corner as a small status chip with that count, or struck out when it is gone (screen
   * look 1, defect 10: a bare glyph about 7 px across did not say which way the status had moved).
   */
  readonly byThen: { readonly status: StatusId; readonly stacks: number } | null;
  /** Rule 155: the action would do nothing now. Drawn dashed, its glyph struck out, with its true 0. */
  readonly nothing: boolean;
  readonly riders: readonly Rider[];
  /** Who comes in, one face for each kind. */
  readonly faces: readonly string[];
  /** The symbols a step takes from now on, where a move turns it round. */
  readonly takes?: readonly Sym[];
  readonly tip: TipWords;
  /** For the truth checks (e2e/displayed.ts): the hit as it lands, before Block. */
  readonly hit: { readonly perHit: number; readonly hits: number } | null;
};

const STATUS_NAME: { readonly [S in StatusId]: string } = { grit: "Grit", exposed: "Exposed", shaken: "Shaken", bleeding: "Bleeding" };

/** A status that hurts the one who carries it is drawn hurt (paper, red rim); Grit helps (ui-v2 D6). */
export const statusKind = (s: StatusId): "hurt" | "help" => (s === "grit" ? "help" : "hurt");

/** "Peacoat 10 and 10": a number list in words. */
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** What the chips of an intent are read against: the actor's statuses and yours, as the observation shows them now. */
export type IntentContext = {
  /** The actor's statuses now, or null for the Scene. */
  readonly actor: Statuses | null;
  readonly you: Statuses;
  /** The rival's meter, for an Advance's words. */
  readonly meter: EncounterView["meter"];
  /** The case's steps as they stand, for a Rewrite's name and count. */
  readonly steps: readonly StepView[];
  /** Your health now, for changing places with somebody. */
  readonly hp?: number;
  /** He stands in a line behind the one who hits (`waitsInLine`). */
  readonly inLine?: boolean;
  /** Your Block only half stops him (`halfStops`). */
  readonly half?: boolean;
};

/**
 * How many more symbols (or fewer) a Rewrite makes its step take: the new symbol goal's count against the step's now,
 * or null when the count stays (screen look 3, defect 9, 2026-12-05: the car barn's chip drew no number and did not say
 * Before the next stop goes from 4 to 5).
 */
export function rewriteDelta(p: Extract<PartView, { readonly part: "rewrite" }>, steps: readonly StepView[]): number | null {
  const now = steps.find((x) => x.key === p.step)?.size ?? null;
  const to = p.goals.find((g) => g.goal === "symbols");
  if (now === null || to === undefined || to.goal !== "symbols" || to.count === now) return null;
  return to.count - now;
}

/**
 * A Rewrite as a person says it (VOICE.md rule 7), as the engine's own words say it in a tell (Words.rewriteBy "name"):
 * the step by the name its tile shows, quoted, and what it turns into, or what it asks now when it keeps its name. The
 * 4d look, finding 4: the rival's tip at Sluice Gate Nine read "The paymaster's book turns into The paymaster's book."
 * `who` names the enemy a Defeat way of the new step names.
 */
export function rewriteLine(p: Extract<PartView, { readonly part: "rewrite" }>, now: string, who: (enemy: EnemyId, cast: string | null) => string): string {
  const asks = p.goals.map((g) => (g.goal === "symbols" ? `${g.count} of ${orList(SYMBOLS.filter((s) => g.accepts.includes(s)))}` : g.goal === "deed" ? g.says : `defeat ${who(g.enemy, g.cast)}`)).join(", or ");
  return words("rewrite", { change: now === p.name ? `"${now}" now asks ${asks}.` : `"${now}" turns into "${p.name}" (${asks}).` }).line;
}

/** Whether the step takes other symbols by it than it did. */
const turned = (p: Extract<PartView, { readonly part: "rewrite" }>, step: StepView | undefined): boolean => {
  const takes = (gs: readonly { readonly goal: string; readonly accepts?: readonly string[] }[] | undefined): string => JSON.stringify(gs?.flatMap((g) => g.accepts ?? []));
  return step !== undefined && takes(p.goals) !== takes(step.goals);
};


/** A signed count: "+1", "−2". */
export const signed = (n: number): string => (n > 0 ? `+${n}` : `−${-n}`);

/** The hows only the room does (rules 64, 66): fire, cold water, and Section Four's falling earth (Act 2). */
const ROOM_HOWS: ReadonlySet<string | null> = new Set(["flame", "water", "earth"]);

/**
 * How a hit's number is made, in words (ui-v2 section 4's small line): the statuses rule 65 counts, as they stand
 * when it lands. The room's damage is no attack, and no status changes it (rules 64, 66).
 */
function hitMath(p: Extract<PartView, { part: "hit" }>, ctx: IntentContext): string | null {
  if (ROOM_HOWS.has(p.how) || ctx.actor === null || p.hits === 0) return null;
  const then = (status: StatusId, on: "you" | "it"): { stacks: number; later: boolean } => {
    const b = p.byThen.find((x) => x.status === status && x.on === on);
    const now = on === "you" ? ctx.you[status] : ctx.actor![status];
    return b === undefined ? { stacks: now, later: false } : { stacks: b.stacks, later: true };
  };
  const by = (later: boolean): string => (later ? " by then" : "");
  const out: string[] = [];
  const grit = then("grit", "it");
  if (grit.stacks > 0) out.push(`its Grit ${grit.stacks}${by(grit.later)} (+${grit.stacks} a hit)`);
  const exposed = then("exposed", "you");
  if (exposed.stacks > 0) out.push(`your Exposed ${exposed.stacks}${by(exposed.later)} (50% more)`);
  const shaken = then("shaken", "it");
  // Rule 75: a third less, as Shaken's own tooltip says (the words build's cold look, 2026-12-09: this said 25%).
  if (shaken.stacks > 0) out.push(`its Shaken ${shaken.stacks}${by(shaken.later)} (a third less)`);
  // A status the screen shows now that will be gone when the hit lands, so it does not count.
  const gone = p.byThen.filter((b) => b.stacks === 0).map((b) => `${b.on === "you" ? "your" : "its"} ${STATUS_NAME[b.status]}`);
  if (gone.length === 0) return out.length === 0 ? null : `These numbers count ${and(out)}.`;
  return `These numbers ${out.length === 0 ? "" : `count ${and(out)}, and `}leave out ${and(gone)}, gone by then.`;
}

/** What stands on a hit's chip: its number; or, where that is worked out with what your next turn makes anew, the least it can be and a plus, or a question mark where that is nothing. */
export const hitNumber = (p: Extract<PartView, { part: "hit" }>): string => (p.more === undefined ? String(p.perHit) : p.more.least > 0 ? `${p.more.least}+` : "?");

/** A move in the rules' own words ("Two Swings 10x2"), its hits counted first as its chip has them ("Two Swings 2×10"). */
export const countFirst = (text: string): string => text.replace(/(\d+)x(\d+)/g, "$2×$1");

/** What your Block takes off a blow, in words. Regression (played on Hard, 2026-12-25): over the Bailiff, whose sign says your Block counts half, his blow said "less your Block". */
const lessBlock = (ctx: IntentContext): string => (ctx.half === true ? "less half your Block" : "less your Block");

/** The hit's per-hit number in words: "Punch 5", "Two Swings 2×10". */
function hitTitle(name: string, p: Extract<PartView, { part: "hit" }>): string {
  return `${name} ${p.hits > 1 ? `${p.hits}×${hitNumber(p)}` : hitNumber(p)}`;
}

function hitLine(p: Extract<PartView, { part: "hit" }>, riders: readonly Rider[], less: string): string {
  const room = ROOM_HOWS.has(p.how);
  if (p.more !== undefined) return `${p.more.least > 0 ? `${p.more.least} damage to you, ${less}, and ${p.more.each}` : `Damage to you, ${less}: ${p.more.each}`} then.`;
  const base =
    p.hits > 1
      ? `Hits you ${p.hits} times, ${p.perHit} damage each, ${less}.`
      : room
        ? words(partSymbol(p), { n: p.perHit }).line
        : `${p.perHit} damage to you, ${less}.`;
  const said = p.counts === undefined ? base : `${base} That is ${p.counts}.`;
  if (riders.length === 0) return said;
  return `${said} It also puts ${and(riders.map((r) => `${r.stacks} ${STATUS_NAME[r.status]}`))} on you.`;
}

/** Rule 155 (the maintainer's decision 1): why an action would do nothing now, in words. Its name is the tooltip's title already. */
function nothingLine(i: IntentView): string {
  switch (i.nothing) {
    case "falls":
      // Beaten, or gone home with a step that sends him: the clappers and the Sleepers were said to die (2026-12-25).
      return "It's gone before it can act. Nothing this turn.";
    case "closes":
      return "The case closes before it acts. Nothing this turn.";
    default: {
      const says = i.text.startsWith(`${i.name}: `) ? i.text.slice(i.name.length + 2) : i.text;
      return `${says.charAt(0).toUpperCase()}${says.slice(1)}. Nothing this turn.`;
    }
  }
}

const junkGoes = (p: Extract<PartView, { part: "junk" }>): string => (p.to === "discard" ? "into your discard pile" : "on top of your draw pile");

/**
 * The pause: what stands over one who does nothing, whatever the reason: stopped, down before his turn, the case closed
 * by then, nothing for his move to do (rule 155), nobody left to call, a move that only passes the time. Its words say
 * which. Regression (a player, 2026-12-24): a man who loaded his gun had no sign at all, one with nothing to take off a
 * step a barred pencil and a 0, and one who was stopped the pause.
 */
const pause = (tip: TipWords): Chip => ({ family: "none", sym: "hesitate", times: null, n: null, byThen: null, nothing: false, riders: [], faces: [], tip, hit: null });

/** What the pause says. */
const IDLE = words("hesitate").line;

/** One whose move only passes the time: the name of it, where it is known. */
export const passes = (name: string | null, inLine = false): Chip => {
  const { title, line, ...rest } = words("hesitate");
  return pause({ ...rest, title: name ?? title, line: inLine ? "He waits in line, and hits once he stands in front." : line });
};

/** Whether your Block only half stops him (mechanics case/rooms/half-block.ts). */
export const halfStops = (enc: Pick<EncounterView, "enemies">, uid: number): boolean => enc.enemies.some((e) => e.uid === uid && e.traits?.some((t) => t.id === "half_block") === true);

/**
 * Whether he waits behind a man who alone reaches you (mechanics case/rooms/act1/stairs.ts). Regression (somebody new,
 * 2026-12-24): over the men on the stairs it said they do nothing this turn, and nowhere that each hits as he comes to the front.
 */
export const waitsInLine = (enc: Pick<EncounterView, "enemies">, uid: number): boolean => enc.enemies.some((e) => e.uid !== uid && e.traits?.some((t) => t.id === "at_the_front") === true);

/** Parts that are cards of yours in his hands (core parts.ts `card`). */
type His = Extract<PartView, { part: "hit" }> | (Extract<PartView, { part: "block" }> & { readonly card?: string; readonly uid?: number });
const asHis = (p: PartView | undefined): His | null => ((p?.part === "hit" && (p.card !== undefined || p.more?.unseen === true)) || (p?.part === "block" && "card" in p && p.card !== undefined) ? p : null);

/**
 * The cards of yours he plays at you, read together: one number for all that comes at you, one for what covers him, and
 * under the pointer what each of them does. The cards themselves lie face up (FaceUp.tsx).
 */
function hisChips(name: string, parts: readonly His[], ctx: IntentContext): Chip[] {
  const hits = parts.flatMap((p) => (p.part === "hit" ? [p] : []));
  const sum = hits.reduce((n, p) => n + p.perHit * p.hits, 0);
  const covers = parts.reduce((n, p) => n + (p.part === "block" ? p.amount : 0), 0);
  const unseen = hits.some((p) => p.more !== undefined);
  const each = parts.filter((p, i) => parts.findIndex((x) => x.uid === p.uid) === i).map(({ card, uid }) =>
    card === undefined ? "a card you have not seen" : `${card} (${parts.flatMap((p) => (p.uid !== uid ? [] : [p.part === "block" ? `${p.amount} Block` : p.hits > 1 ? `${p.hits}\u00d7${p.perHit}` : `${p.perHit}`])).join(", ")})`,
  );
  const line = `He plays ${and(each)}.`;
  const math = hits.map((p) => hitMath(p, ctx)).find((x) => x !== null) ?? null;
  const n = unseen ? (sum > 0 ? `${sum}+` : "?") : String(sum);
  const chip = (family: ChipFamily, sym: SymbolName, much: string, tip: TipWords): Chip => ({ family, sym, times: null, n: much, byThen: null, nothing: false, riders: [], faces: [], tip, hit: null });
  return [
    ...(hits.length > 0 ? [{ ...chip("harm", "fist", n, { title: `${name} ${n}`, line: `${line} ${unseen ? "Damage" : `${sum} damage`} to you, ${lessBlock(ctx)}.`, math, page: "t:attack" }), hit: { perHit: sum, hits: 1 } }] : []),
    ...(covers > 0 || hits.length === 0 ? [chip("self", "shield", String(covers), { title: `${name} · Block ${covers}`, line: hits.length > 0 ? `He gains ${covers} Block.` : `${line} He gains ${covers} Block.`, page: SYMBOL_PAGE.shield })] : []),
  ];
}

/** One intent's chips, in the order its action does them (rule 68). */
export function intentChips(i: IntentView, ctx: IntentContext): Chip[] {
  if (i.hesitate || i.action === HESITATE.id) return [passes(null, ctx.inLine)];
  if (i.nothing !== null) return [pause({ title: i.name, line: nothingLine(i), page: "t:intent" })];
  const out: Chip[] = [];
  /** Who would come, by name, where nobody more of them can. */
  let nobody: string[] | null = null;
  const parts = i.parts;
  for (let k = 0; k < parts.length; k++) {
    const p = parts[k]!;
    if (asHis(p) !== null) {
      const all: His[] = [];
      for (let at = asHis(p); at !== null; at = asHis(parts[++k])) all.push(at);
      k--;
      out.push(...hisChips(i.name, all, ctx));
      continue;
    }
    const page = p.part === "junk" || p.part === "card" ? `c:${p.card}` : p.part === "harm" ? `e:${p.enemy}` : SYMBOL_PAGE[partSymbol(p)];
    const plain = (family: ChipFamily, n: string | null, t: TipWords): Chip => ({ family, sym: partSymbol(p), times: null, n, byThen: null, nothing: false, riders: [], faces: [], tip: { ...t, page }, hit: null });
    switch (p.part) {
      case "hit": {
        // The statuses this action puts on you right after the hit ride on its chip (ui-v2 D4).
        const riders: Rider[] = [];
        while (parts[k + 1]?.part === "status" && (parts[k + 1] as Extract<PartView, { part: "status" }>).on === "you") {
          const s = parts[++k] as Extract<PartView, { part: "status" }>;
          riders.push({ status: s.status, stacks: s.stacks });
        }
        const marked = p.byThen.find((b) => b.stacks > 0) ?? p.byThen[0];
        const title = `${hitTitle(i.name, p)}${riders.map((r) => ` · ${STATUS_NAME[r.status]} ${r.stacks}`).join("")}`;
        out.push({
          family: "harm",
          sym: partSymbol(p),
          times: p.hits > 1 ? p.hits : null,
          n: hitNumber(p),
          byThen: marked === undefined ? null : { status: marked.status, stacks: marked.stacks },
          nothing: false,
          riders,
          faces: [],
          tip: { title, line: hitLine(p, riders, lessBlock(ctx)), math: hitMath(p, ctx), page },
          hit: { perHit: p.perHit, hits: p.hits },
        });
        break;
      }
      case "block":
        // A named target (the Diver's Stand Between gives Mayor Hale the Block wherever the Diver stands: ruling 10) wears
        // that one's face, so the chip says whose Block it is.
        out.push({ ...plain("self", p.to === "all" ? `${p.amount} each` : String(p.amount), { title: `${i.name} · Block ${p.amount}`, line: p.to === "self" ? `Gains ${p.amount} Block. ${words("shield", { n: p.amount }).line}` : p.to === "all" ? `Gives everybody on their side ${p.amount} Block, himself too.` : p.to === "named" ? `Gives ${p.name} ${p.amount} Block.` : `Gives the enemy on its left ${p.amount} Block.` }), faces: p.to === "named" ? [p.enemy] : [] });
        break;
      case "status": {
        const name = STATUS_NAME[p.status];
        const what = words(STATUS_SYMBOL[p.status], { n: p.stacks }).line;
        if (p.on === "you") out.push(plain("harm", String(p.stacks), { title: `${i.name} · ${name} ${p.stacks}`, line: `Puts ${p.stacks} ${name} on you. ${what}` }));
        // The Ragman's interest (content act1/spine.ts), which is one more every turn.
        else if (ctx.actor === null && i.action === "interest") out.push(plain("self", `+${p.stacks}`, { title: `${i.name} · ${name} +${p.stacks}`, line: `The Ragman gains ${p.stacks} ${name}. Next turn it is ${p.stacks + 1}.` }));
        else out.push(plain("self", `+${p.stacks}`, { title: `${i.name} · ${name} +${p.stacks}`, line: `${p.on === "self" ? "It gains" : "Every enemy gains"} ${p.stacks} ${name}. ${what}` }));
        break;
      }
      case "arrives":
      case "call": {
        const count = p.arrivals.reduce((n, a) => n + a.count, 0);
        // Nobody comes, so nobody is announced: with nothing else in the move, he is shown doing nothing.
        if (count === 0) {
          nobody ??= p.arrivals.map((a) => a.said.replace(/^0 /, ""));
          break;
        }
        const names = and(p.arrivals.filter((a) => a.count > 0).map((a) => a.said));
        const faces = [...new Set(p.arrivals.map((a) => a.enemy))];
        if (p.part === "arrives" && p.himself === true) {
          const he = words("rises", { names });
          out.push({ ...plain("board", null, { title: `${i.name} · ${he.title}`, line: he.line }), faces });
          break;
        }
        // Regression (a player's first run, 2026-12-24): one rat put down made one that comes in two, and nothing said why.
        const most = p.arrivals.flatMap((a) => (a.most === undefined ? [] : [` ${noirWords.atMost!.replace("{n}", String(a.most))}`])).join("");
        out.push({ ...plain("board", howMany(count), { title: `${i.name} · ${names} ${count === 1 ? "comes" : "come"} in`, line: `${words("arrive", { names }).line}${most}` }), faces });
        break;
      }
      case "cuff":
        out.push(plain("harm", p.n > 1 ? "2" : "1", { title: `${i.name} · ${p.n > 1 ? "The second cuff" : "A cuff"}`, line: `${words("cuff").line} ${p.n > 1 ? "It is the second: you sleep in the cell, and nothing is paid." : "With one on you, you spend one card a turn."}` }));
        break;
      case "trade":
        // Red where his is less than you have, so the colour says which way it goes before the number is read.
        out.push(plain(p.n < (ctx.hp ?? p.n) ? "harm" : "case", String(p.n), { title: `${i.name} · You get ${p.n}`, line: `After everyone has swung, his health is yours, ${p.n}, and yours is his.` }));
        break;
      case "plays":
        out.push(plain("harm", String(p.n), { title: `${i.name} · ${p.n} cards`, line: `He plays the ${p.n} cards that lie on top once you have drawn yours.` }));
        break;
      case "energy":
        out.push(plain(p.n < 0 ? "harm" : "case", `${p.n < 0 ? "−" : "+"}${Math.abs(p.n)}`, { title: `${i.name} · ${Math.abs(p.n)} ${p.n < 0 ? "less " : ""}energy`, line: p.n < 0 ? `You have ${-p.n} less energy next turn.` : p.n === 0 ? "Your next card costs nothing, so there is nothing in it for you." : `You have ${p.n} more energy next turn.` }));
        break;
      case "tag":
        if (p.relic === null) break;
        out.push(plain("harm", null, { title: `${i.name} · ${p.name}`, line: p.leaves ? `He leaves with ${p.name}, and the case pays nothing.` : `${p.name} is off for this fight.` }));
        break;
      case "untag":
        out.push(plain("case", null, { title: i.name, line: "Every tag comes off your relics." }));
        break;
      case "giveBack":
        out.push(plain("case", p.n === 0 ? null : String(p.n), { title: i.name, line: p.n === 0 ? "Whatever he holds of yours comes back to your hand. It stays there, free, till you use it." : `${p.n === 1 ? "The card he holds comes" : `The ${p.n} cards he holds come`} back to your hand. ${p.n === 1 ? "It stays" : "They stay"} there, free, till you use ${p.n === 1 ? "it" : "them"}.` }));
        break;
      case "flees":
        out.push(plain("board", p.who === "self" || p.count <= 1 ? null : String(p.count), { title: `${i.name} · Leaves`, line: p.who === "self" ? "Walks out of the fight." : `${p.count} walk out of the fight.` }));
        break;
      case "junk":
        out.push(plain("harm", "1", { title: `${i.name} · ${p.name}`, line: p.through === true ? `If the blow gets through your Block, a ${p.name} goes ${junkGoes(p)}. It can't be played or spent.` : words("junk", { card: p.name, pile: p.to === "discard" ? "discard pile" : "draw pile, on top" }).line }));
        break;
      case "card":
        out.push(plain("board", "1", { title: `${i.name} · ${p.name}`, line: words("gift", { card: p.name }).line }));
        break;
      case "drinks":
        out.push(plain("harm", `+${p.n}`, { title: `${i.name} · Pours you one`, line: words("pour", { n: p.n }).line }));
        break;
      case "advance": {
        const m = ctx.meter;
        out.push(plain("harm", `+${p.n}`, { title: `${i.name} · Advance ${p.n}`, line: m === null ? `Fills ${p.n} more of the red track.` : `${m.name}: ${m.filled} of ${m.size}, ${p.n} more if you end now.` }));
        break;
      }
      case "fill":
        out.push(plain("case", `+${p.n}`, { title: `${i.name} · Fill ${p.n}`, line: `Puts ${p.n} wild ${p.n === 1 ? "symbol" : "symbols"} on the case for you.` }));
        break;
      // Rule 60 (Her Mark 4b, K5): a Scene's water hurting the kinds it names, the face of each beside its number, and
      // the water going down off the red track. A kind it would hurt for nothing now (none of them stands, or no water
      // under them) has no chip: the number is what lands if you end now (rule 47), and nothing lands on nobody.
      case "harm":
        if (p.amount > 0) out.push({ ...plain("board", String(p.amount), { title: `${i.name} · ${p.name} ${p.amount}`, line: p.how === undefined ? `Each ${p.name} takes ${p.amount}.` : `A swing at ${p.name}, not at you.` }), faces: [p.enemy] });
        break;
      case "hesitate":
        out.push(plain("self", null, words("hesitate")));
        break;
      case "drain": {
        const m = ctx.meter;
        out.push(plain("case", `−${p.n}`, { title: `${i.name} · −${p.n}`, line: m === null ? `Takes ${p.n} off the red track.` : m.page === true ? "He starts a new page. You owe nothing on it." : `${m.name}: ${m.filled} of ${m.size}, ${p.n} less if you end now.` }));
        break;
      }
      case "rewrite": {
        const step = ctx.steps.find((x) => x.key === p.step);
        const d = rewriteDelta(p, ctx.steps);
        const to = p.goals.find((g) => g.goal === "symbols");
        const counts = d === null || to === undefined || to.goal !== "symbols" ? "" : ` It will need ${to.count} symbols instead of ${step?.size ?? 0}.`;
        const said = rewriteLine(p, step?.name ?? p.name, (_e, cast) => cast ?? "this one");
        // Two who each make it longer by 1 say 1 each; the step's own tile has the sum.
        const own = p.grows ?? d;
        // What is laid on it goes, and the step asks what it did: never the pencil and never a signed number, which are what
        // it asks. Regression (a player at the Ball, 2026-12-25): "takes 1 off" the step was read as one symbol less to pay.
        const gone = p.upTo === undefined ? null : p.upTo < EVERYTHING ? p.upTo : p.back! > 0 ? p.back! : "all";
        const off = gone === null ? null : `${capitalize(empties(p.upTo!, `"${step?.name ?? p.name}"`))}.`;
        const line = [...(off === null ? [] : [off]), ...(off !== null && own === 0 && !turned(p, step) ? [] : [said + counts])].join(" ");
        // Yellow is for what he does for you: a step that asks more, or loses what stands on it, is against you.
        const chip = plain((own ?? 0) > 0 || gone !== null ? "harm" : "case", gone !== null ? `${gone}` : own === null || own === 0 ? null : signed(own), { title: `${i.name} · ${gone !== null ? "Empties circles" : "Rewrite"}`, line });
        out.push(turned(p, step) && to?.goal === "symbols" ? { ...chip, takes: to.accepts } : chip);
        break;
      }
      case "swap":
        out.push(plain("case", null, { title: `${i.name} · Changes a move`, line: "One of its moves becomes another." }));
        break;
      case "flag":
        out.push(plain("case", null, { title: i.name, line: words("clue", { meaning: p.meaning }).line }));
        break;
      case "tip":
        out.push(plain("case", p.gold === null ? null : `+${p.gold}`, { title: i.name, line: p.gold === null ? words("tip").line : words("coin", { n: p.gold }).title }));
        break;
      case "reward":
        out.push(plain("case", p.grant.grant === "gold" ? `+${p.grant.amount}` : grantMark(p.grant).n, { title: i.name, line: p.grant.grant === "gold" ? words("coin", { n: p.grant.amount }).title : `${p.says}.` }));
        break;
      case "mend":
        out.push({ ...plain("self", `+${p.amount}`, { title: `${i.name} · mends ${p.amount}`, line: p.who === "self" ? `Gets back ${p.amount} health.` : `Gives ${p.name} back ${p.amount} health.` }), faces: p.who === "self" ? [] : [p.who] });
        break;
      case "mech":
        out.push(plain(mechHarms(p.ev) ? "harm" : "case", mechNumber(p.ev, p.n), { title: i.name, line: `${p.text.charAt(0).toUpperCase()}${p.text.slice(1)}.` }));
        break;
      case "heal":
        out.push(plain("case", `+${p.amount}`, { title: `${i.name} · Heal ${p.amount}`, line: `Heals ${p.amount}.` }));
        break;
    }
  }
  // What the blow brings with it if it gets through, and will not while your Block is enough: struck out beside it.
  for (const p of i.stopped ?? []) {
    if (p.part !== "junk") continue;
    out.push({ family: "none", sym: partSymbol(p), times: null, n: null, byThen: null, nothing: true, riders: [], faces: [], tip: { title: `${i.name} · No ${p.name}`, line: `Your Block stops the blow, so no ${p.name} goes ${junkGoes(p)}.`, page: `c:${p.card}` }, hit: null });
  }
  // He calls, and as many as may come are here. Regression (2026-12-24): one just in, or a move of the turn after, has no
  // `nothing`, so the Masked Guest's call was a clock that said "Ring for the Staff: no Lamplighters arrive."
  if (out.length === 0 && nobody !== null) return [pause({ title: i.name, line: `It does nothing now: no more ${orList(nobody)} can come.`, page: "t:intent" })];
  if (out.length > 0) return out;
  // A man's move that only passes the time, but one that counts the turns to something.
  return [ctx.actor !== null && !COUNTS.test(i.action) ? passes(i.name, ctx.inLine) : comingChip(i)];
}

/** A move whose name ends in how many turns are left. */
const COUNTS = /_(?:due|in)_\d+$/;

/**
 * An action with no part that lands this turn (teeth, gameplay-client-asks.md, 2026-12-07; rule 49: a Scene shows an
 * intent every turn): the clock, never greyed as doing nothing. The loft's countdown ("Interest due in 5") shows its
 * number, the last word of its text; any other (the Crowd's Bets, the Coal Chute's Scratching) is the bare clock with
 * its name as the tooltip's title. Drawn on the chip, the name was a word past the fight screen's 30 at rest (the
 * owner's rule, BRIEF 5.4; the frame checks found it on the Crowd's case), so it stays in the tooltip.
 */
export function comingChip(i: IntentView): Chip {
  const due = COUNTS.test(i.action) ? (i.text.split(" ").at(-1) ?? null) : null;
  const line = due !== null && !i.action.startsWith("interest_due_") ? `${i.text}.` : due !== null ? `In ${due} ${due === "1" ? "turn" : "turns"} the Ragman starts to gain Grit: 2, and 1 more every turn.` : i.text === i.name ? words("clock").line : i.text;
  return { family: "board", sym: "clock", times: null, n: due, byThen: null, nothing: false, riders: [], faces: [], tip: { title: due !== null ? i.text : i.name, line, page: "t:intent" }, hit: null };
}

/** Who comes in, as the door's title: with several kinds the sum first, for that is the number on the door (new players, 2026-12-27: "what the 2 is"). */
const comeIn = (text: string, comes: readonly ArrivalView[]): string =>
  comes.length < 2 ? capitalize(text) : `${comes.reduce((n, a) => n + a.count, 0)} come in: ${and(comes.map((a) => a.said))}`;

/** How many come in, beside their faces. One is his face alone: "a door, a face, 1" was read as "in 1 turn" (a player's first half hour, 2026-12-23). */
const howMany = (n: number): string | null => (n === 1 ? null : String(n));

/**
 * When a told wave comes in (rules 177 and 180): on its turn alone, on its turn or as soon as nobody is left standing, or at
 * once, by the card held out. Regression (a player's first fight, 2026-12-24): the sign said the end of the enemy turn and no
 * more, so he spent his first turn on felling the only man there, and the next walked in.
 */
export type TellComes = "turn" | "either" | "now";
export function tellComes(tell: Pick<TellView, "wave">, ifCleared: IfClearedView | null, held: Iterable<IfClearedView | null>): TellComes {
  const his = (c: IfClearedView | null): boolean => c?.wave?.i === tell.wave;
  return [...held].some(his) ? "now" : his(ifCleared) ? "either" : "turn";
}

/**
 * A wave's tell (rule 179; ui-v2 D12): the paper door with the faces of who comes in and how many, at the end of the
 * enemy turn, as fixed when the tell first showed (ruling 24). Its title is the engine's sentence, rule 55's cap in it
 * when the cap can cut who comes ("3 Sewer Rats come in, up to 6 Sewer Rats on the board"), as a summon's is; the count
 * is then drawn as the most that come ("≤3").
 */
export function tellChip(tell: TellView, comes: TellComes = "turn"): Chip {
  const count = tell.arrivals.reduce((n, a) => n + a.count, 0);
  const names = and(tell.arrivals.map((a) => a.said));
  const n = tell.upTo !== null ? `≤${count}` : howMany(count);
  if (comes === "now") return { family: "board", sym: "arrive", times: null, n: n === null ? "NOW" : `${n} NOW`, now: true, byThen: null, nothing: false, riders: [], faces: [...new Set(tell.arrivals.map((a) => a.enemy))], tip: { title: `${tell.text} now`, line: "Nobody is left standing, so nobody waits for the end of the turn. They act next turn.", page: "t:tell" }, hit: null };
  return { family: "board", sym: "arrive", times: null, n, byThen: null, nothing: false, riders: [], faces: [...new Set(tell.arrivals.map((a) => a.enemy))], tip: { title: tell.upTo === null ? comeIn(tell.text, tell.arrivals) : tell.text, line: comes === "either" ? "At the end of the enemy turn, or at once when nobody is left standing. They act next turn." : words("arrive", { names }).line, page: "t:tell" }, hit: null };
}

/**
 * A wave's tell as its row draws it: the door, then what the wave does as it first comes in (rule 176, ruling 27,
 * 2026-12-04: the trolley's car barn, a Rewrite as the motorman's friend boards), each part as an intent's would be
 * drawn, so the Rewrite wears its pencil and its "+1".
 */
export function tellChips(tell: TellView, ctx: IntentContext, comes: TellComes = "turn"): Chip[] {
  return [tellChip(tell, comes), ...onInChips(tell, ctx)];
}

/** What a wave does as it first comes in, each part as an intent's. */
function onInChips(wave: { readonly text: string; readonly onIn?: readonly PartView[] }, ctx: IntentContext): Chip[] {
  if (wave.onIn === undefined || wave.onIn.length === 0) return [];
  const asTheyCome: IntentView = { action: "on_in" as IntentView["action"], name: "As they come in", text: wave.text, hesitate: false, nothing: null, parts: wave.onIn };
  return intentChips(asTheyCome, { ...ctx, actor: null });
}

/**
 * The aim preview (ui-v2 D13; ui-v2-additions section 1; rules 180 to 182): what a blow that clears the room brings,
 * the tag at the end of the target's bar. The door with the faces of who comes in and how many, the door with its
 * loop for an elite's or boss's last wave coming back, everybody on the floor for a case passed by fighting, or the case's
 * folder when its fall fills the last steps.
 */
export function aimChip(c: IfClearedView): Chip {
  const sets = clearedFlags(c);
  const title = `Clears the room · ${sets.length === 0 ? c.text : c.text.slice(0, c.text.indexOf(SETS))}`;
  if (c.then === "passed") return { family: "case", sym: "rout", times: null, n: null, byThen: null, nothing: false, riders: [], faces: [], tip: { title, page: "t:passed", line: sets.length === 0 ? words("rout").line : `${words("rout").line} ${setsLine(sets)}` }, hit: null };
  // Screen look 2, defect 1 (2026-12-04): a kill that fills the case's last steps closes it, and nobody comes in.
  if (c.then === "cracked") return { family: "case", sym: "folder", times: null, n: null, byThen: null, nothing: false, riders: [], faces: [], tip: { title, page: "t:case", line: "That fills the last steps, so the case closes before anyone else comes in." }, hit: null };
  const count = c.comes.reduce((n, a) => n + a.count, 0);
  const line = c.then === "again" ? "They come back each time the room is cleared." : "The room is clear, so the next wave comes in at once.";
  return { family: "board", sym: c.then === "again" ? "again" : "arrive", times: null, n: howMany(count), byThen: null, nothing: false, riders: [], faces: [...new Set(c.comes.map((a) => a.enemy))], tip: { title, line, page: "t:wave" }, hit: null };
}

/** One door for several the end of the turn brings in, where there is no room for a row each: how many, their faces, and under a finger what each does then. */
export const comersChip = (men: readonly { readonly as: string; readonly name: string; readonly does: string }[]): Chip => ({
  family: "board", sym: "arrive", times: null, n: howMany(men.length), byThen: null, nothing: false, riders: [], faces: [...new Set(men.map((x) => x.as))], hit: null,
  tip: { title: `${men.length} come in as this turn ends`, line: `They act the turn after. ${men.map((x) => `${x.name}: ${x.does.replace(/\.$/, "")}.`).join(" ")}`, page: "t:wave" },
});

/** The door as a card calls them in through it, how many and that it is now, then what its blow takes off them: each kind by its face where it takes one more than another. */
export function calledChips(c: CalledIn): Chip[] {
  const tip: TipWords = { title: `${c.comes.text.slice(0, 1).toUpperCase()}${c.comes.text.slice(1)} now`, line: "This card calls them in. They do nothing as this turn ends, and act the turn after.", page: "t:wave" };
  const door: Chip = { ...aimChip(c.comes), n: c.men.length > 1 ? `${c.men.length} NOW` : "NOW", now: true, tip };
  const hits = new Map<string, Chip>();
  const alike = new Set(c.men.map((x) => `${x.hp - x.left} ${x.left === 0}`)).size === 1;
  for (const { enemy, hp, left } of c.men) {
    const key = alike ? "all" : `${enemy} ${left}`;
    if (hp === left || hits.has(key)) continue;
    const each = alike && c.men.length > 1 ? " each" : "";
    hits.set(key, { family: "none", sym: left === 0 ? "rout" : "fist", times: null, n: `−${hp - left}`, byThen: null, nothing: false, riders: [], faces: alike ? [] : [enemy], tip: { title: left === 0 ? `It falls in the doorway` : `It takes ${hp - left}${each}`, line: `${hp} HP, ${left} after it.`, page: "t:attack" }, hit: null });
  }
  return [door, ...hits.values()];
}

/**
 * At the door, once one blow can clear the room: whom to beat (none: a card that fells everybody), who comes in as he falls,
 * and what they do as they come. Each says its own (new players, 2026-12-27: the fist with a face and the door with a 2 opened
 * the same words, and neither said when they come if he is left standing).
 */
export function fallChips(c: IfClearedView, last: string | null, ctx: IntentContext): Chip[] {
  const again = c.then === "again", then = again ? "they come back at once" : c.comes.reduce((n, a) => n + a.count, 0) === 1 ? "the next one comes in at once" : "the next ones come in at once";
  const fall: TipWords = last === null ? { title: "Everybody falls", line: `It leaves nobody standing, so ${then}.`, page: "t:wave" } : { title: "The last one standing", line: `When this one falls, ${then}.`, page: "t:wave" };
  const who: Chip = { family: "none", sym: "fist", times: null, n: null, byThen: null, nothing: false, riders: [], faces: last === null ? [] : [last], tip: fall, hit: null };
  // A wave has a turn of its own too, and its tell stands here the turn before.
  const later = c.wave === undefined || again ? "" : " If somebody still stands they come later, and this door says so a turn ahead.";
  const comes: TipWords = { title: again ? capitalize(c.text) : comeIn(c.text, c.comes), line: `${again ? "They come back each time" : "They come in as soon as"} nobody is left standing.${later}`, page: "t:wave" };
  return [who, { ...aimChip(c), tip: comes, follows: true }, ...onInChips(c, ctx)];
}

/** Over whoever you have pinned it on (Pin It on Him): what he is worth to the case, by the card held out where `now`. */
export const pinChip = (n: number, now: boolean): Chip => ({ family: "case", sym: "wild", times: null, n: `+${n}`, byThen: null, nothing: false, riders: [], faces: [], stays: true, ...(now ? { now: true as const } : {}), tip: { title: `${n} for the case`, line: "When he falls, or you make him flee, this many wilds go on the case.", page: "c:pin_it_on_him" }, hit: null });

/** Over whoever moves before your cards land, for a card laid past your limit (core `PlanActor.first`): where in their order he comes. */
export const goesFirstChip = (nth: number): Chip => ({ family: "harm", sym: "goesFirst", times: null, n: String(nth), byThen: null, nothing: false, riders: [], faces: [], tip: { title: "He moves early", line: "You're past your limit. He won't move again this turn.", page: "t:spend-limit" }, hit: null });

/** What somebody has once you have changed places with him (core plan.ts `trade`): the health the swings leave you. */
export const swapChip = (had: number): Chip => ({ family: "board", sym: "swap", times: null, n: String(had), byThen: null, nothing: false, riders: [], faces: [], tip: { title: `He has ${had} next turn`, line: "You change places when everyone has swung: your health is his." }, hit: null });

const SETS = ", which sets ";

/**
 * What passing the case by fighting puts in the casebook, in the content's words: IfClearedView.text ends ", which sets
 * *ragman_warned* (The Ragman was warned)" when the case's close sets a flag only when passed by fighting (act1-tuned,
 * ruling 18: fight Sorkin's room through and the Ragman hears of it, and the boss becomes the Roofs). Empty otherwise.
 */
export function clearedFlags(c: IfClearedView | null): readonly string[] {
  if (c === null || c.then !== "passed") return [];
  const at = c.text.indexOf(SETS);
  return at < 0 ? [] : [...c.text.slice(at).matchAll(/\*[^*]+\* \(([^)]*)\)/g)].map((m) => m[1]!);
}

/** "In the casebook: The Ragman was warned." */
export const setsLine = (meanings: readonly string[]): string => `In the casebook: ${meanings.map((x) => (/[.!?]$/.test(x) ? x : `${x}.`)).join(" ")}`;

/** The chip shown for an enemy whose intent the Smoked Glasses hide (V34f). */
export const HIDDEN_CHIP: Chip = { family: "none", sym: "hidden", times: null, n: null, byThen: null, nothing: false, riders: [], faces: [], tip: words("hidden"), hit: null };

/**
 * Rule 54: the words of the pause of one just in (IntentChips.tsx ChipRow); `first`, as the case opens, when nobody acts;
 * `comes`, of one the end of this turn brings, who is not here yet. Regression (somebody who had won, 2026-12-25, Down
 * Number Nine): "It came in during your turn" stood over an empty place on turn 1, and he took the blow behind it for Nell's.
 */
export const justInTip = (when: "first" | "comes" | "in"): TipWords =>
  when === "first" ? { ...words("justIn"), title: "Does nothing this turn", line: "Nobody does on your first turn. What it does next turn stands behind this, small." }
  : when === "comes" ? { ...words("justIn"), title: "Comes in as this turn ends", line: "It does nothing this turn. What it does next turn stands behind this, small." }
  : words("justIn");

/** The chips of one just in (rule 54): his move in the turn after the coming one, each tooltip saying so. */
export function nextTurnChips(chips: readonly Chip[]): Chip[] {
  return chips.map((c) => (c.stays === true ? c : { ...c, tip: { ...c.tip, title: `Next turn · ${c.tip.title}`, ...(c.tip.line === IDLE ? { line: "Does nothing then." } : {}) } }));
}

/** Block's shield (rule 78: not a status), at the bar's left. */
export const blockTip = (n: number): TipWords => words("shield", { n });
