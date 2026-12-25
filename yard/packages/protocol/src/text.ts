// An Observation as plain text for a person or a model player (bible part 3
// Tier 2). Unit: protocol (U7).

import type { TellView, AnswerView, BoardView, CardFaceView, ChassisPart, MapView, MovesView, CardView, EncounterView, EndingPanel, FenceCardView, FenceView, HandCardView, HubView, IfClearedView, IntentView, IntroData, Observation, OfferedFaceView, RewardView, OptionalStepView, StatusDef, StatusKey, StatusTable, StepView, StopView, Words, ThingView } from "@yard/core";
import { andList, answerThing, beatWord, behindLine, blockWord, cagedWord, cardLabel, cardsForSale, goldBounds, goldText, hardFight, healthWord, heroHealthWord, joinedLine, midSentence, moneyWord, payWithoutZero, pluralOf, relicWord, ruleCited, secondWhen, statusNameIn, statusSaid, studyBackWord, sumSaid, thingSaid, UNKNOWN_STOP, exhibitSaid } from "@yard/core";
import * as core from "@yard/core";
import { flagsSaid } from "./flags.ts";
import { actionNames, foeName, hubName, settingLine, useUpVerb, vocabularyOf } from "./names.ts";
import type { Vocabulary } from "./names.ts";
import { marksLines, saidInViews, traitsSaid } from "./views.ts";
import type { NamedAction } from "./names.ts";

// Laid over the build of a live game (players screen.ts), whose core may be older: Pelagic's has no such line.
const { healsFromHere }: Partial<Pick<typeof core, "healsFromHere">> = core;

export type RenderOptions = {
  /**
   * The brief form: card texts already shown (as `cardTextKey` gives them)
   * and status notes already shown (as `statusNoteKey` gives them), which the
   * encounter screen leaves out. A card whose text changed since (new combat
   * numbers) is shown again.
   */
  readonly known?: ReadonlySet<string>;
  /**
   * Lists the spend actions as one line, "spend 1 to 2 of: ...", when they
   * are exactly every set of 1 to k of some cards; otherwise lists each.
   */
  readonly compactSpends?: boolean;
  /** The reader is told every word of the game once, beside the screen (players words.ts): the statuses' notes stay out. */
  readonly wordsTold?: boolean;
  /** What each move of a foe's order does, by the foe's uid (core `movesSaid`). */
  readonly moves?: ReadonlyMap<number, readonly string[]>;
  /** For a reader who has these lines and no page: the sentences that the modules' views hold and no line has (views.ts), and no id of a flag or a picture, nor a rule's number. */
  readonly viewsSaid?: boolean;
  /** What a foe has of its own this turn and no trait of core's says, by its uid (players foe-book.ts). */
  readonly foesOwn?: ReadonlyMap<number, readonly string[]>;
  /** What clearing the room brings with the foes felled in the other order, where that is something else (core `clearedOtherwise`). */
  readonly clearedOtherwise?: IfClearedView | null | undefined;
};

/** A card's identity for the brief form: its name and its text as now rendered. */
export function cardTextKey(c: CardFaceView): string {
  return `${cardLabel(c)}: ${c.text}`;
}

/** A status note's identity for the brief form. */
export function statusNoteKey(id: StatusKey): string {
  return `status: ${id}`;
}

/** The card texts and status notes an encounter screen shows: hand, window, Habits, the cards a scry revealed, and each status on the board. */
export function shownCardTexts(obs: Observation): string[] {
  const s = obs.screen;
  if (s.view !== "encounter") return [];
  const cards: CardFaceView[] = [...s.hand, ...s.window, ...s.habits];
  if (s.pending !== null && s.pending.choice === "scryPlace") cards.push(...s.pending.revealed);
  if (s.pending !== null && s.pending.choice !== "scryPlace" && s.pending.list !== undefined) cards.push(...s.pending.list.cards.map((x) => x.card));
  const names = vocabularyOf(obs);
  return [...cards.map(cardTextKey), ...statusesNoted(s, names.statuses, names.words).map((d) => statusNoteKey(d.id))];
}

/** A unit's stacks of a status, 0 when it holds none. */
function stacks(s: object, id: StatusKey): number {
  return (s as Readonly<Record<string, number>>)[id] ?? 0;
}

/**
 * What a status does, for the note under the enemies: the game's own note, or one written from its behaviour and how it
 * ticks. Players read "Exposed 3" as three times the damage and could not see why a number moved (tier 2 pilot 1,
 * missing information 7 and 17).
 */
export function statusNote(d: StatusDef, w: Pick<Words, "health" | "encounter"> = {}): string {
  if (d.note !== undefined) return d.note.startsWith(d.name) ? d.note : `${d.name}: ${d.note.replace(/^(?:It|Its|A|An|The|Each)\b/, (x) => x.toLowerCase())}`;
  const does: Readonly<Record<StatusDef["behaviour"], string>> = {
    hitBonus: "adds 1 damage per stack to each hit of its owner's attacks",
    takesMore: "makes its owner take more attack damage",
    dealsLess: "makes its owner deal less attack damage",
    overTime: `makes its owner lose ${healthWord(w)} equal to its stacks as its turn starts`,
  };
  const ticks: Readonly<Record<StatusDef["ticks"], string>> = {
    never: `, until the ${w.encounter ?? "encounter"} ends`,
    sideEnd: `, and loses 1 stack at the end of its owner's side's turn${d.sparesFresh === true ? `, though an enemy keeps its ${d.name} the first time after you put ${d.name} on it` : ""}`,
    afterHurt: ", and then loses 1 stack",
  };
  const cap = d.cap === undefined ? "" : ` It never goes above ${d.cap}.`;
  return `${d.name} ${does[d.behaviour]}${ticks[d.ticks]}.${cap}`;
}

/** The statuses on you or any enemy, in the table's order. */
function statusesOnBoard(v: EncounterView, table: StatusTable): StatusDef[] {
  const all = [v.statuses, ...v.enemies.map((e) => e.statuses)];
  return table.filter((d) => all.some((st) => stacks(st, d.id) > 0));
}

/**
 * The statuses whose notes the screen prints, in the table's order: those on the board, and for a game that notes a
 * status from the turn an intent names it (Words.notesOnIntent), those an intent the player can read names: one it
 * applies, or one its hit counts by then (beast T5 r2, S5: Riled lasts the things' turn alone, so it is only ever
 * named in a hit's "counts its Riled 3 by then", and its note never showed).
 */
function statusesNoted(v: EncounterView, table: StatusTable, w: Words): StatusDef[] {
  if (w.notesOnIntent !== true) return statusesOnBoard(v, table);
  const named = new Set<string>();
  if (!v.intentsHidden)
    for (const e of v.enemies)
      if (e.intentHidden !== true)
        for (const p of e.intent?.parts ?? []) {
          if (p.part === "status") named.add(p.status);
          if (p.part === "hit") for (const b of p.byThen) named.add(b.status);
        }
  const on = new Set(statusesOnBoard(v, table).map((d) => d.id as string));
  return table.filter((d) => on.has(d.id) || named.has(d.id));
}

/** "*cufflink*" in a printed reward or result, with what the flag records (rule 103) after it; a flag the game names, by its name. */
function withFlagMeanings(text: string, meanings: Readonly<Record<string, string>>, names: Readonly<Record<string, string>> = {}): string {
  return text.replace(/\*([a-z0-9_]+)\*/g, (whole, id: string) => {
    const meaning = meanings[id];
    const shown = names[id] ?? whole;
    return meaning === undefined ? shown : `${shown} (${meaning.replace(/\.$/, "")})`;
  });
}

function capital(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

/** "Exposed 2, Shaken 1"; an enemy's Exposed you put on this turn says it keeps it through the enemy turn (rule 76). */
function statusText(s: object, table: StatusTable, exposedFresh = false, ruleNumbers = true, w: Pick<Words, "statusCounts"> = {}): string {
  // A status the game says has no count, or adds to a hit, is said as the narration says it (ask beast T4-row-counts:
  // "Counted 1" where the game's words say "Counted +1"); every other keeps the row's own "Name N".
  const said = (d: StatusTable[number], n: number) => (w.statusCounts?.[d.id] === undefined ? `${d.name} ${n}` : statusSaid(w, d.id, d.name, n));
  return table
    .filter((d) => stacks(s, d.id) > 0)
    .map((d) => `${said(d, stacks(s, d.id))}${d.sparesFresh === true && exposedFresh ? ` (none lost this enemy turn${ruleNumbers ? ", rule 76" : ""})` : ""}`)
    .join(", ");
}

/** Ends a clause with one period. */
function sentence(s: string): string {
  return s.endsWith(".") ? s : `${s}.`;
}

/**
 * "Jab #1 (1) [boot]", or a module's head in place of the energy cost ("Whisk #8 (1 Glow, 1/1 follower)"); an offered card
 * has no uid yet. With the game's words, one that stays in play says so by its kind, as its face does ("Night Watch (1),
 * Power"). Regression (test players of Mothlight's, 2026-12-25): three were passed over or played late as if spent at once.
 */
function cardHead(c: CardFaceView | CardView, w?: Words): string {
  const name = `${cardLabel(c)}${"uid" in c ? ` #${c.uid}` : ""}`;
  const cost = c.head !== undefined ? ` (${c.head})` : c.cost === null ? "" : ` (${c.cost})`;
  const symbols = c.symbols.length === 0 ? "" : ` [${c.symbols.join(", ")}]`;
  return `${name}${cost}${symbols}${w === undefined || c.type !== "habit" ? "" : `, ${w.power}`}`;
}

/** A card that is offered: its head, its rarity and its text. */
export const offeredCard = (c: CardFaceView, w?: Words): string => `${cardHead(c, w)}${rarityOf(c)}: ${c.text}`;

/** A card with its text, or its head alone when the brief form already showed that text. */
type CardLine = (c: CardView) => string;


function cardList(label: string, cards: readonly CardView[], card: CardLine): string[] {
  if (cards.length === 0) return [`${label}: empty`];
  return [`${label}:`, ...cards.map((c) => `  ${card(c)}`)];
}

/** Rule 155: why an action does nothing now, in a few words. */
function nothing(why: NonNullable<IntentView["nothing"]>, w: Words): string {
  switch (why) {
    case "falls":
      return w.outFirst ?? "it will not live to act";
    case "closes":
      return `the ${w.fight} closes first if you end the turn now`;
    case "noEffect":
      return "it would change nothing";
  }
}

/**
 * A foe's move in core's words, with what a page draws apart kept apart. Regression (test players of Harrow and Mothlight,
 * 2026-12-25): "no Miners arrive" stood as a whole move and said no reason, where as many stood as may, and the Bellows'
 * "gains 5 Block and 5 damage" was read as something it gains.
 */
export const moveSaid = (text: string): string => text.replace(/\bno ([A-Z][^,:;]*?) arrives?\b/g, "no more $1 can come now").replace(/(, | and )(\d+ damage)\b/g, "$1deals $2");

/** Rule 47: the statuses a hit counts that differ from the screen's ("its Grit 2", "your Exposed 0"). */
function byThen(i: IntentView, table: StatusTable, w: Pick<Words, "statusCounts"> = {}): string[] {
  // A state on or off by its name alone, a hit's bonus by what it adds (Words.statusCounts; ask beast T5-status-count).
  const said = (id: string, n: number): string => {
    const how = w.statusCounts?.[id];
    return how === "none" ? statusNameIn(table, id as never) : how === "adds" ? `${statusNameIn(table, id as never)} +${n}` : `${statusNameIn(table, id as never)} ${n}`;
  };
  // Several strikes that count the same say it once.
  return [...new Set(i.parts.flatMap((p) => (p.part === "hit" ? p.byThen.map((b) => `${b.on === "you" ? "your" : "its"} ${said(b.status, b.stacks)}`) : [])))];
}

/** What stops his move, after it: " (a boot given to him stops it)", for one put on the case does not; "" when nothing does. `now`: what of it can be given now. Said for a hidden intent too, as the slot shows on the page. */
function stoppedBy(stop: StopView | undefined, now: AnswerView | undefined, w: Words): string {
  const a = now ?? stop;
  if (a === undefined) return "";
  const thing = answerThing(a, w), cannot = now === undefined || now.open ? "" : ", and you cannot now";
  if (a.symbol !== null && a.does !== undefined) return ` (${thing}: ${a.does.name.toLowerCase()}${cannot})`;
  const orCard = now !== undefined && now.symbol === null && now.cards.length > 0 ? `${now.afford ? "" : ", which you have not got"}; so does the card he wants, for him to keep` : null;
  return ` (${thing}${a.symbol === null ? "" : " given to him as one of your spends"} ${a.symbol === "lips" ? "stop" : "stops"} it${orCard ?? cannot})`;
}

/**
 * "intends Bite 2", with the statuses its hit counts that differ from the
 * screen's (rule 47); an action that would do nothing now is named with why
 * (rule 155), since players read a bare "does nothing" as Hesitate (tier 2
 * pilot 1, wording 3); a Scene without a pattern, or Quiet, does nothing;
 * under V34f an enemy's intent is hidden.
 */
function intent(i: IntentView | null, hidden: boolean, names: Vocabulary, plainEnd: string | null = null, answer?: AnswerView): string {
  if (hidden) return `intent hidden${stoppedBy(undefined, answer, names.words)}`;
  if (i === null) return "does nothing";
  // A move lost, in the game's words for it (Words.hesitates, HG): "loses its next move".
  if (i.hesitate && names.words.hesitates !== undefined) return names.words.hesitates;
  // Ask delve T5-chassis-words-r6: a move a held piece stops is named, with what stops it, never quoted whole.
  if (i.heldBy !== undefined) return `${i.name} does nothing now: ${i.heldBy}${ruleCited(names.words, "rule 155")}`;
  // Where the turn can end more than one way, a move that changes nothing on the plain end says so (Words.plainEnd).
  if (i.nothing !== null) return `“${moveSaid(i.text)}” does nothing now${i.nothing === "noEffect" && plainEnd !== null ? ` ${plainEnd}` : ""}: ${nothing(i.nothing, names.words)}${ruleCited(names.words, "rule 155")}`;
  // The intent's text already carries its numbers ("Two Swings 7x2"); "The Peacoat arrives" reads "intends the Peacoat arrives".
  const counts = byThen(i, names.statuses, names.words);
  return `intends ${midSentence(moveSaid(i.text))}${counts.length === 0 ? "" : ` (counts ${counts.join(" and ")} by then${names.words.ruleNumbers ? ", rule 47" : ""})`}${i.answered === true ? " (you have stopped it)" : stoppedBy(i.stop, answer, names.words)}${i.second === undefined ? "" : `; ${secondWhen(i.second.when, i.second.step, i.second.but)} and it is ${midSentence(i.second.text)} instead`}`;
}

function step(s: StepView | OptionalStepView, n: string, open: boolean): string {
  const life = "life" in s ? s.life : undefined;
  const over = "over" in s && s.over === true;
  const mark = life?.lost === true ? "[lost]" : over ? "[not needed]" : s.filled ? "[done]" : open ? "[now] " : "      ";
  // A deed done more than once is counted beside the symbols: "0 of 8, or 1 of 3".
  const deed = s.goals.find((g) => g.goal === "deed");
  const times = deed === undefined || deed.goal !== "deed" || deed.count === 1 ? null : `${deed.done} of ${deed.count}`;
  // A man's own step that any symbol goes on says in its text how many lie there and how many are missing.
  const onHim = s.goals.some((g) => g.goal === "symbols" && g.worth !== undefined);
  const progress = s.filled || onHim || (s.size === null && times === null) ? "" : `, ${[...(s.size === null ? [] : [`${s.placed} of ${s.size}`]), ...(times === null ? [] : [times])].join(", or ")}`;
  // Rule 138: a filled step's on-fill effect has happened, so only an open step says it.
  const onFill = s.filled || s.onFill === null ? "" : `. ${s.onFill}`;
  // Rule 193: the kit's piece the step is worked with; rules 105, 141: what gave it its start.
  const piece = "piece" in s && s.piece !== undefined ? `, with ${s.piece.name} (${s.piece.kind})` : "";
  const started = "startedBy" in s && s.startedBy !== undefined ? `. Started by: ${s.startedBy.join("; ")}` : "";
  // Whose life the step is: what filling it takes off him, and how near he is to spending it.
  const lives = life === undefined || s.filled ? "" : `. Filled, ${life.name} loses ${life.each} health for good${life.left === null ? "" : `. Deal him ${life.left} more first, and ${life.risen} gets up as his`}`;
  // The last one's own step, before any symbol goes on him: a page says from the start that spare ones will.
  const him = s.goals.find((g) => g.goal === "defeat");
  const later = s.filled || onHim || him?.goal !== "defeat" || him.symbolWorth === undefined ? "" : `. Once every other step is full, any symbol goes here too, each worth ${him.symbolWorth} health`;
  return `  ${mark} ${n}${s.name}: ${s.text}${progress}${piece}${started}${lives}${later}${onFill}`;
}

/**
 * Who must be beaten to win: those standing; those who come in only as they fall (core mechanic.ts `onFall`); and who
 * comes in later unless the room is cleared first (`coming`). Regression (three test players of Mothlight's, 2026-12-22):
 * "Beat the 2 standing to win the fight before the 2 told come in." had them ask who told, and when, and the two came
 * out of the fall itself, so there was no before.
 */
function toBeat(ft: NonNullable<EncounterView["fightThrough"]>, w: Words): string {
  const { standing, coming, onFall } = ft;
  const too = onFall === undefined ? "" : `, and the ${onFall === 1 ? "one that comes" : `${onFall} that come`} as ${standing === 1 ? "it falls" : "they fall"},`;
  const before = coming === undefined ? "" : ` before ${coming === 1 ? "one more comes" : `${coming} more come`} in`;
  return `${beatWord(w)} the ${standing} standing${too} to ${w.pass} the ${w.fight}${before}`;
}

/** Who comes in at the end of the enemy turn: the told wave, or whoever comes because the last of them leaves of himself (core `scene.emptied`). */
const tellOf = (v: EncounterView): TellView | null => v.scene.tell ?? v.scene.emptied ?? null;

/**
 * Whether the wave the tell announces is the one that clearing the room brings: one wave, told in one line. Regression
 * (a test player of Everybody Back In, 2026-12-25): "At the end of the enemy turn, 1 SCP-610 comes in." and "Clear the
 * room and 1 SCP-610 comes in." were read as two of them.
 */
function sameWave(v: EncounterView): boolean {
  const said = (xs: readonly { readonly said: string }[]): string => xs.map((x) => x.said).join();
  const [c, tell] = [v.ifCleared, tellOf(v)];
  return c?.wave !== undefined && tell !== null && c.wave.i === tell.wave && said(c.comes) === said(tell.arrivals);
}

/**
 * Rules 175, 181, 184 in a few words: the line said, who stands in the picture
 * and is not in the fight, who waits to come in, what clearing the room would
 * bring, and the way through by fighting once it is open.
 */
function stageLines(v: EncounterView, w: Words, otherwise?: IfClearedView | null): string[] {
  const out: string[] = [];
  const st = v.stage;
  // The hero's name leads the line with a capital, as a scene line's does (ask beast T5-wayin-case: "the Beast: ...").
  if (st.line !== null) out.push(`${st.line.who.by === "augie" ? capital(st.line.name) : st.line.name}: “${st.line.says}”`);
  if (st.people.length > 0) out.push(`Not in the fight: ${st.people.map((p) => p.name).join(", ")}${rule(w, 184)}.`);
  if (st.waiting.length > 0) out.push(`Waiting to come in: ${st.waiting.map((w) => `${w.cast ?? w.name}${w.due ? " (next turn)" : ""}`).join(", ")}${rule(w, 184)}.`);
  const c = v.ifCleared;
  const ft = v.fightThrough;
  // A module whose rules end the fight as some foes fall names them (core mechanic.ts `fellToWin`; ask last-train
  // T4-fell-to-win): "Beat the Company Town to win the fight.", not a count of the models that leave with it.
  const fell = (v.fellToWin ?? []).flatMap((uid) => v.enemies.filter((e) => e.uid === uid)).map((e) => midSentence(foeName(e, v.enemies, w)));
  if (fell.length > 0 && c !== null && c.then === "passed") {
    out.push(`${capital(beatWord(w))} ${andList(fell)} to ${w.pass} the ${w.fight}.`);
    return out;
  }
  if (v.wonWhen !== undefined && c !== null && c.then === "passed") {
    out.push(`${v.wonWhen}.`);
    return out;
  }
  // One goal line where clearing the room is the only way to win (Words.goal "one"; ask beast T5-clear-line), alike at
  // every tier: those standing, by the game's verb, and who a module told is still to come.
  if (w.goal === "one" && c !== null && c.then === "passed") {
    out.push(`${capital(toBeat(ft ?? { standing: v.enemies.length }, w))}.`);
    return out;
  }
  if (otherwise !== undefined) {
    const brings = (x: IfClearedView | null): string => x?.text ?? "nobody comes";
    out.push(`What clearing the room brings hangs on who falls first. In the order listed, ${brings(c)}; in the other, ${brings(otherwise)}.`);
  } else if (c !== null && c.then === "up") out.push(`Clear the room and ${c.text}: the ${w.fight} goes on.`);
  else if (c !== null && !sameWave(v)) out.push(`Clear the room and ${c.text}${rule(w, c.then === "cracked" ? 39 : c.then === "passed" ? 181 : c.then === "again" ? 182 : 180)}.`);
  // HG (ask T5-chassis-text 1): with an arrival a module told still to come, the last of them are not in.
  if (ft !== null) out.push(ft.coming === undefined && ft.onFall === undefined ? `The last of them are in: ${toBeat(ft, w)}${rule(w, 181)}.` : `${capital(toBeat(ft, w))}.`);
  return out;
}

/** " (rule 181)": the rule a room line follows, for a game whose words name its rules (Words.ruleNumbers, X4c); else nothing. */
function rule(w: Words, n: number): string {
  return ruleCited(w, `rule ${n}`);
}

/** "40%": basis points as a whole percentage (the owner's numbers are whole). */
function percent(bps: number): string {
  return `${bps / 100}%`;
}

/**
 * The reason most of the hand's cards cannot be played, when two or more share it; null otherwise. What a card is short of
 * ("4 mana short") is that card's own and never heads the hand: over a hand of several costs it read as short for all.
 */
function sharedReason(whys: readonly (string | null)[]): string | null {
  const counts = new Map<string, number>();
  for (const w of whys) if (w !== null && !/\bshort\b/.test(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
  const [best] = [...counts].sort((a, b) => b[1] - a[1]);
  return best === undefined || best[1] < 2 ? null : best[0];
}

/** Rules 167, 168: a hand card's marks, as the screen stamps them. */
function marks(h: HandCardView, v: EncounterView): string {
  const out: string[] = [];
  if (h.miss === "misses") out.push("[misses this turn]");
  if (h.miss === "sweeps") out.push("[misses this turn: hits all enemies instead]");
  if (h.miss === "paid") out.push(`[marked to miss: +${v.drinking.relief.missPaid} energy to hit]`);
  if (h.health !== undefined) out.push(`[you are short of energy: playing it takes ${h.health} health too]`);
  if (h.deadSymbols.length > 0) out.push(`[dead symbols: ${h.deadSymbols.join(", ")}${v.drinking.relief.deadSpendsWild ? "; spends as 1 wild" : ""}]`);
  if (h.struck !== undefined) out.push(`[dead this turn: ${h.struck.join(", ")}]`);
  return out.length === 0 ? "" : ` ${out.join(" ")}`;
}

/**
 * A foe's moves in order (core observe.ts `MovesView`; ask T3-text-moves), lit or not: "Moves: Swing, then Brace,
 * Bite over and over; next: Brace". While its intent is unread the order is printed and which is next is not.
 * `says`: what each does, in the same order (core `movesSaid`), as the page's row of signs has it; the next one's stands
 * in its intent already, where that is not `unread`. Regression (a test player of Delve!, 2026-12-25): "Moves: Lean,
 * Topple" told nothing of a blow that strikes walls twice as hard, and he had counted on his walls.
 */
export function movesLine(m: MovesView, says?: readonly string[], unread = true): string {
  const names = [...m.opener, ...(m.then.kind === "cycle" ? m.then.order : m.then.options)];
  const moves = names.map((name, i) => {
    const move = says === undefined || (m.next === i && !unread) ? name : (says[i] ?? name);
    return m.next === i ? `${move} (next)` : move;
  });
  // What a move does has commas of its own.
  const [between, before] = says === undefined ? [", ", " "] : ["; ", ", "];
  const opener = moves.slice(0, m.opener.length).join(between), rest = moves.slice(m.opener.length);
  const round = m.then.kind === "pick" ? `picks at random from ${rest.join(between)}` : `${rest.join(between)}${before}${rest.length === 1 ? "every turn" : "over and over"}`;
  const tail = m.instead !== undefined ? `; this turn ${m.instead} instead` : m.then.kind === "pick" || names.length === 0 ? "" : m.next === undefined ? "; which is next is not seen" : "";
  return `Moves: ${opener === "" ? "" : `${opener}${before}once${says === undefined ? ", " : "; "}then `}${round}${tail}`;
}

/** What your next turn finds gone, where it is not `said` already, the hits past Block: Bleeding a move lays on you, a price of the turn, less what heals you (Mothlight's lead, 2026-12-23: 32 said, 34 lost). */
function lostInAll(v: EncounterView, w: Words, said = v.incoming.afterBlock): string {
  const { lost, unknown, least, gold } = v.incoming;
  const paid = gold === undefined ? "" : `; ${sumSaid(w, gold)} goes in place of ${heroHealthWord(w)}`;
  return paid + (lost === said || lost < 0 ? "" : `; ${least === true ? "at least " : ""}${lost} ${heroHealthWord(w)} lost by your next turn${unknown.length > 0 && least !== true ? ", as far as you can see" : ""}`);
}

/** " (18 from the Lit Stick in your hand)": what of the coming hits your own hand does as the turn ends; "" with none. */
function fromHand(v: EncounterView): string {
  const from = v.incoming.fromHand ?? [];
  return from.length === 0 ? "" : ` (${from.map((x) => `${x.total} from the ${v.hand.find((c) => c.uid === x.card)?.name ?? "card"} in your hand`).join(", ")})`;
}

function encounter(v: EncounterView, flagMeanings: Readonly<Record<string, string>>, { known, wordsTold, moves, foesOwn, clearedOtherwise, viewsSaid }: RenderOptions, names: Vocabulary, ends = 1): string[] {
  const w = names.words;
  // The forecast is read for the turn's plain end; where it can end more than one way, the game's words say so.
  const plainEnd = ends > 1 && w.plainEnd !== undefined ? w.plainEnd : null;
  const card: CardLine = (c) => (known?.has(cardTextKey(c)) === true ? cardHead(c, w) : `${cardHead(c, w)}: ${c.text}`);
  // Under "Powers in play" the kind is said by the heading.
  const inPlay: CardLine = (c) => (known?.has(cardTextKey(c)) === true ? cardHead(c) : `${cardHead(c)}: ${c.text}`);
  // Rule 13: the energy you have over the energy each turn starts with, as the screen's "3/3" shows it.
  // Rules 81, 172: the drinks in you and the refusal at the cap. Its chances are the next hand's, and the line for the next
  // turn has them: beside the drinks they were read as this hand's (a player on Hard, 2026-12-24, over five Attacks that could not miss).
  const drunk = `Drunk ${v.drunk}`;
  // X4b: a part of the chassis's that the game does not use is not shown (core chassis.ts unusedParts).
  const uses = (p: ChassisPart) => !(v.unused ?? []).includes(p);
  const you = [
    ...(uses("energy") ? [v.oneStore === true ? `Energy ${v.energy}, and a turn adds ${v.energyPerTurn === 0 ? "none" : v.energyPerTurn}` : `Energy ${v.energy}/${v.energyPerTurn}`] : []),
    ...(uses("block") ? [`${blockWord(w)} ${v.block}`] : []),
    ...(uses("drunk") ? [`${drunk}${v.drinking.refuses ? ` (you refuse another drink${w.ruleNumbers ? ", rule 81" : ""})` : ""}`] : []),
    ...(uses("spendLimit") ? [`Spend limit ${v.spendLimit}${v.pastLimit === undefined ? "" : v.pastLimit.length === 0 ? " (you can go past it, and nobody is left to go first for it)" : " (you can go past it: for each card more, the first of them who hasn't moved goes first)"}`] : []),
  ];
  const st = statusText(v.statuses, names.statuses, false, true, w);
  if (st !== "") you.push(st);
  // A case with no step (X4b) has no track to show.
  const track = v.beats.length > 0 || v.optional !== null || v.meter !== null;
  const lines = [`${v.case.name}, turn ${v.turn}`, ...(you.length === 0 ? [] : [`You: ${you.join(", ")}`]), ...(track ? [`${capital(w.fight)}:`] : [])];
  // Rule 183: steps numbered along the case; a beat of several steps says they are open together, its steps set in
  // under the header so that it ends where the beat ends (ruling 15, 2026-12-04).
  let n = 0;
  for (const b of v.beats) {
    const together = b.steps.length > 1;
    if (together) lines.push(b.any === true ? "  Any one of these is enough:" : "  Together, in any order:");
    const shut = b.nextTurn === true ? `. It opens the turn after${n === 0 ? "" : ` ${n}`} is done` : "";
    for (const s of b.steps) lines.push(`${together ? "  " : ""}${step(s, `${++n}. `, b.state === "open")}${shut}`);
  }
  // Rule 28 (ruling 10): what no open step took, held until the next beat opens.
  if (v.held.symbols.length + v.held.wilds > 0) lines.push(`  Held for a later step: ${heldText(v.held.symbols, v.held.wilds)} (placed when the next beat opens${w.ruleNumbers ? ", rule 28" : ""})`);
  if (v.optional !== null) lines.push(`${step(v.optional, "Optional: ", !v.optional.filled)}. Reward: ${sentence(withFlagMeanings(v.optional.reward, flagMeanings))}`);
  if (v.meter?.page === true) lines.push(`  ${v.meter.name}: you owe ${v.meter.filled}. ${v.meter.result}`);
  else if (v.meter !== null) lines.push(`  Rival: ${v.meter.name}: ${sentence(withFlagMeanings(v.meter.result, flagMeanings))} Meter ${v.meter.filled} of ${v.meter.size}`);
  lines.push("Enemies:");
  if (v.enemies.length === 0) lines.push("  none");
  const everyone = [...v.enemies, ...(v.caged ?? []), ...(v.down ?? [])];
  for (const e of v.enemies) {
    // Rule 188: its traits beside its statuses, each with what it means, no count.
    const st = [statusText(e.statuses, names.statuses, e.exposedFresh, w.ruleNumbers, w), ...traitsSaid(v, e)].filter((x) => x !== "").join(", ");
    // Told apart from the caged too, so a foe keeps its name through the fight (ask beast T5-foe-names).
    const who = foeName(e, everyone, w, e.cast === null ? e.name : `${e.cast} (${e.name})`);
    // Rule 54 (2026-12-06, BRIEF 5.8): one just in sits out this enemy turn, and its intent is its move in the one after.
    // V34f hides every enemy's intent; a module may hide one enemy's (ask T3-contract 6).
    const shown = intent(e.intent, v.intentsHidden || e.intentHidden === true, names, plainEnd, e.justIn ? e.answerAhead : e.answer);
    const after = e.next === undefined ? "" : `; next turn: ${intent(e.next, false, names, null, e.answerAhead)}`;
    const move = e.justIn ? `just in, does not act this turn${rule(w, 54)}; next turn: ${shown}` : `${shown}${after}`;
    // A foe that is a creature with a body of its own ("1/5"; core mechanic.ts `foeBody`) is said by it, and by its Block
    // only with some; one no card can touch, by neither.
    const body = e.body ?? `${healthWord(w)} ${e.hp}/${e.maxHp}`;
    const life = e.untouchable === true ? "" : uses("block") && (e.body === undefined || e.block > 0) ? `${body}, ${blockWord(w)} ${e.block}` : body;
    lines.push(`  ${who}: ${[life, st].filter((x) => x !== "").join(", ")}; ${move}`);
    const own = foesOwn?.get(e.uid) ?? [];
    if (own.length > 0) lines.push(`    ${own.join(" ")}`);
    if (e.bribe !== undefined) lines.push(`    Any card spent on it makes it Hesitate (${e.bribe.left} left${e.bribe.open ? "" : ", and you cannot now"})`);
    if (e.pinned !== undefined) lines.push(`    Pinned on it: Fill ${e.pinned} when it is defeated or you make it flee`);
    if (e.holds !== undefined) lines.push(`    Holds of yours: ${e.holds.map(cardLabel).join(", ")}`);
    if (e.moves !== undefined) lines.push(`    ${movesLine(e.moves, moves?.get(e.uid), v.intentsHidden || e.intentHidden === true)}`);
  }
  // Ask T3-caged: who a module caged this fight, in the game's word ("Scaffold Dummy is roped in.").
  for (const c of v.caged ?? []) lines.push(`  ${foeName(c, [...v.enemies, ...(v.caged ?? [])], w)} ${cagedWord(w)}.`);
  // Those lying beaten who get up again (core engine/down.ts).
  for (const d of v.down ?? []) lines.push(`  ${foeName(d, everyone, w, d.cast === null ? d.name : `${d.cast} (${d.name})`)}: down; gets up as turn ${d.up} starts, with ${d.hp} of ${d.maxHp} ${healthWord(w)}`);
  // Rule 179: the tell, the wave that comes in at the end of this enemy turn.
  // What one of them comes in to do is said with it, where it is a move told ahead.
  const told = tellOf(v);
  const comesTo = (told?.arrivals ?? []).map((a) => (a.first === undefined ? "" : `; next turn ${a.name}: ${intent(a.first, false, names)}`)).join("");
  const sooner = sameWave(v) ? ", or as soon as you clear the room" : "";
  const tell = told === null ? "" : `; then ${midSentence(told.text)} at the end of the enemy turn${sooner}${rule(w, 179)}${comesTo}`;
  // HG (ask T5-chassis-text 3): a game none of whose Scenes act prints no Scene, only what comes in (chassis.ts unusedParts).
  if (uses("scene")) lines.push(`Scene: ${v.scene.name}; ${v.scene.next === undefined ? intent(v.scene.intent, false, names, plainEnd) : `does nothing this turn; next turn: ${intent(v.scene.next, false, names, plainEnd)}`}${tell}`);
  else if (told !== null) lines.push(`At the end of the enemy turn, ${midSentence(told.text)}${sooner}${rule(w, 179)}${comesTo}.`);
  lines.push(...stageLines(v, w, clearedOtherwise));
  for (const d of wordsTold === true ? [] : statusesNoted(v, names.statuses, w)) if (known === undefined || !known.has(statusNoteKey(d.id))) lines.push(`Note: ${statusNote(d, w)}`);
  // V34f: the enemies' hits are not known, so neither is Incoming; the Scene still shows on its own line. A module that
  // hides every enemy's intent one by one (delve's Noon Hall glare) hides them all too: "Incoming: 0" was printed while
  // three hidden hits of 14 came (T5 r2 looker-screen S2).
  const allHidden = v.intentsHidden || v.enemies.every((e) => e.intentHidden === true);
  // A foe whose intent is hidden while the screen names its next move: Incoming says the move, and the hidden-intents
  // clause covers only the foes nothing names (ask delve T5-hidden-incoming: "and what the hidden intents bring" left
  // out a Digger whose Strike the screen named).
  const hidden = v.enemies.filter((e) => e.intentHidden === true);
  const named = hidden.flatMap((e) => {
    const m = e.moves;
    const next = m === undefined || m.next === undefined ? undefined : [...m.opener, ...(m.then.kind === "cycle" ? m.then.order : [])][m.next];
    return next === undefined ? [] : [`${foeName(e, v.enemies, w)} will ${midSentence(next)}`];
  });
  const unnamed = hidden.length > named.length ? ", and what the hidden intents bring" : "";
  // Without Block the sum of the foes' numbers is nobody's: the module's lines say what will reach the hero.
  if (uses("block")) lines.push(allHidden && v.enemies.length > 0 && named.length === 0 ? `Incoming: unknown, enemy intents are hidden${plainEnd === null ? lostInAll(v, w, 0) : ""}` : `Incoming: ${v.incoming.total}${fromHand(v)}, ${v.incoming.afterBlock} ${w.incomingAfter ?? `after ${blockWord(w)}`}${plainEnd === null ? "" : ` ${plainEnd}`}${named.length === 0 ? "" : `; ${named.join("; ")}`}${unnamed}${plainEnd === null ? lostInAll(v, w) : ""}${v.lastSwings === undefined || v.incoming.total === 0 ? "" : v.lastSwings === "land" ? "; closing the case does not stop a swing that is coming" : "; closing the case stops every swing"}`);
  // Each module's own lines (core mechanic.ts narrate), as the observation carries them.
  const marked = marksLines(v);
  for (const l of v.mechLines ?? []) if (!marked.has(l)) lines.push(l);
  if (viewsSaid === true) {
    const { stands } = saidInViews(v, lines.join("\n")), arrivals = told?.arrivals ?? [];
    // Who comes in is told once: where a module says it, with the blow it comes with, the plain line goes.
    if (arrivals.length > 0 && stands.some((l) => arrivals.every((x) => l.includes(x.name)))) lines.splice(0, lines.length, ...lines.filter((l) => !l.startsWith("At the end of the enemy turn, ")));
    // On the page they stand in the box of what is told above: "10 health, whatever you do." by itself read as a price paid now.
    if (stands.length > 1) lines.push("What the page says of that when pointed at:");
    lines.push(...stands.map((l) => `  ${l}`));
  }
  if (v.paying !== undefined) lines.push(v.paying.ways.length === 1 ? `Closed now, it pays ${v.paying.now.text}.` : `Pays by how it ends. Now: ${v.paying.now.text}. ${v.paying.ways.map((p) => `${p.says}: ${p.text}`).join("; ")}.`);
  if (known !== undefined) lines.push("(Brief: a card's text shown earlier this encounter is left out; `show` prints every text.)");
  // Rules 165-168 (2026-12-04): the Drunk this turn's draw was read at, when it marked anything, shown before you act.
  const read = v.drinking.thisTurn;
  // Ruling 26 (2026-12-04): only the hand drawn as the turn starts is marked, and the screen says so.
  if (v.hand.some((h) => h.miss !== null || h.deadSymbols.length > 0)) lines.push(`This turn's draw was read at Drunk ${read.drunk}: ${percent(read.miss)} miss, ${percent(read.dead)} dead symbols${ruleCited(w, "rules 165-168")}; cards drawn later this turn come clean${ruleCited(w, "rule 169")}.`);
  // A game with no energy whose module lays cards rather than playing them refuses every card for one reason: said once
  // on the hand's line, never as "cannot play" on every card (T5 r3 looker-screen S10). A card refused for another
  // reason (delve's Rubble) still says its own. A hand that holds a card that can be played hoists nothing: a reason two
  // cards share heads the hand as if no card could be played (beast T5 r2, S2 and L7).
  const shared = uses("energy") || v.hand.some((h) => h.why === null) ? null : sharedReason(v.hand.map((h) => h.why));
  // Regression (a test player of Everybody Back In, 2026-12-25): in a game with no energy nothing said that every card is free.
  const free = !uses("energy") && v.plays === null && v.hand.some((h) => h.why === null && h.cost === null);
  lines.push(shared !== null ? `Hand (${shared}):` : free ? "Hand (a card costs nothing to play, and you can play them all):" : "Hand:");
  if (v.hand.length === 0) lines.push("  empty");
  for (const h of v.hand) lines.push(`  ${card(h)}${h.rule === undefined ? "" : ` [${h.rule}]`}${h.paired ? " [Paired]" : ""}${marks(h, v)}${h.why === null || h.why === shared ? "" : ` [cannot play: ${h.why}]`}`);
  // Said while a draw or two would reach it. Regression (a test player of Mothlight's, 2026-12-23): nothing said that a full hand takes no more.
  if (v.hand.length >= v.handCap - 2) lines.push(`Your hand holds ${v.handCap} cards at most: once it is full nothing more is drawn, and a card made does not reach it.`);
  if (v.rack !== undefined) lines.push("Owes you one (once: ask any time on your turn, for nothing; or spend like a card):", ...v.rack.map(({ card: f }) => `  ${f.name} [${f.symbols.join(" ")}]: ${f.text}${f.why === null ? "" : ` [cannot ask: ${f.why}]`}`));
  // X4c: a game with no card that scries has no window to show.
  if (uses("window")) lines.push(...cardList("Window", v.window, card));
  if (v.habits.length > 0) lines.push(...cardList(`${w.powers} in play`, v.habits, (h) => `${inPlay(h)}${v.habits.some((x) => x.uid === h.uid && x.twice === true) ? " [happens twice]" : ""}`));
  // What a module says stands on its board is not spent (core mechanic.ts `standing`): counted apart, by the game's
  // word for it (Words.standingPile; ask last-train T5-standing-word).
  const standing = v.standing?.length ?? 0;
  // The used-up pile by the game's word for a card used up (Words.exhaust; ask beast T5-used-up-pile): "Exhausted" for
  // the chassis's "Exhaust", the game's own as it gives it ("Used up").
  lines.push(`Draw pile: ${v.window.length + v.unseenCount} (${v.unseenCount} unseen). ${w.discardPile ?? "Discard"}: ${v.discard.length}. ${w.exhaust === undefined ? "Exhausted" : w.exhaust}: ${v.exhausted.length - standing}.${standing === 0 ? "" : ` ${w.standingPile ?? "Standing"}: ${standing}.`}`);
  for (const n of v.nextTurn) lines.push(n);
  if (v.nextPlayHasBoth) lines.push("Your next card has Both.");
  if (v.hand.some((h) => h.twice === "next")) lines.push("The next card you play this turn happens twice.");
  if (v.sleepsOn !== undefined) lines.push(`Use none of your spend limit this turn, and next turn ${twiceSaid(v.sleepsOn === "all")}.`);
  if (v.twice !== undefined) lines.push(`This turn ${twiceSaid(v.twice === "all")}.`);
  if (v.bothSpends.length > 0) lines.push(`Spent at the end of the turn (Both): ${v.bothSpends.map((c) => cardHead(c)).join(", ")}.`);
  const at = v.beats.findIndex((b) => b.state === "open");
  const open = v.beats[at]?.steps.filter((s) => !s.filled) ?? [];
  if (open.length > 0 && open.every((s) => s.size === null)) {
    const optional = v.optional !== null && !v.optional.filled && v.optional.size !== null;
    // Rule 28: a later step that still needs symbols holds what it takes; with none, a spend now is lost.
    const later = v.beats.slice(at + 1).some((b) => b.steps.some((s) => !s.filled && s.size !== null && s.placed < s.size));
    const fate = later ? "held for a later step that needs them, the rest lost" : "lost";
    lines.push(`No open step takes symbols: symbols spent now are ${fate}${optional ? " unless the optional step takes them" : ""}${ruleCited(w, "rule 28")}.`);
  }
  for (const g of v.given ?? []) lines.push(`${g.n} ${g.n === 1 ? "symbol" : "symbols"} from ${g.name} on the way: on the case with the first card you play, or as this turn ends.`);
  if (v.energyCarry !== null) lines.push(`Energy carried to next turn if you end now: ${v.energyCarry}`);
  // Rule 172: what the next turn reads if you end your turn now.
  if (v.drinking.next !== null) lines.push(`${v.drinking.next.text}${ruleCited(w, "rule 172")}.`);
  // Rule 160: shown once the count nears the limit.
  if (v.plays !== null) lines.push(`${v.plays.text}.`);
  const p = v.pending;
  if (p !== null) {
    if (p.choice === "scryPlace" && p.take === 1) {
      lines.push("You look at these cards, and take one:");
      [...p.window, ...p.revealed].forEach((c, i) => lines.push(`  ${i + 1}. ${card(c)}`));
    } else if (p.choice === "scryPlace") {
      // Rules 86-90 (2026-12-06, BRIEF 5.12): the whole scry at once, the window's cards and the new ones, one answer.
      lines.push("Scry: your window and the cards this scry revealed, in the order you would draw them now:");
      // The window's texts are listed above; the new cards' are here.
      p.window.forEach((c, i) => lines.push(`  ${i + 1}. window: ${cardLabel(c)} #${c.uid}`));
      // A card revealed after rule 90's shuffle reads as any other: the owner, 2026-12-06 (BRIEF 5.14): "Cards that came
      // in after the shuffle don't need to be specifically marked. You can just shuffle."
      p.revealed.forEach((c, i) => lines.push(`  ${p.window.length + i + 1}. new: ${card(c)}`));
      lines.push('  Answer once with "scry: keep" and the cards to keep, front first, each by its name and number ("Jab #3") or its number ("#3"), separated by commas; each card you leave out goes to your discard pile. "scry: keep" alone discards them all.');
    }
    else if (p.list !== undefined) {
      lines.push(`${p.list.title}${p.list.cost === undefined ? "" : ` (${p.list.cost})`}:`);
      p.list.cards.forEach((c, i) => lines.push(`  ${i + 1}. ${card(c.card)}${c.why === null ? "" : ` [not now: ${c.why}]`}`));
    }
    else if (p.tears !== undefined) lines.push(`Take symbols off the case, one at a time: ${p.tears.from.map((x) => `up to ${x.n} off ${v.beats.flatMap((b) => b.steps).find((s) => s.key === x.step)?.name ?? x.step}`).join(", ")}.`);
    else if (p.choice === "topdeck") lines.push(`Choose ${p.remaining === 1 ? "a card" : `${p.remaining} cards`} of your hand to put on top of your draw pile. What lies there is drawn first: next turn, unless a card draws before that.`);
    else lines.push(`Choose ${p.must === true ? "" : "up to "}${p.remaining === 1 ? "1 card" : `${p.remaining} cards`} of your hand to ${p.own?.what ?? p.own?.pick ?? (w.exhaust === undefined ? "Exhaust" : useUpVerb(w))}.`);
  }
  return lines;
}

/**
 * Rules 120 and 132, said where the board offers only one lead (tier 2 pilot 1, missing information 11), on the day the
 * lead must be followed by, as the game's calendar sets it (a twelve-day act's 11 and 10 were printed in a six-day act).
 * The rule itself is cited after it where the game's words name rules (the X4c check, core `ruleCited`).
 */
const MUST_FOLLOW: Readonly<Record<120 | 132, (day: number, w: Words) => string>> = {
  120: (day) => `the act's midpoint lead must be followed on day ${day} if it is still open`,
  132: (day, w) => `on Hard the act's first ${hardFight(w) ?? "elite lead"} must be followed by day ${day}`,
};

type Deck = Observation["run"]["deck"];

/** The modules' acts between fights, each by its action's own name, so the line can be typed as it reads (X4b). */
const offered = (hub: readonly HubView[], deck: Deck): string[] => onceForCards(hub, (h) => `${hubName(h)}${h.gives === undefined ? "" : `: ${h.gives}`}`, deck).map((x) => `  ${x.line}`);

/**
 * The modules' acts between fights. Only a game with a hub shows them (delve's forge), so the first game's text is
 * unchanged. "Between fights (the choice stays open):" read as a rule's note (T5 r4 looker-screen S33, looker-rules R8).
 */
function hubLines(hub: BoardView["hub"], before: string, deck: Deck): string[] {
  return hub === undefined || hub.length === 0 ? [] : [`${before} you can also:`, ...offered(hub, deck)];
}

/**
 * The modules' acts on a map's board, where not each is an extra. Those that are choices of the stop stood on (core
 * `HubOffer.instead`) are told with the stop's own, of which one is taken; and where nothing else can be done (a stop
 * whose ways a module lists), they are what to choose from. Regression (a test player of Mothlight's, 2026-12-22): its
 * cove said "Before the next stop you can also: A warm bed", which read as a bed beside the rest.
 */
function mapHubLines(hub: BoardView["hub"], named: readonly NamedAction[], deck: Deck, m: MapView): string[] {
  if (hub === undefined) return [];
  return [...openHere(hub, named, deck), ...shutHere(hub, m)];
}

/**
 * The answers of the stop stood on that its page still draws, faint, because she cannot take them: they are the lines of
 * what the map says of the stop (`MapStopView.says`) that nothing on offer answers. Regression (a test player of
 * Mothlight's, 2026-12-25): the way he had planned his road on, for two lights, was gone from the list without a word.
 */
function shutHere(hub: readonly HubView[], m: MapView): string[] {
  const stop = m.stops.find((s) => s.id === m.at);
  const told = (stop?.says ?? "").split("\n").filter((l) => l.includes(": "));
  // An offer may lead with the stop's name: "The Harbour Cat: Take the feather".
  const open = (l: string): boolean => ((answer) => hub.some((h) => [answer, `${stop?.name}: ${answer}`].some((x) => h.name.startsWith(x))))(l.slice(0, l.indexOf(": ")));
  return told.some(open) ? told.filter((l) => !open(l)).map((l) => `  Not open to you now: ${l}`) : [];
}

function openHere(hub: readonly HubView[], named: readonly NamedAction[], deck: Deck): string[] {
  const own = named.filter((n) => !hub.some((h) => h.key === n.legal.key)).map((n) => n.name);
  if (own.length === 0) return ["Before you go on, choose:", ...offered(hub, deck)];
  const choices = hub.filter((h) => h.instead === true);
  const one = choices.length === 0 ? [] : [`You choose one thing here: ${[...own, `or ${choices.length === 1 ? "this" : "one of these"}`].join(", ")}:`, ...offered(choices, deck)];
  return [...one, ...hubLines(hub.filter((h) => h.instead !== true), "Before the next stop", deck)];
}

/**
 * The modules' settings (core mechanic.ts Settings; ask T3-settings): typed as each reads, as often as wanted, and never
 * among the numbered actions. Only a game with a setting shows them, so every other game's text is unchanged.
 */
function settingLines(settings: BoardView["settings"]): string[] {
  if (settings === undefined) return [];
  return ["You can set these as often as you like, typed as each reads:", ...settings.map((x) => `  ${settingLine(x)}`)];
}

/**
 * The act's map (core run/map.ts `MapView`) in few lines, so a reader and a model player can plan a route: where you
 * stand and may go; each row, first to last, each stop by its place ("2b"), its kind and the stops its paths lead to;
 * then what each kind holds and pays. A stop hidden on purpose says its kind is unknown; one behind you says taken or
 * passed.
 */
/**
 * The hidden stops the player can still reach from where they stand, along the paths (ask beast T5-unknown-passed: every
 * stop ahead was known and the line said "6 stops are unknown until reached", counting the rows' stops off the way).
 */
function hiddenAhead(m: MapView): number {
  const reach = new Set<string>(m.at === null ? m.stops.filter((s) => s.row === 0).map((s) => s.id) : [m.at]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const [a, b] of m.paths)
      if (reach.has(a) && !reach.has(b)) {
        reach.add(b);
        grew = true;
      }
  }
  // One a module names is not hidden from this run.
  return m.stops.filter((s) => s.kind === UNKNOWN_STOP && s.name === undefined && s.been === undefined && reach.has(s.id)).length;
}

/**
 * What a stop pays, in the game's words, where the map gives its pay as data and no take: its money by the game's word
 * and no clause for none, a relic by the game's word (ask beast T4-money-words: "Fight, 0 gold and a card" for a fight
 * that pays no money, and "gold" for prize money). Else, and for a stop that pays nothing, the map's own words.
 *
 * The map's words are the core's sentence of that same pay (run/leads.ts `rewardText`, run/map.ts `prizePay`), money
 * first: only its money and relic clauses are said again, so every other clause it holds stands, what a game's module
 * pays and a prize's stated cards among them. Regression (A1 r2, 2026-12-12): built again from the data alone, delve's
 * harder way read "Hard fight, 30 gold and a card", its 3 bluesilver ore gone, and its bench "Bench, a card". A pay of
 * no money may have no money clause (a prize's: run/map.ts `prizePay` writes none); its relic is still the game's word.
 * Regression (A1 r2 verifier finding 7): a relic-only prize kept "a relic" under a game's own word for it.
 */
function paySays(s: MapView["stops"][number], w: Pick<Words, "money" | "relic">): string {
  const p = s.pays;
  if (p === undefined || p.takes.length > 0) return s.says;
  // A stop that pays no money says none, in any money word (ask beast T4-zero-pay): the core words a fight's money in
  // the game's own word, so "0 gold" was no longer the only zero. A range (core `LeadPay.goldRange`, LN540) pays none
  // only when its most is 0: "0 to 1 gold" is money, though its middle is 0.
  const gold = p.goldRange ?? p.gold;
  if (goldBounds(gold).max === 0) {
    const said = payWithoutZero(s.says, 0);
    return said === "" ? s.says : said.replace(/\ba relic\b/, `a ${relicWord(w)}`);
  }
  const money = [`${goldText(gold)} gold`, sumSaid(w, gold)].find((x) => s.says.startsWith(x));
  if (money === undefined) return s.says;
  return `${sumSaid(w, gold)}${s.says.slice(money.length)}`.replace(/\ba relic\b/, `a ${relicWord(w)}`);
}

export function mapLines(m: MapView, w: Pick<Words, "money" | "relic" | "unknownHolds" | "unknownUntil"> = {}): string[] {
  const here = m.at === null ? "you stand before the first row" : `you stand on ${m.at}, ${m.kinds[m.stops.find((s) => s.id === m.at)?.kind ?? ""] ?? ""}`;
  const next = m.next.length === 0 ? "" : `; next: ${m.next.join(", ")}`;
  const lines = [`Map (${m.rows + 1} rows; the last fight is row ${m.rows + 1}; ${here}${next}):`];
  for (let r = 0; r <= m.rows; r++) {
    const row = m.stops.filter((s) => s.row === r).sort((a, b) => a.col - b.col);
    const stops = row.map((s) => {
      const to = m.paths.filter(([a]) => a === s.id).map(([, b]) => b);
      const been = s.been === undefined ? "" : ` (${s.been})`;
      const name = s.name === undefined ? "" : ` "${s.name}"`;
      return `${s.id} ${m.kinds[s.kind] ?? s.kind}${name}${been}${to.length === 0 ? "" : ` > ${to.join(" ")}`}`;
    });
    lines.push(`  ${stops.join(" | ")}`);
  }
  // What each kind holds and pays, once a word (kinds a game words alike, its spine's rooms each a "Fight", are one). Where
  // the stops of a word differ, or one tells its whole choice, each is told by its place. Regression (test players of
  // Mothlight's, 2026-12-23): "Fight, 9 to 17 gold and a card; 20 damage on turn 1 or 9 to 17 gold and a card" did not say
  // which fight strikes for 20, nor "Dark water, Answer her: ..." which dark water.
  const says = new Map<string, Map<string, string[]>>();
  for (const s of m.stops) {
    if (s.been !== undefined) continue;
    const word = m.kinds[s.kind] ?? s.kind, of = says.get(word) ?? new Map<string, string[]>(), said = s.says === "" ? "" : paySays(s, w);
    says.set(word, of.set(said, [...(of.get(said) ?? []), s.id]));
  }
  const byPlace = (of: ReadonlyMap<string, string[]>): boolean => of.size > 1 || [...of.keys()].some((x) => x.includes("\n"));
  const kinds = [...says].filter(([, of]) => !byPlace(of) && !of.has(""));
  if (kinds.length > 0) lines.push(`  Ahead: ${kinds.map(([word, of]) => `${word}, ${[...of.keys()][0]!}`).join("; ")}.`);
  for (const [word, of] of says) if (byPlace(of)) for (const [said, at] of of) if (said !== "") lines.push(`  ${word} ${at.join(", ")}: ${said.replace(/\n+/g, " ").replace(/\.$/, "")}.`);
  const hidden = hiddenAhead(m);
  // What a hidden stop may hold, where the game says it (ask beast T7-unknown-ahead), so a route through one is planned.
  const may = w.unknownHolds === undefined ? "" : `: ${hidden === 1 ? "it" : "each"} may be ${w.unknownHolds}`;
  if (hidden > 0) lines.push(`  ${hidden} ${hidden === 1 ? "stop is" : "stops are"} ${(m.kinds[UNKNOWN_STOP] ?? "unknown").toLowerCase()} ${w.unknownUntil ?? "until reached"}${may}.`);
  if (m.owes !== undefined) lines.push(...m.owes.map((x) => `  ${x}`));
  if (m.bosses !== undefined) lines.push(`  Last fights to come: ${m.bosses.map((b) => `act ${b.act}, ${b.name}`).join("; ")}.`);
  return lines;
}

/** Somebody in the office, and his answers: each by its action's own name, those that cannot be paid for with no way to type them. */
function callerLines(v: BoardView): string[] {
  if (v.caller === undefined) return [];
  return [
    `${v.caller.name}, in your office${v.caller.says === undefined ? "." : `: "${v.caller.says}"`} Answer before you pick a lead:`,
    ...v.caller.ways.map((way) => {
      const offer = v.hub?.find((h) => h.key === way.key);
      return offer === undefined ? `  ${way.label}${way.pays === "" ? "" : `, for ${way.pays}`}${way.gets === "" ? "" : `: ${way.gets}`}. You can't now.` : `  ${hubName(offer)}${offer.gives === undefined ? "" : `: ${offer.gives}`}`;
    }),
  ];
}

function board(v: BoardView, w: Words, deck: Deck): string[] {
  // Rule 109 (ruling 22): those the act's days still leave room for, and the leads that would lose one today. A game with
  // no days off names none.
  const loses = v.offDutyLosers.length === 0 ? "" : v.offDutyLosers.length === v.leads.length ? "; any lead today loses one" : `; lost by ${v.offDutyLosers.map((l) => v.leads.find((x) => x.lead === l)!.title).join(", ")} today`;
  // Who is at the office door, and what he wants, whether or not there is the gold for it: buying is among the acts below.
  const door = v.door === undefined ? [] : [`${v.door.name}, at the office door today:${v.door.says === undefined ? "" : ` "${v.door.says}"`} ${v.door.gets} for ${sumSaid(w, v.door.price)}${v.door.card === undefined ? "" : ` (${v.door.card.text})`}${v.door.key === null ? ", more than you have" : ""}.`];
  const lines = [...callerLines(v), ...door, v.noDaysOff === true ? "Leads:" : `Leads (${v.offDutyUsable} ${w.daysOff} left${loses}):`];
  // Rule 109 (ruling 22, 2026-12-04): a day when no day off may be taken says why.
  if (v.heals !== undefined && healsFromHere !== undefined) lines.unshift(...healsFromHere(v.heals, w));
  if (v.offDutyNot !== null) lines.push(`  ${v.offDutyNot}${ruleCited(w, "rule 109")}.`);
  if (v.offDutyUsable > 0) lines.push(`  ${w.dayOffName.rest} would heal ${v.restHeals} ${heroHealthWord(w)}${ruleCited(w, "rule 110")}.`);
  // What lies ahead in the act, where the game words it (HU check, not held 4): the days to come whose fight the rules
  // fix, each by its day and name, the boss's last.
  if (w.ahead !== undefined && v.ahead !== undefined && v.ahead.days.length > 0) lines.push(`  ${w.ahead}: ${v.ahead.days.map((d) => `day ${d.day}, ${d.name}${d.kind === "boss" ? ` (the act's boss)` : ""}`).join("; ")}.`);
  // The two the act is about (core observe.ts `people`), from its first day: who the boss is, and who the midpoint is until it is on the board.
  if (w.ahead !== undefined && v.ahead !== undefined) {
    const { boss, midpoint } = v.ahead.people;
    const about = (p: typeof boss) => (p.who === null ? p.title : `${p.title}, with ${p.who.name}`);
    const mid = midpoint === null || midpoint.day <= v.ahead.day ? "" : ` On day ${midpoint.day}: ${about(midpoint)}.`;
    lines.push(`  The act ends with ${about(boss)}.${mid}`);
  }
  if (v.leads.length === 0) lines.push("  none");
  const forced = v.mustFollow === null ? undefined : v.leads.find((l) => l.lead === v.mustFollow!.lead);
  if (v.mustFollow !== null && forced !== undefined) lines.push(`  Today you can only follow ${forced.title}: ${MUST_FOLLOW[v.mustFollow.rule](forced.lastDay, w)}${ruleCited(w, `rule ${v.mustFollow.rule}`)}.`);
  for (const l of v.leads) {
    // An elite's lead, by the game's word for its mark (the first game's red pencil; delve's "elite"). The hot tip's elite
    // (rule 187): open today only, as the client's lead card marks it.
    // A lead to a harder fight with no elite's mark of its own carries the game's mark for one, where it words it.
    const harder = !l.redPencil && l.harder === true && w.harderMark !== undefined ? w.harderMark : "";
    const tags = [l.redPencil ? (w.eliteLead ?? hardFight(w) ?? "elite") : "", harder, l.soured ? "soured" : "", l.tip === true ? "hot tip, today only" : ""].filter((t) => t !== "");
    // A lead the game's card says without words of its own (the first game, BUILD-WORDS W5) is its title alone.
    lines.push(`  ${l.title}${tags.length === 0 ? "" : ` (${tags.join(", ")})`}${l.text === "" ? "" : `: ${l.text}`}`);
    // Rule 116: a lead's last day is not a promise while the board is full (tier 2 pilot 1, wording 9).
    const pushed = l.pushedOutNext ? ` Tomorrow's new lead pushes it off the board if the board is still full then${ruleCited(w, "rule 116")}.` : "";
    // Rules 120 and 132 (act1-tuned, 2026-12-07; break-bleed met them only on the forced morning): the board says from the
    // first day that a lead that never goes cold must be followed on its last day, as the client's lead card does.
    const must = l.goesCold.cold === "never" ? ` It never goes cold, but on day ${l.lastDay} it must be followed${ruleCited(w, `rule ${l.redPencil ? 132 : 120}`)}.` : ` Cold: ${sentence(l.cold)}`;
    // A case that names no symbol has no hint (T5 r1: "Hints: boot." on every lead of a game with no steps).
    const hints = l.hints.length === 0 ? "" : `Hints: ${l.hints.join(", ")}. `;
    // Rule 190: the piece its case would put in the kit if it closed today.
    const find = l.find === undefined ? "" : ` Find: ${l.find.name} (${l.find.kind}).`;
    // The kind of lead it is, and what that changes.
    if (l.job !== undefined) lines.push(`    ${l.job.name}.${l.job.says === "" ? "" : ` ${l.job.says}`}`);
    if (l.joined !== undefined) lines.push(`    ${joinedLine(l.joined)}`);
    lines.push(`    ${hints}Open until day ${l.lastDay}.${behindLine(l)}${pushed} Reward: ${sentence(l.reward)}${find}${must}`);
    // A hard case gets ready while it is left: who waits there today, and the one it is about tomorrow.
    if (l.ready !== undefined) lines.push(`    In there today: ${l.ready.people}, ${l.ready.who.name} with ${l.ready.who.health} ${heroHealthWord(w)}${l.ready.who.tomorrow === l.ready.who.health ? "" : ` (${l.ready.who.tomorrow} tomorrow)`}. Their first blows: ${l.ready.blow}.`);
    if (l.routes.length > 0) lines.push(`    Routes: ${l.routes.join(" or ")}`);
    // Rule 122: players counted two texts of one case as two cases (tier 2 pilot 1, missing information 6).
    if (l.sameCase.length > 0) lines.push(`    Leads to the same ${w.fight} as ${l.sameCase.join(" and ")}, and a ${w.fight} is played only once${ruleCited(w, "rule 122")}.`);
  }
  // The modules' acts between fights (X4b): none ends the day.
  lines.push(...(v.caller === undefined ? hubLines(v.hub, "Before the next fight", deck) : []), ...settingLines(v.settings));
  return lines;
}

/**
 * A card's rarity where it is offered, as the screen marks it (the maintainer's late notes, 2026-12-07, teeth-check: the
 * text game showed no card's rarity anywhere, and the model players read it): common, uncommon or rare.
 */
function rarityOf(c: CardFaceView): string {
  return c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare" ? `, ${c.rarity}` : "";
}

/** A relic, an exhibit or a lead among the things to choose from, with what it is good for. */
function thingOffered(o: Exclude<ThingView, { gives: "card" | "gold" | "deck" }>): string {
  if (o.gives === "lead") return `The next lead to come: ${o.lead.title}. Pays ${o.lead.reward}.`;
  return `${capital(o.name)}: ${o.text}${o.gives === "exhibit" ? ` ${exhibitSaid(o)}` : ""}`;
}

function reward(v: RewardView, w: Words, deck: Deck): string[] {
  // An elite's take is named by its case (teeth): "Big Sal's take: choose a card:". A relic by the game's word for one
  // (Words.relic; ask beast T4-relic-words: its trophies were offered as "Choose a relic:").
  const relic = relicWord(w);
  // A card that comes with a partner (content `FirstChoice.partners`): the partner under it, and what the two do together.
  const offer = (c: OfferedFaceView): string[] => [`  ${offeredCard(c, w)}`, ...(c.partner === undefined ? [] : [`    with ${offeredCard(c.partner, w)}`]), ...(c.says === undefined ? [] : [`    ${c.says}`])];
  const choose = v.choice.choice === "card" && v.choice.options.some((c) => c.partner !== undefined) ? "choose a card, and the card with it comes too" : "choose a card";
  const choice =
    v.choice.choice === "card"
      ? [`${v.choice.take === null ? capital(choose) : `${v.choice.take}: ${choose}`}${v.choice.picks === undefined ? "" : ` (${v.choice.picks} of them go in your deck)`}${v.choice.any === undefined ? "" : " (as many as you like, one after another, until you go on)"}:`, ...v.choice.options.flatMap(offer)]
      : v.choice.choice === "thing"
        ? ["Choose one:", ...v.choice.options.flatMap((o) => (o.gives === "card" ? offer(o.card) : o.gives === "gold" || o.gives === "deck" ? [`  ${capital(thingSaid(o, w))}`] : [`  ${thingOffered(o)}`]))]
        : [v.choice.options.length === 1 ? "Take it, or leave it:" : v.choice.choice === "prizeRelic" ? `Take a ${relic}, or leave them:` : `Choose a ${relic}:`, ...v.choice.options.map((r) => `  ${r.name}: ${r.text}`)];
  // The modules' acts between fights, here too (T5 r1 finding F2): what the fight paid, spent before the next fight.
  return [...choice, ...hubLines(v.hub, "Before you choose", deck), ...settingLines(v.settings)];
}

/**
 * The cards of the deck that cannot be taken out, and why, where the rest can: `may`, the uids of those. Regression (test
 * players of Delve! and Everybody Back In, 2026-12-25): one learned after paying that Rubble never goes, the other found
 * Buffering missing from the list with no word on it.
 */
function neverOut(deck: Deck, may: ReadonlySet<number>, kept: readonly string[], w: Words): string[] {
  const never = may.size === 0 ? [] : [...new Set(deck.filter((c) => !may.has(c.uid)).map((c) => c.name))].filter((n) => !kept.includes(n) && !deck.some((c) => c.name === n && may.has(c.uid)));
  return [
    // The cards whose last copy the removal keeps, and the game's why (Words.keptWhy; beast promise 14).
    ...(kept.length === 0 ? [] : [`  Never your last ${orList(kept)}${w.keptWhy === undefined ? "" : `: ${w.keptWhy}`}.`]),
    ...(never.length === 0 ? [] : [`  ${andList(never)} cannot be taken out.`]),
  ];
}

function fence(v: FenceView, w: Words, deck: Deck, named: readonly NamedAction[]): string[] {
  // The second shelf's cards (core `cardsForSale`, LN538) after the first's, each marked as sold only here.
  // A first shelf that is traded for (core `FenceView.trade`) names no price: a card's rarity is what pays for it.
  const card = (c: FenceCardView, only: string, trade: boolean) => `  ${cardHead(c.card, w)}${rarityOf(c.card)}${only}, ${c.sold ? (trade ? "traded" : "sold") : trade ? "for a card of yours" : sumSaid(w, c.price)}: ${c.card.text}`;
  const { trade } = v;
  // The card on the same tray, which comes with it (content `FenceDef.trays`).
  const beside = (c: { readonly with?: CardFaceView }): string[] => (c.with === undefined ? [] : [`    with ${offeredCard(c.with, w)}`]);
  return [
    `${w.dayOffName.fence}:`,
    ...(trade === undefined ? [] : [`  Give a card of yours for one of the same rarity. A starting card and ${sumSaid(w, trade.starter)} pay for a common. What you get is as well made as the card you give.`]),
    ...cardsForSale(v).flatMap((c) => [card(c.slot, c.shelf === "second" ? ", sold only here" : "", trade !== undefined && c.shelf === "first"), ...beside(c.slot)]),
    ...v.relics.flatMap((r) => [`  ${r.name}, ${r.sold ? "sold" : sumSaid(w, r.price)}: ${r.text}`, ...beside(r)]),
    ...(v.noRemoval === true ? [] : [`  Remove a card, one a visit: ${v.removalUsed ? "done this visit" : sumSaid(w, v.removalPrice)}`]),
    ...neverOut(deck, new Set(named.flatMap((n) => (n.legal.action.t === "removeCard" ? [n.legal.action.card as number] : []))), v.kept ?? [], w),
    // The acts of the modules listed here (core HubActs.atFence; ask T3-button-screens) and their settings.
    ...hubLines(v.hub, "Before you leave", deck),
    ...settingLines(v.settings),
  ];
}

/** "A", "A or B", "A, B or C". */
const orList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]!}`);

const WORK: Readonly<Record<"upgrade" | "remove" | "copy", string>> = { upgrade: "a card to make better", remove: "a card to throw out", copy: "a card to have a second of" };

/** Work on the deck a case paid, which of those who owe you one goes when a fourth does, or which piece a full kit leaves behind. */
function paidWork(s: Extract<Observation["screen"], { view: "study" }>, favors: NonNullable<Observation["run"]["favors"]>, w: Words, deck: Deck): string[] {
  if (s.does === "leavePiece") return ["Your kit is full. Pick which one stays behind:", ...(s.pieces ?? []).map((p) => `  ${p.name} (${p.symbol})${p.pays === undefined ? "" : ", new"}: ${p.says}`)];
  if (s.does === "letGo") return ["Only so many people can owe you at once. Pick who no longer does:", ...favors.map((f) => `  ${f.name}: ${f.text}`)];
  return [`${s.costs === undefined ? "Your pay: pick" : "You can pick"} ${WORK[s.does ?? "upgrade"]}${s.costs === undefined ? "" : `, for ${sumSaid(w, s.costs)}`}${s.left === 1 ? "" : `, ${s.left} times`}.`, ...s.upgrades.map((c) => `  ${cardHead(c, w)}: ${c.text}`), ...(s.does === "remove" ? neverOut(deck, new Set(s.upgrades.map((c) => c.uid as number)), s.kept ?? [], w) : [])];
}

/**
 * The whole screen: run line (act, day, HP, gold, Drunk), the case track with
 * the open steps marked, enemies with intents and computed numbers, the
 * hand left to right with Paired marks, the window, and the numbered legal
 * actions by name.
 */
export function renderObservation(obs: Observation, opts: RenderOptions = {}): string {
  const r = obs.run;
  const names = vocabularyOf(obs);
  const w = names.words;
  const relics = r.relics.length === 0 ? "" : `, ${pluralOf(relicWord(w))}: ${r.relics.map((x) => x.name).join(", ")}`;
  const tuned = r.tuning === null || r.tuning.isDefault ? "" : r.tuning.deal === undefined ? `, ${r.tuning.title.toLowerCase()}` : `, ${r.tuning.title}`;
  // What the modules' run state holds for the player, beside the gold (core mechanic.ts carriedOf): delve's ore.
  const carried = (r.carried ?? []).map((c) => `, ${c}`).join("");
  // Rule 189: the kit, in the act that keeps one, each piece with its kind.
  const kit = r.kit === undefined ? "" : `, kit: ${r.kit.length === 0 ? "empty" : r.kit.map((p) => `${p.name} (${p.kind})`).join(", ")}`;
  const lines = [`Act ${r.act}, day ${r.day} (${r.difficulty}${tuned}). ${capital(heroHealthWord(w))} ${r.hp}/${r.maxHp}, ${moneyWord(w)} ${r.gold}${carried}, deck ${r.deck.length}${relics}${kit}${r.favors === undefined ? "" : `, owed one by: ${r.favors.map((f) => f.name).join(", ")}`}`];
  // The deal the run is played under says its gift and catch on every page (core deals.ts).
  if (r.tuning?.deal !== undefined) lines.push(`${r.tuning.title}: ${r.tuning.deal}`);
  const s = obs.screen;
  const named = actionNames(obs);
  // A scene of the map's row the run has come to, one printed line a spoken line, on whatever screen the step left: it
  // shows until the next action (core MapView.scenes), so it is said once, and again on a save resumed on it. No
  // picture's key is printed, and the hero's lines are named as his lines in a room are (beast T5 r2, S8 and L14: a
  // panel's key and its two lines ran on as one, so the Beast's line read as the Director's).
  for (const x of r.map?.scenes ?? []) for (const p of x.panels) for (const l of p.lines) lines.push(sceneLine(l));
  switch (s.view) {
    case "encounter":
      lines.push(...encounter(s, r.flagMeanings, opts, names, obs.legal.filter((l) => l.action.t === "endTurn").length));
      break;
    case "board":
      // A run on a map goes on along its paths: the board is the map (core run/map.ts).
      lines.push(...(r.map === undefined ? board(s, w, r.deck) : [...mapLines(r.map, w), ...mapHubLines(s.hub, named, r.deck, r.map), ...settingLines(s.settings)]));
      break;
    case "reward":
      // The run's own first choice is titled in the game's words, apart from a fight's reward (HT-a, content firstChoice).
      if (s.opening === true && w.opening !== undefined) lines.push(w.opening);
      lines.push(...reward(s, w, r.deck));
      break;
    case "fence":
      lines.push(...fence(s, w, r.deck, named));
      break;
    case "study":
      if (s.paid === true) {
        lines.push(...paidWork(s, r.favors ?? [], w, r.deck));
        break;
      }
      // Four players batched "finish studying" after the last upgrade, which had already ended it (tier 2 pilot 1, missing information 10).
      // At a stop of one thing or another, finishing before a card is fixed goes back to its choices (StudyView.back).
      lines.push(`${w.dayOffName.study}: ${s.left} ${w.upgrade === undefined ? "upgrade" : "card"}${s.left === 1 ? "" : "s"} left. ${w.dayOffName.study} ends by itself after the last one${s.back === true ? `; until one is made, "${studyBackWord(w)}" keeps the other choice` : `, or now with "${w.finishUpgrades}"`}. ${w.upgrade?.done ?? "Upgraded"}, they read:`);
      for (const c of s.upgrades) lines.push(`  ${cardHead(c, w)}: ${c.text}`);
      break;
    case "over":
      lines.push(s.result === "won" ? "The run is won." : "The run is lost.");
      // Run-whole.md R9: the ending's pictures, each by its painted name, with the words it says.
      for (const p of s.ending) {
        const said = p.lines.map(endingLine).join("");
        if (opts.viewsSaid !== true) lines.push(`  [${p.panel}]${said}`);
        else if (said !== "") lines.push(`  ${said.trimStart()}`);
      }
      break;
  }
  // What an answer takes stands beside it, and is no part of its name.
  const { answers } = s.view === "encounter" && opts.viewsSaid === true ? saidInViews(s, "") : { answers: new Map<string, string>() };
  const listed = answers.size === 0 ? named : named.map((n) => ({ ...n, name: `${n.name}${answers.get(n.legal.key) ?? ""}` }));
  if (named.length > 0) lines.push("Actions:", ...(s.view !== "encounter" ? choiceLines(named, r.deck) : opts.compactSpends === true ? compactActions(listed) : listed.map((n, i) => `  ${i + 1}. ${n.name}`)));
  const text = lines.join("\n");
  // Such a reader has no rule book to look a number up in, and the page cites none (test players of Harrow, 2026-12-25).
  return opts.viewsSaid === true ? flagsSaid(text.replace(/ \(rules? \d+(?:, \d+)*\)|, rules? \d+(?=\))/g, ""), r.flagMeanings, r.flagNames) : text;
}

function choose(n: number, k: number): number {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
}

/** From how many on, choices that differ in the card alone are told in one line. */
const ALIKE = 4;

/**
 * The lines told once for all that differ in the card alone. Regression (a test player of Mothlight's, 2026-12-23): a dark
 * water that burns a card of your choice took nineteen lines, one for each card of the deck, and its other two ways stood
 * lost among them.
 */
function onceForCards<T>(of: readonly T[], line: (x: T) => string, deck: Deck): { readonly line: string; readonly cards: readonly { readonly card: string; readonly of: T }[] }[] {
  const labels = [...new Set(deck.map(cardLabel))].sort((a, b) => b.length - a.length);
  const parted = of.map((x) => {
    const said = line(x), label = labels.find((l) => said.includes(l));
    if (label === undefined) return { of: x, said, but: said, card: "" };
    const at = said.indexOf(label), end = at + label.length, number = /^ #\d+/.exec(said.slice(end))?.[0] ?? "";
    return { of: x, said, but: `${said.slice(0, at)}a card${said.slice(end + number.length)}`, card: `${label}${number}` };
  });
  return parted.flatMap((p, i) => {
    const alike = p.card === "" ? [] : parted.filter((x) => x.card !== "" && x.but === p.but);
    if (alike.length < ALIKE) return [{ line: p.said, cards: [p] }];
    return parted.indexOf(alike[0]!) === i ? [{ line: p.but, cards: alike }] : [];
  });
}

/** The numbered choices between fights: those that differ in the card alone on one line, each card with its number in the list. */
function choiceLines(named: readonly NamedAction[], deck: Deck): string[] {
  // Two copies of a card make two names, "(1)" and "(2)" (names.ts `actionNames`): on one line the numbers tell them apart.
  const plain = (n: NamedAction): string => n.name.replace(/ \(\d+\)$/, "");
  const copied = (n: NamedAction): boolean => named.some((x) => x !== n && plain(x) === plain(n));
  const told = onceForCards(named.map((n, i) => ({ n, no: i + 1 })), ({ n }) => (copied(n) ? plain(n) : n.name), deck);
  return told.map(({ line, cards }) => (cards.length === 1 ? `  ${cards[0]!.of.no}. ${cards[0]!.of.n.name}` : `  ${line}. Type the card's number: ${cards.map((c) => `${c.of.no} ${c.card}`).join(", ")}`));
}

/**
 * The action list with each group of spends (same "optional step first"
 * flag) on one line when the group is exactly every set of 1 to k of its
 * cards. Other actions keep the numbers parseCommand reads.
 */
function compactActions(named: readonly NamedAction[]): string[] {
  type Group = { cards: string[]; most: number; count: number; first: number; plain: boolean };
  const groups = new Map<boolean, Group>();
  // A spend, by its name: "spend Jab #2 + Duck #3[, optional step first]" (the first game's module names it so).
  const spendOf = (n: NamedAction): { readonly cards: readonly string[]; readonly optionalFirst: boolean } | null => {
    const m = n.legal.action.t === "endTurn" ? /^spend (.+?)(, optional step first)?(?: \[.*\])?$/.exec(n.name) : null;
    return m === null ? null : { cards: m[1]!.split(" + "), optionalFirst: m[2] !== undefined };
  };
  named.forEach((n, i) => {
    const sp = spendOf(n);
    if (sp === null) return;
    const g = groups.get(sp.optionalFirst) ?? { cards: [], most: 0, count: 0, first: i, plain: true };
    // A name made unique with its key cannot be typed from a compact line.
    if (n.name.includes(" [")) g.plain = false;
    for (const c of sp.cards) if (!g.cards.includes(c)) g.cards.push(c);
    g.most = Math.max(g.most, sp.cards.length);
    g.count += 1;
    groups.set(sp.optionalFirst, g);
  });
  const whole = (g: Group) => {
    if (!g.plain) return false;
    let all = 0;
    for (let k = 1; k <= g.most; k++) all += choose(g.cards.length, k);
    return all === g.count;
  };
  const lines: string[] = [];
  named.forEach((n, i) => {
    const sp = spendOf(n);
    const g = sp === null ? undefined : groups.get(sp.optionalFirst);
    if (g === undefined || !whole(g)) {
      lines.push(`  ${i + 1}. ${n.name}`);
      return;
    }
    if (g.first !== i) return;
    const how = g.most === 1 ? "1" : `1 to ${g.most}`;
    const first = sp?.optionalFirst === true ? ", optional step first" : "";
    const typed = g.most === 1 ? "spend A" : "spend A + B";
    lines.push(`  spend ${how} of: ${g.cards.join(", ")}${first} (ends the turn; type "${typed}${first}" with the cards' names)`);
  });
  return lines;
}

/** One spoken line of a map row's scene: "Nan: “...”", the hero's by his name too ("The Beast: “...”"). */
function sceneLine(l: EndingPanel["lines"][number]): string {
  // A narrated line is printed plain, as an ending's is (endingLine; ask delve A1-scene-narration: a map scene's
  // second-person narration read as the hero's speech, "Wren: “Your pick breaks into an old tunnel.”").
  return l.narrated === true || l.name === undefined || l.name === "" ? l.says : `${capital(l.name)}: “${l.says}”`;
}

/**
 * The run's introduction as the text game prints it before its first screen (core `Content.intro`; asks delve
 * A1-text-intro, beast T5-text-intro): screen by screen, as the shell draws it picture by picture, each screen's lines
 * a paragraph, a person's line quoted with their name, the telling's own plain. Null for a pack with none.
 */
export function renderIntro(intro: IntroData | undefined): string | null {
  if (intro === undefined) return null;
  const screens = intro.screens ?? [{ picture: "", lines: intro.lines }];
  return screens.map((s) => s.lines.map((l) => (typeof l === "string" ? l : `${l.by}: “${l.text}”`)).join("\n")).join("\n\n");
}

/** One line of an ending picture: a speaker's quoted with the name, the hero's narration plain (core EndingPanel). */
export function endingLine(l: EndingPanel["lines"][number]): string {
  return l.narrated === true ? ` ${l.says}` : ` ${l.name}: “${l.says}”`;
}

/** What counts twice in the turn after you slept on it (Sleep on It). */
export const twiceSaid = (all: boolean): string => (all ? "everything you put on the case counts twice" : "each symbol you spend counts twice");

/** Held symbols in rule 1's order, then wilds: "lens, book, 1 wild" (rule 28). */
export function heldText(symbols: readonly string[], wilds: number): string {
  const parts = [...symbols, ...(wilds === 0 ? [] : [`${wilds} ${wilds === 1 ? "wild" : "wilds"}`])];
  return parts.length === 0 ? "none" : parts.join(", ");
}
