// Whom a landing fells, and why, as the bars say it (costs.ts `leftsOf`, land.tsx `Scrape`): each landing of every fight is
// asked of the page and then done by the engine, over turns nobody chose with parts and cards nobody chose, and every foe is
// looked at after it. Regression (2026-12-24, somebody who added up nineteen turns from the page): of three Pressed Men each
// bar was marked as fallen at once, and a line of 32 felled a Crawler of 36 with nothing at him to say why.
// Regression (2026-12-25, eight pictures of the Two Brothers read by somebody new): with LAND held on the left one, both of the
// Bailiffs the rest of it fells stood unmarked beside him, and he was landed on for half of what it does. The marks came one
// after another: all of them stand there from the first frame, each number on its own man (sum.tsx `willHit`).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { rowOf } from "../../mechanics/line/spots.ts";
import { KINDS } from "../../mechanics/types.ts";
import { edit, endTurn, fightOf } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, unhurt } from "../../test/helpers/spots.ts";
import { leftsOf } from "../costs.ts";
import client from "../index.tsx";
import { Scrape } from "../land.tsx";
import { PHONE_UNIT } from "../phone/fight.tsx";
import { thingGlyph } from "../place-marks.ts";
import type { LineTurn, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { WillHit, willHit } from "../sum.tsx";
import { encounterOf, layoutFor } from "../table.tsx";
import { turnIn, turnOf } from "../turn.tsx";
import { blessingOfGod, owing } from "./pack.tsx";

const PARTS = Object.keys(game.content.relics), HP = 60, PLAYS_ON = 0.72;

/** What became of each foe, read off the step's log with no help of the page's: what took him out, and the health he got back. */
type Became = { out: "blow" | "place" | "debt" | null; /** The place had a hand in it. */ place: boolean; hit: "blow" | "place" | null; healed: number; up: boolean; /** He went home by his own move. */ home: boolean };
function became(log: readonly LogEntry[]): { readonly of: (uid: number) => Became; readonly order: readonly number[] } {
  const all = new Map<number, Became>(), order: number[] = [], of = (uid: number): Became => all.get(uid) ?? (all.set(uid, { out: null, place: false, hit: null, healed: 0, up: false, home: false }), all.get(uid)!);
  let theirs = false, over = false, paid = -1, says = false;
  const visit = (x: LogEntry): void => {
    if ("block" in x) {
      if (x.block === "enemyTurn") theirs = true;
      if (x.block === "enemyAct") says = false;
      x.children.forEach(visit);
      if (x.block === "enemyTurn") over = true;
    } else if (x.e === "mech") {
      if (x.ev === "letGo") paid = Number(x.about?.foe ?? -1);
      if (x.ev === "spotMoved" || x.ev === "spotDone") says = true;
      if (x.ev === "fired" || x.ev === "landed") says = false;
    } else if (x.e === "hit" && x.target.unit === "enemy") {
      const uid = x.target.uid as number;
      if (x.attack && !theirs && !order.includes(uid)) order.push(uid);
      if (x.amount > x.absorbed) of(uid).hit = !x.attack && says ? "place" : "blow";
      if (of(uid).hit === "place") of(uid).place = true;
    } else if (x.e === "hp" && x.unit.unit === "enemy" && x.delta > 0) of(x.unit.uid as number).healed += x.delta;
    else if (x.e === "defeated") {
      const his = of(x.enemy as number);
      if (x.how !== "fled") his.out = his.hit ?? "blow";
      else if (paid === (x.enemy as number)) his.out = "debt";
      else if (theirs && !over) his.home = true;
      else his.out = "place";
    } else if (x.e === "arrived" && all.get(x.enemy as number)?.out != null) Object.assign(of(x.enemy as number), { out: null, up: true });
  };
  log.forEach(visit);
  return { of, order };
}

const thingOf = (o: ReturnType<typeof observe>): string | null => rowOf(mechOf(o as never)?.line.spot.trick?.key ?? "")?.thing ?? null;
const them = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []).map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp }));
const SIGN = (out: Became["out"], thing: string | null): string => (out === "place" && thing !== null ? thingGlyph(thing) : out === "debt" ? "debt" : "falls");

const boxAt = (w: number, h: number, form: "desk" | "phone") => ((b) => { if (!b.ok) throw new Error(`${w}x${h} has no box`); return b.box; })(boxFor({ w, h }, form));
const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
const FORMS = [["desk", boxAt(1728, 934, "desk"), 1], ["phone", boxAt(844, 390, "phone"), PHONE_UNIT]] as const;
/** What is wrong with a landing pointed at as it is drawn: whoever the blow reaches has its number on him and its mark on his bar at once, and no number lies on another or on another man. */
function drawnWrong(o: ReturnType<typeof observe>, turn: LineTurn, foes: ReturnType<typeof them>, thing: string | null): readonly string[] {
  return turn.ends.filter((e) => e.kind === "land").flatMap((e) => FORMS.flatMap(([form, box, u]) => {
    const l = layoutFor(box, encounterOf(o as never)!), hits = willHit(l, box.size.w, u, e), lefts = [...leftsOf(turn, null, e.key, foes, undefined, thing).values()], at = `${form}, ${e.key}`;
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(WillHit, { hits }), ...lefts.map((of, i) => createElement(Scrape, { key: i, of, wide: 100, high: 20, f: 18 }))));
    const lies = hits.flatMap((a, i) => [...hits.slice(i + 1).filter((b) => a.rect.x + a.rect.w > b.rect.x && b.rect.x + b.rect.w > a.rect.x).map((b) => `${a.says} on ${b.says}`), ...l.foes.filter((f) => f.uid !== a.uid && f.feet.x > a.rect.x && f.feet.x < a.rect.x + a.rect.w).map((f) => `${a.says} on foe ${f.uid}`)]);
    return [
      ...(String(hits.map((h) => [h.uid, h.n])) === String((e.over ?? []).filter((x) => x.n > 0).map((x) => [x.uid, x.n])) ? [] : [`${at}: not everybody it goes over has its number`]),
      ...(/animation|transition|visibility/.test(html) ? [`${at}: something of it comes later`] : []),
      ...lies.map((x) => `${at}: ${x}`),
    ];
  }));
}

/** What is wrong with the bars of every end she has, RIDE ON too: with the pointer on it, and at rest. */
function wrongOf(g: ReturnType<typeof gameForRun>, s: GameState, turn: LineTurn, thing: string | null): readonly string[] {
  const legal = legalActions(g, s), foes = them(s), rest = leftsOf(turn, null, null, foes, undefined, thing), out: string[] = [];
  // What nobody can know of a ride with a hidden move in it, its bars do not say.
  for (const e of turn.ends.filter((x) => x.kind !== "ride" || x.after !== null)) {
    const done = step(g, s, legal.find((l) => (l.key as string) === e.key)!.action);
    if (!done.ok) throw new Error(`${e.key} was refused`);
    const is = became(done.events), after = new Map(them(done.state).map((f) => [f.uid, f.hp])), page = leftsOf(turn, null, e.key, foes, undefined, thing), gone = foes.filter((f) => is.of(f.uid).out !== null);
    for (const f of foes) {
      const his = is.of(f.uid), bar = page.get(f.uid), at = `${e.key}, foe ${f.uid} with ${f.hp}`;
      if ((bar?.falls === true) !== (his.out !== null)) out.push(`${at}: the bar says ${bar?.falls === true ? "he falls" : "he stands"}, and ${his.out ?? "nothing"} takes him`);
      else if (bar?.falls === true && String(bar.signs) !== SIGN(his.out, thing)) out.push(`${at}: ${his.out} takes him, and his bar has ${bar.signs}`);
      else if (his.out === null && !his.up && !his.home && after.has(f.uid) && (bar?.leaves ?? f.hp) !== after.get(f.uid)! - his.healed) out.push(`${at}: the bar says ${bar?.leaves ?? "nothing"}, and he stands at ${after.get(f.uid)}, ${his.healed} of it healed`);
      if (bar !== undefined && !bar.falls && bar.up === null && bar.signs.length > 0 !== his.place) out.push(`${at}: the place ${his.place ? "hits" : "does not hit"} him, and his bar has ${bar.signs}`);
    }
    // At rest his bar speaks for the landing on him alone, and says how many go.
    const own = rest.get(e.foe ?? -1);
    if (own?.falls === true && own.signs.length !== (e.wins ? 1 : gone.length)) out.push(`at rest, foe ${e.foe}: ${own.signs.length} signs, and ${gone.length} go`);
    if (e.kind === "land" && String((e.over ?? []).map((x) => x.uid)) !== String(is.order.filter((uid) => e.over?.some((x) => x.uid === uid)))) out.push(`${e.key} goes over ${(e.over ?? []).map((x) => x.uid)}, and hits ${is.order}`);
    if (e.kind === "land" && is.order.length > 0 && e.over?.[0]?.uid !== is.order[0]) out.push(`${e.key} falls on ${is.order[0]} first, and the page has ${e.over?.[0]?.uid}`);
  }
  return out;
}

it("every bar says who falls by the landing pointed at, what takes him, and what is left of whoever stands, all at once: what then happens, in every fight, with her debts come for or not, and on every target", () => {
  const wrong: string[] = [], seen = { ends: 0, place: 0, runsOn: 0 };
  for (const [i, f] of FIGHT_KEYS.entries()) {
    const r = rand(104729 + i), pick = <T,>(xs: readonly T[]): T => xs[r.below(xs.length)]!, some = <T,>(n: number, xs: readonly T[]): T[] => Array.from({ length: n }, () => pick(xs));
    let s: GameState = fightOf(game, fight(f), [...STARTER, ...some(10, CARD_KEYS)], { seed: 1 + i, hp: HP, act: Number(f[1]) as 1 | 2 | 3 | 4, parts: some(1 + r.below(4), PARTS), difficulty: r.chance(0.5) ? "hard" : "regular", ...(r.chance(0.5) ? { debt: (d) => owing(d, some(1 + r.below(2), KINDS).map(blessingOfGod)) } : {}) });
    const g = gameForRun(game, s.run);
    for (let k = 0; k < 60 && s.screen.screen === "encounter"; k++) {
      const o = observe(g, s), turn = turnIn(g, s, o);
      if (turn !== null) {
        wrong.push(...[...wrongOf(g, s, turn, thingOf(o)), ...drawnWrong(o, turn, them(s), thingOf(o))].map((w) => `${f} turn ${s.screen.screen === "encounter" ? s.screen.enc.turn : 0} ${w}`));
        for (const e of turn.ends.filter((x) => x.kind !== "ride")) (seen.ends++, (seen.place += Number(e.took.some((t) => t.by === "place"))), (seen.runsOn += Number((e.over?.length ?? 0) > 1)));
      }
      const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
      const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(PLAYS_ON)) ? pick(go) : pick(stop)).action, { events: false });
      if (!x.ok) throw new Error("a legal action was refused");
      s = x.state;
      if (s.run.hp < HP / 2) (s = structuredClone(s)).run.hp = HP;
    }
  }
  expect(wrong).toEqual([]);
  expect(seen.ends).toBeGreaterThan(1000);
  expect(seen.place).toBeGreaterThan(40);
  expect(seen.runsOn).toBeGreaterThan(100);
}, 300_000);

describe("the two boards it was met on", () => {
  const signs = (s: GameState, asked: string | null): readonly (readonly [number, string])[] => {
    const o = observe(game, s);
    return [...leftsOf(turnOf(s), null, asked, them(s), undefined, thingOf(o))].map(([uid, l]) => [uid, l.falls ? l.signs.join(" ") : `${l.leaves}`]);
  };

  it("tells which two of the Pressed Men one landing fells: the last of the row, and round to the first", () => {
    const s = lineFor(edit(game, unhurt(spotFight("a1-sacks")), (es) => es.enc.enemies.forEach((e, i) => void Object.assign(e, { block: 0, hp: [18, 39, 18][i] }))), 41), [a, b, c] = them(s).map((f) => f.uid);
    expect(signs(s, `endTurn:land:${c}`)).toEqual([[a, "falls"], [b, "34"], [c, "falls"]]);
    expect(turnOf(s)!.ends.find((e) => e.foe === c)!.over).toEqual([{ uid: c, n: 41 }, { uid: a, n: 23 }, { uid: b, n: 5 }]);
    expect(signs(s, `endTurn:land:${a}`)).toEqual([[a, "falls"], [b, "16"]]);
    // At rest: his own with the first and with the Sergeant, two of them with the last.
    expect(signs(s, null)).toEqual([[a, "falls"], [b, "falls"], [c, "falls falls"]]);
  });

  it("has the hole at the Crawler who goes with it, and nothing of it where the landing leaves the hole open", () => {
    const s = lineFor(edit(game, unhurt(spotFight("a2-first-swarm")), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { block: 0, hp: 36, maxHp: 36 }))), 32), hole = thingGlyph("holes");
    for (const { uid } of them(s)) {
      expect(signs(s, `endTurn:land:${uid}`)).toEqual([[uid, hole]]);
      expect(them(endTurn(game, s, `land:${uid}`).state).some((f) => f.uid === uid)).toBe(false);
    }
    const past = lineFor(s, 32 + 36);
    expect(signs(past, `endTurn:land:${them(s)[0]!.uid}`)).toEqual([[them(s)[0]!.uid, "falls"], [them(s)[1]!.uid, hole]]);
  });
});
