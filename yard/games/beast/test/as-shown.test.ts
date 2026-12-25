// What the page shows before END TURN is what happens (KEPT.md, bugs 1, 2, 3, 5 and 6; 2026-12-10 to 12-25): every sign, what
// the door does and to how many, the health he loses, and what a thing winds up for, out of a burst cage too.

import { describe, expect, it } from "vitest";
import type { EnemyState, EventBlock, GameState, IntentView } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, relicId } from "../../../packages/core/src/index.ts";
import type { Rand } from "../../../packages/sim/src/index.ts";
import { encounterState, rand, tier0Step } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { signIn } from "../mechanics/cage/foes/forecast.ts";
import { FOES, keyOf } from "../mechanics/cage/foes/index.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { cageIn, edit, flat } from "./helpers/cage-fixture.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { press, shown } from "./helpers/foe-fight.ts";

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
const signOf = (s: GameState, uid: number): IntentView | null => {
  const { screen } = observe(game, s);
  return screen.view === "encounter" ? (screen.enemies.find((e) => (e.uid as number) === uid)?.intent ?? null) : null;
};
/** What a sign says of a blow that is still to come: the next turn's, or the one's after it. */
const winds = (i: IntentView | null, ev: "winds" | "windsLong"): number | null => i?.parts.flatMap((p) => (p.part === "mech" && p.ev === ev ? [p.n] : []))[0] ?? null;
const hits = (i: IntentView | null): number => (i?.parts ?? []).reduce((sum, p) => sum + (p.part === "hit" ? p.hits * p.perHit : 0), 0);

/** The turn ended, held to what was shown before it: what is apart, and the fight after. */
function turnOf(s: GameState, payload: "press" | "hold"): { readonly apart: readonly string[]; readonly signs: readonly FoeSign[]; readonly next: GameState } {
  const f: FoeFight = { game, s, things: [], hand: [] };
  const before = shown(f, payload), then = press(f, payload);
  // The step again, held to all that is true of any step: its events add up to the state after it, and no card is lost.
  tier0Step(game, s, legalAction(game, s, `endTurn:${payload}`)!, true);
  // What a thing that hides means to do is shown to nobody.
  const { screen } = observe(game, s), hidden = screen.view === "encounter" && screen.enemies.some((e) => e.intentHidden === true);
  const apart = (hidden ? (["does", "heads"] as const) : (["signs", "does", "heads", "lost"] as const)).flatMap((k) => (JSON.stringify(before[k]) === JSON.stringify(then[k]) ? [] : [`${k} ${JSON.stringify(before[k])}, then ${JSON.stringify(then[k])}`]));
  return { apart, signs: then.signs, next: then.after.s };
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
const BY_THEIR_MOVE = ["gate_fire", "scp_035", "scp_682", "scp_939"];

describe("every room of the game is played as it was shown", () => {
  it.each(ROOMS)("Act %i on %s", (act, difficulty) => expect(walk(act, difficulty).apart).toEqual([]));

  it("and everybody with a rule of their own is seen at it", () => {
    const met = ROOMS.map(([act, difficulty]) => walk(act, difficulty).met);
    expect(Object.keys(FOES).filter((k) => !BY_THEIR_MOVE.includes(k) && met.some((m) => m.has(k)) && met.every((m) => (m.get(k)?.size ?? 0) === 0))).toEqual([]);
  });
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

describe("what a thing winds up for is what it then hits for", () => {
  // Regression (2026-12-24): out of a burst cage their signs said 11 while he chose between the burst and holding the door, and they hit for 15.
  it("for everybody, as it stands and out of one burst and of two, a turn and two turns before", () => {
    const apart: string[] = [], met = new Set<string>();
    let held = 0;
    for (const c of Object.values(game.content.cases))
      for (const difficulty of ["regular", "hard"] as const) {
        let s: GameState = encounterState(game, { caseId: c.id, difficulty, soured: false, deck: Array(5).fill({ card: kindId("duck"), upgraded: false, tier: 0 }), relics: [], flags: [], hp: HEALTH, act: c.act }, 1);
        for (let t = 1; t <= 2 && inFight(s) !== null; t++) {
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
