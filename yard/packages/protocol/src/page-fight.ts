// A fight as the page holds it (page.ts `Fight`), out of core's view of it.

import type { AnswerView, CardFaceView, CardView, ChassisPart, EncounterView, EnemyView, IfClearedView, IntentView, MovesView, Observation, OptionalStepView, StatusDef, StatusKey, StatusTable, StepView, StopView, TellView, Words } from "@yard/core";
import { andList, answerThing, beatWord, blockWord, cagedWord, capitalize, cardLabel, healthWord, heroHealthWord, midSentence, moveSaid, ruleCited, secondWhen, statusNameIn, sumSaid } from "@yard/core";
import type { PageOptions } from "./page-of.ts";
import type { Ask, Beat, Card, Fight, Foe, HandCard, Hit, Incoming, Move, Moves, Noted, Status, Step } from "./page.ts";
import { only, some } from "./only.ts";
import { foeName, useUpVerb, vocabularyOf } from "./names.ts";
import type { Vocabulary } from "./names.ts";
import { marksLines, rulesSaid, saidInViews, wildIn } from "./views.ts";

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

/** What pays for cards, by its own name: a game that writes a sum of it as "4 of your limit" (core Words.energy) has a limit. */
export const energyWord = (w: Pick<Words, "energy">): string => (w.energy ?? "energy").replace(/^of your /, "");

/** What making a card better would make of it; nothing for one that it changes nothing of, as Pelagic's sources. */
function betterOf({ upgrade: u, head }: CardFaceView): Card["better"] {
  if (u === null || (u.to.text === u.from.text && u.to.cost === u.from.cost && u.to.symbols === undefined && u.to.head === head)) return undefined;
  return only<NonNullable<Card["better"]>>({ cost: u.to.head ?? u.to.cost ?? undefined, symbols: some(u.to.symbols ?? []), says: u.to.text });
}

/** A card as the page holds it. `rarity`: it is offered, and its rarity told. `better`: with what it can become. `told`: its text was told before. */
export const cardOf = (c: CardFaceView | CardView, o: { readonly rarity?: boolean; readonly better?: boolean; readonly told?: boolean; /** What the game calls the kinds of its cards. */ readonly kinds?: Words["kinds"]; readonly works?: PageOptions["works"] } = {}): Card =>
  only<Card>({
    id: "uid" in c ? c.uid : undefined,
    name: cardLabel(c),
    cost: c.head ?? c.cost ?? undefined,
    symbols: some(c.symbols),
    stays: c.type === "habit" ? true : undefined,
    kind: o.kinds?.[c.card] ?? o.kinds?.[c.type],
    rarity: o.rarity === true && (c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare") ? c.rarity : undefined,
    says: o.told === true ? undefined : c.text,
    better: o.better === true ? betterOf(c) : undefined,
    works: o.works?.(c),
  });

// ---------------------------------------------------------------------------
// Statuses

/** A unit's stacks of a status, 0 when it holds none. */
const stacks = (s: object, id: StatusKey): number => (s as Readonly<Record<string, number>>)[id] ?? 0;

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

/**
 * The statuses whose notes the screen prints, in the table's order: those on the board, and for a game that notes a
 * status from the turn an intent names it (Words.notesOnIntent), those an intent the player can read names: one it
 * applies, or one its hit counts by then (beast T5 r2, S5: Riled lasts the things' turn alone, so it is only ever
 * named in a hit's "counts its Riled 3 by then", and its note never showed).
 */
function statusesNoted(v: EncounterView, table: StatusTable, w: Words): StatusDef[] {
  const named = new Set<string>();
  if (w.notesOnIntent === true && !v.intentsHidden)
    for (const e of v.enemies)
      if (e.intentHidden !== true)
        for (const p of e.intent?.parts ?? []) {
          if (p.part === "status") named.add(p.status);
          if (p.part === "hit") for (const b of p.byThen) named.add(b.status);
        }
  const all = [v.statuses, ...v.enemies.map((e) => e.statuses)];
  return table.filter((d) => all.some((st) => stacks(st, d.id) > 0) || named.has(d.id));
}

/** A status with its count as the narration says it (ask beast T4-row-counts); an enemy's Exposed you put on this turn says it keeps it through the enemy turn (rule 76). */
const statusesOf = (s: object, { statuses, words: w }: Vocabulary, fresh = false): readonly Status[] | undefined =>
  some(
    statuses
      .filter((d) => stacks(s, d.id) > 0)
      .map((d) =>
        only<Status>({ name: d.name, n: w.statusCounts?.[d.id] === "none" ? undefined : stacks(s, d.id), adds: w.statusCounts?.[d.id] === "adds" ? true : undefined, lasts: d.sparesFresh === true && fresh ? `none lost this enemy turn${w.ruleNumbers ? ", rule 76" : ""}` : undefined }),
      ),
  );

// ---------------------------------------------------------------------------
// Moves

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
 * A hit of nothing is no hit, and the move stands there by its name and by what else it does. Regression (runs of Everybody
 * Back In, 2026-12-26): "intends Bite 0" and "Open Fire 0x0" stood over foes that were in no state to hurt anyone.
 */
const hurtsNobody = (text: string): string =>
  text
    .replace(/ (?:0(?:x\d+)?|\d+x0)(?=$| \()/, "")
    .replace(/: 0 damage(?: twice| \d+ times)?(?:, | and )/, ": ")
    .replace(/(?:,| and)(?: deals)? 0 damage(?: twice| \d+ times)?(?=$|,| and )/, "");

/** Rule 47: the statuses a hit counts that differ from the screen's ("its Grit 2", "your Exposed 0"). */
function byThen(i: IntentView, { statuses, words: w }: Vocabulary): string[] {
  // A state on or off by its name alone, a hit's bonus by what it adds (Words.statusCounts; ask beast T5-status-count).
  const said = (id: string, n: number): string => {
    const how = w.statusCounts?.[id], name = statusNameIn(statuses, id as never);
    return how === "none" ? name : how === "adds" ? `${name} +${n}` : `${name} ${n}`;
  };
  // Several strikes that count the same say it once.
  return [...new Set(i.parts.flatMap((p) => (p.part === "hit" ? p.byThen.map((b) => `${b.on === "you" ? "your" : "its"} ${said(b.status, b.stacks)}`) : [])))];
}

/** What stops his move: "a boot given to him as one of your spends stops it", for one put on the case does not; nothing when nothing does. `now`: what of it can be given now. Said for a hidden intent too, as the slot shows on the page. */
function stoppedBy(stop: StopView | undefined, now: AnswerView | undefined, w: Words): string | undefined {
  const a = now ?? stop;
  if (a === undefined) return undefined;
  const what = answerThing(a, w), cannot = now === undefined || now.open ? "" : ", and you cannot now";
  if (a.symbol !== null && a.does !== undefined) return `${what}: ${a.does.name.toLowerCase()}${cannot}`;
  const orCard = now !== undefined && now.symbol === null && now.cards.length > 0 ? `${now.afford ? "" : ", which you have not got"}; so does the card he wants, for him to keep` : null;
  return `${what}${a.symbol === null ? "" : " given to him as one of your spends"} ${a.symbol === "lips" ? "stop" : "stops"} it${orCard ?? cannot}`;
}

/**
 * The hits of a move. Where the game words the move itself, they are those of its sentence. Regression (a check of the data,
 * 2026-12-25): a Dazzled foe of Pelagic strikes for half, and the data had the whole of it; and three of Auntie Glim's six strikes.
 */
function hitsOf({ parts, text, worded }: IntentView): readonly Hit[] | undefined {
  const hits = parts.flatMap((p) => (p.part === "hit" ? [only<Hit>({ damage: p.more?.least ?? p.perHit, times: p.hits, least: p.more === undefined ? undefined : true })] : []));
  if (worded !== true || hits.length === 0) return some(hits.filter((h) => h.least === true || h.damage * h.times > 0));
  // "Strike 4 (heavy)", or "Two strikes: 3 damage (light; Through) and 4 damage (heavy)".
  const each = [...text.matchAll(/(\d+) damage\b/g)], said = each.length > 0 ? each : [...text.matchAll(/(\d+)/g)].slice(0, 1);
  return some(said.map(([, n], i) => ({ damage: Number(n), times: hits[i]?.times ?? 1 })));
}

/** Why a move calls fewer than its name says, where so many of them may be here at once (core `ArrivalView.most`). */
function limitOf({ parts }: IntentView, w: Words): string | undefined {
  const most = w.atMost === undefined ? undefined : parts.flatMap((p) => (p.part === "arrives" || p.part === "call" ? p.arrivals.flatMap((a) => a.most ?? []) : []))[0];
  return most === undefined ? undefined : w.atMost!.replace("{n}", String(most));
}

/**
 * A move with the statuses its hit counts that differ from the screen's (rule 47); one that would do nothing now is named
 * with why (rule 155), since players read a bare "does nothing" as Hesitate (tier 2 pilot 1, wording 3); a Scene without
 * a pattern, or Quiet, does nothing; under V34f an enemy's intent is hidden.
 */
function moveOf(i: IntentView | null, hidden: boolean, names: Vocabulary, plainEnd: string | null = null, answer?: AnswerView): Move {
  const w = names.words;
  if (hidden) return only<Move & { is: "hidden" }>({ is: "hidden", stop: stoppedBy(undefined, answer, w) });
  if (i === null) return { is: "none" };
  // A move lost, in the game's words for it (Words.hesitates, HG): "loses its next move".
  if (i.hesitate && w.hesitates !== undefined) return { is: "lost", says: w.hesitates };
  // Ask delve T5-chassis-words-r6: a move a held piece stops is named, with what stops it, never quoted whole.
  if (i.heldBy !== undefined) return { is: "idle", says: i.name, why: `${i.heldBy}${ruleCited(w, "rule 155")}` };
  // Where the turn can end more than one way, a move that changes nothing on the plain end says so (Words.plainEnd).
  if (i.nothing !== null) return only<Move & { is: "idle" }>({ is: "idle", says: `“${moveSaid(i.text)}”`, why: `${nothing(i.nothing, w)}${ruleCited(w, "rule 155")}`, when: i.nothing === "noEffect" ? (plainEnd ?? undefined) : undefined });
  const counts = byThen(i, names);
  return only<Move & { is: "meant" }>({
    is: "meant",
    // The intent's text already carries its numbers ("Two Swings 7x2"); "The Peacoat arrives" reads "intends the Peacoat arrives".
    says: midSentence(moveSaid(i.worded === true ? i.text : hurtsNobody(i.text))),
    hits: hitsOf(i),
    counts: counts.length === 0 ? undefined : `counts ${counts.join(" and ")} by then${w.ruleNumbers ? ", rule 47" : ""}`,
    limit: limitOf(i, w),
    stop: i.answered === true ? undefined : stoppedBy(i.stop, answer, w),
    stopped: i.answered,
    or: i.second === undefined ? undefined : `${secondWhen(i.second.when, i.second.step, i.second.but)} and it is ${midSentence(i.second.text)} instead`,
  });
}

/**
 * A foe's move with what its hits come to before your block, where they do not come to what it says and the game shows that
 * (Words.landsOtherwise). Regression (Moult's page beside its text, 2026-12-26): "intends Swings 12" beside a relic that
 * halved it, and with several foes nobody could tell whose blow was how much.
 */
function asItLands(m: Move, v: EncounterView, e: EnemyView, w: Words): Move {
  if (w.landsOtherwise !== true || e.justIn || m.is !== "meant" || m.hits === undefined || v.incoming.unknown.length > 0) return m;
  const lands = v.incoming.bySource.reduce((n, x) => n + (x.actor === e.uid ? x.total : 0), 0);
  return lands === m.hits.reduce((n, h) => n + h.damage * h.times, 0) ? m : { ...m, lands };
}

/**
 * A foe's moves in order (core observe.ts `MovesView`; ask T3-text-moves), lit or not: "Moves: Swing, then Brace,
 * Bite over and over; next: Brace". While its intent is unread the order is told and which is next is not.
 * `says`: what each does, in the same order (core `movesSaid`), as the page's row of signs has it; the next one's stands
 * in its intent already, where that is not `unread`. Regression (a test player of Delve!, 2026-12-25): "Moves: Lean,
 * Topple" told nothing of a blow that strikes walls twice as hard, and he had counted on his walls.
 */
export function movesOf(m: MovesView, says?: readonly string[], unread = true): Moves {
  const round = m.then.kind === "cycle" ? m.then.order : m.then.options;
  const all = [...m.opener, ...round].map((name, i) => (says === undefined || (m.next === i && !unread) ? name : (says[i] === undefined ? name : hurtsNobody(says[i]))));
  return only<Moves>({
    once: some(all.slice(0, m.opener.length)),
    then: all.slice(m.opener.length),
    random: m.then.kind === "pick" ? true : undefined,
    // Core has -1 for a move that is none of these.
    next: m.next === -1 ? undefined : m.next,
    hidden: m.instead === undefined && m.then.kind !== "pick" && all.length > 0 && m.next === undefined ? true : undefined,
    instead: m.instead,
    names: says === undefined ? true : undefined,
  });
}

// ---------------------------------------------------------------------------
// The case

function stepOf(s: StepView | OptionalStepView, open: boolean, all: boolean): Step {
  const life = "life" in s ? s.life : undefined, over = "over" in s && s.over === true;
  // A deed done more than once is counted beside the symbols: "0 of 8, or 1 of 3".
  const deed = s.goals.find((g) => g.goal === "deed");
  const times = deed === undefined || deed.goal !== "deed" || deed.count === 1 ? null : `${deed.done} of ${deed.count}`;
  // A man's own step that any symbol goes on says in its text how many lie there and how many are missing.
  const onHim = s.goals.some((g) => g.goal === "symbols" && g.worth !== undefined);
  // The last one's own step, before any symbol goes on him: a page says from the start that spare ones will.
  const him = s.goals.find((g) => g.goal === "defeat");
  return only<Step>({
    name: s.name,
    asks: s.text,
    state: life?.lost === true ? "lost" : over ? "not needed" : s.filled ? "done" : open ? "now" : "later",
    progress: s.filled || onHim || (s.size === null && times === null) ? undefined : [...(s.size === null ? [] : [`${s.placed} of ${s.size}`]), ...(times === null ? [] : [times])].join(", or "),
    // Rule 193: the kit's piece the step is worked with; rules 105, 141: what gave it its start.
    with: "piece" in s && s.piece !== undefined ? `${s.piece.name} (${s.piece.kind})` : undefined,
    startedBy: "startedBy" in s ? s.startedBy : undefined,
    then: some([
      // Whose life the step is: what filling it takes off him, and how near he is to spending it.
      ...(life === undefined || s.filled ? [] : [`Filled, ${life.name} loses ${life.each} health for good${life.left === null ? "" : `. Deal him ${life.left} more first, and ${life.risen} gets up as his`}`]),
      ...(s.filled || onHim || him?.goal !== "defeat" || him.symbolWorth === undefined ? [] : [`Once every other step is full, any symbol goes here too, each worth ${him.symbolWorth} health`]),
      // Rule 138: a filled step's on-fill effect has happened, so only an open step says it, and what is asked for whole.
      ...((s.filled && !all) || s.onFill === null ? [] : [s.onFill]),
    ]),
  });
}

/** Rule 183: steps numbered along the case; a beat of several steps says they are open together (ruling 15, 2026-12-04). */
function beatsOf(v: EncounterView, all: boolean): readonly Beat[] | undefined {
  let n = 0;
  return some(
    v.beats.map((b) => {
      const opens = b.nextTurn === true ? `It opens the turn after${n === 0 ? "" : ` ${n}`} is done` : undefined;
      n += b.steps.length;
      return only<Beat>({ steps: b.steps.map((s) => stepOf(s, b.state === "open", all)), any: b.any, opens });
    }),
  );
}

/** "*cufflink*" in a printed reward or result, with what the flag records (rule 103) after it. */
const withFlagMeanings = (text: string, meanings: Readonly<Record<string, string>>): string =>
  text.replace(/\*([a-z0-9_]+)\*/g, (whole, id: string) => (meanings[id] === undefined ? whole : `${whole} (${meanings[id].replace(/\.$/, "")})`));

/** Ends a clause with one period. */
export const sentence = (s: string): string => (s.endsWith(".") ? s : `${s}.`);
export const capital = (s: string): string => (s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1));

/** Whose favor a pay is, which its words call "a favor" alone; what he does is told with the page's words. */
export const owedFor = (pays: readonly { readonly owes?: string }[] | undefined): readonly string[] => [...new Set((pays ?? []).flatMap((p) => p.owes ?? []))].map((name) => `The favor: ${name} owes you one.`);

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

/** Who fills the rival's track, and that beating him stops it (rule 62); nothing where he cannot be touched, or stands nowhere here. */
function meterStops(v: EncounterView, { by }: NonNullable<EncounterView["meter"]>, w: Words): string | undefined {
  const who = v.enemies.filter((e) => by.includes(e.enemy));
  return w.meterStops === undefined || who.length === 0 || who.some((e) => e.untouchable === true) ? undefined : w.meterStops.replace("{who}", andList(who.map((e) => midSentence(foeName(e, v.enemies, w)))));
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

/** " (rule 181)": the rule a room line follows, for a game whose words name its rules (Words.ruleNumbers, X4c); else nothing. */
const rule = (w: Words, n: number): string => ruleCited(w, `rule ${n}`);

/** Rules 175 and 184 in a few words: the line said, who stands in the picture and is not in the fight, who waits to come in. */
function around({ stage: st }: EncounterView, w: Words): string[] {
  return [
    // The hero's name leads the line with a capital, as a scene line's does (ask beast T5-wayin-case: "the Beast: ...").
    ...(st.line === null ? [] : [`${st.line.who.by === "augie" ? capital(st.line.name) : st.line.name}: “${st.line.says}”`]),
    ...(st.people.length === 0 ? [] : [`Not in the fight: ${st.people.map((p) => p.name).join(", ")}${rule(w, 184)}.`]),
    ...(st.waiting.length === 0 ? [] : [`Waiting to come in: ${st.waiting.map((x) => `${x.cast ?? x.name}${x.due ? " (next turn)" : ""}`).join(", ")}${rule(w, 184)}.`]),
  ];
}

/** Rule 181: what clearing the room would bring, and the way through by fighting once it is open. */
function goalOf(v: EncounterView, w: Words, otherwise?: IfClearedView | null): string[] {
  const c = v.ifCleared, ft = v.fightThrough;
  if (c !== null && c.then === "passed") {
    // A module whose rules end the fight as some foes fall names them (core mechanic.ts `fellToWin`; ask last-train
    // T4-fell-to-win): "Beat the Company Town to win the fight.", not a count of the models that leave with it.
    const fell = (v.fellToWin ?? []).flatMap((uid) => v.enemies.filter((e) => e.uid === uid)).map((e) => midSentence(foeName(e, v.enemies, w)));
    if (fell.length > 0) return [`${capital(beatWord(w))} ${andList(fell)} to ${w.pass} the ${w.fight}.`];
    if (v.wonWhen !== undefined) return [`${v.wonWhen}.`];
    // One goal line where clearing the room is the only way to win (Words.goal "one"; ask beast T5-clear-line), alike at
    // every tier: those standing, by the game's verb, and who a module told is still to come.
    if (w.goal === "one") return [`${capital(toBeat(ft ?? { standing: v.enemies.length }, w))}.`];
  }
  const brings = (x: IfClearedView | null): string => x?.text ?? "nobody comes";
  return [
    ...(otherwise !== undefined
      ? [`What clearing the room brings hangs on who falls first. In the order listed, ${brings(c)}; in the other, ${brings(otherwise)}.`]
      : c === null ? [] : c.then === "up" ? [`Clear the room and ${c.text}: the ${w.fight} goes on.`] : sameWave(v) ? [] : [`Clear the room and ${c.text}${rule(w, c.then === "cracked" ? 39 : c.then === "passed" ? 181 : c.then === "again" ? 182 : 180)}.`]),
    // HG (ask T5-chassis-text 1): with an arrival a module told still to come, the last of them are not in.
    ...(ft === null ? [] : [ft.coming === undefined && ft.onFall === undefined ? `The last of them are in: ${toBeat(ft, w)}${rule(w, 181)}.` : `${capital(toBeat(ft, w))}.`]),
    ...(v.fightWaits === undefined || w.fightWaits === undefined ? [] : [w.fightWaits[v.fightWaits]]),
  ];
}

// ---------------------------------------------------------------------------
// The foes

/** Its move, and one it won't come to make with its numbers as they stand (PageOptions `struck`). */
const asItStands = ({ uid, intent: i }: EnemyView, struck: PageOptions["struck"]): IntentView | null => ((text) => (i === null || text === undefined ? i : { ...i, text }))(struck?.get(uid));

function foeOf(v: EncounterView, e: EnemyView, everyone: Parameters<typeof foeName>[1], names: Vocabulary, plainEnd: string | null, uses: (p: ChassisPart) => boolean, o: PageOptions): Foe {
  const w = names.words, unread = v.intentsHidden || e.intentHidden === true, own = o.foesOwn?.get(e.uid) ?? [], now = (o.things ?? []).flatMap((t) => t.foes?.[String(e.uid)] ?? []);
  const turn = e.justIn ? now.flatMap((x) => x.turn ?? [])[0] : undefined, traits: Readonly<Record<string, string>> = Object.assign({}, ...now.map((x) => x.traits ?? {}));
  // A foe that is a creature with a body of its own ("1/5"; core mechanic.ts `foeBody`) is said by it, and by its Block
  // only with some; one no card can touch, by neither.
  const touched = e.untouchable !== true;
  return only<Foe>({
    id: e.uid,
    // Told apart from the caged too, so a foe keeps its name through the fight (ask beast T5-foe-names).
    name: foeName(e, everyone, w, e.cast === null ? e.name : `${e.cast} (${e.name})`),
    health: touched && e.body === undefined ? { now: e.hp, most: e.maxHp } : undefined,
    body: touched ? e.body : undefined,
    block: touched && uses("block") && (e.body === undefined || e.block > 0) ? e.block : undefined,
    statuses: statusesOf(e.statuses, names, e.exposedFresh),
    // Rule 188: its traits beside its statuses, each with what it means, no count.
    rules: some(rulesSaid(v, e.traits === undefined ? e : { ...e, traits: e.traits.map((t) => ({ ...t, says: traits[t.id] ?? t.says })) })),
    // Rule 54 (2026-12-06, BRIEF 5.8): one just in sits out this enemy turn, and its intent is its move in the one after.
    waits: e.justIn ? (turn?.says ?? `just in, does not act this turn${rule(w, 54)}`) : undefined,
    turn: turn?.n,
    // V34f hides every enemy's intent; a module may hide one enemy's (ask T3-contract 6).
    move: asItLands(moveOf(asItStands(e, o.struck), unread, names, plainEnd, e.justIn ? e.answerAhead : e.answer), v, e, w),
    next: e.next === undefined || e.justIn ? undefined : moveOf(e.next, false, names, null, e.answerAhead),
    then: unread ? undefined : now.flatMap((x) => x.then ?? [])[0],
    now: own.length === 0 ? undefined : own.join(" "),
    notes: some([
      ...now.flatMap((x) => x.says ?? []),
      ...(e.bribe === undefined ? [] : [`Any card spent on it makes it Hesitate (${e.bribe.left} left${e.bribe.open ? "" : ", and you cannot now"})`]),
      ...(e.pinned === undefined ? [] : [`Pinned on it: Fill ${e.pinned} when it is defeated or you make it flee`]),
      ...(e.holds === undefined ? [] : [`Holds of yours: ${e.holds.map(cardLabel).join(", ")}`]),
    ]),
    moves: e.moves === undefined ? undefined : movesOf(e.moves, o.moves?.get(e.uid), unread),
  });
}

/** What the end of the turn brings: the hits, what gets past Block, and what your next turn finds gone beside them (Mothlight's lead, 2026-12-23: 32 said, 34 lost). */
function incomingOf(v: EncounterView, w: Words, plainEnd: string | null): Incoming {
  // V34f: the enemies' hits are not known, so neither is Incoming; the Scene still shows on its own line. A module that
  // hides every enemy's intent one by one (delve's Noon Hall glare) hides them all too: "Incoming: 0" was printed while
  // three hidden hits of 14 came (T5 r2 looker-screen S2).
  const allHidden = v.intentsHidden || v.enemies.every((e) => e.intentHidden === true);
  // A foe whose intent is hidden while the screen names its next move: Incoming says the move, and the hidden-intents
  // clause covers only the foes nothing names (ask delve T5-hidden-incoming: "and what the hidden intents bring" left
  // out a Digger whose Strike the screen named).
  const hidden = v.enemies.filter((e) => e.intentHidden === true);
  const named = hidden.flatMap((e) => {
    const m = e.moves, next = m === undefined || m.next === undefined ? undefined : [...m.opener, ...(m.then.kind === "cycle" ? m.then.order : [])][m.next];
    return next === undefined ? [] : [`${foeName(e, v.enemies, w)} will ${midSentence(next)}`];
  });
  const { lost, total, afterBlock, unknown, least, gold, late, fromHand = [] } = v.incoming;
  // What is known to be lost beside the hits that are `said`: a price of the turn, Bleeding, less what heals.
  const beside = (said: number): readonly string[] =>
    plainEnd !== null ? [] : late !== undefined ? [`${lost > 0 ? lost : "no"} ${heroHealthWord(w)} lost by your next turn${late.then === 0 ? "" : `, and ${late.then}${lost > 0 ? " more" : ""} as that one ends`}`] : [
      ...(gold === undefined ? [] : [`${sumSaid(w, gold)} goes in place of ${heroHealthWord(w)}`]),
      ...(lost === said || lost < 0 ? [] : [`${least === true ? "at least " : ""}${lost} ${heroHealthWord(w)} lost by your next turn${unknown.length > 0 && least !== true ? ", as far as you can see" : ""}`]),
    ];
  if (allHidden && v.enemies.length > 0 && named.length === 0) return only<Incoming>({ unknown: "enemy intents are hidden", also: some(beside(0)) });
  return only<Exclude<Incoming, { unknown: string }>>({
    damage: total,
    fromHand: some(fromHand.map((x) => ({ card: v.hand.find((c) => c.uid === x.card)?.name ?? "card", damage: x.total }))),
    past: afterBlock,
    after: `${w.incomingAfter ?? `after ${blockWord(w)}`}${plainEnd === null ? "" : ` ${plainEnd}`}`,
    hidden: some(named),
    and: hidden.length > named.length ? "what the hidden intents bring" : undefined,
    also: some([
      ...beside(afterBlock),
      ...(v.lastSwings === undefined || total === 0 ? [] : [v.lastSwings === "land" ? "closing the case does not stop a swing that is coming" : "closing the case stops every swing"]),
    ]),
  });
}

// ---------------------------------------------------------------------------
// Your side

/** How near the refusal it is told: a drink or two away. */
const NEARLY = 4;

/** Rules 167, 168: a hand card's marks, as the screen stamps them. */
const marksOf = (h: EncounterView["hand"][number], v: EncounterView, w: Words): readonly string[] | undefined =>
  some([
    ...(h.rule === undefined ? [] : [h.rule]),
    ...(h.paired ? ["Paired"] : []),
    ...(h.miss === "misses" ? ["misses this turn"] : h.miss === "sweeps" ? ["misses this turn: hits all enemies instead"] : h.miss === "paid" ? [`marked to miss: +${v.drinking.relief.missPaid} ${energyWord(w)} to hit`] : []),
    ...(h.health === undefined ? [] : [`you are short of ${energyWord(w)}: playing it takes ${h.health} health too`]),
    ...(h.deadSymbols.length === 0 ? [] : [`dead symbols: ${h.deadSymbols.join(", ")}${v.drinking.relief.deadSpendsWild ? "; spends as 1 wild" : ""}`]),
    ...(h.struck === undefined ? [] : [`dead this turn: ${h.struck.join(", ")}`]),
  ]);

/** "40%": basis points as a whole percentage (the owner's numbers are whole). */
const percent = (bps: number): string => `${bps / 100}%`;

/** What counts twice in the turn after you slept on it (Sleep on It). */
export const twiceSaid = (all: boolean): string => (all ? "everything you put on the case counts twice" : "each symbol you spend counts twice");

/** Held symbols in rule 1's order, then wilds: "lens, book, 1 wild" (rule 28). */
export function heldText(symbols: readonly string[], wilds: number): string {
  const parts = [...symbols, ...(wilds === 0 ? [] : [`${wilds} ${wilds === 1 ? "wild" : "wilds"}`])];
  return parts.length === 0 ? "none" : parts.join(", ");
}

/** What holds this turn or the next beside what is counted elsewhere. */
function alsoOf(v: EncounterView, w: Words): string[] {
  const at = v.beats.findIndex((b) => b.state === "open"), open = v.beats[at]?.steps.filter((s) => !s.filled) ?? [];
  const lost = (): string => {
    const optional = v.optional !== null && !v.optional.filled && v.optional.size !== null;
    // Rule 28: a later step that still needs symbols holds what it takes; with none, a spend now is lost.
    const later = v.beats.slice(at + 1).some((b) => b.steps.some((s) => !s.filled && s.size !== null && s.placed < s.size));
    return `No open step takes symbols: symbols spent now are ${later ? "held for a later step that needs them, the rest lost" : "lost"}${optional ? " unless the optional step takes them" : ""}${ruleCited(w, "rule 28")}.`;
  };
  return [
    ...v.nextTurn,
    ...(v.nextPlayHasBoth ? ["Your next card has Both."] : []),
    ...(v.hand.some((h) => h.twice === "next") ? ["The next card you play this turn happens twice."] : []),
    ...(v.sleepsOn === undefined ? [] : [`Use none of your spend limit this turn, and next turn ${twiceSaid(v.sleepsOn === "all")}.`]),
    ...(v.twice === undefined ? [] : [`This turn ${twiceSaid(v.twice === "all")}.`]),
    ...(v.bothSpends.length === 0 ? [] : [`Spent at the end of the turn (Both): ${v.bothSpends.map(bareHead).join(", ")}.`]),
    ...(open.length > 0 && open.every((s) => s.size === null) ? [lost()] : []),
    ...(v.given ?? []).map((g) => `${g.n} ${g.n === 1 ? "symbol" : "symbols"} from ${g.name} on the way: on the case with the first card you play, or as this turn ends.`),
    ...(v.energyCarry === null ? [] : [`${capitalize(energyWord(w))} carried to next turn if you end now: ${v.energyCarry}`]),
    // Rule 172: what the next turn reads if you end your turn now.
    ...(v.drinking.next === null ? [] : [`${v.drinking.next.text}${ruleCited(w, "rule 172")}.`]),
    // Rule 160: shown once the count nears the limit.
    ...(v.plays === null ? [] : [`${v.plays.text}.`]),
  ];
}

const bareHead = (c: CardView): string => `${cardLabel(c)} #${c.uid}${c.head !== undefined ? ` (${c.head})` : c.cost === null ? "" : ` (${c.cost})`}${c.symbols.length === 0 ? "" : ` [${c.symbols.join(", ")}]`}`;

function askOf(v: EncounterView, w: Words, card: (c: CardFaceView) => Card): Ask | undefined {
  const p = v.pending;
  if (p === null) return undefined;
  if (p.choice === "scryPlace") {
    if (p.take === 1) return { says: "You look at these cards, and take one:", cards: [...p.window, ...p.revealed].map((c) => ({ card: card(c) })) };
    // Rules 86-90 (2026-12-06, BRIEF 5.12): the whole scry at once, the window's cards and the new ones, one answer.
    return {
      says: "Scry: your window and the cards this scry revealed, in the order you would draw them now:",
      // The window's texts are listed above; the new cards' are here. A card revealed after rule 90's shuffle reads as any
      // other: the owner, 2026-12-06 (BRIEF 5.14): "Cards that came in after the shuffle don't need to be specifically marked."
      cards: [...p.window.map((c) => ({ card: { id: c.uid, name: cardLabel(c) }, from: "window" })), ...p.revealed.map((c) => ({ card: card(c), from: "new" }))],
      how: 'Answer once with "scry: keep" and the cards to keep, front first, each by its name and number ("Jab #3") or its number ("#3"), separated by commas; each card you leave out goes to your discard pile. "scry: keep" alone discards them all.',
    };
  }
  if (p.list !== undefined) return { says: `${p.list.title}${p.list.cost === undefined ? "" : ` (${p.list.cost})`}:`, cards: p.list.cards.map((c) => ({ card: card(c.card), ...(c.why === null ? {} : { cannot: c.why }) })) };
  if (p.tears !== undefined) return { says: `Take symbols off the case, one at a time: ${p.tears.from.map((x) => `up to ${x.n} off ${v.beats.flatMap((b) => b.steps).find((s) => s.key === x.step)?.name ?? x.step}`).join(", ")}.` };
  if (p.choice === "topdeck") return { says: `Choose ${p.remaining === 1 ? "a card" : `${p.remaining} cards`} of your hand to put on top of your draw pile. What lies there is drawn first: next turn, unless a card draws before that.` };
  return { says: `Choose ${p.must === true ? "" : "up to "}${p.remaining === 1 ? "1 card" : `${p.remaining} cards`} of your hand to ${p.own?.what ?? p.own?.pick ?? (w.exhaust === undefined ? "Exhaust" : useUpVerb(w))}.` };
}


export function fightOf(v: EncounterView, obs: Observation, names: Vocabulary, o: PageOptions): Fight {
  const w = names.words, { flagMeanings } = obs.run, ends = obs.legal.filter((l) => l.action.t === "endTurn").length;
  // The forecast is read for the turn's plain end; where it can end more than one way, the game's words say so.
  const plainEnd = ends > 1 && w.plainEnd !== undefined ? w.plainEnd : null;
  const card = (c: CardFaceView): Card => cardOf(c, { told: o.known?.has(cardTextKey(c)) === true, kinds: w.kinds });
  // X4b: a part of the chassis's that the game does not use is not shown (core chassis.ts unusedParts).
  const uses = (p: ChassisPart): boolean => !(v.unused ?? []).includes(p);
  const everyone = [...v.enemies, ...(v.caged ?? []), ...(v.down ?? [])], tell = tellOf(v);
  const comes = tell === null
    ? undefined
    : only<NonNullable<Fight["comes"]>>({
        says: midSentence(tell.text),
        names: tell.arrivals.map((a) => a.name),
        sooner: sameWave(v) ? true : undefined,
        rule: w.ruleNumbers ? "rule 179" : undefined,
        // What one of them comes in to do is said with it, where it is a move told ahead.
        first: some(tell.arrivals.flatMap((a) => (a.first === undefined ? [] : [{ name: a.name, move: moveOf(a.first, false, names) }]))),
      });
  // The better form of a card of the hand is told with it only where its numbers now are others than your deck has them.
  const deckHas = new Map(obs.run.deck.map((c) => [c.uid, c.upgrade?.to.text])), betterNow = (h: CardView): Card["better"] => (whole && h.upgrade !== null && h.upgrade.to.text !== deckHas.get(h.uid) ? betterOf(h) : undefined);
  const read = v.drinking.thisTurn, standing = v.standing?.length ?? 0, whole = o.all === true;
  const front: Omit<Fight, "hand" | "piles"> = only<Omit<Fight, "hand" | "piles">>({
    place: "fight",
    name: v.case.name,
    turn: v.turn,
    you: only<Fight["you"]>({
      // Rule 13: the energy you have over the energy each turn starts with, as the screen's "3/3" shows it.
      energy: uses("energy") ? { now: v.energy, turn: v.energyPerTurn, ...(v.oneStore === true ? { adds: true as const } : {}) } : undefined,
      block: uses("block") ? v.block : undefined,
      // Rules 81, 172: the drinks in you and the refusal at the cap. Its chances are the next hand's, and the line for the next
      // turn has them: beside the drinks they were read as this hand's (a player on Hard, 2026-12-24, over five Attacks that could not miss).
      drunk: uses("drunk") ? only<Noted>({ n: v.drunk, note: v.drinking.refuses ? `you refuse another drink${w.ruleNumbers ? ", rule 81" : ""}` : w.refusesAt === undefined || v.drunk < v.drinking.cap - NEARLY ? undefined : w.refusesAt.replace("{n}", String(v.drinking.cap)).replace(/\.$/, "") }) : undefined,
      spends: uses("spendLimit") ? { n: v.spendLimit, ...(v.pastLimit === undefined ? {} : { note: v.pastLimit.length === 0 ? "you can go past it, and nobody is left to go first for it" : "you can go past it: for each card more, the first of them who hasn't moved goes first" }) } : undefined,
      wild: o.viewsSaid === true ? wildIn(v)?.count : undefined,
      statuses: statusesOf(v.statuses, names),
      late: v.late === undefined ? undefined : `${heroHealthWord(w)} still to come off: ${[...(v.late.due > 0 ? [`${v.late.due} as this turn ends`] : []), ...(v.late.waits > 0 ? [`${v.late.waits} as the next one does`] : [])].join(", ")}`,
    }),
    steps: beatsOf(v, whole),
    // Rule 28 (ruling 10): what no open step took, held until the next beat opens.
    held: v.held.symbols.length + v.held.wilds === 0 ? undefined : `Held for a later step: ${heldText(v.held.symbols, v.held.wilds)} (placed when the next beat opens${w.ruleNumbers ? ", rule 28" : ""})`,
    optional: v.optional === null ? undefined : { ...stepOf(v.optional, !v.optional.filled, whole), reward: sentence(withFlagMeanings(v.optional.reward, flagMeanings)) },
    rival: v.meter === null ? undefined : v.meter.page === true ? { name: v.meter.name, says: v.meter.result, filled: v.meter.filled, owe: true } : only<NonNullable<Fight["rival"]>>({ name: v.meter.name, says: sentence(withFlagMeanings(v.meter.result, flagMeanings)), filled: v.meter.filled, of: v.meter.size, stops: meterStops(v, v.meter, w) }),
    foes: v.enemies.map((e) => foeOf(v, e, everyone, names, plainEnd, uses, o)),
    hides: hidesOne(v) ? o.hides : undefined,
    // Ask T3-caged: who a module caged this fight, in the game's word ("Scaffold Dummy is roped in.").
    caught: some((v.caged ?? []).map((c) => `${foeName(c, [...v.enemies, ...(v.caged ?? [])], w)} ${cagedWord(w)}.`)),
    // Those lying beaten who get up again (core engine/down.ts).
    down: some((v.down ?? []).map((d) => ({ name: foeName(d, everyone, w, d.cast === null ? d.name : `${d.cast} (${d.name})`), upOnTurn: d.up, with: { now: d.hp, most: d.maxHp } }))),
    // HG (ask T5-chassis-text 3): a game none of whose Scenes act has no Scene, only what comes in (chassis.ts unusedParts).
    room: !uses("scene") ? undefined : { name: v.scene.name, move: moveOf(v.scene.intent, false, names, plainEnd), ...(v.scene.next === undefined ? {} : { next: moveOf(v.scene.next, false, names, plainEnd) }) },
    comes,
    around: some(around(v, w)),
    goal: some(goalOf(v, w, o.clearedOtherwise)),
    notes: o.wordsTold === true ? undefined : some(statusesNoted(v, names.statuses, w).filter((d) => o.known?.has(statusNoteKey(d.id)) !== true).map((d) => statusNote(d, w))),
    // Without Block the sum of the foes' numbers is nobody's: the module's lines say what will reach the hero.
    incoming: uses("block") ? incomingOf(v, w, plainEnd) : undefined,
    here: whole ? some((o.things ?? []).flatMap((t) => t.here ?? [])) : undefined,
    own: ownOf(v, o),
  });
  const pointed = o.viewsSaid === true ? some(saidInViews(v, wordsOf(front)).stands) : undefined;
  return only<Fight>({
    ...front,
    pointed,
    pays: v.paying === undefined ? undefined : [v.paying.ways.length === 1 ? `Closed now, it pays ${v.paying.now.text}.` : `Pays by how it ends. Now: ${v.paying.now.text}. ${v.paying.ways.map((p) => `${p.says}: ${p.text}`).join("; ")}.`, ...owedFor(v.paying.ways)].join(" "),
    // Rules 165-168 (2026-12-04): the Drunk this turn's draw was read at, when it marked anything, shown before you act.
    // Ruling 26 (2026-12-04): only the hand drawn as the turn starts is marked, and the screen says so.
    drawn: v.hand.some((h) => h.miss !== null || h.deadSymbols.length > 0) ? `This turn's draw was read at Drunk ${read.drunk}: ${percent(read.miss)} miss, ${percent(read.dead)} dead symbols${ruleCited(w, "rules 165-168")}; cards drawn later this turn come clean${ruleCited(w, "rule 169")}.` : undefined,
    hand: v.hand.map((h) => ((now) => only<HandCard>({ ...card(h), better: betterNow(h), marks: some([...(marksOf(h, v, w) ?? []), ...now.flatMap((x) => x.says ?? [])]), adds: now.flatMap((x) => x.adds ?? [])[0], cannot: h.why ?? undefined }))((o.things ?? []).flatMap((t) => t.cards?.[String(h.uid)] ?? []))),
    // Regression (a test player of Everybody Back In, 2026-12-25): in a game with no energy nothing said that every card is
    // free. And (a check of the data, the same day): Pelagic has no energy either, and its cards cost mana (`head`).
    free: !uses("energy") && v.plays === null && v.hand.some((h) => h.why === null) && v.hand.every((h) => h.cost === null && h.head === undefined) ? true : undefined,
    // Said while a draw or two would reach it. Regression (a test player of Mothlight's, 2026-12-23): nothing said that a full hand takes no more.
    handMost: v.hand.length >= v.handCap - 2 ? v.handCap : undefined,
    owed: v.rack?.map(({ card: f }) => only<HandCard>({ id: f.uid, name: f.name, symbols: some(f.symbols), says: f.text, cannot: f.why ?? undefined })),
    // X4c: a game with no card that scries has no window to show.
    window: uses("window") ? v.window.map(card) : undefined,
    inPlay: some(v.habits.map((h) => ({ ...card(h), ...(h.twice === true ? { twice: true as const } : {}) }))),
    piles: only<Fight["piles"]>({
      draw: { n: v.window.length + v.unseenCount, hidden: v.unseenCount, ...(o.toDraw === undefined ? {} : { cards: byName(obs.run.deck.filter((c) => o.toDraw!.has(c.uid))).map((c) => ({ id: c.uid, name: cardLabel(c) })) }) },
      discard: { n: v.discard.length, ...(whole ? { cards: byName(v.discard).map((c) => cardOf(c, { kinds: w.kinds })) } : {}) },
      // What a module says stands on its board is not spent (core mechanic.ts `standing`): counted apart, by the game's
      // word for it (Words.standingPile; ask last-train T5-standing-word).
      gone: ((own) => ({ n: own.filter((c) => v.standing?.includes(c.uid) !== true).length, ...(whole ? { cards: byName(own).map((c) => cardOf(c, { kinds: w.kinds })) } : {}) }))(v.exhausted.filter((c) => c.foes !== true)),
      standing: standing === 0 ? undefined : standing,
    }),
    also: some(alsoOf(v, w)),
    asks: askOf(v, w, card),
  });
}

/** Whether a foe on the screen has a move that is not shown. */
export const hidesOne = (v: EncounterView): boolean => v.enemies.length > 0 && (v.intentsHidden || v.enemies.some((e) => e.intentHidden === true));

/** Cards by their names, and those of a name as they came into the deck: never as they lie. */
const byName = <T extends { readonly name: string; readonly uid: number }>(cards: readonly T[]): readonly T[] => [...cards].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.uid - b.uid));

/** Each module's own lines (core mechanic.ts narrate) but those that say again what a foe's rules tell. */
function ownOf(v: EncounterView, o: PageOptions): Fight["own"] {
  const marked = marksLines(v), by = o.lines ?? ((v.mechLines ?? []).length === 0 ? {} : { game: v.mechLines! });
  const own = Object.entries(by).flatMap(([id, lines]) => ((left) => (left.length === 0 ? [] : [[id, left] as const]))(lines.filter((l) => !marked.has(l))));
  return own.length === 0 ? undefined : Object.fromEntries(own);
}

/** Every word in a part of a page, for the question whether it holds a sentence already. */
export function wordsOf(x: unknown): string {
  return typeof x === "string" ? x : typeof x === "object" && x !== null ? Object.values(x).map(wordsOf).join("\n") : "";
}

