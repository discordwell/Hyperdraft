// What the page shows before END TURN is what happens (KEPT.md, bugs 1, 2, 3, 5 and 6; 2026-12-10 to 12-25): every sign, what
// the door does and to how many, the health he loses, and what a thing winds up for, out of a burst cage too.

import { describe, expect, it } from "vitest";
import type { Action, CaseDef, EnemyState, EventBlock, GameState, IntentView, PlanActor } from "../../../packages/core/src/index.ts";
import { cloneState, foldEvents, forecastTurn, legalAction, legalActions, mechState, newRun, nextStops, observe, planOf, projectView, relicId, seed, statusTableOf, step } from "../../../packages/core/src/index.ts";
import type { Rand } from "../../../packages/sim/src/index.ts";
import { encounterState, rand, tier0Step } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CORNERED, trophyId } from "../content/keys.ts";
import { STATUSES } from "../content/statuses.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { signIn } from "../mechanics/cage/foes/forecast.ts";
import { FOES, keyOf } from "../mechanics/cage/foes/index.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { act, cageIn, edit, flat, read } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { foeFight, lineOf, plain, playIn, press, shown, viewOf } from "./helpers/foe-fight.ts";

/** Health for every turn of a fight: what would end him is shown whole, and ends him before all of it has landed. */
const HEALTH = 900;
/** Deals round and round from all of them, so that each comes before any comes again. */
function dealer<T>(all: readonly T[], r: Rand): (n: number) => T[] {
  let left: T[] = [];
  return (n) => Array.from({ length: n }, () => {
    if (left.length === 0) left = [...all];
    return left.splice(r.below(left.length), 1)[0]!;
  });
}

const signsIn = (events: readonly EventBlock[]): FoeSign[] => flat(events).flatMap((e) => signIn(e) ?? []);
const inFight = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
/** What each thing on the board is shown to do once he ends the turn so, as core reads it for the page (observe.ts `encounterView`). */
const signs = (s: GameState, payload: "press" | "hold" = "press"): readonly PlanActor[] => {
  if (inFight(s) === null) return [];
  const es = read(s, game);
  return planOf(es, forecastTurn(es, { payload })).actors.filter((a) => a.uid !== null && a.arrival === null);
};
const signOf = (s: GameState, uid: number): IntentView | null => signs(s).find((a) => a.uid === uid)?.intent ?? null;
const calls = (i: IntentView | null): boolean => i?.parts.some((p) => p.part === "mech" && p.ev === "call") === true;
/** What a sign says of a blow that is still to come: the next turn's, or the one's after it. */
const winds = (i: IntentView | null, ev: "winds" | "windsLong"): number | null => i?.parts.flatMap((p) => (p.part === "mech" && p.ev === ev ? [p.n] : []))[0] ?? null;
const hits = (i: IntentView | null): number => (i?.parts ?? []).reduce((sum, p) => sum + (p.part === "hit" ? p.hits * p.perHit : 0), 0);

/** What is on each thing: its marks that stay, and how often it got out, for which it hits harder. */
const marks = (s: GameState): Readonly<Record<string, number>> =>
  Object.fromEntries(inFight(s)!.enemies.flatMap((e) => [[`${e.uid} out`, cageIn(s, game).cornered[String(e.uid)] ?? 0], ...STATUSES.filter((d) => d.id !== CORNERED).map((d) => [`${e.uid} ${d.id}`, (e.statuses as Readonly<Record<string, number>>)[d.id] ?? 0])]));
/** What a fight has come to, from nothing to all of it, as a test player and the page's music read it. */
const comeTo = (s: GameState): number => ((es) => game.rules.mechanics.defining.progress!(es, mechState(es, game.rules.mechanics.defining)))(read(s, game));
const addsUp = (from: GameState, events: readonly EventBlock[], to: GameState): boolean => JSON.stringify(foldEvents(projectView(from), events, statusTableOf(game))) === JSON.stringify(projectView(to));

/** The blows of a step that a thing's own rule lands for another number than its sign names. 2026-12-22: the Grub cut for 5 under a sentence that said 2. */
function misread(events: readonly EventBlock[]): readonly string[] {
  const all = flat(events);
  return all.flatMap((e, i) => {
    const sign = signIn(e), hit = all[i + 1];
    if (sign?.n === undefined || hit?.e !== "hit" || hit.attack || hit.target.unit !== "player") return [];
    const says = sign.n * ("cards" in sign.on ? sign.on.cards.length : 1);
    return hit.amount === says ? [] : [`${sign.kind} says ${says}, and hits for ${hit.amount}`];
  });
}

/** The turn ended, held to what was shown before it: what is apart, and the fight after. */
function turnOf(s: GameState, payload: "press" | "hold"): { readonly apart: readonly string[]; readonly signs: readonly FoeSign[]; readonly next: GameState } {
  const f: FoeFight = { game, s, things: [], hand: [] };
  const before = shown(f, payload), actors = signs(s, payload), then = press(f, payload), { state: after, events } = act(s, `endTurn:${payload}`, game);
  // What a thing that hides means to do is shown to nobody.
  const hidden = actors.some((a) => a.unknown);
  // Nor is which card the end itself draws (Turnstile, as one runs in): how many there are is, and so what they cost him.
  const held = new Set(inFight(s)!.piles.hand.map((c) => c.uid as number));
  const asSeen = <T,>(k: string, x: T): unknown => (k === "signs" ? (x as unknown as readonly FoeSign[]).map((sign) => ("cards" in sign.on ? { ...sign, on: { cards: sign.on.cards.map((c) => (held.has(c) ? c : "drawn")) } } : sign)) : x);
  const apart: string[] = (hidden ? (["does", "heads"] as const) : (["signs", "does", "heads", "lost"] as const)).flatMap((k) => (JSON.stringify(asSeen(k, before[k])) === JSON.stringify(asSeen(k, then[k])) ? [] : [`${k} ${JSON.stringify(before[k])}, then ${JSON.stringify(then[k])}`]));
  // 2026-12-25: SCP-035, met later in a room that holds nobody for it, said it calls one more in, and nobody came.
  // What a burst lets out and stuns (Stampede) makes no move, as the page says, so it calls nobody.
  const stunned = flat(events).some((e) => e.e === "mech" && (e.ev === "crowd:tramples" || e.ev === "stunned")) ? cageIn(s, game).inCage : [];
  const called = actors.filter((a) => a.acts && calls(a.intent) && !stunned.includes(a.uid!)).length, came = flat(events).filter((e) => e.e === "mech" && e.ev === "arrived").length;
  if (inFight(after) !== null && came < called) apart.push(`${called} call one more in, and ${came} came`);
  if (!addsUp(s, events, after)) apart.push("its events do not add up to the state after it");
  apart.push(...misread(events));
  if (inFight(after) !== null) {
    // The plan's promises 23 and 25: neither what the fight has come to nor what is on a thing runs out by a turn's end.
    const [was, now] = [s, after].map((x) => marks(x)), less = Object.entries(was!).filter(([k, n]) => k in now! && now![k]! < n).map(([k]) => k);
    if (less.length > 0) apart.push(`${less} ran out`);
    if (comeTo(after) < comeTo(s)) apart.push(`the fight had come to ${comeTo(s)}, and comes to ${comeTo(after)}`);
  }
  return { apart, signs: then.signs, next: after };
}

const ROOMS = [1, 2, 3].flatMap((act) => (["regular", "hard"] as const).map((difficulty) => [act, difficulty] as const));
type Walked = { readonly apart: readonly string[]; /** Everybody who stood there, by his key, and the kinds of what they did by their own rules. */ readonly met: ReadonlyMap<string, ReadonlySet<string>> };
const walked = new Map<string, Walked>();

/** Every room of an act played at random with the door pressed or held, cards at both faces and trophies dealt round from the whole game: what was apart, and who did what. */
function walk(act: number, difficulty: "regular" | "hard"): Walked {
  const at = `${act} ${difficulty}`, was = walked.get(at);
  if (was !== undefined) return was;
  const r = rand(act * 2 + (difficulty === "hard" ? 1 : 0)), apart: string[] = [], met = new Map<string, Set<string>>();
  const cards = dealer(KIND_KEYS, r), trophies = dealer(TROPHY_KEYS, r);
  for (const [i, c] of Object.values(game.content.cases).filter((x) => x.act === act).entries()) {
    const deck = cards(16).map((k) => ({ card: kindId(k), upgraded: false, tier: r.below(2) })), relics = trophies(2).map((k) => relicId(trophyId(k)));
    let s = edit(encounterState(game, { caseId: c.id, difficulty, soured: false, deck, relics, flags: [], hp: 70, act: c.act }, i), (es) => void (es.run.hp = es.run.maxHp = HEALTH), game);
    const presses: string[] = [], who = new Map<number, string>();
    const did = (now: GameState, signs: readonly FoeSign[]): void => {
      for (const e of inFight(now)?.enemies ?? []) who.set(e.uid, keyOf(e.enemy));
      for (const k of who.values()) if (!met.has(k)) met.set(k, new Set());
      for (const x of signs) met.get(who.get(x.foe) ?? "")?.add(x.kind);
    };
    did(s, []);
    for (let turn = 1; turn <= 6 && inFight(s) !== null; turn++) {
      for (let k = 0; k < 8 && inFight(s) !== null; k++) {
        const plays = legalActions(game, s).filter((l) => l.action.t !== "endTurn");
        if (plays.length === 0 || (inFight(s)!.pending === null && r.below(5) === 0)) break;
        const pick = plays[r.below(plays.length)]!, then = tier0Step(game, s, pick, true);
        presses.push(pick.key);
        apart.push(...misread(then.events).map((x) => `${c.id}, turn ${turn}, after ${presses}: ${x}`));
        s = then.state;
        did(s, signsIn(then.events));
      }
      const ends = legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
      if (ends.length === 0) break;
      const payload = ends[r.below(ends.length)] === "hold" ? "hold" : "press", t = turnOf(s, payload);
      apart.push(...t.apart.map((x) => `${c.id}, turn ${turn}, ${payload}, after ${presses} of ${deck.map((d) => `${d.card}@${d.tier}`)} with ${relics}: ${x}`));
      presses.push(payload);
      s = t.next;
      did(s, t.signs);
    }
  }
  walked.set(at, { apart, met });
  return { apart, met };
}

/** Whose rule is in the move they show and says no more (foes.test.ts). */
const BY_THEIR_MOVE = ["celebrant", "gate_fire", "scp_035", "scp_682", "scp_939"];

describe("every room of the game is played as it was shown", () => {
  it.each(ROOMS)("Act %i on %s", (act, difficulty) => expect(walk(act, difficulty).apart).toEqual([]));

  it("and everybody with a rule of their own is seen at it", () => {
    const met = ROOMS.map(([act, difficulty]) => walk(act, difficulty).met);
    expect(Object.keys(FOES).filter((k) => !BY_THEIR_MOVE.includes(k) && met.some((m) => m.has(k)) && met.every((m) => (m.get(k)?.size ?? 0) === 0))).toEqual([]);
  });
});

// Regression (2026-12-28): SCP-650 walks in as the turn ends, Turnstile draws a card for it, and SCP-7416's cut was told with the name of a card
// that the turn then did not draw. That there is one more to pay for is known, and which one is not.
it("a card drawn as the turn ends is counted before it, and not named", () => {
  const pile = KIND_KEYS.slice(0, 12), f = foeFight(["tapper", "grub"], [], { trophies: ["turnstile"], bars: 40, hard: true, pile });
  const before = shown(f), then = press(f), cut = (lines: readonly string[]): string => lines.find((x) => x.includes("left in your hand") && x.includes("hits you for"))!;
  expect(cut(then.said)).toBe(`SCP-7416 hits you for 2: ${game.content.cards[kindId(pile[0]!)]!.name} is left in your hand.`);
  expect([before.signs, before.lost]).toEqual([then.signs, then.lost]);
  const { screen } = observe(game, f.s), told = screen.view === "encounter" ? (screen.mechLines ?? []) : [];
  expect(told).toContain("  As your turn ends: SCP-7416 hits you for 2: the card you draw is left in your hand.");
});

/** The Doorman's furnace adds the card that burns as he hits, and whether SCP-3198 shoots at him at all is up to who stands before it by then: nobody knows either yet. SCP-650 and SCP-2303 get out of one burst more by themselves. */
const UNTOLD = ["gate_fire", "scout", "tapper", "ink"];
/** The fight with no bar up and one of its things in the cage or loose, as it is after `out` bursts it got out in. */
const got = (s: GameState, { uid }: EnemyState, out: number, inside: boolean): GameState =>
  edit(s, (es, c) => {
    c.bars = 0;
    if (inside) {
      es.enc.enemies.find((x) => x.uid === uid)!.hp = 0;
      c.inCage = [uid];
    }
    if (out === 0) return;
    c.cornered[String(uid)] = out;
    cagePort(es, null).corner(uid as number, 1);
  }, game);
const next = (s: GameState): GameState => press({ game, s, things: [], hand: [] }).after.s;

// 2026-12-22: a room opened with three in the cage and no event said so, and the page showed them with nothing on them until the turn ended.
it("a fight's first events add up to the state it starts in, in every room on Hard", () => {
  const board = cloneState(newRun(game, { seed: seed(1), difficulty: "hard" })), map = board.run.map!;
  map.at = map.stops.find((s) => s.row === 0)!.id;
  map.taken.push(map.at);
  board.run.day = 2;
  board.screen = { screen: "board" };
  const stop = nextStops(map)[0]! as { id: string; kind: string; case?: string };
  stop.kind = "odd";
  const apart = Object.values(game.content.cases).filter((c) => c.enemies.length > 0).filter((c) => {
    board.run.act = c.act;
    stop.case = c.id;
    const r = step(game, board, { t: "travel", stop: stop.id } as Action, { events: true });
    return !r.ok || inFight(r.state)?.caseId !== c.id || !addsUp(board, r.events, r.state);
  });
  expect(apart.map((c) => c.id)).toEqual([]);
});

// 2026-12-25: 49 stood on the Doorman, who then pushed 24, for Velvet Rope halves whoever runs in first. A reader, 2026-12-26: under Funhouse
// Mirror "One more makes it 4", and it made it 9; and SCP-2317 was said to push 9 next turn, and with The Padded Cage it pushed 8.
describe("what a thing is said to push with later, and the cage to pay with one more in it, is what comes", () => {
  const NEXT = "put_up_bars";
  /** Where they part as the thing at this place runs in with a card that frightens nobody. None where it stays out; and no push where a trophy has that card frighten it too. */
  const parts = (f: FoeFight, place: number, card: number): { readonly apart: readonly string[]; readonly then: FoeFight } => {
    const on = (x: FoeFight) => viewOf(x).things.find((t) => t.uid === f.things[place]), was = on(f);
    if (was === undefined || was.inCage) return { then: f, apart: [] };
    const then = playIn({ ...f, s: edit(f.s, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === f.things[place])!.hp = 0), game) }, card), is = on(then);
    if (is?.inCage !== true) return { then, apart: [] };
    const { pays } = viewOf(f), now = viewOf(then).pays, said = pays.rungs[pays.at]!, comes = now.rungs[now.at - 1]!.least;
    return {
      then,
      apart: [
        ...(is.panic > 0 || is.push === was.push ? [] : [`${was.push} on its sign, ${is.push} in the cage`]),
        ...(now.at !== pays.at + 1 || (comes >= said.least && comes <= said.most) ? [] : [`one more to make it pay ${said.least} to ${said.most}, and it pays ${comes}`]),
      ],
    };
  };
  const fight = (row: readonly ThingPut[], hand: readonly KindKey[], opts: FoeFightOpts): FoeFight => ((f) => ({ ...f, s: plain(f.s) }))(foeFight(row, hand, opts));

  it("with each trophy, for the turn's first to run in and for one after it", () => {
    const apart = [...TROPHY_KEYS.map((k) => [k]), ["velvet_rope", "name_tags"] as const].flatMap((trophies) => {
      const f = fight(["pole", "pole"], [NEXT, NEXT], { trophies }), one = parts(f, 0, 0);
      return [...one.apart, ...parts(one.then, 1, 1).apart].map((x) => `${trophies}: ${x}`);
    });
    expect(apart).toEqual([]);
  });

  it("with each card played, on it or not", () => {
    const f = fight([{ key: "pole", in: true }, "pole", "pole"], ["duck", NEXT], { trophies: ["velvet_rope"], bars: 40 }), [uid, next] = f.hand;
    const apart = KIND_KEYS.flatMap((k) => {
      const s = edit(f.s, (es) => void Object.assign(es.run.deck[uid!]!, { card: kindId(k) }), game), l = legalAction(game, s, `play:${uid}:e${f.things[1]}`) ?? legalAction(game, s, `play:${uid}`);
      const played = l === null ? null : { ...f, s: act(s, l.key, game).state };
      return played === null || legalAction(game, played.s, `play:${next}`) === null ? [] : [1, 2].flatMap((place) => parts(played, place, 1).apart).map((x) => `${k}: ${x}`);
    });
    expect(apart).toEqual([]);
  });

  it("with each trophy, for the one on chains, as each of them comes off", () => {
    const apart = [...TROPHY_KEYS.map((k) => [k]), ["padded", "clown_car"] as const].flatMap((trophies) => {
      const parted: string[] = [];
      let f = foeFight([{ key: "scp_2317", in: true }, "pole"], [], { trophies }), told = 0;
      for (let next = lineOf(f, 0).nextChain; next !== undefined; next = lineOf(f, 0).nextChain) {
        const { push } = lineOf(f, 0);
        f = press({ ...f, s: edit(f.s, (es, c) => void ((c.bars = 99), (es.run.hp = es.run.maxHp)), game) }).after;
        if (lineOf(f, 0).push !== next.push || next.push - push !== next.adds) parted.push(`${trophies}: ${push} now, ${next.push} next turn and ${next.adds} harder, and then ${lineOf(f, 0).push}`);
        told++;
      }
      return told < 4 ? [`${trophies}: told ${told} times`] : parted;
    });
    expect(apart).toEqual([]);
  });
});

describe("what a card says the cage pushes less", () => {
  // Regression (a player, 2026-12-28): with The Architect Duck said 39 less push, and the push fell by 29.
  it("is what the push falls by, with every trophy", () => {
    const apart = TROPHY_KEYS.flatMap((k) => {
      const f = foeFight([{ key: "pole", in: true, panic: 9 }, { key: "moth", in: true, panic: 6 }], ["duck"], { trophies: [k], bars: 60 });
      const { screen } = observe(f.game, f.s), says = screen.view === "encounter" ? Number(/(\d+) less push now/.exec(screen.hand[0]!.text)?.[1]) : Number.NaN;
      const less = viewOf(f).push - viewOf(playIn(f, 0)).push;
      return says === less && less > 0 ? [] : [`${k}: ${says} said, ${less} less`];
    });
    expect(apart).toEqual([]);
  });
});

describe("what a thing winds up for is what it then hits for", () => {
  // Regression (2026-12-24): out of a burst cage their signs said 11 while he chose between the burst and holding the door, and they hit for 15.
  it("for everybody, as it stands and out of one burst and of two, a turn and two turns before", () => {
    const apart: string[] = [], met = new Set<string>();
    /** The turn by which everybody there has wound up once, in his own order. */
    const until = (c: CaseDef): number => Math.max(2, ...c.enemies.map(({ enemy }) => {
      const { opener, then, actions } = game.content.enemies[enemy]!.pattern;
      return 1 + [...opener, ...(then.kind === "cycle" ? then.order : [])].findLastIndex((id) => actions.find((a) => a.id === id)!.effect.some((op) => op.op === "mech" && (op.ev === "winds" || op.ev === "windsLong")));
    }));
    let held = 0;
    for (const c of Object.values(game.content.cases))
      for (const difficulty of ["regular", "hard"] as const) {
        let s: GameState = encounterState(game, { caseId: c.id, difficulty, soured: false, deck: Array(5).fill({ card: kindId("duck"), upgraded: false, tier: 0 }), relics: [], flags: [], hp: HEALTH, act: c.act }, 1);
        for (let t = 1; t <= until(c) && inFight(s) !== null; t++) {
          for (const e of inFight(s)!.enemies) {
            const move = `${e.enemy} ${e.intent?.action} ${difficulty} ${t}`;
            if (met.has(move) || UNTOLD.includes(keyOf(e.enemy))) continue;
            met.add(move);
            const sign = signOf(s, e.uid);
            if ((winds(sign, "winds") ?? winds(sign, "windsLong")) === null) continue;
            for (const [out, inside] of [[0, false], [0, true], [1, true], [1, false]] as const) {
              const g = got(s, e, out, inside), soon = winds(signOf(g, e.uid), "winds"), late = winds(signOf(g, e.uid), "windsLong");
              const then = next(g), strikes = soon !== null ? then : next(then);
              // One that is in the cage again as his next turn starts says what it would hit for out of a second burst.
              if ([then, strikes].some((x) => cageIn(x, game).inCage.includes(e.uid))) continue;
              held++;
              const lands = hits(signOf(strikes, e.uid));
              if ((soon ?? late) !== lands || (soon === null && winds(signOf(then, e.uid), "winds") !== lands)) apart.push(`${c.id} on ${difficulty}, turn ${t}: ${e.enemy}, out ${out} times, ${inside ? "in the cage" : "loose"}: says ${soon ?? late}, hits for ${lands}`);
            }
          }
          s = next(s);
        }
      }
    expect(apart).toEqual([]);
    expect(held).toBeGreaterThan(200);
  });
});
