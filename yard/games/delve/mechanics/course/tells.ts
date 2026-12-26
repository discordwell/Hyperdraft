// What the page of a fight says only where something is pointed at, gathered for whoever reads the fight as text, who has
// nothing to point at (2026-12-25: a fight's worth is measured by players who are told what the page tells). Each sentence is
// the page's own (foes/said.ts, foes/counts.ts, cards-now.ts), and only what stands now is said: a rule its line has already
// is not said twice.

import type { CardDef, CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { caseDef, createLog, encSim, enemyDef, enemyMaxHp } from "../../../../packages/core/src/index.ts";
import { KINGS } from "../../content/act3/foes.ts";
import { RISE } from "../../content/statuses.ts";
import { ALONE, wokenHere } from "../noise/index.ts";
import type { Built, CourseCardData, CourseState, FoeSign } from "../types.ts";
import { NOBODY, ROOM_LIFTS, TAKEN_LIGHT, besideWalls, dugSoFar, honedWords, jarLights, keepsakesAdd, lostSoFar, readsLights, riseAdds, sidesSaid, spikeLine, wallsCounted, wallsMove } from "./cards-now.ts";
import { cardData, courseOf, heldData } from "./data.ts";
import { type Preview, foesTurn, preview, turnSigns } from "./forecast.ts";
import { calledOf } from "./foes/called.ts";
import { FLEES, RULE_COUNTS, notchSaid, ringsSaid, type RuleAt, type RuleCount } from "./foes/counts.ts";
import { WAVE_COMES, type Names, type Sign, type SignKind, answerTo, counted, marksOf, saysHere, signLine, signsNow, standsOn } from "./foes/said.ts";
import { faceTiers, keptData } from "./keepsakes.ts";
import { cairnStands, isOtherWall, onCourse } from "./ops/counts.ts";
import { foeListed, PIECE } from "./names.ts";
import { cardName, coursePort, ownName } from "./port.ts";
import { kingsThings } from "./road.ts";
import { foldAt, foldCounted, foldsStanding } from "./standing.ts";
import { magnitudeAt, sizeAt, standingTier } from "./tiers.ts";
import { courseTuning } from "./tuning.ts";
import { kindNamed, levels } from "./who.ts";
import type { CourseView } from "./words.ts";
import { cardText, timesWord } from "./words.ts";

/** `foes`: what stands on each foe, by its uid, beside what its line has. `lines`: the rest, a line each. */
export type Tells = { readonly foes: Readonly<Record<number, readonly string[]>>; readonly lines: readonly string[] };

/** The signs whose foe or block says as much in its own line: where a foe stands, what lies on a block, what a piece has left. */
const IN_ITS_LINE: ReadonlySet<SignKind> = new Set<SignKind>(["trodden", "hangs", "lies", "staffed", "piece", "gassed", "cracked"]);

/** Her Work with no card laid: itself, what the foes do to her things in it and in their turn after it, and the course as it leaves it. */
type BareWork = { readonly work: Preview | null; readonly signs: readonly FoeSign[]; readonly then: CourseState };
function bareWork(es: EncSim, c: CourseState): BareWork {
  const work = preview(es.game, es.state, "");
  if (work === null) return { work, signs: [], then: c };
  return {
    work,
    signs: turnSigns(work, foesTurn(es.game, es.state, "", work.after)),
    then: work.after.screen.screen === "encounter" ? courseOf(encSim({ game: es.game, state: work.after, log: createLog(false) })) : c,
  };
}

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const listed = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** What several say alike, once, with the names of them all before it. */
function together(said: readonly (readonly [name: string, says: string])[]): readonly string[] {
  const by = new Map<string, Set<string>>();
  for (const [name, says] of said) by.set(says, (by.get(says) ?? new Set()).add(name));
  return [...by].map(([says, names]) => capital(names.has("") ? says : `${listed([...names])}: ${says}`));
}

/** What a sign is on, where its words leave that out. */
function placeOf(s: Sign, thing: (uid: number) => string): string {
  if (!saysHere(s)) return "";
  return "block" in s.on ? (s.on.to === undefined || s.on.to === s.on.block ? `block ${s.on.block + 1}` : `blocks ${s.on.block + 1} to ${s.on.to + 1}`) : "card" in s.on ? thing(s.on.card) : "";
}

/** The signs in a line: a blow that lands twice says so, and what she can do about a kind of them comes once, after the last. */
function inLine(signs: readonly Sign[], names: Names): string {
  const said = signs.map((s) => [placeOf(s, names.thing), signLine(s, names)] as const);
  const same = ([a, b]: readonly [string, string]): number => said.filter((x) => x[0] === a && x[1] === b).length;
  return together(said.map((x, i): readonly [string, string] => {
    const n = saysHere(signs[i]!) ? 1 : same(x), last = !signs.slice(i + 1).some((s) => s.kind === signs[i]!.kind);
    return [x[0], `${n === 1 ? x[1] : `${x[1].replace(/\.$/, "")}, ${timesWord(n)}.`}${last ? answerTo(signs[i]!.kind) : ""}`];
  })).join(" ");
}

const count = (rule: keyof typeof RULE_COUNTS, f: CourseView["foes"][number], at: RuleAt): string | null => {
  const c: RuleCount | null = RULE_COUNTS[rule](f, at);
  return c === null || c.heads === true ? null : c.title;
};

/** The number his rule goes by, what comes at the next notch of his health, and his rings. */
function onFoe(es: EncSim, v: CourseView, f: CourseView["foes"][number], signs: readonly FoeSign[]): readonly string[] {
  const e = es.enc.enemies.find((x) => (x.uid as number) === f.uid)!;
  const at: RuleAt = { hard: es.run.difficulty === "hard", elite: es.enc.tier === "elite", hp: e.hp, max: e.maxHp, ring: 0, ore: v.seam.ore, signs };
  const rule = f.ask !== undefined && f.ask in RULE_COUNTS ? count(f.ask as keyof typeof RULE_COUNTS, f, at) : null;
  const rings = f.ask === "shell" && (f.n ?? 0) > 0 ? ringsSaid(f.n!) : null;
  const notch = notchSaid(f.ask, e.hp, e.maxHp);
  return [...(rule === null ? [] : [rule]), ...(notch === null ? [] : [notch]), ...(rings === null ? [] : [rings.title])];
}

/** The levels a card is higher now: those it came back with, those it keeps for the fight, and those of her keepsakes, of which its words have `always` in every fight. */
type Higher = { readonly back: number; readonly kept: number; readonly lift: number; readonly always: number };

/** The levels a card keeps for the rest of the fight (Hone; an older save's fight has some that every edge keeps). */
export const keptLevels = (es: EncSim, c: CourseState, uid: number, card: string): number => (c.kept?.[String(uid)] ?? 0) + (cardData(es.game, card)?.kind === "edge" ? (c.edgeUp ?? 0) : 0);

function higher(es: EncSim, c: CourseState, uid: number, card: string, own: CourseCardData): Higher {
  const held = es.run.relics, always = faceTiers(held, card, keptData(held, own, card));
  return { back: c.raised?.[String(uid)] ?? 0, kept: keptLevels(es, c, uid, card), lift: Math.max(always, faceTiers(held, card, own, { es, c })), always };
}

/**
 * A hand card's words at the level it would activate at, as its face on the page has them. Regression (2026-12-25): with
 * Echo Stone the text said "Guard 9" of a card whose face said 37.
 */
export function handText(es: EncSim, uid: number, def: CardDef, tier: number): string | null {
  const own = cardData(es.game, def.id), held = es.run.relics;
  if (own === null) return cardText(es.game, def, tier, held);
  const h = higher(es, courseOf(es), uid, def.id, own);
  return cardText(es.game, def, tier + h.back + h.kept + h.lift - h.always, held, tier + h.back);
}

/** A hand card's label with its number, as every line of the text names it. */
const handName = (es: EncSim, uid: number): string => `${cardName(es, uid)} #${uid}`;

/** What the hand's cards come to now that their own words do not say. */
function onHand(es: EncSim, c: CourseState, v: CourseView): readonly string[] {
  const out: string[] = [], held = es.run.relics, port = coursePort(es);
  const hand = es.enc.piles.hand.map((h) => ({ uid: h.uid as number, card: es.run.deck[h.uid as CardUid]!.card }));
  const rise = (es.enc.player.statuses as Readonly<Record<string, number>>)[RISE] ?? 0;
  if (rise > 0) out.push(riseAdds(rise));
  if ((v.hitsMore ?? 0) > 0) out.push(keepsakesAdd(v.hitsMore!));
  /** The cards whose words count more levels than their own, by how many. */
  const fight = new Map<number, string[]>(), lifted = new Map<number, string[]>();
  const add = (to: Map<number, string[]>, n: number, uid: number) => n > 0 && to.set(n, [...(to.get(n) ?? []), handName(es, uid)]);
  const kinds = { lit: v.foes.filter((f) => f.lit).length, night: v.foes.filter((f) => f.night).length, arrived: v.foes.filter((f) => port.arrived().includes(f.uid)).length };
  for (const { uid, card } of hand) {
    const own = cardData(es.game, card);
    if (own === null) continue;
    const d = keptData(held, own, card);
    const { back, kept, lift } = higher(es, c, uid, card, own);
    add(fight, back + kept, uid);
    add(lifted, lift, uid);
    const honed = v.honed[uid] ?? 0, nobody = d.ops.map(kindNamed).find((k) => k !== null && kinds[k] === 0) ?? null;
    const now = [honed > 0 ? honedWords(honed) : null, dugSoFar(v, d), lostSoFar(v, d), nobody === null ? null : NOBODY[nobody].words].filter((x) => x !== null);
    if (now.length > 0) out.push(`${handName(es, uid)}: ${now.join(" ")}`);
  }
  const which = (names: readonly string[]): string => (names.length === hand.length && hand.length > 1 ? "each card in your hand" : listed(names));
  return [
    ...out,
    ...(fight.size === 0 ? [] : [`Higher for the rest of this fight: ${[...fight].map(([n, names]) => `${which(names)} by ${levels(n)}`).join("; ")}.`]),
    ...(lifted.size === 0 ? [] : [`Raised by your keepsakes: ${[...lifted].map(([n, names]) => `${which(names)} by ${levels(n)}`).join("; ")}.`]),
  ];
}

/**
 * What the Ring Walls give a card laid beside a wall, with the walls that her Work of what stands leaves standing (`then`), as the
 * page counts them. Each gives while it stands, by the level it last activated at: for a card to its left that is last turn's,
 * for one to its right this turn's, so where the two differ the least and the most are said.
 */
function besideRings(es: EncSim, c: CourseState, then: CourseState, data: (card: string) => CourseCardData): string | null {
  const t = courseTuning(es.game), rings = [...new Set([c, then].flatMap((x) => foldsStanding(x, data)))];
  const op = c.built.flatMap((b) => (rings.includes(b.uid) ? data(b.card).ops : [])).find((x) => x.op === "foldMend");
  if (op?.op !== "foldMend") return null;
  const inIt = (x: CourseState, uid: number): Built | null => x.built.find((b) => b.uid === uid) ?? null;
  const sizeIn = (x: CourseState, uid: number): number => ((b) => (b === null || !cairnStands(b) ? 0 : magnitudeAt(t, standingTier(b))))(inIt(x, uid));
  // Each counts every wall but itself, another Ring Wall among them, so each has a count of its own.
  const each = rings.map((uid) => ({ sizes: [sizeIn(c, uid), sizeIn(then, uid)], walls: foldCounted(op, then, data, inIt(then, uid)) }));
  const all = (ns: readonly number[]): number => (t.foldCopies === "add" ? ns.reduce((a, b) => a + b) : Math.max(...ns));
  const ends = (more: number): readonly number[] => [...new Set([Math.min, Math.max].map((end) => all(each.map((x) => foldAt(op, x.walls + more, t) * end(...x.sizes)))))];
  const gives = (more: number): string => ends(more).join(" to ");
  // One fewer is one that is no Ring Wall: with one of those its own gift goes too.
  const others = then.built.some((b) => onCourse(b) && isOtherWall(data(b.card)));
  return `${wallsCounted(each.map((x) => x.walls))}: ${besideWalls(gives(0), op.who === null)}. ${wallsMove(others ? gives(-1) : null, gives(1), ends(0).length > 1)}`;
}

/** What stands on the blocks and beside them and has a rule or a number that its line does not say. */
function onStanding(es: EncSim, c: CourseState, { work, then }: BareWork, v: CourseView): readonly string[] {
  const out: (readonly [string, string])[] = [], t = courseTuning(es.game), data = heldData(es);
  for (const b of c.built) {
    const d = data(b.card), name = cardName(es, b.uid), beside = v.beside.find((x) => x.uid === b.uid);
    if (b.at < 0 && readsLights(d)) out.push([name, ROOM_LIFTS]);
    if (beside?.lights !== undefined) out.push([name, jarLights(beside.lights)]);
    if (b.dark === true) out.push([name, TAKEN_LIGHT]);
    if (d.kind === "spike" && (d.spike?.grows ?? 0) > 0) out.push([name, spikeLine(d.spike!.grows)]);
    const sides = work?.weighed[b.uid], size = d.ops.flatMap((op) => (op.op === "balance" ? [op.size] : []))[0];
    if (sides !== undefined && size !== undefined) out.push([`${name} on block ${b.at + 1}, with no card laid`, sidesSaid(...sides, sizeAt(t, size, work!.fires.findLast((f) => f.uid === b.uid)!.tier))]);
  }
  const beside = besideRings(es, c, then, data);
  return together(beside === null ? out : [...out, ["", beside]]);
}

/** Who comes in next of the fight's own waves, and who joins late on Hard. */
function whoComes(es: EncSim, v: CourseView): readonly string[] {
  const { content } = es.game, kase = caseDef(content, es.enc.caseId);
  const hp = (enemy: string): number => enemyMaxHp(es.game, es.run, enemyDef(content, enemy as never), kase);
  /** The move he makes first: the fight's own word for him, or his kind's. */
  const opens = (enemy: string): string | null => {
    const p = enemyDef(content, enemy as never).pattern;
    const id = kase.hardWaves?.flatMap((w) => w.enemies).find((e) => e.enemy === enemy)?.opensWith?.[0] ?? p.opener[0] ?? (p.then.kind === "cycle" ? p.then.order[0] : undefined);
    return p.actions.find((a) => a.id === id)?.name ?? null;
  };
  const next = kase.waves.find((_w, i) => es.enc.waves[i]?.came === 0), turn = typeof next?.turn === "number" ? next.turn : undefined;
  const own = [...new Set((next?.enemies ?? []).map((x) => x.enemy))].map((enemy) => `${enemyDef(content, enemy).name}: ${turn === es.enc.turn + 1 ? WAVE_COMES.wave(calledOf(enemy), hp(enemy)) : WAVE_COMES.cleared(calledOf(enemy), hp(enemy), turn === undefined ? undefined : turn - es.enc.turn)}`);
  return [...own, ...(v.joins ?? []).map((j) => `${j.name}: ${calledOf(j.enemy).He} joins on turn ${j.turn}, with ${hp(j.enemy)} health${opens(j.enemy) === null ? "" : `, and opens with ${opens(j.enemy)}`}.`)];
}

/** Those who go when the boss falls. */
function whoFlees(es: EncSim): readonly string[] {
  const names = es.enc.tier !== "boss" ? [] : es.enc.enemies.filter((e) => e.hp > 0 && enemyDef(es.game.content, e.enemy).role !== "boss").map((e) => foeListed(es.game, es.enc, e.uid)!);
  return names.length === 0 ? [] : [`${listed(names)}: ${FLEES.title}. ${FLEES.line}`];
}

/** Those her noise woke, who grow once only they stand. */
function whoGrows(es: EncSim): readonly string[] {
  const names = es.enc.tier === "boss" ? [] : wokenHere(es).map((uid) => foeListed(es.game, es.enc, uid)!);
  return names.length === 0 ? [] : [`${listed(names)}: ${ALONE.title}. ${ALONE.line}`];
}

/** All of it, while the fight waits on her row; nothing while a step runs or a choice is open. */
export function tellsOf(es: EncSim, c: CourseState, v: CourseView): Tells | null {
  if (es.enc.outcome !== null || es.enc.pending !== null || es.enc.phase !== "player") return null;
  const bare = bareWork(es, c), { signs } = bare;
  // One who is not in yet is named by nothing, as on the page. What her Work makes is in no deck but its own, and what is in none
  // falls off the King's house after it.
  const deck = { ...bare.work?.after.run.deck, ...es.run.deck };
  const names: Names = { foe: (uid) => foeListed(es.game, es.enc, uid) ?? "a foe", thing: (uid) => (deck[uid as CardUid] === undefined || c.pieces?.[uid] !== undefined ? PIECE : ownName(es.game, deck, uid)) };
  const told: readonly Sign[] = counted(marksOf(signsNow(v), signs, new Set(standsOn(v)))).filter((s) => !IN_ITS_LINE.has(s.kind));
  const blocks = inLine(told, names);
  const lines = [
    ...(blocks === "" ? [] : [`With no card laid: ${blocks}`]),
    ...(es.enc.enemies.some((e) => KINGS.includes(e.enemy)) ? kingsThings(es.game, es.run) : []),
    ...whoFlees(es),
    ...whoGrows(es),
    ...whoComes(es, v),
    ...onStanding(es, c, bare, v),
    ...onHand(es, c, v),
  ];
  return { foes: Object.fromEntries(v.foes.flatMap((f) => ((on) => (on.length === 0 ? [] : [[f.uid, on] as const]))(onFoe(es, v, f, signs)))), lines };
}
