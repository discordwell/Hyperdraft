// What the fight's page says before anything is done, and whether that is what then comes (truth.test.tsx). Every end of the
// turn and every play is made on the engine's own step, and its events are held against the words and the numbers that
// stand on the page for it: the landing's, the ride's, what stands over the foes, a card's, and the page with a card held.
// An untruth is told by the kind of promise it breaks (`Told.of`), so that one cause is one line however many fights it is in.

import type { CardUid, EnemyId, EventLog, Game, GameEvent, GameState, LogEntry } from "../../../../../packages/core/src/index.ts";
import { cloneState, encSim, endTurnPlan, legalActions, legalAction, step } from "../../../../../packages/core/src/index.ts";
import { game } from "../../../content/index.ts";
import { nameOfCard } from "../../../mechanics/line/card-name.ts";
import { FOE_EV } from "../../../mechanics/line/foes.ts";
import { blowOf } from "../../../mechanics/line/grows.ts";
import { CAUGHT } from "../../../mechanics/line/observe.ts";
import type { EndPrice, Landing, LandPrice, LineView, SpotDone, ThingPrice, Towed } from "../../../mechanics/types.ts";
import { KINDS, LINE, LINE_EV } from "../../../mechanics/types.ts";
import { rideLine } from "../../bill-words.ts";
import { comesTo } from "../../bill.ts";
import { costsOf, leftsOf } from "../../costs.ts";
import { engine } from "../../engine.tsx";
import { hitOf } from "../../line.tsx";
import { UNSURE } from "../../num.tsx";
import type { End, FightMech, SkateObs } from "../../shape.tsx";
import { mechOf } from "../../shape.tsx";
import { intentOf } from "../../table.tsx";
import { numbersOf, played, ridden, thingNext, thingStands, unheld } from "../../would.ts";
import { lineIn } from "../../../test/helpers/fight.ts";
import { named, saysOf } from "./hand.ts";

export type Told = { readonly of: string; readonly says: string };
type Out = (of: string, says: string) => void;
const SILENT: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

// ---- what a step did ------------------------------------------------------------------------------------------------------

type At = "own" | "foes" | "start";
type Ev = { readonly e: GameEvent; readonly at: At; /** Whose act it came in, by uid; null outside of one. */ readonly act: number | null };
type Did = { readonly g: Game; readonly to: GameState; readonly evs: readonly Ev[] };

/** The step's events in order, each with the part of the turn it came in and whose act that was. */
function eventsOf(g: Game, before: GameState, log: readonly LogEntry[]): readonly Ev[] {
  const out: Ev[] = [];
  // The row as it stands while the step runs, and who of it is just in and sits their turn out.
  let row = (before.screen.screen === "encounter" ? before.screen.enc.enemies : []).map((e) => ({ uid: e.uid as number, def: String(e.enemy), sits: e.justIn }));
  const fell = new Map<number, boolean>(), acted = new Set<number>();
  let at: At = "own", act: number | null = null, again: number | null = null;
  const visit = (x: LogEntry): void => {
    if (!("block" in x)) {
      if (x.e === "defeated" && x.up === undefined) {
        fell.set(x.enemy, row.find((e) => e.uid === x.enemy)?.sits ?? false);
        row = row.filter((e) => e.uid !== x.enemy);
      }
      if (x.e === "arrived") {
        const back = fell.get(x.was ?? x.enemy), one = { uid: x.enemy as number, def: String(x.def), sits: back ?? true };
        row = row.filter((e) => e.uid !== one.uid && e.uid !== x.was);
        row.splice(x.at ?? row.length, 0, one);
      }
      if (x.e === "intent" && at === "foes" && act === null) again = x.again === true ? x.actor : again;
      out.push({ e: x, at, act });
      return;
    }
    const was = at;
    if (x.block === "enemyTurn") at = "foes";
    else if (x.block === "turnStart") at = "start";
    if (x.block === "enemyAct") {
      act = again ?? row.find((e) => !e.sits && !acted.has(e.uid) && g.content.enemies[e.def as EnemyId]?.name === x.label)?.uid ?? -1;
      acted.add(act);
      again = null;
    }
    for (const c of x.children) visit(c);
    if (x.block === "enemyAct") act = null;
    if (x.block === "enemyTurn") at = was;
  };
  for (const x of log) visit(x);
  // A won fight's step may go on into the next one, which nothing here was said of.
  const next = out.findIndex((x) => x.e.e === "encounterStarted");
  return next < 0 ? out : out.slice(0, next);
}

function does(g: Game, s: GameState, key: string): Did {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return { g, to: r.state, evs: eventsOf(g, s, r.events as unknown as readonly LogEntry[]) };
}

const line = (d: Did, ev: string, at?: At): readonly (Extract<GameEvent, { e: "mech" }> & { readonly at: At })[] => d.evs.flatMap((x) => (x.e.e === "mech" && x.e.by === LINE && x.e.ev === ev && (at === undefined || x.at === at) ? [{ ...x.e, at: x.at }] : []));
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const sorted = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b);

/** A step as it went, an event a line: for whoever looks at what the test has found (`YARD_TRUTH_SHOW`). */
export function stepTold(l: Look, key: string): string {
  const quiet = new Set(key.startsWith("play:") ? ["encounterEnded"] : ["cardMoved", "intent", "encounterEnded"]), enc = encOf(l.s)!, d = does(l.g, l.s, key);
  const e = l.o.turn?.ends.find((x) => x.key === key);
  const who = enc.enemies.map((f) => `${f.uid}:${f.enemy} ${f.hp}/${f.maxHp} block ${f.block}${f.justIn ? " just in" : ""}`).join(", ");
  const has = `parts ${l.s.run.relics.join()}; gifts ${l.mech.debt.places.flatMap((x) => (x.blessing === null ? [] : [x.blessing.id])).join()}; owed ${l.mech.debt.owed.length}; styles ${l.o.screen.view === "encounter" ? l.o.screen.habits.map((c) => c.name).join() : ""}; hand ${enc.piles.hand.map((c) => `${c.uid}:${l.s.run.deck[c.uid]?.card}${l.s.run.deck[c.uid]?.tier === 0 ? "" : "+"}`).join()}`;
  const own = l.line.cards.map((c) => { const of = l.s.run.deck[c.uid as CardUid]; return `${c.uid}:${of?.card}${of?.tier === 0 ? "" : "+"}(${c.points})`; }).join();
  const lie = (s: GameState): string => { const p = encOf(s)?.piles; return p === undefined ? "none" : `discard ${p.discard.join()}; to come ${p.window.join()} ${p.unseen.join()}; gone ${p.exhausted.join()}`; };
  const next = `  next ${JSON.stringify(l.line.next)} for ${l.line.nextHits}; then they show ${shownBy(engine.observe(d.to)).map((h) => `${h.uid}: ${h.n}x${h.times}`).join()}`;
  const wears = (s: GameState): string => (encOf(s)?.enemies ?? []).map((f) => `${f.uid} ${f.intent?.action} ${JSON.stringify(f.statuses)}`).join(", ");
  const texts = l.o.screen.view === "encounter" && key.startsWith("play:") ? l.o.screen.hand.map((c) => `  ${c.uid} ${c.name}: ${c.text}`) : [];
  return [`${enc.caseId} turn ${enc.turn}, hp ${l.s.run.hp}, block ${enc.player.block}, coin ${l.s.run.gold}, energy ${enc.player.energy}`, ...texts, `  foes ${who}`, `  ${has}`, `  line ${own}; bar ${JSON.stringify(l.line.bar)}; grip ${l.line.grip}; closing ${JSON.stringify(l.line.closing)}; held ${l.line.held}; spot ${l.line.spot.trick?.key} "${l.line.spot.trick?.says}"`, ...(e === undefined ? [] : [`  says ${e.words}`, `  took ${JSON.stringify(e.took)} after ${JSON.stringify(e.after)} bill ${JSON.stringify(e.bill)}`]), next, `  piles before ${lie(l.s)} | after ${lie(d.to)}`, `  they wear ${wears(l.s)} | after ${wears(d.to)}`, ...d.evs.filter((x) => !quiet.has(x.e.e)).map((x) => `   ${x.at}${x.act === null ? "" : `/${x.act}`} ${JSON.stringify(x.e)}`)].join("\n");
}

// ---- the words ------------------------------------------------------------------------------------------------------------

/** Sentences read so far, by their form: those with nobody to check them are the test's own blind spots. */
export const forms = new Map<string, { n: number; eg: string; read: boolean }>();
const NUM: Readonly<Record<string, number>> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const numOf = (x: string): number => NUM[x.toLowerCase()] ?? Number(x);
const sentences = (words: string): readonly string[] => words.split(/(?<=[.!])\s+(?=[A-Z0-9"])/).filter((x) => x !== "");
function seen(where: string, x: string, names: readonly string[], read: boolean): void {
  let f = x;
  for (const n of names) f = f.replaceAll(n, "WHO");
  f = `${where}: ${f.replace(/\d+(\.\d+)?/g, "N")}`;
  const at = forms.get(f) ?? { n: 0, eg: x, read };
  forms.set(f, { ...at, n: at.n + 1, read: at.read || read });
}

/** A sentence that names a hurt of hers. */
const HURTS = /you lose \d+ (?:more )?health|(?:hits?|bites) you|lands on you/;
/** Bail Money has caught her this turn: her end of it, and their turn after it, take no health of her. */
function spared(kind: string, x: string, d: Did, out: Out): void {
  const lost = d.evs.flatMap((y) => (y.at !== "start" && y.e.e === "hp" && y.e.unit.unit === "player" && y.e.delta < 0 ? [-y.e.delta] : []));
  if (lost.length > 0) out(`${kind}/caught`, `"${x}", and she lost ${lost}`);
}

// ---- the ends of the turn ---------------------------------------------------------------------------------------------------

export type Look = { readonly g: Game; readonly s: GameState; readonly o: SkateObs; readonly line: LineView; readonly mech: FightMech; readonly out: Out };

/** Each foe's health as her own end of the turn leaves it, before any of them moves. */
function healthAfterOwn(s: GameState, d: Did): Map<number, number> {
  const hp = new Map((encOf(s)?.enemies ?? []).map((e) => [e.uid as number, e.hp]));
  for (const { e, at } of d.evs) {
    if (at !== "own") break;
    if (e.e === "hp" && e.unit.unit === "enemy") hp.set(e.unit.uid, e.after);
    if (e.e === "defeated" && e.up === undefined) hp.set(e.enemy, 0);
    if (e.e === "arrived") hp.set(e.enemy, e.hp);
  }
  return hp;
}

/** The page's reading of an end (`End`) against the fight as that end leaves it. */
function endAdds({ g, s, o, out }: Look, e: End, d: Did): void {
  const was = encOf(s)!, now = encOf(d.to), k = e.kind;
  const lost = s.run.hp - d.to.run.hp, dead = d.evs.some((x) => x.e.e === "hp" && x.e.unit.unit === "player" && x.e.after <= 0);
  const won = d.evs.some((x) => x.e.e === "encounterEnded" && x.e.result === "victory");
  // One that wins by what a hidden move sets off (Kick Out) doesn't say so.
  if (e.wins !== won && (e.wins || e.after !== null)) out(`${k}/wins`, `says ${e.wins ? "it ends the fight" : "nothing of an end"}, and it ${won ? "is won" : "goes on"}`);
  // That it is the end of her is said by what it takes.
  if (dead && e.after !== null && e.after.takes < s.run.hp && e.after.bail === undefined) out(`${k}/last`, `says ${e.after.takes} of ${s.run.hp}, and it is her last`);
  // What a fight won gives her back or takes is said once it is won.
  // "The next moves are hidden" is said where one is.
  if (e.after === null && !(o.screen.view === "encounter" && (o.screen.intentsHidden === true || o.screen.enemies.some((x) => x.intentHidden === true)))) out(`${k}/hides`, `says that their moves are hidden, and none is: ${JSON.stringify(endTurnPlan(g, s, e.key.slice("endTurn:".length))?.unknown)}`);
  if (e.after !== null && !dead && !won && e.after.bail === undefined) {
    if (e.after.takes - (e.gains ?? 0) !== lost) out(`${k}/takes`, `says ${e.after.takes} (gains ${e.gains ?? 0}), and it took ${lost}`);
    const comes = comesTo(e.bill, was.player.block);
    if (comes !== lost) out(`${k}/bill`, `the bill ${JSON.stringify(e.bill)} with ${was.player.block} Block comes to ${comes}, and it took ${lost}`);
  }
  // Over each foe what he then hits for.
  if (e.after !== null) {
    // What her line takes of it (Crumple Zone) stands in the bill, and the whole blow over him.
    const hits = new Map<number, number>(), byLine = e.bill.parts.some((p) => p.why === "line" || p.why === "tows");
    for (const x of d.evs) if (x.act !== null && x.e.e === "hit" && x.e.target.unit === "player") hits.set(x.act, (hits.get(x.act) ?? 0) + x.e.amount - (byLine ? 0 : (x.e.taken ?? 0)));
    for (const uid of new Set([...hits.keys(), ...e.bill.blows.map((b) => b.uid)])) {
      const says = e.bill.blows.find((b) => b.uid === uid)?.n ?? 0, does = hits.get(uid) ?? 0;
      if (!dead && says !== does) out(`${k}/blow`, `over ${uid} stands ${says}, and he hit for ${does}`);
    }
    if (e.after.wipeOut !== (line(d, LINE_EV.wipedOut).length > 0) && !dead) out(`${k}/wipeOut`, `says ${e.after.wipeOut}`);
    if (now !== null && !won && e.after.coin !== Math.max(0, s.run.gold - d.to.run.gold)) out(`${k}/coin`, `says ${e.after.coin}, and ${s.run.gold - d.to.run.gold} went`);
  }
  if (!won && now !== null && !dead) {
    const opens = healthAfterOwn(s, d);
    for (const f of was.enemies) {
      // With a move hidden she is told what the end does to them before they move.
      const t = e.took.find((x) => x.uid === f.uid), after = e.after === null ? { hp: opens.get(f.uid) ?? 0 } : now.enemies.find((x) => x.uid === f.uid);
      // Whoever goes home on his own turn is told of by the place.
      const home = after === undefined && d.evs.some((x) => (x.at === "foes" || e.after === null) && x.e.e === "defeated" && x.e.enemy === f.uid && x.e.how === "fled");
      const leaves = home ? null : t === undefined ? f.hp : t.twice === true || (t.falls && t.up === undefined) ? 0 : t.goes === true ? 0 : t.up !== undefined ? t.up : (t.healed ?? 0) > t.hp ? null : f.hp - t.hp;
      if (leaves !== null && leaves !== (after?.hp ?? 0)) out(`${k}/took`, `${f.uid} is left ${leaves}, and he has ${after?.hp ?? "gone"}`);
    }
  }
}

/** Whoever hangs on her Tow Rope takes a hit, whole. */
const SHINS = /^Block you lose adds (\d+) to the line\.$/;
/** She may be down before it comes. */
const isDown = (d: Did): boolean => d.evs.some((y) => y.e.e === "hp" && y.e.unit.unit === "player" && y.e.after <= 0);
function shins(where: string, x: string, m: RegExpExecArray, d: Did, out: Out): void {
  if (isDown(d)) return;
  const n = sum(line(d, LINE_EV.fired).filter((y) => (y.about?.relic as string | undefined) === "magazine_shin_guards").map((y) => y.n));
  if (n !== Number(m[1])) out(`${where}/shins`, `"${x}", and it was ${n}`);
}
const TOWED = /^A hit for (\d+) goes to (.+), on your rope\.$/;
function towed(where: string, x: string, m: RegExpExecArray, d: Did, out: Out): void {
  if (isDown(d)) return;
  const took = line(d, LINE_EV.fired).filter((y) => (y.about?.own as Towed | undefined)?.name === m[2]);
  if (!took.some((y) => y.n === Number(m[1]))) out(`${where}/towed`, `"${x}", and it was ${took.map((y) => y.n)}`);
}

/** What a landing says: its price and every sentence of its words. */
function landSays({ g, s, out, o }: Look, e: End, p: LandPrice | ThingPrice, d: Did): void {
  const l: Landing = p.landing, foe = "foe" in p ? p.foe : null, was = encOf(s)!, now = encOf(d.to);
  const names = o.screen.view === "encounter" ? o.screen.enemies.map((x) => x.name) : [];
  const won = d.evs.some((x) => x.e.e === "encounterEnded" && x.e.result === "victory"), dead = d.evs.some((x) => x.e.e === "hp" && x.e.unit.unit === "player" && x.e.after <= 0);
  const own = d.evs.filter((x) => x.at === "own"), hp = healthAfterOwn(s, d);
  const felled = new Set(own.flatMap((x) => (x.e.e === "defeated" && x.e.how === "killed" ? [x.e.enemy as number] : [])));
  const gotUp = new Map(own.flatMap((x) => (x.e.e === "arrived" && x.e.was !== undefined ? [[x.e.was as number, x.e.hp] as const] : x.e.e === "arrived" && felled.has(x.e.enemy) ? [[x.e.enemy as number, x.e.hp] as const] : [])));
  const goes = p.goesOn;
  if (l.endsFight && !won && !dead) out("land/endsFight", "says it ends the fight, and it goes on");
  for (const uid of l.fells) if (!felled.has(uid) && !dead) out("land/fells", `says it fells ${uid}, and he has ${hp.get(uid)}`);
  for (const uid of felled) if (!l.fells.includes(uid) && e.took.find((t) => t.uid === uid)?.falls !== true) out("land/fells-", `${uid} falls and nothing says so`);
  for (const uid of l.up) if (!gotUp.has(uid) && !dead) out("land/up", `says ${uid} gets back up, and he does not`);
  if (won && !dead) {
    // Nothing that comes after the last of them has gone is said to come.
    if ((/ for \d+ all the same/.test(e.words) && line(d, LINE_EV.closedIn).length === 0) || (e.words.includes("steps in") && !d.evs.some((x) => x.e.e === "waveIn"))) out("land/after-the-end", e.words);
  }
  const letGo = own.filter((x) => x.e.e === "mech" && x.e.by === "debt" && x.e.ev === "letGo").length;
  // The place that lets one go says that itself.
  const byPlace = numOf(/ your (?:(two|three|four) )?oldest debts? /.exec(` ${l.trick?.says ?? ""}`)?.[1] ?? "one") * Number(l.trick?.pays?.some((x) => x.pays === "here") === true);
  if (!dead && p.letsGo !== letGo && p.letsGo + byPlace !== letGo) out("land/letsGo", `says ${p.letsGo}, and ${letGo} went`);
  const best = line(d, LINE_EV.hand).map((x) => x.n)[0];
  if (p.longest !== best && !dead) out("land/longest", `says ${p.longest}, and the hand came for ${best}`);
  if (goes !== (now !== null && now.turn === was.turn && now.outcome === null) && !won && !dead) out("land/goesOn", `says ${goes}`);
  // The place's trick.
  const done = line(d, LINE_EV.spotDone);
  if (l.trick !== undefined && !dead) {
    const t = l.trick;
    if (t.costs !== undefined && !won) {
      const took = sum(own.flatMap((x) => (x.e.e === "hp" && x.e.unit.unit === "player" && x.e.by?.src === "module" ? [-x.e.delta] : [])));
      const hit = sum(d.evs.flatMap((x) => (x.act === null && x.e.e === "hit" && x.e.target.unit === "player" ? [x.e.amount] : [])));
      if (took !== t.costs && hit !== t.costs) out("land/trick-costs", `"${t.says}" says ${t.costs}: took ${took}, hit ${hit}`);
    }
    for (const uid of t.goes ?? []) if (now?.enemies.some((x) => x.uid === uid) === true) out("land/trick-goes", `"${t.says}" and ${uid} is still there`);
    if (t.ends === true && !won) out("land/trick-ends", `"${t.says}", and the fight goes on`);
    if (t.pays !== undefined && t.step !== true) {
      const paid = done.flatMap((x) => (x.about?.own as SpotDone | undefined)?.pays ?? []);
      if (!eq(paid, t.pays)) out("land/trick-pays", `"${t.says}" says ${JSON.stringify(t.pays)}, and it paid ${JSON.stringify(paid)}`);
    }
  } else if (l.trick === undefined && done.some((x) => x.at === "own")) out("land/trick-", `the place's trick is done and nothing says so: ${p.words}`);
  // Regression (2026-12-25, played on Hard): what was left of a landing on a Bailiff reached Velvet at 1, and LAND said only that he falls.
  // (One that fell to this landing and is up again was out already.)
  const comesOut = own.some((y) => y.e.e === "arrived" && String(y.e.def).includes("receiver") && !felled.has(y.e.enemy));
  if (comesOut && !sentences(e.words).some((x) => COMES_OUT.test(x))) out("land/comes-out-unsaid", e.words);
  // Regression (2026-12-25, played on Hard): where the place sends the last of them home, LAND said nothing of who steps in then, and he hit her for 4.
  // (A hook the place has land all the same is said by itself, and is no blow of theirs.)
  const theirs = afterWave(d) - ("hook" in p && p.hook === true ? Number(/for (\d+)\.$/.exec(p.costs ?? "")?.[1] ?? 0) : 0);
  if (theirs > 0 && !dead && !won && !/steps? in|comes? up|bites you/i.test(e.words) && !p.words.endsWith(CAUGHT)) out("land/steps-in-unsaid", `${e.words}, and they hit for ${theirs}`);
  // Sentence by sentence, as they stand on the page.
  let heads = true;
  for (const x of sentences(e.words)) {
    let m: RegExpExecArray | null, read = true;
    const uids = (name: string): number[] => (o.screen.view === "encounter" ? o.screen.enemies.filter((f) => f.name.toLowerCase() === name.toLowerCase()).map((f) => f.uid as number) : []);
    if (x === CAUGHT) spared("land", x, d, out);
    // What would have hurt her is told, and the last word on it is that nothing does.
    else if (p.words.endsWith(CAUGHT) && HURTS.test(x)) read = true;
    else if (heads && (/^[\d"(×+ ]/.test(x) || /^(Sand|Off Balance) takes /.test(x))) read = true;
    else if ((m = /^(.+) stands at (\d+)\.$/.exec(x)) !== null) {
      // Where what comes first has felled him, the landing is on the next one, and that one is named.
      if (foe !== null && hp.get(foe) !== Number(m[2]) && !(felled.has(foe) && [...hp.values()].includes(Number(m[2]))) && !won && !dead) out("land/stands-at", `"${x}", and he stood at ${hp.get(foe)}`);
    } else if ((m = /^(.+) gets back up with (\d+)\.$/.exec(x)) !== null) {
      // He may be felled once more by what the landing sets off, and be up with something else in the end: his bar says that (`took`).
      const ups = own.flatMap((y) => (y.e.e === "arrived" ? [y.e.hp] : []));
      if (!ups.includes(Number(m[2])) && !dead) out("land/gets-up", `"${x}", and up came ${JSON.stringify([...gotUp])}`);
    } else if ((m = /^(.+) stays down\.$/.exec(x)) !== null) {
      if (uids(m[1]!).some((u) => gotUp.has(u))) out("land/stays-down", `"${x}", and he is up again`);
    } else if ((m = /^Hot fat hits you for (\d+)\.$/.exec(x)) !== null) {
      const hits = own.flatMap((y) => (y.e.e === "hit" && y.e.target.unit === "player" ? [y.e.amount] : []));
      if (!hits.includes(Number(m[1])) && !dead) out("land/fat", `"${x}", and the hits were ${hits}`);
    } else if ((m = /^The (\d+) hanging lands on you\.$/.exec(x)) !== null) {
      if (sum(line(d, LINE_EV.heldLanded).map((y) => y.n)) !== Number(m[1]) && !dead) out("land/hanging", `"${x}", and it was ${line(d, LINE_EV.heldLanded).map((y) => y.n)}`);
    } else if ((m = TOWED.exec(x)) !== null) towed("land", x, m, d, out);
    else if ((m = SHINS.exec(x)) !== null) shins("land", x, m, d, out);
    else if ((m = /^.+ for \d+ all the same: that's (\d+) points on your line, and nothing off you\.$/.exec(x)) !== null) {
      const its = line(d, LINE_EV.closedIn), then = now === null ? null : mechOf(engine.observe(d.to))!.line.points, points = then === null ? 0 : then.tricks + then.plain;
      if (!dead && !won && (its.length !== 1 || its[0]!.n !== 0 || points < Number(m[1]))) out("land/closes", `"${x}", and the line has ${points}`);
    } else if ((m = /^.+ for (\d+) all the same/.exec(x)) !== null) {
      if (sum(line(d, LINE_EV.closedIn).map((y) => y.n)) !== Number(m[1]) && !dead) out("land/closes", `"${x}", and it was ${line(d, LINE_EV.closedIn).map((y) => y.n)}`);
    } else if ((m = /^Who steps in hits you for (\d+)\.$/.exec(x)) !== null) {
      const hits = afterWave(d);
      if (hits !== Number(m[1]) && !dead) out("land/steps-in", `"${x}", and they hit for ${hits}`);
    } else if (BESIDE.test(x)) beside("land", x, d, out);
    else if ((m = /^(\d+) coin in the hat\.$/.exec(x)) !== null) {
      if (!own.some((y) => y.e.e === "gold" && y.e.delta === Number(m![1]))) out("land/hat", `"${x}", and the coin was ${own.flatMap((y) => (y.e.e === "gold" ? [y.e.delta] : []))}`);
    } else if ((m = TAKES_BLOCK.exec(x)) !== null) {
      collects("land", x, m, d, out);
    } else if (/^Fells /.test(x) || /^Your turn goes on\.$/.test(x) || /let(s|) (one|two|three|\d+) go\.$|each let one go\.$|debts go: /.test(x) || /^A new best line: |^A (high five|fist bump) and \d+ coin\.$/.test(x)) read = true;
    else if (/^Whoever is left goes home\.$/.test(x)) {
      if (!won) out("land/goes-home", `"${x}", and it goes on`);
    }
    else if (/^The Limpet (?:turns|makes) /.test(x)) stamps("land", x, s, d, out);
    else if ((m = /(?:you lose|costs you) (\d+) health\.$/.exec(x)) !== null) {
      // What the place takes, and never a hit.
      const lost = d.evs.flatMap((y) => (y.e.e === "hp" && y.e.unit.unit === "player" && y.e.delta < 0 && y.e.cause !== "damage" ? [-y.e.delta] : []));
      if (!lost.includes(Number(m[1])) && sum(lost) !== Number(m[1]) && !dead) out("land/place-takes", `"${x}", and she lost ${lost}`);
    } else if ((m = /(?:hits you(?: with .+)? for|lands all the same, for|bites you for|in your hand for) (\d+)\.$/.exec(x)) !== null) {
      const hits = d.evs.flatMap((y) => (y.e.e === "hit" && y.e.target.unit === "player" ? [y.e.amount] : []));
      if (!hits.includes(Number(m[1])) && sum(d.evs.flatMap((y) => (y.act === null && y.e.e === "hit" && y.e.target.unit === "player" ? [y.e.amount] : []))) !== Number(m[1]) && !dead && !goes) out("land/place-hits", `"${x}", and the hits were ${hits}`);
    } else if ((m = /^Who steps in takes the (\d+) Block you have left/.exec(x)) !== null) {
      if (!dead && !won && !goes && sum(line(d, FOE_EV.collected).map((y) => y.n)) !== Number(m[1])) out("land/in-collects", `"${x}", and it was ${line(d, FOE_EV.collected).map((y) => y.n)}`);
    } else if (/^Who steps in takes the Block you have left as your turn ends, and wears it\.$/.test(x)) {
      if (!goes) out("land/in-collects", x);
    } else if ((m = /^Each of those who step in takes (\d+) coin\.$/.exec(x)) !== null) {
      const paid = d.evs.flatMap((y) => (y.e.e === "gold" && y.e.delta < 0 ? [-y.e.delta] : []));
      if (!dead && !won && !goes && !paid.includes(Number(m[1]))) out("land/in-coin", `"${x}", and it was ${paid}`);
    } else if ((m = /^Those who step in (?:take|want) (\d+) coin( each)?(?:, and|:) you lose (\d+) health for the (.+) you can't pay\.$/.exec(x)) !== null) {
      const paid = sum(line(d, FOE_EV.paid).map((y) => y.n)), health = sum(d.evs.flatMap((y) => (y.e.e === "hp" && y.e.unit.unit === "player" && y.e.delta < 0 && y.e.by?.src === "enemy" ? [-y.e.delta] : [])));
      // They do it once the others have had their turn: not yet on a landing her turn goes on after.
      if (!dead && !won && !goes && ((m[2] === undefined && paid !== Number(m[1])) || health !== Number(m[3]))) out("land/in-wants", `"${x}", and it was ${paid} coin and ${health} health`);
    } else if (x === p.costs && (m = /you lose (\d+) health(?: for .+)?\.$/.exec(x)) !== null) {
      const by = d.evs.flatMap((y) => (y.e.e === "hp" && y.e.unit.unit === "player" && y.e.delta < 0 && y.e.by?.src === "module" ? [-y.e.delta] : []));
      if (!dead && !by.includes(Number(m[1]))) out("land/costs", `"${x}", and it was ${by}`);
    } else if ((m = /^(?:It clears the room: t|T)hey take (\d+) coin as they step in\.$/.exec(x)) !== null) {
      const paid = sum(line(d, FOE_EV.paid).map((y) => y.n));
      if (!dead && !won && !goes && paid !== Number(m[1])) out("land/in-wants", `"${x}", and it was ${paid} coin`);
    } else if ((m = /^Who steps in ropes you off: no (.+) next turn\.$/.exec(x)) !== null) {
      if (!dead && !won && !goes && !line(d, FOE_EV.roped).some((y) => y.told?.includes(`no ${m![1]} next turn`))) out("land/in-ropes", x);
    } else if ((m = /^Who steps in hangs (.+) on the wall until he falls\.$/.exec(x)) !== null) {
      if (!dead && !won && !goes && !line(d, FOE_EV.seized).some((y) => y.told?.includes(` hangs ${m![1]} on the wall`))) out("land/in-hangs", x);
    } else if (/^He steps in behind his sword: no landing reaches him until he has struck\.$/.test(x)) {
      const came = d.evs.flatMap((y) => (y.e.e === "arrived" ? [y.e.enemy as number] : [])), out_ = now === null ? [] : (mechOf(engine.observe(d.to))?.line.unreached ?? []).map((u) => u.foe);
      if (!dead && !won && !goes && !came.some((u) => out_.includes(u))) out("land/in-behind", `"${x}", and ${out_} are out of reach`);
    } else if (x === "The Block you get first fells the last of them: the fight is won before you land.") {
      if (!won || line(d, LINE_EV.landed).length > 0) out("land/won-first", x);
    } else if ((m = THEN_FALLS.exec(x)) !== null) {
      const too = [...felled].filter((u) => !l.fells.includes(u) && was.enemies.some((f) => f.uid === u)), said = m[1]!.split(/, | and /);
      // (Whom the place fells, and a Bailiff who goes with his debt, are told of by that.)
      if (!dead && said.length > too.filter((u) => now === null || !now.enemies.some((f) => f.uid === u)).length) out("land/then-falls", `"${x}", and ${too} fell after it`);
    } else if ((m = COMES_OUT.exec(x)) !== null) {
      if (!dead && !won && !comesOut) out("land/comes-out", x);
      if (!dead && !won && m[1] !== undefined && now !== null && now.enemies.length > 1) out("land/all-go", `"${x}", and ${now.enemies.length} stand there`);
    } else if ((m = IN_DEBT.exec(x)) !== null) {
      if (!dead && !won && sum(line(d, FOE_EV.owed).map((y) => y.n)) !== Number(m[1])) out("land/in-debt", `"${x}", and it was ${line(d, FOE_EV.owed).map((y) => y.n)}`);
    } else if (/^Who steps in takes (.+) cards? out of your next hand\.$/.test(x)) {
      if (!dead && !won && !goes && line(d, FOE_EV.lifted).length === 0) out("land/in-lifts", x);
    } else if (/^Who steps in has hold of you\.$/.test(x)) {
      if (!dead && !won && !goes && line(d, FOE_EV.grabbed).length === 0) out("land/in-grabs", x);
    } else if (/two of a kind in a row, and the second scores nothing\.$/.test(x)) {
      if (!dead && !won && !goes && line(d, FOE_EV.heckled).length === 0) out("land/in-heckles", x);
    } else if ((m = /^(.+) stops at (\d+), and nothing carries on past her\.$/.exec(x)) !== null) {
      if (!won && hp.get(foe!) !== Number(m[2])) out("land/stops-at", `"${x}", and she is at ${hp.get(foe!)}`);
    } else if (/ is not impressed\.$/.test(x)) {
      if (!won && hp.get(foe!) !== was.enemies.find((f) => f.uid === foe)?.hp) out("land/not-impressed", `"${x}", and he is at ${hp.get(foe!)}`);
    } else if ((m = /^(?:The pot's|.+ pots'|Half on each:) (\d+)(?: on each)?\.$/.exec(x)) !== null) {
      // What her Block sets off (Gravel Rash) is no pot's.
      const hits = own.flatMap((y) => (y.e.e === "hit" && y.e.target.unit === "enemy" && y.e.attack ? [y.e.amount] : []));
      if (Number(m[1]) > 0 && hits.length > 0 && !hits.some((n, i) => n === Number(m![1]) || sum(hits.slice(0, i + 1)) === Number(m![1])) && !was.enemies.some((f) => f.hp + f.block < Number(m![1]))) out("land/pots", `"${x}", and it was ${hits}`);
    } else if ("notches" in p && x === p.notches?.says) {
      const of = p.notches.of;
      if (!won && !dead && !gained(g, s, d.to).some((y) => y.uid === of && x.includes(` ${y.n} more points`)) && encOf(d.to)?.turn === 1) out("land/notches", `"${x}", and ${JSON.stringify(gained(g, s, d.to))}`);
    } else if (x === p.fixes?.says) {
      const given = (y: GameState): readonly number[] => Object.values(y.run.deck).filter((c) => c.tier > 0).map((c) => c.uid as number);
      // The Notched Deck's own points go on the last trick beside it, and the part says those.
      const notch = sum(line(d, LINE_EV.fired).flatMap((y) => (y.about?.relic === "notched_deck" ? [y.n] : []))), last = lineIn(g, s).cards.filter((c) => !c.plain && s.run.deck[c.uid as CardUid]?.lifetime === "run").at(-1)?.uid;
      const more = gained(g, s, d.to).map((y) => (y.uid === last ? { ...y, n: y.n - notch } : y)).filter((y) => y.n > 0), fixed = given(d.to).filter((u) => !given(s).includes(u)), points = [...x.matchAll(/ha(?:s|ve) (\d+) more points/g)].map((y) => Number(y[1]));
      const told = eq(sorted([...new Set([...fixed, ...more.map((y) => y.uid)])]), sorted(p.fixes.of)) && x.includes("Fixed") === fixed.length > 0 && eq(sorted([...new Set(more.map((y) => y.n))]), sorted(points));
      if (!won && !dead && !told) out("land/fixes", `"${x}" of ${p.fixes.of}, and ${JSON.stringify(more)} have more points and ${fixed} are Fixed`);
    } else if (x === p.pile) {
      const back = own.some((y) => y.e.e === "cardMoved" && y.e.to === "window");
      if (!won && !dead && back !== x.includes("goes back on top")) out("land/pile", `"${x}", and ${back ? "it" : "nothing"} went there`);
    } else if (x === l.door?.says) {
      if (sum(line(d, LINE_EV.shut).map((y) => y.n)) !== l.door.shuts) out("land/door", `"${x}", and it was ${line(d, LINE_EV.shut).map((y) => y.n)}`);
    } else read = x === l.trick?.says || (l.trick?.says.includes(x) ?? false);
    heads = heads && /^[\d"(×+ ]/.test(x);
    seen(e.kind, x, names, read);
  }
  // What it takes off each of them that still stands: what his bar then says.
}

const THEN_FALLS = /^Then (.+) falls? too\.$/;
const COMES_OUT = /^Somebody comes out of (?:her|Velvet)(, and everybody else goes)?\.$/, IN_DEBT = /^She stands on (\d+) Block for what you owe\.$/;

/** Lines of the log that only tell of something, and hit nobody. */
const TOLD_ONLY: ReadonlySet<string> = new Set([LINE_EV.fired, LINE_EV.stopped, LINE_EV.fixed, LINE_EV.spotLost, FOE_EV.paid]);

/** What those who have just stepped in hit her for there and then: before the place, or anybody in it, does something of its own. */
function afterWave(d: Did): number {
  const at = d.evs.findIndex((x) => x.e.e === "waveIn"), on = d.evs.slice(at + 1);
  // What hits her before any of them has fallen, or anybody more comes in.
  const ends = on.findIndex((x) => x.act !== null || x.at !== d.evs[at]?.at || x.e.e === "defeated" || x.e.e === "waveIn" || (x.e.e === "mech" && x.e.by === LINE && !TOLD_ONLY.has(x.e.ev)));
  return at < 0 ? 0 : sum((ends < 0 ? on : on.slice(0, ends)).flatMap((x) => (x.e.e === "hit" && x.e.target.unit === "player" ? [x.e.amount] : [])));
}

/** One of them is left, and the next steps in beside him: it is so, and that is what those who come hit her for. */
function beside(kind: string, x: string, d: Did, out: Out): void {
  const n = Number(/(\d+)\.$/.exec(x)?.[1]), hits = afterWave(d);
  if (d.to.run.hp > 0 && (line(d, LINE_EV.beside).length !== 1 || hits !== n)) out(`${kind}/beside`, `"${x}", and they hit for ${hits}`);
}
const BESIDE = /^One is left: the next (?:steps in and hits|\w+ step in and hit) you for \d+\.$/;

/** The hits that stand in the signs over them: how hard and how often, by uid. */
const shownBy = (o: SkateObs): readonly { readonly uid: number; readonly n: number; readonly times: number; readonly waits: boolean }[] =>
  o.screen.view !== "encounter" ? [] : o.screen.enemies.flatMap((f) => (f.intentHidden === true || f.intent?.hesitate === true ? [] : (f.intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? [{ uid: f.uid as number, n: p.perHit, times: p.hits, waits: f.justIn }] : []))));

/** The cards that have more points for good after a step, and how many more. */
function gained(g: Game, was: GameState, now: GameState): readonly { readonly uid: number; readonly n: number }[] {
  if (encOf(now) === null) return [];
  const before = lineIn(g, was).notches;
  return Object.entries(lineIn(g, now).notches).flatMap(([uid, n]) => (n > (before[Number(uid)] ?? 0) ? [{ uid: Number(uid), n: n - (before[Number(uid)] ?? 0) }] : []));
}

/** What Her Highness takes of her Block, what it wears then, and what it shows for that. */
const TAKES_BLOCK = /^(?:It takes|They take) (?:the|all) (\d+) (?:Block you have left|of your Block before it hits)(?:(?:,| and) wears (\d+) then)?(?:(?:,| and) hits you(?: (.+?))? for (\d+) next turn)?\.$/;
function collects(kind: string, x: string, m: RegExpExecArray, d: Did, out: Out): void {
  const n = sum(line(d, FOE_EV.collected).map((y) => y.n)), now = encOf(d.to);
  if (d.to.run.hp <= 0 || now === null || now.outcome !== null) return;
  if (n !== Number(m[1])) out(`${kind}/collects`, `"${x}", and it took ${n}`);
  // As her turn starts, or as he takes it: what a Style of hers knocks off him as her next turn starts was on him all the same.
  const wears = [...now.enemies.map((e) => e.block), ...d.evs.flatMap((y) => (y.e.e === "block" && y.e.unit.unit === "enemy" && y.e.delta > 0 ? [y.e.after] : []))];
  if (x.startsWith("They")) {
    if (now.enemies.filter((e) => e.block > 0).length < 2) out(`${kind}/collects-wears`, `"${x}", and they wear ${wears.join()}`);
  } else if (!wears.includes(Number(m[2] ?? m[1]))) out(`${kind}/collects-wears`, `"${x}", and they wear ${wears.join()}`);
  if (m[4] === undefined) return;
  const times = m[3] === undefined ? 1 : m[3] === "twice" ? 2 : numOf(m[3].replace(" times", ""));
  // His sign goes by a ride, and what takes of the Block he wears before he hits is off it already: Mosh Pit Pass, or On Guard's Block with
  // Gravel Rash. So it is held against the move as it stands, or its sign.
  const es = encSim({ game: d.g, state: cloneState(d.to), log: SILENT }), stands = es.enc.enemies.flatMap((e) => { const b = blowOf(es, e); return b === null ? [] : [`${b.n}x${b.times}`]; });
  const shows = [...shownBy(engine.observe(d.to)).map((h) => `${h.n}x${h.times}`), ...stands];
  if (!shows.includes(`${m[4]}x${times}`)) out(`${kind}/collects-then`, `"${x}", and it shows ${shows.join()}`);
}

/** The cards the Limpet turns as turn 1 ends: each by its name, into a free one more of the last of them. */
function stamps(kind: string, x: string, s: GameState, d: Did, out: Out): void {
  if (d.to.run.hp <= 0) return;
  const m = /^The Limpet (?:turns (.+?) into (?:a free|free copies of) (.+?))?(?:, and )?(?:makes (.+) free)?\.$/.exec(x)!, to = m[2] ?? m[3]!;
  const name = (y: GameState, uid: string): string => { const c = y.run.deck[uid as never]!; return nameOfCard(game, c.card, c.tier); }, own = (y: GameState): string[] => Object.keys(y.run.deck).filter((uid) => y.run.deck[uid as never]!.lifetime === "run");
  const gone = own(s).filter((uid) => !own(d.to).includes(uid)).map((uid) => name(s, uid)), came = own(d.to).filter((uid) => !own(s).includes(uid)).map((uid) => name(d.to, uid));
  // "Tuck and Roll and Ollie" is two cards: whichever way of cutting it names two that are gone.
  const parts = (m[1] ?? "").split(" and "), ways = m[1] === undefined ? [[]] : [[m[1]], ...parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(" and "), parts.slice(i + 1).join(" and ")])];
  const told = ways.map((w) => [...(w[1] === "the other one" ? [w[0]!, w[0]!] : w), ...(m[3] === undefined ? [] : [m[3]])]);
  const fits = (w: readonly string[]): boolean => w.every((n) => gone.filter((y) => y === n).length >= w.filter((y) => y === n).length) && came.filter((n) => n === to).length >= w.length;
  if (!told.some(fits)) out(`${kind}/stamps`, `"${x}", and gone are ${gone.join()}, and ${came.join()} came`);
}

/** The health the falls of a ride take, but for one out of a grab she had too little Grip for: that one has a sentence of its own. */
function fallsOf(d: Did): number {
  const falls = line(d, LINE_EV.wipedOut).map((y) => y.n);
  return sum(line(d, FOE_EV.torn).some((y) => y.n === 0) ? falls.slice(1) : falls);
}

/** How many symbols a ride is said to lose to Decay. */
const decaysBy = (p: EndPrice): number => sum(Object.values(p.decay));

/** What riding on says. */
function rideSays({ g, s, out, o, line: v }: Look, e: End, p: EndPrice, d: Did): void {
  const dead = d.evs.some((x) => x.e.e === "hp" && x.e.unit.unit === "player" && x.e.after <= 0), won = d.evs.some((x) => x.e.e === "encounterEnded" && x.e.result === "victory");
  const names = o.screen.view === "encounter" ? o.screen.enemies.map((x) => x.name) : [];
  const now = encOf(d.to), after = now === null ? null : (mechOf(engine.observe(d.to))?.line ?? null);
  const hidden = e.after === null, lost = s.run.hp - d.to.run.hp;
  if (dead) return;
  // What Decay takes is named by the line's words and by the button's, on every ride, with a move hidden too.
  const went = sum(line(d, LINE_EV.decayed).map((y) => y.n)), button = rideLine(e, (uid) => `foe ${uid}`, s.run.hp);
  if (!hidden && decaysBy(p) !== went && !won) out("ride/decay", `the line says ${decaysBy(p)}, and ${went} went`);
  for (const [who, words] of [["the line", p.words], ["the button", button]] as const) if (/your line stays, less /i.test(words) ? went !== decaysBy(p) && !won : went > 0 && !hidden && !won) out("ride/decay-named", `${who} says "${words}", and Decay takes ${went}`);
  const done = line(d, LINE_EV.spotDone), moved = line(d, LINE_EV.spotMoved);
  if (e.trick !== undefined && done.length + moved.length === 0 && !d.evs.some((x) => x.e.e === "mech" && x.e.told === e.trick!.says)) out("ride/trick", `says "${e.trick.says}", and nothing of it comes`);
  const unsaid = done.filter((y) => !p.words.includes(y.told ?? ""));
  if (e.trick !== undefined && unsaid.length > 0 && !hidden) out("ride/trick-told", `says "${e.trick.says}", and what is told is "${unsaid[0]!.told}"`);
  if (e.trick === undefined && done.length > 0 && !hidden) out("ride/trick-", `the place's trick is done and nothing says so: ${p.words}`);
  if (hidden) return;
  if (p.takes !== Math.max(0, lost) && !won) out("ride/price-takes", `the line says ${p.takes}, and it took ${lost}`);
  const wiped = line(d, LINE_EV.wipedOut).length > 0;
  if (p.wipeOut !== wiped) out("ride/price-wipeOut", `the line says ${p.wipeOut}`);
  if (after !== null && !won) {
    if (p.held !== e.after!.held && p.held !== after.held) out("ride/held", `the line says ${p.held}, the page ${e.after!.held}, and ${after.held} hangs`);
  }
  for (const x of sentences(p.words)) {
    let m: RegExpExecArray | null, read = true;
    if (x === CAUGHT) spared("ride", x, d, out);
    else if (p.words.includes(CAUGHT) && HURTS.test(x)) read = true;
    else if (/^Ride on: /.test(x)) {
      if ((m = /and (\d+) energy next turn/.exec(x)) !== null && now !== null && now.player.energy !== Number(m[1])) out("ride/energy", `"${x}", and she has ${now.player.energy}`);
      if ((m = /and spend (\d+) Grip/.exec(x)) !== null && Number(m[1]) !== line(d, LINE_EV.grip, "start").length) out("ride/spends", `"${x}", and ${line(d, LINE_EV.grip, "start").length} went`);
      if ((m = /wipe out: (\d+) more/.exec(x)) !== null && Number(m[1]) !== fallsOf(d)) out("ride/falls", `"${x}", and it was ${line(d, LINE_EV.wipedOut).map((y) => y.n)}`);
    } else if ((m = /^Your line stays, less (.+)\.$/.exec(x)) !== null) {
      const n = sum(line(d, LINE_EV.decayed).map((y) => y.n));
      if (n !== sum(Object.values(p.decay))) out("ride/decay", `"${x}", and ${n} went`);
    } else if (BESIDE.test(x)) beside("ride", x, d, out);
    else if ((m = /^The (\d+) hanging lands on you\.$/.exec(x)) !== null) {
      if (sum(line(d, LINE_EV.heldLanded).map((y) => y.n)) !== Number(m[1])) out("ride/hanging", `"${x}"`);
    } else if ((m = TAKES_BLOCK.exec(x)) !== null) collects("ride", x, m, d, out);
    else if ((m = /^Every foe takes (\d+)\.$/.exec(x)) !== null) {
      const hits = d.evs.flatMap((y) => (y.e.e === "hp" && y.e.unit.unit === "enemy" && y.e.delta < 0 ? [-y.e.delta] : y.e.e === "hit" && y.e.target.unit === "enemy" ? [y.e.amount] : []));
      // One with less than that left, by then, falls to it.
      const falls = d.evs.some((y) => y.e.e === "defeated" && y.e.how === "killed") || encOf(s)!.enemies.some((f) => f.hp + f.block <= Number(m![1]));
      if (!hits.includes(Number(m[1])) && !falls) out("ride/pit", `"${x}", and they lost ${hits}`);
    } else if ((m = /^Your line triples: (\d+) points to (\d+)\.$/.exec(x)) !== null) {
      if (after !== null) read = true;
    } else if ((m = /^Their turn takes (\d+) Grip\.$/.exec(x)) !== null) {
      if (e.after!.grip < Number(m[1])) out("ride/their-grip", `"${x}", and ${e.after!.grip} went in all`);
    } else if ((m = /^Your tricks spend (\d+) Grip\.$/.exec(x)) !== null) {
      // Those of her own, those done again among them (Stunt Double, Ghost Ride), each say so as they do it.
      if (!line(d, LINE_EV.fired).some((y) => /spend (\d+|all your|a) Grip/i.test(y.told ?? ""))) out("ride/cards-grip", `"${x}", and none of them does`);
      const theirs = Number(/Their turn takes (\d+) Grip/.exec(e.words)?.[1] ?? 0);
      if (Number(m[1]) + theirs > v.grip) out("ride/grip-twice", `"${x}" and their ${theirs}, and she had ${v.grip}`);
    } else if ((m = /^Tearing loose takes (\d+) Grip/.exec(x)) !== null) {
      if (!line(d, FOE_EV.torn).some((y) => y.n === 0)) out("ride/tearing", x);
    } else if (/^You tear loose\.$/.test(x)) {
      if (line(d, FOE_EV.torn).length === 0 || line(d, LINE_EV.wipedOut, "own").length > 0) out("ride/torn", `"${x}"`);
    } else if (x === p.gone) {
      const n = d.evs.filter((y) => y.e.e === "mech" && y.e.by === "debt" && y.e.ev === "letGo").length;
      if (n < p.letsGo!) out("ride/letsGo", `"${x}", and ${n} went`);
    } else if (/^Every foe loses its turn, and nobody closes in\.$/.test(x)) {
      if (d.evs.some((y) => y.act !== null && y.e.e === "hit") || line(d, LINE_EV.rode).some((y) => y.n > 0)) out("ride/whistle", x);
    } else if (/^Your flips save nothing this turn\.$/.test(x)) read = true;
    else if ((m = /^You tear loose for (\d+) Grip\.$/.exec(x)) !== null) {
      if (sum(line(d, FOE_EV.torn).map((y) => y.n)) !== Number(m[1])) out("ride/torn", `"${x}"`);
    } else if ((m = /^The line loses (.+)\.$/.exec(x)) !== null) read = true;
    else if (/^Your grinds keep your Block: Last Rail\.$/.test(x)) {
      const over = d.evs.findIndex((y) => y.at === "start"), after = d.evs.slice(Math.max(0, over)).map((y) => y.e), fell = after.some((e, i) => e.e === "block" && e.unit.unit === "player" && e.delta < 0 && e.after === 0 && after[i - 1]?.e !== "hit");
      if (fell && !won) out("ride/keeps-block", `"${x}", and it fell`);
    } else if ((m = /^Your hand tricks hold off the closing-in hit: Dead Hang, (?:(\d+) more hanging, )?(\d+) (?:in all|hanging)\.$/.exec(x)) !== null) {
      if (after !== null && Number(m[2]) !== after.held && !won) out("ride/dead-hang", `"${x}", and ${after.held} hangs`);
    } else if ((m = /^Hits take (\d+) points? off your line(?:, and .+ leaves? it)?\.$/.exec(x)) !== null) {
      if (sum(line(d, LINE_EV.crumpled).map((y) => y.n)) !== Number(m[1])) out("ride/off-line", `"${x}", and it was ${line(d, LINE_EV.crumpled).map((y) => y.n)}`);
    } else if ((m = TOWED.exec(x)) !== null) towed("ride", x, m, d, out);
    else if ((m = SHINS.exec(x)) !== null) shins("ride", x, m, d, out);
    else if (/^.+ leaves? the line\.$/.test(x)) {
      if (!won && line(d, LINE_EV.dropsOut).length === 0) out("ride/drops-out", x);
    } else if ((m = /^(.+) has (\d+) more points for good\.$/.exec(x)) !== null) {
      if (!won && !gained(g, s, d.to).some((y) => y.n === Number(m![2]))) out("ride/learns", `"${x}", and it was ${JSON.stringify(gained(g, s, d.to))}`);
    } else if (/^The Limpet (?:turns|makes) /.test(x)) stamps("ride", x, s, d, out);
    else if (/^Your flips keep every symbol in your line: Four Under\.$/.test(x)) {
      if (line(d, LINE_EV.decayed).some((y) => y.n > 0)) out("ride/four-under", `"${x}", and decay took some`);
    }
    // What the place does with it is told as it does it.
    else read = x === p.trick?.says || (p.trick?.says.includes(x) ?? false) || [...done, ...moved].some((y) => y.told?.includes(x) === true);
    seen("ride", x, names, read);
  }
  // The line as it is shown while the ride is pointed at.
  const left = ridden(o), next = engine.observe(unheld(d.to)), comes = numbersOf(next)?.line ?? null;
  if (left !== null && comes !== null) for (const x of told(left, comes)) out(`ride/line${x.at}`, `shown as ${JSON.stringify(x.then)}, and it is ${JSON.stringify(x.comes)}`);
  // And the place's thing against it.
  const thing = thingNext(o);
  if (thing !== null) for (const x of told(thing, thingStands(next))) out(`ride/thing${x.at}`, `shown as ${JSON.stringify(x.then)}, and it is ${JSON.stringify(x.comes)}`);
}

/** Every number of `then` that is told, and is not what it comes to. */
export function told(then: unknown, comes: unknown, at = ""): { readonly at: string; readonly then: unknown; readonly comes: unknown }[] {
  if (then === UNSURE) return [];
  if (typeof then !== "object" || then === null) return Object.is(then, comes) ? [] : [{ at, then, comes }];
  const c = (typeof comes === "object" && comes !== null ? comes : {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(then), ...Object.keys(c)])].flatMap((k) => told((then as Record<string, unknown>)[k], c[k], `${at}/${/^\d+$/.test(k) ? "#" : k.replace(/\d+/g, "#")}`));
}

/** The numbers that stand on the page as costs and as what each foe is left with, against each end's own. */
function pageAdds({ s, o, out }: Look, did: ReadonlyMap<string, Did>): void {
  const turn = o.turn, enc = encOf(s)!;
  if (turn === null || o.screen.view !== "encounter") return;
  const costs = costsOf(turn, null, null, { hp: s.run.hp, block: enc.player.block }, null);
  const foes = o.screen.enemies.map((f) => ({ uid: f.uid as number, hp: f.hp, max: f.maxHp }));
  for (const e of turn.ends) {
    const c = costs.prices.get(e.key)?.comes;
    if (c === undefined || e.after === null) continue;
    if (c !== "hidden" && "n" in c && !c.fatal && c.n !== e.after.takes - (e.gains ?? 0)) out("page/price", `${e.key} is priced ${JSON.stringify(c)}, and takes ${e.after.takes}`);
    // Whose blow every LAND has as a number of its own has it on RIDE ON besides.
    if (e.kind === "ride") for (const { uid, name } of turn.hitsBack ?? []) {
      const says = sum(costs.tail.flatMap((x) => (x.key === `blow:${uid}` ? [x.part.n] : []))), comes = e.bill.blows.find((b) => b.uid === uid)?.n ?? 0;
      if (says !== comes) out("page/blow", `RIDE ON has ${says} for ${name}'s blow, and it is ${comes}`);
    }
    if (e.wins) continue;
    // Pointed at, it is on the bar of everybody it takes health from, and on nobody's else.
    const lefts = leftsOf(turn, null, e.key, foes), d = did.get(e.key)!, after = healthAfterOwn(s, d);
    for (const f of foes) {
      const left = lefts.get(f.uid), t = e.took.find((x) => x.uid === f.uid), hp = after.get(f.uid) ?? 0;
      if (left !== undefined && t !== undefined && t.up === undefined && t.goes !== true && left.leaves !== Math.max(0, left.hp - hitOf(t))) out("page/left", `${e.key} leaves ${f.uid} ${left.leaves}`);
      if (e.kind !== "ride" && left === undefined && hp < f.hp) out("page/left-", `${e.key} leaves ${f.uid} ${hp} of ${f.hp}, and nothing on his bar says so`);
      // Her blow has its number on each of them it falls on, and on nobody else; what one of hers hits him for besides is on his bar.
      const on = e.over?.find((x) => x.uid === f.uid)?.n ?? 0, hits = d.evs.flatMap((x) => (x.at === "own" && x.e.e === "hit" && x.e.target.unit === "enemy" && x.e.target.uid === f.uid && x.e.amount > 0 ? [x.e.attack] : []));
      if (e.kind !== "ride" && (on > 0 ? hits.length === 0 : hits.includes(true))) out("page/over", `${e.key} has ${on} on ${f.uid}, and ${hits.length === 0 ? "nothing falls on him" : "her blow does"}`);
    }
  }
}

/** What the sign of the place says is to come, against the turn that this end leads to. */
function signComes({ s, o, line: v, out }: Look, e: End, d: Did): void {
  const was = encOf(s)!, now = encOf(d.to), sign = v.spot.trick?.sign, after = now === null || now.outcome !== null || now.turn === was.turn || d.to.run.hp <= 0 ? null : mechOf(engine.observe(d.to))?.line.spot.trick?.sign;
  if (sign === undefined || after == null) return;
  // The tricks that would stay in her hand as she stands, and their price: a ride that puts none in it, and takes none out, keeps and costs as many.
  const kept = e.kind === "ride" ? line(d, LINE_EV.spotMoved).find((x) => x.at === "own" && e.trick?.mark?.does === "stays") : undefined;
  if (kept !== undefined && !d.evs.some((x) => x.at === "own" && x.e.e === "cardMoved" && (x.e.to === "hand" || (x.e.from === "hand" && x.e.to !== "discard")))) {
    // A blessing may take something of hers in the same step, a loss of its own; and no more than she has is taken (Bail Money).
    const price = Number(/\d+/.exec(sign.marks.find((m) => m.does === "costs")?.n ?? "")?.[0] ?? 0), took = d.evs.flatMap((x) => (x.at === "own" && x.e.e === "hp" && x.e.unit.unit === "player" && x.e.delta < 0 ? [-x.e.delta] : []));
    if (Number(sign.n) !== kept.n) out("sign/stays", `says ${sign.n}, and ${kept.n} stay`);
    if (price > 0 && !took.includes(price) && !d.evs.some((x) => x.e.e === "hp" && x.e.unit.unit === "player" && x.e.after <= 0)) out("sign/stays-costs", `says ${price}, and it took ${took.join() || "nothing"}`);
  }
  const all = was.enemies.every((f) => now!.enemies.some((x) => x.uid === f.uid)), has = (x: string) => sign.marks.find((m) => m.does === x);
  const nets = has("nets"), grows = has("grows");
  // Over The Great No's head is the sign he nails up next; where that says his row is full, he does it only once one of them is down.
  const over = (o.screen.view === "encounter" ? o.screen.enemies : []).flatMap((f) => (f.traits ?? []).flatMap((t) => /^(next|waits)_(no_\w+)$/.exec(t.id)?.slice(1) ?? [])), isSign = (f: { readonly enemy: unknown }): boolean => /^no_/.test(String(f.enemy));
  if (over.length > 0 && now!.enemies.some((f) => String(f.enemy) === "old_no")) {
    const up = now!.enemies.filter((f) => isSign(f) && !was.enemies.some((x) => x.uid === f.uid)).map((f) => String(f.enemy)), waits = over[0] === "waits" && was.enemies.filter(isSign).every((f) => now!.enemies.some((x) => x.uid === f.uid));
    if (up.join() !== (waits ? "" : over[1])) out("sign/nails", `says ${over.join(" ")}, and up went ${up.join() || "nothing"}`);
  }
  if (nets !== undefined && all && after.kind !== nets.kind) out("sign/nets", `says ${nets.kind}, and his net goes over ${after.kind ?? "nothing"}`);
  if (grows !== undefined && e.kind === "ride" && after.n !== `${grows.n}+`) out("sign/grows", `says ${grows.n}, and it is ${after.n}`);
}

/** Who comes in once the room is cleared, by the page: who they are, what they hit for as they come and on their first turn. */
function nextComes({ s, line: v, out }: Look, e: End, d: Did): void {
  const at = d.evs.findIndex((x) => x.e.e === "waveIn"), was = encOf(s)!, now = encOf(d.to);
  if (at < 0 || now === null || now.outcome !== null || d.to.run.hp <= 0) return;
  const old = new Set(was.enemies.map((e) => e.uid as number));
  const came = d.evs.slice(at + 1).flatMap(({ e }) => (e.e === "arrived" && !old.has(e.enemy) && e.was === undefined ? [e] : []));
  const next = v.next.reduce((n, x) => n + x.n, 0), first = came.slice(0, next), foes = v.next.map((x) => x.foe);
  // A trick at the place may change who is to come, and says so.
  if (e.trick !== undefined || (now.enemies as readonly { readonly statuses: object }[]).some((f) => "yanked" in f.statuses)) return;
  if (first.length !== next || first.some((e) => !foes.includes(String(e.def)))) out("next/who", `says ${JSON.stringify(v.next)}, and in came ${came.map((e) => e.def).join()}`);
  // What each of them shows for his first turn, before anything of hers has changed it.
  const shows = shownBy(engine.observe(d.to)).filter((h) => first.some((e) => (e.enemy as number) === h.uid));
  if (v.nextHits !== null && first.every((e) => now.enemies.some((f) => f.uid === e.enemy)) && !d.evs.slice(at).some((x) => x.at === "foes")) {
    const n = sum(shows.map((h) => h.n * h.times));
    if (n !== v.nextHits) out("next/hits", `says ${v.nextHits}, and they show ${shows.map((h) => `${h.n}x${h.times}`).join()}`);
  }
}

/** The signs over them say what they hit for; so does the bill of each end of the turn, and one of those is what comes. */
function signsHold(l: Look): void {
  const { o, line: v, out } = l, view = o.screen;
  const ride = o.turn?.ends.find((e) => e.kind === "ride");
  if (ride === undefined || ride.after === null || ride.wins || view.view !== "encounter" || view.intentsHidden === true) return;
  // Where the place, or a trick at it, has them do otherwise, that is said there.
  if (ride.trick !== undefined || ride.bill.blows.length === 0 || v.spot.trick?.sign.marks.some((x) => ["spares", "nobody", "out", "harder", "takes"].includes(x.does)) === true) return;
  // Who falls in the middle of his blow, or on whom she lands in it (Kick Out), is told of by that end.
  const evs = does(l.g, l.s, ride.key).evs, mid = evs.some((x) => x.at === "foes" && x.e.e === "mech" && x.e.by === LINE && x.e.ev === LINE_EV.landed);
  // Where it is her last, the step ends with her: whether one who had not had his act yet falls in it, and lets the next lot in on her, is not in it.
  const last = evs.some((x) => x.e.e === "hp" && x.e.unit.unit === "player" && x.e.after <= 0), acted = new Set(evs.map((x) => x.act));
  const signs = mid ? [] : shownBy(o).filter((h) => !h.waits && ride.took.find((t) => t.uid === h.uid)?.falls !== true && (!last || acted.has(h.uid)));
  for (const uid of new Set(signs.map((h) => h.uid))) {
    const says = sum(signs.filter((h) => h.uid === uid).map((h) => h.n * h.times));
    const f = view.enemies.find((x) => x.uid === uid)!, tip = intentOf(f, view)?.chips.map((c) => c.tip).join(" ") ?? "";
    const comes = (o.turn?.ends ?? []).filter((e) => e.goesOn !== true).map((e) => e.bill.blows.find((b) => b.uid === uid)?.n ?? 0);
    // One who stops for something of hers, or whose hit goes by how she ends her turn, says so in his sign.
    // Who doesn't act after an end is said there to be stopped (the Velvet Rope, by a ride, while each landing halves them), and one of hers that goes off when he hits her may have a hit of its own.
    if (comes.some((n) => n !== 0) && !comes.includes(says) && !view.habits.some((c) => c.name.startsWith("Stunt Double")) && !(comes.includes(0) && l.s.run.relics.some((r) => String(r) === "velvet_rope")) && !/doubled|if you|unless|for each|counting|Block/.test(tip) && v.ride.signs?.some((x) => x.foe === uid) !== true) out("sign/hits", `over ${f.name} ${uid} stands ${says} ("${tip}"), and by no end does he hit for it: ${comes}`);
  }
}

/** Every end of the turn that is open: what is said of it, and what comes. */
export function endsHold(l: Look): void {
  const did = new Map((l.o.turn?.ends ?? []).map((e) => [e.key as string, does(l.g, l.s, e.key)]));
  pageAdds(l, did);
  signsHold(l);
  for (const e of l.o.turn?.ends ?? []) {
    const d = did.get(e.key)!, out: Out = (of, says) => l.out(of, `${e.key}: ${says}`);
    const at = { ...l, out };
    endAdds(at, e, d);
    nextComes(at, e, d);
    signComes(at, e, d);
    if (e.kind === "ride") rideSays(at, e, l.line.ride, d);
    else if (e.kind === "land" || e.kind === "thing") {
      const p = e.kind === "thing" ? l.line.thing : l.line.lands.find((x) => x.foe === e.foe);
      if (p == null) out("land/no-price", "is open and nothing is said of it");
      else landSays(at, e, p, d);
    }
  }
}

// ---- the cards ------------------------------------------------------------------------------------------------------------

/** The fight once a card is played, what it asks answered in any one of the ways there are. */
export function answered(g: Game, s: GameState, answer: (n: number) => number): GameState {
  let at = s;
  for (let i = 0; i < 40 && encOf(at)?.pending != null; i++) {
    const legal = legalActions(g, at), r = step(g, at, legal[answer(legal.length)]!.action);
    if (!r.ok) break;
    at = r.state;
  }
  return at;
}

/** What a card says it gives now ("(4 now)") against what it then tells of itself: its clause's sum, or its own points in the line. */
function givesNow({ s: before, o, out }: Look, uid: number, d: Did): void {
  const c = o.screen.view === "encounter" ? o.screen.hand.find((h) => (h.uid as number) === uid) : undefined;
  const own = (ev: string): number[] => line(d, ev).flatMap((x) => (x.about?.card === uid ? [x.n] : []));
  // A card that goes off more than once says all of it: each time's sum, and the whole.
  const fired = own(LINE_EV.fired), goes = mechOf(o)?.line.brings[String(uid)]?.goes ?? 1;
  // One that asks her something has the rest of its times once it is answered.
  // (One that is back in hand each time says that as well, for 1.)
  const sums = fired.length > 1 ? [sum(fired), sum(fired) - goes, ...fired] : encOf(d.to)?.pending != null ? fired.map((n) => n * goes) : fired, points = own(LINE_EV.trick), habits = o.screen.view === "encounter" ? o.screen.habits : [];
  for (const m of (c?.text ?? "").matchAll(/([^.]*)\((\d+) now\)([^.]*)/g)) {
    // What it gives for as long as it lies there is in the line's own numbers; so is Block that No Pads makes points of.
    if (/In the line/.test(m[1]!) || (/Block/.test(m[1]!) && habits.some((h) => h.name.startsWith("No Pads")))) continue;
    // What else the same clause does is counted into its sum: a card drawn, the bar emptied, so much Block for each of them besides.
    const n = Number(m[2]), says = (c!.text.match(/\d*\.?\d+/g) ?? []).map(Number).filter((k) => k > 0), each = [1, n, ...says.map((k) => n / k)];
    const besides = new Set([0, 1, ...says.flatMap((k) => each.map((j) => k * j)), n]), blocks = d.evs.flatMap((x) => (x.at === "own" && x.e.e === "block" && x.e.delta > 0 ? [x.e.delta] : []));
    // One that lies in the line for nothing takes none of the points it is told to have.
    const lies = encOf(d.to) === null ? undefined : mechOf(engine.observe(d.to))?.line.cards.filter((x) => x.uid === uid), own0 = lies?.some((x) => x.points === 0) === true;
    // Of a card that goes off several times, one of them for nothing, the others' lie there.
    const lie = sum((lies ?? []).map((x) => x.points)) - sum(points);
    // Points are told as often as the place counts them, and where its clause gives Block besides, by what lies in the line (`hand/points`).
    const times = mechOf(o)?.line.brings[String(uid)]?.times ?? 1;
    // "Put a spin in your line and add 3 to the line for each (5 now)": there are five of them.
    const adds = /\bput .+ and (?:add |\+)([\d.]+) to the line for each/i.exec(c!.text), over = (by: number): number => (sums[0] ?? 0) - (n * Number(adds![1])) / by;
    // A Scry looks at as many as there are to draw.
    const pile = encOf(before)!.piles, looks = /\bScry\b/i.test(m[1]!) && pile.window.length + pile.unseen.length < n;
    const gives = looks || / again /.test(m[1]!) || (goes > 1 && (lie === n || (adds === null && /\bput .+ in your line for each/i.test(m[1]!) && sum((lies ?? []).flatMap((x) => Object.values(x.put))) >= n))) || (adds !== null ? [1, times].some((by) => over(by) >= 0 && over(by) <= 2 * n) : n === 0 ? sums.length === 0 || besides.has(sums[0]!) || own0 : sums.some((x) => besides.has(x - n)) || (points.length > 1 && sum(points) >= n) || [...points.map((x) => x * times), ...blocks, sum(blocks)].some((x) => x >= n) || (times > 1 && (sums.includes(n / times) || /Block for each too/.test(c!.text))));
    if (!gives) out("card/now", `${c!.name}: "${m[0]!.trim()}", and it gave ${sums.join() || "nothing"}, for ${points.join() || "no"} points`);
  }
}

/** What a card says it takes and gives as it is played, against all that then came: never a price too low, and what it gives to the figure. */
function doesAll({ s, o, out }: Look, uid: number, d: Did): void {
  const says = saysOf(o, uid), was = encOf(s)!, is = encOf(d.to);
  // One that lands the line itself has the landing's own numbers, which the ends of the turn say.
  if (says === null || line(d, LINE_EV.landed).length > 0 || is === null) return;
  const hers = d.evs.flatMap((x) => (x.at === "own" ? [x.e] : []));
  // Under No Pads the Style says what becomes of a card's Block.
  const pads = o.screen.view === "encounter" && o.screen.habits.some((h) => h.name.startsWith("No Pads"));
  const lost = sum(hers.flatMap((e) => (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause !== "damage" ? [-e.delta] : e.e === "hit" && e.target.unit === "player" ? [e.amount - (e.taken ?? 0)] : [])));
  const block = sum(hers.flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : [])));
  const drawn = hers.filter((e) => e.e === "cardMoved" && (e.from === "unseen" || e.from === "window") && e.to === "hand").length;
  // A Style says what it does from then on, and not what is set off as she puts it up.
  const style = /^Style\b/.test(says.text);
  const tell = (of: string, then: number | null, came: number): void => out(`card/${of}`, `${says.name} says ${then} ${of}, and it was ${came} (${says.text})`);
  if (says.health !== null && lost > says.health) tell("health", says.health, lost);
  if (says.coin !== null && s.run.gold - d.to.run.gold > says.coin) tell("coin", says.coin, s.run.gold - d.to.run.gold);
  // What it asks her comes after, and a price she can't pay in full brings what it buys no more than so far.
  // "(? now)": it goes by a move of theirs that is hidden.
  if (is.pending === null && !style && !pads && !Number.isNaN(says.block) && block !== says.block) tell("block", says.block, block);
  if (is.pending === null && !style && drawn !== says.draw) tell("draw", says.draw, drawn);
  const h = o.screen.view === "encounter" ? o.screen.hand.find((c) => (c.uid as number) === uid) : undefined, energy = is.player.energy - was.player.energy + Number(h?.cost ?? 0);
  // Short of energy she pays the rest in health; and spending all of it is a cost, not a gift.
  if (is.pending === null && !style && h?.health === undefined && !/all your energy/.test(says.text) && energy !== says.energy) tell("energy", says.energy, energy);
}

/** All a card of the hand says of itself, against what then came of playing it. */
export function cardSays(l: Look, uid: number, d: Did = does(l.g, l.s, legalActions(l.g, l.s).find((x) => x.action.t === "play" && (x.action.card as number) === uid)!.key)): void {
  givesNow(l, uid, d);
  doesAll(l, uid, d);
  // Under No Pads the Style says what becomes of a card's Block; and what a card has for health she loses comes with a price paid in health.
  const pads = l.o.screen.view === "encounter" && l.o.screen.habits.some((h) => h.name.startsWith("No Pads"));
  for (const c of named(l.s, uid, l.o)) if (c.says !== null && c.says !== c.brings && !(pads && /Block/.test(c.text)) && !/for each health you lose/.test(c.text)) l.out("hand/points", `${c.card} says ${c.says} and brings ${c.brings} (${c.text}${c.note === undefined ? "" : ` | ${c.note}`})`);
}

/** A card held: every number of the page with it, and every number of the page once it is played. */
export function cardHolds(l: Look, key: string, answer: (n: number) => number): void {
  const then = played(l.s, key), d = does(l.g, l.s, key), to = answered(l.g, d.to, answer);
  const name = l.o.endTurnNames?.[key as never] ?? key;
  const comes = numbersOf(engine.observe(to));
  if (comes === null) return;
  const card = legalAction(l.g, l.s, key);
  if (card?.action.t === "play") cardSays(l, card.action.card as number, d);
  if (then === null) return;
  // The page writes a cost on the cards that are in her hand, and which she then draws nobody can say.
  const stay = Object.keys(then.costs).filter((uid) => comes.costs[uid] !== undefined && l.o.screen.view === "encounter" && l.o.screen.hand.some((h) => String(h.uid) === uid));
  // The kinds that shine for it have their four or lead a ride once it is played, or have landed with it.
  const landed = new Set(line(d, LINE_EV.ultimate).map((y) => KINDS[y.n])), is = mechOf(engine.observe(to))?.line;
  // (A card that asks something lands it once it has its answer.)
  if ((encOf(d.to)?.pending ?? null) === null) for (const k of then.leaps) if (!landed.has(k) && is?.stars.includes(k) !== true && is?.lead !== k) l.out("held/leaps", `${name}: ${k} is said to come to its four, and the bar is ${JSON.stringify(is?.bar)}`);
  const { leaps, keeps, ...numbers } = then;
  // A trick lights up for going back on her draw pile only where a landing would not put it there without this card.
  const sooner = new Set(Object.values(numbersOf(l.o)?.ends ?? {}).flatMap((e) => (typeof e === "object" ? Object.keys(e.back) : [])));
  const lit = (all: typeof comes.ends) => Object.fromEntries(Object.entries(all).map(([k, e]) => [k, typeof e !== "object" ? e : { ...e, back: Object.fromEntries(Object.entries(e.back).filter(([uid]) => !sooner.has(uid))) }]));
  const of = (all: typeof comes.costs) => Object.fromEntries(stay.map((uid) => [uid, all[uid]]));
  for (const x of told({ ...numbers, keeps: keeps(), ends: lit(then.ends), costs: of(then.costs) }, { ...comes, ends: lit(comes.ends), costs: of(comes.costs), keeps: ridden(engine.observe(to))?.total ?? null })) l.out(`held${x.at}`, `${name}: shown as ${JSON.stringify(x.then)}, and it is ${JSON.stringify(x.comes)}`);
}

export function lookAt(g: Game, s: GameState, out: Out): Look | null {
  const o = engine.observe(s) as SkateObs, mech = mechOf(o);
  return mech === null || o.turn === null ? null : { g, s, o, line: mech.line, mech, out };
}
