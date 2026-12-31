// A fight as the page holds it (page.ts `FightPage`), and what each act would do in it (`Tried`): the turn played ahead by the game's own rules (fight/read.ts), and the words of its board and its notes.
// It is made from the fight as the page has it (game.ts `fightOf`): the order of the pile is not in it. What an act that draws a card would bring is never told.

import { only, some } from "../../../protocol/src/only.ts";
import type { Ahead, Fight, Man, Mtw, Side, Turn } from "./game.ts";
import { amidOf, cardName, everybody, handNames, nameOf, signsIn } from "./names.ts";
import type { Button, FightPage, HandCard, Someone, Thing, Tried } from "./page.ts";

type Which = "end" | "night";
const lines = (note: string): readonly string[] => note.split("\n").filter((x) => x !== "");

/** What a button says of a turn. `full`: with its note. */
function button(g: Mtw, f: Fight, t: Turn, which: Which, full: boolean): Button {
  const { gives, left, costs, sleep, won } = g.ends.comesTo(t, f, { phone: false, bossFirst: t.end.over !== "won" && g.ends.firstWins(f, which), late: which === "night" });
  return only<Button>({ gives, left, costs: costs === "" ? undefined : costs, then: sleep === "" ? undefined : sleep, note: full ? lines(`${g.ends.saysEnd(which, f)}${g.ends.endNote(t, f)}`) : undefined, wins: won ? true : undefined, loses: t.end.over === "lost" ? true : undefined });
}

/** Somebody as the board has them, with this turn. */
export function someone(g: Mtw, f: Fight, m: Man, side: Side | "up", turn: Turn | null, late: boolean): Someone {
  const { note: n, rules: r, people: { PEOPLE, ME, BOSS_SAYS: _ } } = g, own = side === 0, at = own ? 0 : 1, who = PEOPLE[m.who]!, end = turn?.end ?? f, on: string[] = [], put = (x: string | null | false | undefined): void => void (typeof x === "string" && x !== "" && on.push(x));
  const hours = turn?.by.get(m.id) ?? 0, { often, covers } = n.oftenOf(f, turn, m), signs = side === 1 && turn !== null && (turn.signs.has(m.id) || turn.fails.has(m.id)), order = f.aim.indexOf(m.id), top = m.top === true && !own, idle = m.asleep || m.full || signs || (m.who === ME && r.rests(f));
  const bits = idle || (side === "up" && !r.isAtIt(f, m)) ? [] : side !== 0 && f.horn?.now === true ? [{ mark: "huh?" }] : n.doesNow(f, m, hours, at, end, n.writes(turn?.lies.jobs, m.id)), nobody = bits.length > 0 && hours === 0 && turn !== null && (n.fornobody(f, at, who.does) || (n.sets(PEOPLE[r.jobIn(own ? f.crew : f.room, m, r.lastOut(f, at)) ?? m.who]!.does) && ![...turn.works.values()].some((by) => by.has(m.id))));
  if (top) {
    put("BOSS");
    put(n.nthOf(f, m));
    const helps = n.standsIn(end, m, 1);
    if (helps !== null) put(`as ${PEOPLE[helps]!.name}`);
    if (who.does === "onething") for (const x of n.thingsOf(f, m)) put(`${x.when}: ${x.word} ${x.much}`);
    if (side === 1) {
      put(n.nextOne(f, m));
      if (m.money !== undefined && !m.full) put(n.moneySays(turn, m, false).join(" "));
      if (who.odd === "returns") put(n.letterSays(f, turn, m, false).join(" ").replace(" they take", ": they take"));
    }
  }
  if (side === 1 && !m.full && f.room.length > 1 && order === 0) put(r.gateOf(f) === m ? "nobody gets past" : "goes first");
  if (side === 1 && order === 0 && f.desk[1].shrug > 0 && !m.full) put(`${n.count(f.desk[1].shrug)} shrugged off`);
  if (m.full) put("full");
  if (signs) put(n.signsAs(turn, m, false));
  else if (side === 1 && (turn?.some.get(m.id) ?? 0) > 0) put(`${turn!.some.get(m.id)} sign`);
  if (side === 1 && !signs && !late && hours > 0 && (often > 1 || covers > 0) && g.jobs.JOBS[who.does]?.once !== true) put(covers > 0 ? `has to cover${covers > 1 ? `, ${covers} times` : ""}` : `works ${often} times`);
  if (own && turn?.poached.has(m.id) === true) put("taken back");
  else if (own && turn?.goes.has(m.id) === true) put("goes home");
  if (side !== "up") put(g.jobs.JOBS[who.does]?.aside?.(f, m, at));
  if (own) n.standsFor(f, m).forEach(put);
  if (own) put(n.keptBy(f, turn, m)?.tag);
  if (own) ((no) => no?.id === m.id && put(`NO: ${n.count(no.n)} h don't count`))(n.refusedNow(f, turn));
  if (m.asleep) put("z z, asleep today");
  else if (own && turn?.sleeps.has(m.id) === true && end.over === null) put("z z tomorrow");
  const { due, times, whole, off, limit } = n.laterOf(f, m, at);
  if (limit !== null) put(n.limitSays(limit));
  if (whole > 1) put(`${g.act4b.factor(whole)} all`);
  if (times > 1) put(`${g.act4b.factor(times)}${n.timesOf(m)}`);
  if (off > 0) put(`−${off} each`);
  if (m.talks !== undefined) put("bridge");
  for (const d of due) put(`${n.whenDue(f, d, false)} ${n.muchDue(d, at)}`);
  const then = turn === null || m.full ? m.free : turn.signs.has(m.id) || turn.fails.has(m.id) ? 0 : (turn.free.get(m.id) ?? m.free), row = own ? f.crew : f.room;
  return only<Someone>({
    name: nameOf(g, f, m), id: m.id, step: m.step > 1 ? m.step : undefined, many: r.manyOf(m) > 1 ? r.manyOf(m) : undefined,
    does: bits.length === 0 ? undefined : `${signsIn(bits)}${nobody ? ", for nobody today" : ""}`, was: g.read.yesterday(f, m, hours) ?? undefined,
    week: own ? undefined : only({ free: m.free, then: side === 1 && then !== m.free ? then : undefined, of: m.week, weeks: m.more > 0 ? m.more : undefined }), cans: own ? m.cans : undefined,
    on: some(on), outdoneBy: some(m.rivals.flatMap((id) => ((q) => (q === undefined ? [] : [amidOf(g, f, q)]))(row.find((x) => x.id === id)))), note: lines(n.tipOf({ f, turn, late }, m, side).line),
  });
}
const table = (g: Mtw, f: Fight, side: Side): readonly Thing[] => g.note.tableOf(f, side).filter((x) => !(side === 0 && x.k === "shrug")).map(({ tip }) => ({ name: tip.title, says: tip.line.replace(/\n/g, " ") }));
/** Both rows with a turn. */
export const rowsOf = (g: Mtw, f: Fight, turn: Turn | null, late: boolean): Pick<FightPage, "room" | "row"> => ({
  room: { table: table(g, f, 1), who: f.room.map((m) => someone(g, f, m, 1, turn, late)) },
  row: only<FightPage["row"]>({ table: table(g, f, 0), who: f.crew.map((m) => someone(g, f, m, 0, turn, late)), seats: g.rules.inTrial(f) && f.over === null ? ((x) => ({ name: g.seats.seatsWord(f), says: x.line }))(g.seats.seatsNote(f)) : undefined }),
});

function handCard(g: Mtw, f: Fight, uid: string, plays: string | undefined): HandCard {
  const { id, level } = g.rules.cardOf(f, uid), face = g.faces.faceOf(id, level, 0, f.rules), who = g.joins.whoOf(id), { name, first } = handNames(g, f)(uid), says = g.held.textNow(f, uid, face.text, false), him = g.held.highestSays(f, id, (m) => amidOf(g, f, m));
  const rule = g.held.ruleNow(f, uid, "", plays)?.trim(), seat = plays === undefined ? null : g.held.noSeatFor(f, uid);
  // Of somebody the note says all that the card says, and whatever is the same for all of them.
  return only<HandCard>({
    name, id: uid, like: first === uid ? undefined : first, cost: g.rules.costOf(f, uid) ?? undefined, says: who === null ? says : rule!,
    note: some([...(who === null && rule !== undefined ? [rule] : []), ...(him === null ? [] : [him]), ...(seat === null ? [] : [seat]), ...(((x) => (x === null ? [] : [`${x}.`]))(g.held.reviewSays(f, uid)))])?.join(" "),
    cannot: plays === undefined && f.over === null ? g.held.whyNow(f, uid) : undefined,
  });
}

export function fightPart(g: Mtw, f: Fight, rank: string): FightPage {
  const { rules: r, note: n, people: { PEOPLE, amid } } = g, sums = g.read.ahead(f), end = sums?.end ?? null, over = f.over !== null, top = f.lift.find((m) => m.top === true), others = f.lift.filter((m) => m.top !== true), { comes, boss } = n.comesDown(f, sums?.end.end);
  const plays = new Map(r.legal(f).flatMap((a) => (a.kind === "play" ? [[a.uid, a.key] as const] : [])).reverse()), noise = g.noise.noiseOf(f.group), what = g.noise.whatOf(f.group), ask = f.asks?.[0], by = ask === undefined ? undefined : g.survey.whoAsks(f, ask);
  const names = (pile: readonly string[]): readonly string[] => pile.map((uid) => cardName(g, r.cardOf(f, uid))).sort((a, b) => a.localeCompare(b));
  const answer = (a: 0 | 1, says: string) => only<{ says: string; gnome: string; silent: string }>({ says, gnome: ask?.gnome === a ? g.survey.ANSWERS : undefined, silent: ask?.silent === a ? g.survey.SILENT : undefined });
  return only<FightPage>({
    place: "fight", name: g.words.GROUP_NAMES[f.group] ?? f.group, day: f.day, boss: PEOPLE[g.people.readWho(r.buildingOf(f).top[0])[0]]!.name, last: rank === "boss" && r.theLast(f) ? true : undefined,
    noise: noise === null || over ? undefined : `${noise}${what === null ? "" : ` (${what})`}`, late: r.isLate(f) ? n.LATE_NOW : undefined,
    patience: only({ now: f.patience, most: f.most, then: end === null ? undefined : end.end.patience, note: n.patienceNote(f).line }), shrug: f.desk[0].shrug > 0 ? f.desk[0].shrug : undefined, energy: { now: f.energy, turn: f.rules["energy"]!, relocates: r.fee(f) },
    horn: f.horn === null ? undefined : { can: f.horn.left, note: n.hornNote(f) }, end: sums === null ? undefined : button(g, f, sums.end, "end", true), night: sums === null ? undefined : button(g, f, sums.night, "night", true),
    upstairs: f.lift.length === 0 ? undefined : only<NonNullable<FightPage["upstairs"]>>({ says: n.upstairsSays(comes), boss: top === undefined ? undefined : { ...someone(g, f, top, "up", end, false), comes: n.doorSays(f, boss) }, others: others.map((m) => someone(g, f, m, "up", end, false)) }),
    ...rowsOf(g, f, end, false),
    asked: ask === undefined || by === undefined ? undefined : ((x) => ({ by: nameOf(g, f, by), says: x.asks, answers: [answer(0, x.words[0]), answer(1, x.words[1])] as const }))(g.survey.askedNow(f, ask, amid)),
    stays: some(f.stays.map((uid) => ((c) => ({ name: cardName(g, c), says: [g.faces.faceOf(c.id, c.level, 0, f.rules).text, ...g.held.stayNote(f, uid)].join(" ") }))(r.cardOf(f, uid)))),
    review: ((x) => (x === null ? undefined : `${x}.`))(g.held.reviewSays(f, undefined)), hand: over ? [] : f.hand.map((uid) => handCard(g, f, uid, plays.get(uid))), off: some(r.offToday(f).map((uid) => ({ name: cardName(g, r.cardOf(f, uid)), says: g.held.dayOffSays(f) }))),
    piles: { draw: names(f.draw), gone: names(f.used) }, over: f.over ?? undefined,
  });
}

/** What of the board is otherwise, from one moment of a fight to the next, before the turn ends. */
export function changes(g: Mtw, f: Fight, w: Fight): readonly string[] {
  const out: string[] = [], all = new Map([...everybody(w), ...everybody(f)].map((m) => [m.id, m])), amid = (id: number): string => amidOf(g, f, all.get(id)!), is = (row: readonly Man[], id: number): boolean => row.some((m) => m.id === id), { count } = g.note, sign = (n: number): string => (n > 0 ? "+" : "−") + count(Math.abs(n));
  const lost = f.patience - w.patience;
  if (lost !== 0) out.push(`patience ${sign(-lost)}, ${w.patience} left`);
  if (w.energy !== f.energy) out.push(`energy ${f.energy} › ${w.energy}`);
  for (const [k, says] of [["emails", "emails"], ["calls", "calls"], ["shrug", "shrug"], ["push", "more hours each"]] as const) for (const side of [0, 1] as const) if (w.desk[side][k] !== f.desk[side][k]) out.push(`${side === 1 ? "theirs: " : ""}${says} ${f.desk[side][k]} › ${w.desk[side][k]}`);
  for (const m of f.room) if (!is(w.room, m.id)) out.push(`${amid(m.id)} signs${is(w.crew, m.id) ? "" : w.crew.some((q) => q.who === m.who && g.rules.manyOf(q) > 1) ? " and sits down with the others" : " and goes home"}`);
  for (const m of w.crew) if (!is(f.crew, m.id) && !is(f.room, m.id)) out.push(`${amid(m.id)} sits down`);
  for (const m of f.crew) if (!is(w.crew, m.id)) out.push(`${amid(m.id)} goes home`);
  for (const m of w.room) if (!is(f.room, m.id)) out.push(`${amid(m.id)} comes down`);
  for (const m of [...w.crew, ...w.room]) {
    const had = [...f.crew, ...f.room].find((x) => x.id === m.id);
    if (had === undefined) continue;
    const says: string[] = [];
    if (m.step !== had.step) says.push(`step ${had.step} › ${m.step}`);
    if (is(w.crew, m.id) && is(f.crew, m.id) && m.cans !== had.cans) says.push(`cans ${had.cans} › ${m.cans}`);
    if (g.rules.manyOf(m) !== g.rules.manyOf(had)) says.push(`×${g.rules.manyOf(had)} › ×${g.rules.manyOf(m)}`);
    if (is(w.room, m.id) && (m.free !== had.free || m.more !== had.more)) says.push(m.full ? "full" : `${count(had.free)} › ${count(m.free)} h free${m.more !== had.more ? `, ${m.more} weeks after it` : ""}`);
    if (m.asleep !== had.asleep) says.push(m.asleep ? "sleeps today" : "is awake");
    for (const id of m.rivals) if (!had.rivals.includes(id)) says.push(`outdone by ${amid(id)}`);
    if (says.length > 0) out.push(`${amid(m.id)}: ${says.join(", ")}`);
  }
  if (w.over === null && w.aim[0] !== f.aim[0] && is(f.room, f.aim[0] ?? 0) && w.aim[0] !== undefined && w.room.length > 1) out.push(`${amid(w.aim[0])} goes first`);
  if (w.sits !== f.sits) out.push(w.sits ? `${g.who.HERO} sits` : `${g.who.HERO} is up`);
  if (w.alarm && !f.alarm) out.push("nobody sleeps tomorrow");
  return out;
}

const same = (a: Button, b: Button): boolean => a.gives === b.gives && a.left === b.left && a.costs === b.costs && a.then === b.then;
/** What an act would do. `full`: both buttons with their notes, and as they are where nothing changes. */
export function triedOf(g: Mtw, f: Fight, key: string, full = false): Tried {
  const sums = g.read.ahead(f)!, w = g.read.tried(f, key), draws = g.read.showsNew(f, key), hours = g.read.now(f, key), review = key.startsWith("play:") ? g.held.reviewSays(f, key.split(":")[1]) : null;
  const now = [...(review === null ? [] : [review]), ...(hours > 0 ? [`now +${g.note.count(hours)} h`] : []), ...changes(g, f, w)];
  if (w.over === "won") return only<Tried>({ now: some(now), wins: true });
  // With a card that has given him in there is no turn to come.
  const then: Ahead | null = w.over === null ? g.read.ahead(w) : null, of = (which: Which): Button | undefined => (then === null ? undefined : ((b) => (full || !same(b, button(g, f, sums[which], which, false)) ? b : undefined))(button(g, w, then[which], which, full)));
  return only<Tried>({ now: some(w.over === "lost" ? [...now, "he gives in"] : now), end: of("end"), night: of("night"), draws: draws ? g.notes.SHOWS : undefined });
}
