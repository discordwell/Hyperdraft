// Pelagic's cue table (beats.tsx), laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts)
// over real steps of the client's engine from the scripted frames: what a card throws sets out before it lands; at a
// turn's end her strikes go in one after another, each on the kin or the hunter the engine says, in its order; each strike
// of the hunt's runs down its own lane before whoever stands in it takes it; whoever goes is seen to go and whoever comes
// to come; and a long chain is counted after its first links, and ends on the true board. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/beats.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat, Block, FrameRecord } from "../../../../packages/shell/src/game.ts";
import { MOMENT_TAG } from "../../../../packages/shell/src/page.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { FULL_LINKS, LANDS_MS, cues } from "../beats.tsx";
import { HEAVY } from "../blow.ts";
import { engine } from "../engine.tsx";
import { frames, proposedKey } from "../facts.tsx";
import { isHunter } from "../foes.ts";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { FIG, ZONE, mechOf } from "../shape.tsx";
import { toldBy } from "../told.ts";
import { COMES, readDoing } from "../works.ts";
import { busyTurn, holding } from "./held.ts";

type Step = { readonly key: string; readonly before: PgObs; readonly after: PgObs; readonly laid: readonly Laid<Shape>[]; readonly state: PgState };

const all = frames.scripted();
const frame = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};

/** One step by key, its replay laid out at light motion, at Normal, as the page plays it. */
function stepLaid(s: PgState, key: string): Step {
  const before = engine.observe(s);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const laid = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
  return { key, before, after, laid, state: r.state };
}

/** A fight played on by a plain policy (her stones' colours, a scry's first answer, a play with no foe, then one at a foe, an ink where nothing else can be played, then her fish where the fall proposes, then END TURN), while it lasts. */
function fightSteps(s0: PgState, n: number): Step[] {
  const out: Step[] = [];
  let s = s0;
  for (let i = 0; i < n && s.inner.screen.screen === "encounter"; i++) {
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const pack = (t: string) => legal.filter((l) => l.action.t === "pack" && l.action.action.t === t);
    const plays = pack("play");
    const mech = (what: string) => legal.find((l) => l.key.startsWith(`mech:fall:${what}`))?.key;
    const key = mech("stones") ?? pack("scryPlace")[0]?.key ?? plays.find((l) => !/:e\d+$/.test(l.key))?.key ?? plays[0]?.key ?? mech("ink") ?? mech("act") ?? proposedKey(o) ?? o.turn?.end.key ?? null;
    if (key === null) break;
    const st = stepLaid(s, key);
    out.push(st);
    s = st.state;
  }
  return out;
}

/** Every beat of a replay with the place of its cue, in the order laid. */
const beats = (laid: readonly Laid<Shape>[]): { readonly i: number; readonly b: Beat }[] => laid.flatMap((c, i) => c.beats.map((b) => ({ i, b })));
const momentKey = (f: FrameRecord): string => f.tags.find((t) => t.startsWith(`${MOMENT_TAG}:`))!.slice(MOMENT_TAG.length + 1);
const eventsOf = (st: Step) => st.laid.flatMap((c) => (c.cue.t === "event" ? [c.cue.event] : []));

/** The fights the walks play: the first turn of every case the frames hold, and the turn's end with followers striking. */
const walks: Step[] = all.filter((f) => /^encounter-[a-z0-9_]+$/.test(f.id)).flatMap((f) => fightSteps(f.save as PgState, 60));

/** What a card of hers that hurts brings of the stage's, and when: it sets out, and it is there. */
const thrown = (st: Step) => st.laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && (b.move === "works" || b.move === "meets") ? [{ at: c.at, b, cue: c.cue }] : [])));

describe("a card that hurts", () => {
  it("sets out before it is there, and is there as what it takes is taken, over every walked fight", () => {
    let there = 0;
    for (const st of walks.filter((x) => x.key.startsWith("play:"))) {
      const seen = thrown(st);
      const out = new Map<string, number>();
      for (const { at, b } of seen) {
        if (b.move === "works") for (const who of readDoing(b.to).to) out.set(who, at);
        else {
          const { how } = readDoing(b.to);
          there++;
          expect(at - out.get(b.who)!, `${st.key}: ${b.who}`).toBeGreaterThanOrEqual(COMES[how] - 1);
        }
      }
      // Whoever a card's own blow takes health of is met by it on the very cue the health goes.
      const hits = st.laid.filter((c) => c.cue.t === "event" && c.cue.event.e === "hit" && c.beats.some((b) => b.beat === "own" && b.move === "meets"));
      for (const c of hits) if (c.cue.t === "event" && c.cue.event.e === "hit") expect(c.beats.some((b) => b.beat === "own" && b.move === "meets" && b.who === FIG.foe((c.cue as { event: { target: { uid: number } } }).event.target.uid)), st.key).toBe(true);
    }
    expect(there).toBeGreaterThan(0);
  });

  it("is there soon: nobody waits half a second for it", () => {
    const f = frame("encounter-boss_1-blow-light");
    const seen = thrown(stepLaid(f.save as PgState, momentKey(f)));
    expect(seen.find((x) => x.b.move === "meets")!.at - seen[0]!.at).toBeLessThan(500);
  });
});

type Own = Extract<Beat, { readonly beat: "own" }>;
const own = (st: Step): { readonly i: number; readonly b: Own }[] => beats(st.laid).flatMap((x) => (x.b.beat === "own" ? [{ i: x.i, b: x.b }] : []));

describe("a turn's end", () => {
  const ends = walks.filter((st) => st.key.startsWith("endTurn:"));

  it("sends her strikes in one after another in the engine's order, each on the foe it says and for what it says", () => {
    let strikes = 0;
    let after = 0;
    for (const st of ends) {
      const ev = st.laid.flatMap((c) => (c.cue.t === "event" && c.cue.within.at(-1)?.block === "endTurn" ? [c.cue.event] : []));
      // Each blow on a kin, and each strike on the hunter, in the order they were told.
      const met = ev.flatMap((e) => (e.e === "mech" && (e.ev === "strike" || e.ev === "blow") && e.about?.block !== undefined && e.about.foe !== undefined ? [`${FIG.follower(e.about.block)} on ${FIG.foe(e.about.foe as number)} ${e.n}`] : []));
      const moves = own(st);
      const lunges = moves.filter((x) => x.b.move === "lunge" || x.b.move === "spent");
      const hunter = st.before.screen.view === "encounter" ? st.before.screen.enemies.filter(isHunter).map((e) => FIG.foe(e.uid as number)) : [];
      // One of which nothing lands comes in and ends in one beat.
      const lands = moves.filter((x) => x.b.move === "spent" || (x.b.move === "land" && x.b.who.startsWith("f") && ((x.b.n ?? 0) > 0 || hunter.includes(x.b.to!))));
      expect(lands.map((x) => `${x.b.who} on ${x.b.to} ${x.b.n}`), st.key).toEqual(met);
      strikes += lunges.length;
      // Each on the hunter is heard once, as it lands, and higher than the one before it.
      const heard = beats(st.laid).flatMap(({ i, b }) => (b.beat === "sound" && /^strike\.(light|mid|heavy)$/.test(b.sound) ? [{ at: st.laid[i]!.at, rate: b.rate ?? 1 }] : []));
      expect(heard.map((x) => x.at), `${st.key}: heard as it lands`).toEqual(lands.filter((x) => x.b.n! > 0 && hunter.includes(x.b.to!)).map((x) => st.laid[x.i]!.at));
      heard.slice(1).forEach((x, i) => expect(x.rate, st.key).toBeGreaterThan(heard[i]!.rate));
      lunges.forEach((x, i) => {
        const next = lunges[i + 1];
        const mine = lands.filter((y) => y === x || (y.i > x.i && y !== next && (next === undefined || y.i <= next.i)));
        for (const y of mine) {
          expect(y.b.who, `${st.key}: who goes in is who lands`).toBe(x.b.who);
          if (y !== x) expect(st.laid[y.i]!.at, `${st.key}: it has come in as it lands`).toBeGreaterThanOrEqual(st.laid[x.i]!.at + st.laid[x.i]!.dur);
        }
        if (next === undefined) return;
        after++;
        // A row of them is a roll: the next draws back while the one before it is still felt, and lands after it.
        for (const y of mine) expect(st.laid[next.i]!.at, `${st.key}: the next sets out no sooner than it lands`).toBeGreaterThanOrEqual(st.laid[y.i]!.at);
      });
      // The hunter's life falls as each lands, and not before.
      const hp = (i: number, foe: string) => st.laid[i]?.view.encounter?.enemies.find((e) => FIG.foe(e.uid as number) === foe)?.hp;
      for (const y of lands.filter((x) => x.b.n! > 0)) {
        const [was, now] = [hp(y.i - 1, y.b.to!), hp(y.i, y.b.to!)];
        if (was !== undefined && now !== undefined) expect(now, `${st.key}: ${y.b.to}'s life falls as it lands`).toBeLessThan(was);
      }
    }
    expect(strikes).toBeGreaterThan(20);
    expect(after).toBeGreaterThan(5);
  });

  it("has whoever of the hunt's struck go home as it has done, whatever it did before", () => {
    let struck = 0;
    for (const st of ends) {
      const moves = own(st);
      for (const who of new Set(moves.flatMap((x) => (x.b.move === "wind" ? [x.b.who] : [])))) {
        struck++;
        const last = moves.findLast((x) => x.b.move === "wind" && x.b.who === who)!;
        expect(moves.some((x) => x.b.move === "home" && x.b.who === who && x.i > last.i), `${st.key}: ${who} goes home`).toBe(true);
      }
    }
    expect(struck).toBeGreaterThan(20);
  });

  it("runs each strike of the hunt's down its own lane before whoever stands in it takes it, and lands nothing a guard or the ink stopped on Maren", () => {
    let guards = 0;
    let reached = 0;
    for (const st of ends) {
      const moves = own(st);
      for (const c of st.laid) {
        if (c.cue.t !== "event") continue;
        const e = c.cue.event;
        const mine = c.beats.flatMap((b) => (b.beat === "own" ? [b] : []));
        if (e.e === "mech" && e.ev === "guard" && e.about?.block !== undefined) {
          expect(mine).toContainEqual(expect.objectContaining({ move: "struck", who: FIG.follower(e.about.block), to: FIG.foe(e.about.foe as number), n: e.n }));
          guards++;
        }
        if (e.e === "hit" && e.target.unit === "player") {
          const past = e.amount - (e.taken ?? 0) - e.absorbed;
          expect(mine.filter((b) => b.move === "struck").map((b) => b.n), st.key).toEqual(past > 0 ? [past] : []);
          if (past > 0) reached++;
        }
      }
      for (const x of moves.filter((q) => q.b.move === "struck")) expect(moves.some((q) => q.i < x.i && q.b.move === "wind" && q.b.who === x.b.to), `${st.key}: ${x.b.to} drew back first`).toBe(true);
      // One that strikes twice draws back twice, each time for the lane its blow then comes down.
      const refs = eventsOf(st).flatMap((e) => (e.e === "mech" && (e.ev === "guard" || e.ev === "bitten" || e.ev === "reaches" || e.ev === "missed" || e.ev === "blood" || e.ev === "circles") ? [String((e.about?.own as { strike: { ref: unknown } }).strike.ref)] : []));
      expect(moves.filter((q) => q.b.move === "wind" && q.b.to !== undefined).map((q) => q.b.to), st.key).toEqual(refs.filter((x, i) => refs.indexOf(x) === i));
    }
    expect(guards + reached).toBeGreaterThan(20);
  });

  // Regression (2026-12-23): 2 and 8 on a guard were one sound, the same take at the same pitch and strength. Its event says no more than the guard had to lose.
  it("tells a blow on a guard by how hard the strike is, and no two of a turn after one another the same", () => {
    let heavy = 0;
    for (const st of ends) {
      const met = new Set<string>();
      const heard = st.laid.flatMap((c) => {
        if (c.cue.t !== "event" || c.cue.event.e !== "mech" || c.cue.event.ev !== "guard") return [];
        const { ref, n } = (c.cue.event.about?.own as { strike: { ref: unknown; n: number } }).strike;
        // Whoever stands behind the first gets what is left of it.
        const first = !met.has(String(ref));
        met.add(String(ref));
        return c.beats.flatMap((b) => (b.beat === "sound" ? [{ n, first, b }] : []));
      });
      for (const [i, { n, first, b }] of heard.entries()) {
        expect(b.instead).toBe(true);
        if (first) expect(b.sound, `${st.key}: ${n}`).toBe(n >= HEAVY ? "guard.heavy" : "guard.holds");
        if (first && n >= HEAVY) heavy++;
        if (i > 0) expect([b.sound, b.rate, b.gain], st.key).not.toEqual([heard[i - 1]!.b.sound, heard[i - 1]!.b.rate, heard[i - 1]!.b.gain]);
      }
    }
    expect(heavy).toBeGreaterThan(0);
  });

  // Regression (the film of 2026-12-23, "a guard that holds looks wounded"): one that lived through it had the star and the pink
  // number of one that did not, and its plate said what it had lost only with what was told next, half a second later.
  it("tells of a guard that lives what it stopped and of one that dies what it lost, and has it on its plate as the blow lands", () => {
    let [stood, sank] = [0, 0];
    for (const st of ends) {
      const met = st.laid.flatMap((c, i) => (c.cue.t === "event" && c.cue.event.e === "mech" && c.cue.event.ev === "guard" ? [{ i, e: c.cue.event, struck: c.beats.find((b) => b.beat === "own" && b.move === "struck") }] : []));
      for (const { i, e, struck } of met) {
        const id = e.about!.block as number;
        const { left } = (e.about!.own as { strike: { left: number } }).strike;
        // By this strike: before anybody draws back again, and in its hunter's act. A Sting may sink it as her turn starts.
        const next = st.laid.findIndex((c, j) => j > i && c.cue.t !== "event" || j > i && c.beats.some((b) => b.beat === "own" && b.move === "wind"));
        const dies = st.laid.slice(i, next < 0 ? undefined : next + 1).some((c) => c.cue.t === "event" && c.cue.event.e === "mech" && (c.cue.event.ev === "sink" || c.cue.event.ev === "swallowed") && c.cue.event.about?.block === id);
        if (dies) sank++;
        else stood++;
        expect(struck, `${st.key}: ${id}`).toMatchObject({ n: e.n, ...(dies ? {} : { held: left }) });
        if (dies) expect(struck).not.toHaveProperty("held");
        const now = toldBy(e.about)!.stand.followers[id]!;
        expect(now.damage + (now.holes ?? 0), `${st.key}: ${id}`).toBeGreaterThanOrEqual(e.n);
      }
    }
    expect(stood, "guards that stood").toBeGreaterThan(0);
    expect(sank, "guards that sank").toBeGreaterThan(0);
  });

  it("raises the health of one that feeds on hers as it has each of them down, and not before", () => {
    let fed = 0;
    for (const st of ends) {
      const moves = own(st);
      const hp = (i: number, foe: string) => st.laid[i]?.view.encounter?.enemies.find((e) => FIG.foe(e.uid as number) === foe)?.hp;
      const [goes, eats] = [moves.filter((x) => x.b.move === "fed"), moves.filter((x) => x.b.move === "feeds")];
      expect(goes.length, st.key).toBe(eats.length);
      eats.forEach((x, i) => {
        fed++;
        expect(goes[i]!.i).toBeLessThan(x.i);
        expect(hp(x.i, x.b.who)! - hp(x.i - 1, x.b.who)!, st.key).toBe(x.b.n);
      });
    }
    expect(fed).toBeGreaterThan(2);
  });

  it("shows whoever goes to go, and what each eats, over every walked fight", () => {
    const faults: string[] = [];
    let gone = 0;
    let eaten = 0;
    for (const st of walks) {
      if (st.after.screen.view !== "encounter" || st.before.screen.view !== "encounter") continue;
      const b = beats(st.laid).map((x) => x.b);
      const fol = (o: PgObs) => new Set((mechOf(o)?.fall.followers ?? []).map((f) => FIG.follower(f.id)));
      const foes = (o: PgObs) => new Set(o.screen.view === "encounter" ? o.screen.enemies.map((e) => FIG.foe(e.uid as number)) : []);
      for (const [was, now] of [[fol(st.before), fol(st.after)], [foes(st.before), foes(st.after)]] as const) for (const id of was) if (!now.has(id)) {
        gone++;
        if (!b.some((x) => (x.beat === "defeat" && x.who === id) || (x.beat === "own" && ["die", "fell", "leave", "into", "swallow", "mouth", "meal", "fed"].includes(x.move) && x.who === id))) faults.push(`${st.key}: ${id} goes and is not seen to`);
      }
      const ate = eventsOf(st).reduce((n, e) => n + (e.e === "mech" && (e.ev === "eat" || e.ev === "gulp" || e.ev === "hunt-eats") ? e.n : 0), 0);
      expect(own(st).filter((x) => x.b.move === "eat").reduce((n, x) => n + (x.b.n ?? 0), 0), st.key).toBe(ate);
      eaten += ate;
    }
    for (const st of walks) {
      const joins = eventsOf(st).flatMap((e) => (e.e === "mech" && e.ev === "join" ? [FIG.follower(e.about!.block!)] : []));
      // One that has grown up is there already, and is seen to grow.
      expect(own(st).filter((x) => x.b.move === "join" || x.b.move === "grown").map((x) => x.b.who), st.key).toEqual(joins);
    }
    expect(gone).toBeGreaterThan(5);
    expect(eaten).toBeGreaterThan(5);
    expect(faults).toEqual([]);
  });
});

describe("a card played", () => {
  it("leaves the hand as it is let go, and is seen once: a follower stands in the water at once, and what a trick brings, any other card makes one flight, a source's to its place over the cup", () => {
    // Regression (the lead's film, 2026-12-23): Maren moved first, so a follower let go in the water stood there as a fish
    // while its card was back in its place in the hand, and the card then flew up a second time.
    const kinds = new Set<string>();
    for (const st of walks.filter((x) => /^play:\d+/.test(x.key) && x.before.screen.view === "encounter")) {
      const uid = Number(/^play:(\d+)/.exec(st.key)![1]);
      const { kind } = mechOf(st.before)!.fall.hand.find((x) => x.card === uid)!;
      const moves = st.laid.flatMap((c) => (c.cue.t === "event" && c.cue.event.e === "cardMoved" && (c.cue.event.card as number) === uid ? [{ at: c.at, ...c.cue.event }] : []));
      expect(moves[0], `${st.key} leaves the hand`).toMatchObject({ at: st.laid[0]!.at, from: "hand" });
      // What it brings bursts out of it, and the card goes nowhere more; nor does a trick that wins the fight.
      const to = moves.at(-1)!.to;
      const brings = own(st).some((x) => x.i === 0 && x.b.move === "join");
      const flights = beats(st.laid).flatMap(({ i, b }) => (b.beat === "card" && b.uid === uid && b.to !== ZONE.floor ? [{ at: st.laid[i]!.at, from: b.from }] : b.beat === "own" && b.move === "lays" && b.to?.startsWith(`${uid}|`) === true ? [{ at: st.laid[i]!.at, from: b.to.split("|")[1] }] : []));
      expect(flights, `${st.key}, a ${kind}`).toEqual(to === "resolving" || kind === "follower" || brings ? [] : [{ at: st.laid[0]!.at, from: ZONE.hand }]);
      // It is there soon (ADDENDUM 149, point 4): a card flies as long as Maren's pose beside it, and that was 0.5 s.
      for (const c of st.laid) if (c.beats.some((b) => b.beat === "pose")) expect(c.dur, st.key).toBe(LANDS_MS);
      kinds.add(String(kind));
    }
    expect([...kinds]).toEqual(expect.arrayContaining(["follower", "source", "trick"]));
  });
});

describe("a long chain", () => {
  const hit = (n: number, id: number) => {
    const own = { who: { e: 1 }, cause: { by: "follower", key: "king_crab", id } };
    return [
      { e: "hit", source: { src: "module", module: "fall" }, attacker: null, target: { unit: "enemy", uid: 1 }, amount: n, attack: false, absorbed: 0 },
      { e: "mech", by: "fall", ev: "hit", n, about: { foe: 1, own } },
    ];
  };
  it("plays its first links in full and counts the rest, a moment for each, and says every number there is", () => {
    const st = walks.find((x) => x.key.startsWith("endTurn:"))!;
    const links = 14;
    const block = { block: "endTurn", label: "", children: Array.from({ length: links }, (_, i) => hit(i + 1, i % 2)).flat() } as unknown as Block<GameEvent>;
    const at = { view: st.laid[0]!.view, obs: st.after, before: st.before, level: "light" as const };
    const beats = block.children.flatMap((event) => cues.beats({ t: "event", event: event as GameEvent, within: [block] }, at)).flatMap((b) => (b.beat === "own" ? [b] : []));
    expect(beats.map((b) => b.move)).toEqual([...Array<string>(FULL_LINKS).fill("bolt"), ...Array<string>(links - FULL_LINKS).fill("tick")]);
    expect(beats.slice(FULL_LINKS).map((b) => b.ms)).toEqual(Array<number>(links - FULL_LINKS).fill(90));
    expect(beats.reduce((n, b) => n + (b.n ?? 0), 0)).toBe((links * (links + 1)) / 2);
  });
});

// Filmed, 2026-12-23: the cards of a look nobody is asked about were laid on the spent pile, and the one taken flew to the hand and was not seen there until her next turn.
describe("a look nobody is asked about (a practised Whisk eats as the turn ends)", () => {
  it("holds while its cards stand in the water, and none of them is laid on the spent pile or flies by itself", () => {
    const { s: held, uid } = holding(busyTurn(engine), "goatfish", 1);
    // He looks as he joins, too, and that one she is asked about.
    const joined = stepLaid(held, `play:${uid}`);
    const played = stepLaid(joined.state, engine.legal(joined.after).find((l) => l.key.startsWith("scryPlace:"))!.key).state;
    const inner = structuredClone(played.inner) as unknown as { run: { relics: string[] }; screen: { enc: { piles: { hand: { uid: number }[]; unseen: number[]; discard: number[] }; mech: { fall: { fall: number; followers: { id: number; card: number; isNew: boolean }[] } } } } };
    // No keepsake of the run's sets him to eat a second time (the Gizzard Stone: he Gulps, and looks again).
    inner.run.relics = [];
    const { piles, mech: { fall } } = inner.screen.enc;
    fall.fall = 9;
    // Two cards for him to look at and three more to draw, however far down the deck the fight has come.
    piles.unseen.push(...piles.discard.splice(0), ...piles.hand.splice(3).map((c) => c.uid));
    // He has been out there since the turn before, so he may eat.
    const whisk = fall.followers.find((f) => f.card === uid)!;
    whisk.isNew = false;
    const told = stepLaid({ ...played, inner: inner as unknown as PgState["inner"] }, `order:${whisk.id}:e`);
    const st = stepLaid(told.state, told.after.turn!.end.key);
    const is = (c: Laid<Shape>, from: string, to: string): boolean => c.cue.t === "event" && c.cue.event.e === "cardMoved" && c.cue.event.from === from && c.cue.event.to === to;
    const shown = st.laid.filter((c) => is(c, "unseen", "discard"));
    expect(shown).toHaveLength(2);
    const took = st.laid.find((c) => is(c, "discard", "hand"))!;
    const uids = shown.map((c) => (c.cue as { event: { card: number } }).event.card);
    expect(st.laid.flatMap((c) => c.beats).filter((b) => b.beat === "card" && uids.includes(b.uid as number))).toEqual([]);
    // They come in 250 ms, and the taken one goes only after that.
    expect(took.at - shown[1]!.at).toBeGreaterThan(500);
    const up = st.laid.map((c) => c.view.turned).filter((t) => t?.up === true && t.took === undefined);
    expect(up[0]?.uids).toEqual(uids);
  });
});
