// The proofs of the wiki's answers about the people against her and the road between the fights (wiki/questions.ts). How one
// is written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { ActNo, EnemyState, EnemyView, GameState, LogEntry, Observation, Profile, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, SCHEMA, actionDef, contentHash, dealTable, gameForRun, initialRun, legalActions, makeMap, newRun, observe, profileAfterRun, rollFenceStock, seed, step } from "../../../../packages/core/src/index.ts";
import { owing } from "../../client/doors.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FoeKey, PartKey } from "../../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight, foe } from "../../content/keys.ts";
import { AGAIN, FOLLOWS } from "../../content/map.ts";
import type { Bar, BlessingId, Kind } from "../../mechanics/types.ts";
import { DEBT } from "../../mechanics/types.ts";
import { shareWord } from "../../mechanics/line/say.ts";
import { debtRunOf } from "../../mechanics/state.ts";
import type { FightOpts } from "../helpers/fight.ts";
import { act, debtIn, edit, endTurn, fightOf, firstLanding, flat, inHand, lineIn, nextFight, plantHand, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { AT_PLAIN, blockIs, foeHp, foes, hitsOn, hp, lands, legal, lined, marked, plays, rides, start, viewOf, wins } from "../helpers/proof.ts";
import type { Way } from "../helpers/stops.ts";
import { keysOf, onward, run, stepped, to, until, wonHere } from "../helpers/stops.ts";

// ---- a fight ---------------------------------------------------------------------------------------------------------------

/** More than anybody has, for a landing nothing outlasts. */
const HUGE = 1_000_000;
const DECK: readonly CardKey[] = ["kickflip", "kickflip", "kickflip", "three_sixty", "fifty_fifty", "fifty_fifty", "tail_grab", "ollie", "ollie", "brace", "hair_trigger", "kickflip"];
type Room = FightOpts & { readonly hard?: boolean; readonly deck?: readonly CardKey[]; readonly block?: number };
/** A fight of the pack in its own act, on her first turn, with health for any number of turns unless told. */
const room = (key: string, { hard, deck, block, ...o }: Room = {}): GameState =>
  edit(game, fightOf(game, fight(key), deck ?? DECK, { act: FIGHTS[key]!.act, difficulty: hard === true ? "hard" : "regular", ...o }), (es) => {
    if (o.hp === undefined) es.run.hp = es.run.maxHp = 1e9;
    es.enc.player.block = block ?? es.enc.player.block;
  });
const enemies = (s: GameState): readonly EnemyState[] => read(game, s).enc.enemies;
/** The foes as she sees them. */
const viewsOf = (s: GameState): readonly EnemyView[] => (observe(game, s).screen as Extract<Observation["screen"], { readonly view: "encounter" }>).enemies;
const on = (s: GameState): boolean => s.screen.screen === "encounter";
const placeOf = (s: GameState, k: FoeKey): number => enemies(s).findIndex((e) => e.enemy === foe(k));
const his = (s: GameState, k: FoeKey): EnemyState => enemies(s)[placeOf(s, k)]!;
/** Lands so many points, no more, on the first of this kind. */
const landsOn = (s: GameState, k: FoeKey, points: number, bar: Partial<Bar> = {}): GameState => lands(lined(s, points, bar), placeOf(s, k));
/** The room cleared by one landing past anybody's health, or null where the place lets no one landing do it. */
function clears(s: GameState): GameState | null {
  const up = lined(s, HUGE);
  const x = endTurn(game, up, firstLanding(game, up)).state;
  return on(x) && !enemies(x).some((e) => /^s\d+$/.test(e.origin)) ? x : null;
}
/** The move a foe shows, by its name. */
const shows = (s: GameState, e: EnemyState): string => actionDef(game.content.enemies[e.enemy]!.pattern, e.intent!.action, s.run.difficulty).name;
const blockOf = (s: GameState): number => read(game, s).enc.player.block;
/** The fight with only these of its foes. */
const only = (s: GameState, keep: (e: EnemyState) => boolean): GameState => edit(game, s, (es) => void (es.enc.enemies = es.enc.enemies.filter(keep)));
/** Where one of her cards lies now. */
function pileOf(s: GameState, uid: number): string {
  const { piles } = read(game, s).enc;
  const has = (xs: readonly unknown[]): boolean => (xs as readonly number[]).includes(uid);
  return has(piles.hand.map((h) => h.uid)) ? "hand" : has(piles.discard) ? "discard" : has(piles.exhausted) ? "away" : has([...piles.window, ...piles.unseen]) ? "draw" : "nowhere";
}
const trickOf = (s: GameState) => lineIn(game, s).spot.trick!;
/** What of the line the ends of the turn take now: "ride", "land:3", "thing". */
const ends = (s: GameState): string[] => legal(s).flatMap((k) => (k.startsWith("endTurn:") ? [k.slice(8)] : []));

/**
 * The Last Park with the Receiver just out of Velvet and her next turn begun, the rails cleared: the landing that brought it
 * out was these cards.
 */
function receiverOut(cards: readonly CardKey[] = ["kickflip"], hard = false): GameState {
  const park = only(room("a4-park", { hard }), (e) => e.enemy === foe("velvet"));
  const held = landsOn(park, "velvet", 99);
  expect(his(held, "velvet").hp).toBe(1);
  const out = lands(plays(edit(game, held, (es) => void (es.enc.player.energy = 9)), cards));
  expect(enemies(out).map((e) => e.enemy)).toEqual([foe("receiver")]);
  return out;
}

// ---- what a run holds --------------------------------------------------------------------------------------------------------

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
/** The run's debts: these blessings taken and owed for, those of `paid` let go. */
const owes = (ids: readonly BlessingId[], paid: readonly BlessingId[] = []): NonNullable<FightOpts["debt"]> => () => owing(game, ids, paid);
const GIFT: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "regrowth", hands: "upTheSleeve", flip: "more" };
const standing = (s: GameState): readonly number[] => debtIn(game, s).standing.map((b) => b.uid);
const owed = (s: GameState): number => debtIn(game, s).owed.length;
/** What a won fight gives, a page at a time, nothing taken where she may pass: each page's name with what is shown on it, and the run after. */
function pays(s0: GameState): { readonly shown: readonly string[]; readonly after: GameState } {
  let s = s0;
  const shown: string[] = [];
  for (let i = 0; s.screen.screen === "reward" || s.screen.screen === "study"; i++) {
    if (i > 30) throw new Error("the rewards go on");
    shown.push(s.screen.screen === "study" ? `work:${s.screen.does ?? "upgrade"}` : `${s.screen.queue[0]!.choice}:${JSON.stringify("options" in s.screen.queue[0]! ? s.screen.queue[0].options : [])}`);
    const all = legalActions(game, s);
    s = act(game, s, (all.find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic") ?? all[0]!).key).state;
  }
  return { shown, after: s };
}
const pagesOf = (s: GameState): string[] => pays(s).shown.map((x) => x.replace(/:.*/s, (rest) => (x.startsWith("work") ? rest : "")));
/** Past the run's first fight, which gives a choice of parts. */
const later = (s: GameState): GameState => edit(game, s, (es) => void (es.run.closed = [fight("a1-first-boots")]));

// ---- a run on its map --------------------------------------------------------------------------------------------------------

const takesParts: Way = (keys) => keys.find((k) => k.startsWith("takeRelic:"));
/** Whether she stands in an act's last fight. */
const atBoss = (s: GameState): boolean => s.screen.screen === "encounter" && s.run.map?.stops.find((x) => x.id === s.run.map?.at)?.kind === LAST_STOP;
/** A run at a stop of this kind, come to by the road, with the run changed as `change` says before it. */
function atStop(kind: string, actNo: ActNo, n: number, change: (r: RunState) => void = () => {}): GameState {
  const fresh = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act: actNo };
  const map = makeMap(game, fresh, actNo);
  for (const from of map.stops) {
    const r: RunState = { ...structuredClone(fresh), day: from.row + 2, map: { ...map, at: from.id, taken: [from.id] } };
    change(r);
    const s: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: r, screen: { screen: "board" } };
    const go = keysOf(s).find((k) => k.startsWith("travel:") && map.stops.find((x) => x.id === k.slice(7))?.kind === kind);
    if (go !== undefined) return stepped(s, go);
  }
  throw new Error(`no way to a ${kind} on seed ${n}`);
}
const shop = (n: number, change: (r: RunState) => void = () => {}): GameState => {
  const r = initialRun(game, { seed: seed(n), difficulty: "regular" });
  change(r);
  return { schema: SCHEMA, contentHash: contentHash(game.content), run: r, screen: { screen: "fence", stock: rollFenceStock(game, r) } };
};
const asksToRemove = (r: RunState): number => rollFenceStock(game, r).removalPrice!;
const DEALS = dealTable(game)!;

export const PROOFS: Proofs = {
  // ---- a fight, and who is in it ------------------------------------------------------------------------------------------
  "red-splash": {
    says: "fact",
    shows: "whoever shows a hit hits her for just that as she lands, and her Block comes off it; two who have only just come in hit her for nothing, and on the turn after it for what they showed",
    run: () => {
      const shown = (x: GameState): number[] => viewsOf(x).flatMap((e) => (e.intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? Array<number>(p.hits).fill(p.perHit) : [])));
      const land = (x: GameState): string => `land:${enemies(x)[0]!.uid}`, up = lined(room(AT_PLAIN), 1), just = lined(room("a1-new-boots"), 1);
      expect(shown(up).length).toBeGreaterThan(0);
      expect(hitsOn(up, land(up))).toEqual(shown(up));
      expect(hp(blockIs(up, 0)) - hp(lands(blockIs(up, 0)))).toBe(shown(up).reduce((a, b) => a + b, 0));
      expect(hp(up) - hp(lands(blockIs(up, 3)))).toBe(shown(up).reduce((a, b) => a + b, 0) - 3);
      expect(viewsOf(just).every((e) => e.justIn === true)).toBe(true);
      expect(hitsOn(just, land(just))).toEqual([]);
      const then = lined(lands(just), 1);
      expect(hitsOn(then, land(then))).toEqual(shown(just));
    },
  },
  "lost-turn": {
    says: "no",
    shows: "on the bridge the knight loses his Hammer to a ride and turns round next turn as he would have; it is back when his order comes to it. The Sisters who knelt through their shields ring the bell next",
    run: () => {
      const s = lands(lined(room("a1-bridge"), 1));
      expect(shows(s, enemies(s)[0]!)).toBe("Hammer");
      const [lost, made] = [rides(marked(s, { grip: 9 })), lands(lined(s, 1))];
      expect(hp(s) - hp(made)).toBeGreaterThan(hp(s) - hp(lost));
      const next = (x: GameState): string[] => {
        const seen: string[] = [];
        for (let y = x, i = 0; i < 4; i++, y = lands(lined(y, 1))) seen.push(shows(y, enemies(y)[0]!));
        return seen;
      };
      expect(next(lost)).toEqual(next(made));
      expect(next(lost)).toEqual(["Turning Round", "Plate Wall", "Hammer", "Turning Round"]);
      const bell = rides(room("a1-first-bell"));
      expect([shows(bell, enemies(bell)[0]!), enemies(bell)[0]!.intent!.hesitate]).toEqual(["Door Shields", true]);
      const after = rides(bell);
      expect([shows(after, enemies(after)[0]!), enemies(after)[0]!.block]).toEqual(["Hand Bell", 0]);
    },
  },
  "same-order": {
    says: "yes",
    shows: "every fight of the first three acts ridden through ten turns on three seeds: each foe who stood there from the start makes the same moves in all three, and goes round his own order; the Provost's Pistol is harder each time it comes round, and a Wright seizes once",
    run: () => {
      const seen = (key: string, n: number): ReadonlyMap<number, readonly string[]> => {
        const by = new Map<number, string[]>();
        for (let s = room(key, { seed: n }), i = 0; i < 10 && on(s); i++, s = rides(s)) for (const e of enemies(s)) by.set(e.uid, [...(by.get(e.uid) ?? []), shows(s, e)]);
        return by;
      };
      let round = 0;
      for (const key of FIGHT_KEYS.filter((k) => FIGHTS[k]!.act < 4)) {
        const [one, two, three] = [1, 2, 3].map((n) => seen(key, n));
        expect([two, three], key).toEqual([one, one]);
        for (const e of enemies(room(key))) {
          const { then, opener } = game.content.enemies[e.enemy]!.pattern;
          expect(then.kind, `${key} ${e.enemy}`).toBe("cycle");
          const length = then.kind === "cycle" ? then.order.length : 0;
          const moves = one!.get(e.uid)!;
          // Whoever has a room's own order opens on it; from there on, each is where he was a round before.
          if (opener.length === 0 && moves.length === 10) for (let i = 4; i + length < 10; i++, round++) expect(moves[i + length], `${key} ${e.enemy}`).toBe(moves[i]);
        }
      }
      expect(round).toBeGreaterThan(100);
      const alone = (key: string, k: FoeKey): readonly { readonly move: string; readonly hit: number }[] => {
        const seen: { move: string; hit: number }[] = [];
        for (let s = room(key), i = 0; i < 9; i++, s = rides(s)) {
          s = only(s, (e) => e.uid === enemies(s).find((x) => x.enemy === foe(k))!.uid);
          seen.push({ move: shows(s, his(s, k)), hit: hitsOn(s).slice(1).reduce((n, h) => n + h, 0) });
        }
        return seen;
      };
      const pistol = alone("a1-example", "marshal").filter((x) => x.move === "Pistol").map((x) => x.hit);
      expect([pistol.length, pistol.every((n, i) => i === 0 || n > pistol[i - 1]!)]).toEqual([3, true]);
      const wright = alone("a1-first-shrine", "wright").map((x) => x.move);
      expect([wright[0], wright.lastIndexOf("Seize")]).toEqual(["Seize", 0]);
    },
  },
  "new-ones-hit": {
    says: "fact",
    shows: "Brother Many felled brings two in who do nothing that turn and hit on the next; in most fights of Act 2 with somebody still to come, and in some of Act 3's, clearing the room costs health with no Block and none with it",
    run: () => {
      const robe = lands(lined(room("a1-under-robe"), HUGE));
      expect([enemies(robe).length, hp(robe)]).toEqual([2, 1e9]);
      expect(hp(rides(robe))).toBeLessThan(hp(robe));
      // The Provost calls a trooper on his third turn: they close in and he does nothing; on the next he hits too.
      const called = rides(rides(rides(room("a1-example"))));
      expect(enemies(called).map((e) => e.enemy)).toEqual([foe("marshal"), foe("trooper")]);
      expect([hitsOn(rides(rides(room("a1-example")))).length, hitsOn(called).length]).toEqual([1, 3]);
      const hit = (act: number) => FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act && game.content.cases[fight(k)]!.waves.length > 0).filter((k) => {
        const [bare, wall] = [0, 9999].map((block) => clears(room(k, { block })));
        return bare != null && hp(bare) < 1e9 && hp(wall!) === 1e9;
      });
      expect(hit(1)).toEqual([]);
      expect(hit(2).length).toBeGreaterThan(5);
      expect(hit(3).length).toBeGreaterThan(1);
    },
  },
  "fight-with-no-name": {
    says: "fact",
    shows: "on the maps of a dozen runs every fight but one kind has its name before she comes to it; that kind has none and no fight yet, has one once she is there, and it is sometimes the second of two she has met",
    run: () => {
      let [blank, follows] = [0, 0];
      for (const n of SEEDS)
        for (const s of run(n, "regular", to("again"))) {
          const { map } = s.run;
          if (s.screen.screen === "board")
            for (const x of observe(gameForRun(game, s.run), s).run.map!.stops.filter((y) => y.been === undefined && ["first", "fight", "hard", "again"].includes(y.kind))) {
              expect(x.name === undefined, `${x.kind} ${x.name}`).toBe(x.kind === "again");
              if (x.kind === "again") blank++;
            }
          if (s.screen.screen !== "encounter" || map === undefined || map.stops.find((x) => x.id === map.at)?.kind !== "again") continue;
          const kase = s.screen.enc.caseId;
          if (!AGAIN.includes(kase)) continue;
          expect(s.run.closed).toContain(FOLLOWS[kase]);
          follows++;
        }
      expect(blank).toBeGreaterThan(0);
      expect(follows).toBeGreaterThan(0);
    },
  },
  "block-and-the-rest": {
    says: "no",
    shows: "behind a wall of Block no health goes, and the Provost has whistled, the Attendants have roped her and a Greedygut has hold of her",
    run: () => {
      const wall = { block: 9999 };
      const [whistled, roped, grabbed] = [rides(room("a1-example", wall)), rides(blockIs(rides(room("a1-marble", wall)), 9999)), rides(room("a2-gravy", wall))];
      expect([whistled, roped, grabbed].map(hp)).toEqual([1e9, 1e9, 1e9]);
      expect(lineIn(game, whistled).whistled).toBe(true);
      expect(ends(plays(whistled, ["kickflip"]))).not.toContain("ride");
      expect(lineIn(game, roped).roped).toBe(true);
      expect(legal(roped).filter((k) => inHand(game, roped, "fifty_fifty").some((u) => k === `play:${u}`))).toEqual([]);
      expect(lineIn(game, grabbed).grabbedBy).toBe(his(grabbed, "brute").uid);
      expect(hp(rides(room("a1-example")))).toBeLessThan(1e9);
    },
  },
  "their-block": {
    says: "yes",
    shows: "the knight's wall stands on her next turn and is gone the turn after, whether he swung or lost his turn; the Pay Wagon's is still there, less what she landed",
    run: () => {
      const wall = rides(marked(room("a1-bridge"), { grip: 9 }));
      expect(enemies(wall)[0]!.block).toBeGreaterThan(0);
      expect([rides(wall), lands(lined(wall, 1))].map((s) => enemies(s)[0]!.block)).toEqual([0, 0]);
      const wagon = (s: GameState): number => his(s, "pay_wagon").block;
      const shut = only(rides(room("a1-boss")), (e) => e.enemy === foe("pay_wagon"));
      expect(wagon(shut)).toBeGreaterThan(0);
      expect(wagon(rides(shut))).toBe(wagon(shut));
      expect(wagon(landsOn(shut, "pay_wagon", 30))).toBe(wagon(shut) - 30);
    },
  },
  "next-ones-and-the-rest": {
    says: "no",
    shows: "in every fight with somebody still to come, a landing far past what stands there: whoever has come in has all his health, and in the same room a second foe standing takes what was left over",
    run: () => {
      let rooms = 0;
      for (const k of FIGHT_KEYS.filter((x) => FIGHTS[x]!.act < 4 && game.content.cases[fight(x)]!.waves.length > 0)) {
        const s = clears(room(k));
        if (s === null) continue;
        for (const e of enemies(s).filter((x) => /^w\d+s/.test(x.origin))) {
          rooms++;
          expect(e.hp, k).toBe(e.maxHp);
        }
      }
      expect(rooms).toBeGreaterThan(20);
      const two = start({ foes: 2, health: 10 });
      expect(foeHp(lands(lined(two, 13)))).toEqual([7]);
    },
  },
  "torn-and-hit": {
    says: "fact",
    shows: "riding out of a grab into hits: three Grip go and she stays up; with two or one she falls once, with none twice; blocked whole, only the two go",
    run: () => {
      const s = plays(start(), ["kickflip"]);
      const held = (grip: number, block = 0): GameState => marked(blockIs(s, block), { grip, grabbedBy: foes(s)[0]! });
      const fell = (x: GameState): number => flat(endTurn(game, x, "ride").events as unknown as readonly LogEntry[]).filter((e) => e.e === "mech" && e.ev === "wipedOut").length;
      const left = (x: GameState): number => lineIn(game, rides(x)).grip;
      expect([3, 2, 1, 0].map((n) => [fell(held(n)), left(held(n))])).toEqual([[0, 0], [1, 0], [1, 0], [2, 0]]);
      expect([fell(held(3, 999)), left(held(3, 999))]).toEqual([0, 1]);
    },
  },
  "block-at-the-end": {
    says: "fact",
    shows: "behind a wall of Block no health goes on any turn before the answer's, ridden or landed; from that turn on it does either way",
    run: (a) => {
      const from = Number(/turn (\d+)/.exec(a)![1]);
      for (const how of ["ride", "land"] as const) {
        let s = start();
        for (let i = 1; i <= from + 2; i++) {
          const up = blockIs(lined(s, 1), 1e12);
          const next = how === "ride" ? rides(up) : lands(up);
          expect(hp(next) < hp(s), `turn ${i}, ${how}`).toBe(i >= from);
          s = edit(game, next, (es) => void (es.run.hp = es.run.maxHp = 1e9));
        }
      }
    },
  },
  "when-a-spot-pays": {
    says: "fact",
    shows: "coin for three tricks on the Wrights' wheels is hers with the fight still on; a second card on the Holy Stair, a part in the Crater a Double in the Nave and a Fix at the Wrights' come after the win; the one landing that wins on the Stair still brings the card, and a win with two tricks does not",
    run: () => {
      const three = (s: GameState): GameState =>
        edit(game, lined(s, 1), (es) => {
          const l = lineIn(game, es.state);
          l.cards = [0, 1, 2].map(() => ({ ...l.cards[0]!, points: 1, put: { spin: 0, grind: 1, hands: 0, flip: 0 } }));
          l.trickPoints = 3;
        });
      const hung = room("a1-hung", { gold: 0 });
      const coin = lands(three(hung));
      expect([on(coin), coin.run.gold]).toEqual([true, 25]);
      const stair = later(room("a1-pilgrims"));
      const done = lands(lined(stair, 1, { spin: 1 }));
      expect([on(done), trickOf(done).state, done.run.gold]).toEqual([true, "done", stair.run.gold]);
      expect(pagesOf(wins(done))).toEqual(["card", "card"]);
      expect(pagesOf(lands(lined(stair, HUGE, { spin: 1 })))).toEqual(["card", "card"]);
      expect(pagesOf(lands(edit(game, three(stair), (es) => es.enc.enemies.forEach((e) => (e.hp = 1)))))).toEqual(["card"]);
      // A plain card stays up through their polish.
      const up = lands(rides(rides(plays(later(room("a2-bowl")), ["ollie"]))));
      expect([on(up), trickOf(up).state, up.run.relics]).toEqual([true, "done", []]);
      expect([up, room("a2-bowl")].map((s) => pagesOf(wonHere(later(s))))).toEqual([["card", "eliteRelic"], ["card"]]);
      const nave = rides(plays(later(room("a1-marble")), ["kickflip", "kickflip", "kickflip"]));
      expect(trickOf(nave).state).toBe("done");
      expect(pagesOf(wins(nave))).toContain("work:copy");
      const rite = later(room("a1-rite")), blessed = rides(rides(plays(rite, ["kickflip"])));
      expect([on(blessed), trickOf(blessed).state, Object.values(blessed.run.deck).filter((c) => c.tier > 0).length]).toEqual([true, "done", 0]);
      expect([blessed, rite].map((s) => pagesOf(wonHere(s)).includes("work:upgrade"))).toEqual([true, false]);
    },
  },
  "up-and-hits": {
    says: "yes",
    shows: "the Huntsman felled on a net's turn nets her all the same; the one who stays down does not",
    run: () => {
      const s = room("a2-hunt");
      const left = hitsOn(lined(s, 1), `land:${foes(s)[0]}`);
      expect(left.length).toBeGreaterThan(0);
      expect(hitsOn(lined(s, HUGE), `land:${foes(s)[0]}`)).toEqual(left);
      const two = start({ foes: 2, health: 10 });
      expect(hitsOn(lined(two, 10), `land:${foes(two)[0]}`).length).toBe(hitsOn(lined(two, 1), `land:${foes(two)[0]}`).length - 1);
    },
  },
  "up-and-the-rest": {
    says: "no",
    shows: "felled by his last point or by a million more, the Huntsman is up with the same health, and so is Lord Alabaster beside his next floor",
    run: () => {
      const same = (s: GameState, k: FoeKey): void => {
        const [least, most] = [his(s, k).hp, HUGE].map((n) => his(landsOn(s, k, n), k).hp) as [number, number];
        expect(least).toBeGreaterThan(0);
        expect(most).toBe(least);
      };
      same(room("a2-hunt"), "huntsman");
      const floor = room("a3-boss");
      trickOf(floor).n = 9;
      same(floor, "lord");
      same(room("a3-collection"), "lord_collection");
    },
  },
  // ---- one of them ----------------------------------------------------------------------------------------------------------
  "crawlers-end": {
    says: "yes",
    shows: "Crawlers felled as they are called until eight have come: the last two go on calling for ten turns and nobody comes, and with them the fight is over; left alone they come to four and stop",
    run: (a) => {
      const crawlers = (): GameState => edit(game, only(room("a2-pots"), (e) => e.enemy === foe("crawler")), (es) => void (es.enc.waves = []));
      const called = (x: GameState): number => read(game, x).enc.arrived.filter((o) => o.includes("/crawler#")).length;
      let s = crawlers();
      const fells = (x: GameState): GameState => lands(lined(x, foeHp(x)[0]!));
      for (let i = 0; called(s) < 8; i++) {
        expect(i).toBeLessThan(40);
        s = enemies(s).length > 2 ? fells(s) : rides(s);
      }
      while (enemies(s).length > 2) s = fells(s);
      // Two of them still up, with room for two more, and five rounds of their calls: nobody comes.
      for (let i = 0; i < 10; i++) s = rides(s);
      expect([enemies(s).length, called(s)]).toEqual([2, 8]);
      expect(on(fells(fells(s)))).toBe(false);
      // Left alone they come to four and stop there.
      let four = crawlers();
      for (let i = 0; i < 9; i++) four = rides(four);
      expect([enemies(four).length, called(four)]).toEqual([4, 2]);
      expect(a).toContain("while four of them stand, and once eight have come");
    },
  },
  "knife-in-one-turn": {
    says: "no",
    shows: "twice the answer's number taken the turn before and one point on the knife's turn: it hits; the number itself on that turn, and it misses; one short of it, and it hits, on Regular and on Hard",
    run: (a) => {
      const [regular, hard] = /: (\d+) health or more, (\d+) on Hard/.exec(a)!.slice(1).map(Number) as [number, number];
      for (const [is, n] of [[false, regular], [true, hard]] as const) {
        const big = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp = 9000));
        const knife = lands(lined(big(room("a2-hunt", { hard: is })), 2 * n));
        expect(shows(knife, enemies(knife)[0]!)).toBe("Trophy Knife");
        const hits = (points: number): number => hitsOn(lined(knife, points), `land:${foes(knife)[0]}`).length;
        expect([hits(1), hits(n - 1), hits(n)]).toEqual([1, 1, 0]);
      }
    },
  },
  "trick-against-a-sign": {
    says: "yes",
    shows: "with one sign up against flips, and with two, a flip puts the same points and symbols on the line as with none; each sign hits her once for it and a spin is hit by neither; a trick of two kinds is hit by the signs against each, and Boneless by the one against hand tricks once it is fixed; behind Block she loses no health; and with him down his signs are gone and the fight is won",
    run: () => {
      const s = room("a1-under-last"), signs = enemies(s).filter((e) => e.enemy === foe("no_flip"));
      expect(signs).toHaveLength(1);
      const twice = edit(game, s, (es) => void es.enc.enemies.push({ ...structuredClone(signs[0]!), uid: 99 as never })), none = only(s, (e) => e.enemy === foe("old_no"));
      const lies = (x: GameState): unknown => ((l) => [l.trickPoints, l.bar])(lineIn(game, plays(x, ["kickflip"])));
      const lost = (x: GameState, k: CardKey): number => hp(x) - hp(plays(x, [k]));
      expect([lies(s), lies(twice)]).toEqual([lies(none), lies(none)]);
      expect(lost(s, "kickflip")).toBeGreaterThan(0);
      expect(lost(twice, "kickflip")).toBe(2 * lost(s, "kickflip"));
      expect([lost(none, "kickflip"), lost(twice, "three_sixty"), lost(blockIs(twice, 999), "kickflip")]).toEqual([0, 0, 0]);
      // Regression (played, 2026-12-31): a sign went by the one kind a card is filed under, and Boneless is filed under none.
      const two = (fixed: readonly number[]): GameState => edit(game, room("a1-under-last", { deck: ["boneless", "casper", "ollie", "ollie", "ollie"], fixed }), (es) => {
        const up = (["no_flip", "no_hands"] as const).map((k, i) => ({ ...structuredClone(signs[0]!), uid: (98 + i) as never, enemy: foe(k) }));
        es.enc.enemies = [...up, ...es.enc.enemies.filter((e) => e.enemy === foe("old_no"))];
      });
      const stands = (x: GameState): number => hp(x) + blockOf(x), taken = (x: GameState, k: CardKey, gives = 0): number => stands(x) + gives - stands(plays(x, [k])), one = lost(s, "kickflip");
      const gives = -taken(two([]), "boneless");
      expect([gives > 0, taken(two([0]), "boneless", gives), taken(two([]), "casper")]).toEqual([true, one, 2 * one]);
      expect(on(landsOn(twice, "old_no", HUGE))).toBe(false);
    },
  },
  "both-with-one": {
    says: "no",
    shows: "a landing past anybody's health on each of the two, with a Bailiff beside them and without: the one it is on falls and the Bailiff with him, and his brother has all of his health",
    run: () => {
      for (const o of [{}, { debt: owes(["callus"]) }])
        for (const i of [0, 1]) {
          const s = room("a2-plank", o), after = enemies(lands(lined(s, HUGE), i)).filter((e) => e.hp > 0);
          expect(enemies(s).length).toBe("debt" in o ? 3 : 2);
          expect(after.map((e) => [e.uid, e.hp])).toEqual([[enemies(s)[1 - i]!.uid, enemies(s)[1 - i]!.maxHp]]);
        }
    },
  },
  "plate-by-felling": {
    says: "no",
    shows: "each man blocked whole takes the answer's number off the Wagon's health, whatever Block it has; a man felled takes nothing off it but what is left of the landing; a man half blocked takes nothing",
    run: (a) => {
      const [regular, hard] = /loses (\d+) health, (\d+) on Hard/.exec(a)!.slice(1).map(Number) as [number, number];
      for (const [is, n] of [[false, regular], [true, hard]] as const) {
        const s = room("a1-boss", { hard: is });
        const lost = (x: GameState): number => his(s, "pay_wagon").maxHp - his(x, "pay_wagon").hp;
        const [closing, blow] = hitsOn(s) as [number, number];
        expect(lost(rides(blockIs(s, 9999)))).toBe(2 * n);
        expect(lost(rides(blockIs(s, closing + blow)))).toBe(n);
        expect(lost(rides(blockIs(s, closing + blow - 1)))).toBe(0);
        const shut = edit(game, blockIs(s, 9999), (es) => void (es.enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!.block = 500));
        expect([lost(rides(shut)), his(rides(shut), "pay_wagon").block >= 500]).toEqual([2 * n, true]);
        const [one, two] = foeHp(s) as [number, number];
        expect(lost(lands(lined(blockIs(s, 9999), one)))).toBe(n);
        expect(lost(lands(lined(blockIs(s, 9999), one + two)))).toBe(0);
        expect(lost(lands(lined(blockIs(s, 9999), one + two + 7)))).toBe(7);
      }
    },
  },
  "ollie-and-the-clock": {
    says: "no",
    shows: "an Ollie, a Board Up and a Style leave the hand where it is; a flip, a grind and a 360 with its two spins each move it one hour",
    run: () => {
      const s = room("a1-clock");
      const moves = (k: CardKey): number => trickOf(plays(edit(game, s, (es) => void (es.enc.player.energy = 9)), [k])).n - trickOf(s).n;
      expect((["ollie", "brace", "hair_trigger"] as const).map(moves)).toEqual([0, 0, 0]);
      expect((["kickflip", "fifty_fifty", "three_sixty"] as const).map(moves)).toEqual([1, 1, 1]);
    },
  },
  "clock-land-or-ride": {
    says: "fact",
    shows: "at eight o'clock a landing and a ride cost her the same health, the hour, on Hard and on Regular; the landing's multiplier has 8 more for it, the hand is at one after it, and still at eight after the ride",
    run: () => {
      for (const hard of [true, false]) {
        const up = plays(edit(game, room("a1-clock", { hard, block: 50 }), (es) => void (es.enc.turn = 2)), ["kickflip"]), { spot } = lineIn(game, up);
        const s = marked(up, { spot: { ...spot, trick: { ...spot.trick!, n: 8 } } });
        const [landed, rode] = [lands(s), rides(s)];
        expect([landed, rode].map((x) => [hp(s) - hp(x), trickOf(x).n])).toEqual([[8, 1], [8, 8]]);
        expect(viewOf(s).lands[0]!.landing.parts.find((p) => p.what === "hour")?.adds).toBe(8);
      }
    },
  },
  "pot-too-small": {
    says: "fact",
    shows: "a line of the pot's heat may land on it and one a point smaller may not; landing on a man instead leaves its heat whole, and hotter by the answer's number next turn, on Regular and on Hard",
    run: (a) => {
      const [regular, hard] = /it gets (\d+) hotter each turn it hangs there, (\d+) on Hard/.exec(a)!.slice(1).map(Number) as [number, number];
      for (const [is, n] of [[false, regular], [true, hard]] as const) {
        const s = room("a2-boss", { hard: is });
        const heat = trickOf(s).n;
        expect([heat - 1, heat].map((p) => ends(lined(s, p)).includes("thing"))).toEqual([false, true]);
        expect(ends(lined(s, heat - 1))).toContain(`land:${his(s, "brute").uid}`);
        expect([rides(s), lands(lined(s, 5))].map((x) => trickOf(x).n - heat)).toEqual([n, n]);
      }
    },
  },
  dipped: {
    says: "fact",
    shows: "riding on under a pot costs the answer's health for each 100 of its heat, with Block for all that is thrown at her, on Regular and on Hard; landing on the pot costs its splash alone",
    run: (a) => {
      const [regular, hard] = /(\d+) health for each 100 of its heat, (\d+) on Hard/.exec(a)!.slice(1).map(Number) as [number, number];
      for (const [is, n] of [[false, regular], [true, hard]] as const) {
        const s = room("a2-boss", { hard: is, block: 200 }), heat = trickOf(s).n;
        expect(hp(s) - hp(rides(s))).toBe(Math.floor((heat * n) / 100));
        expect(hp(s) - hp(endTurn(game, lined(s, heat), "thing").state)).toBe(Math.floor(heat / 100));
      }
    },
  },
  "more-than-the-pots": {
    says: "fact",
    shows: "a landing of the four pots' heat takes that off him, one of 100 more takes 100 more, and one of 50 more than the first pot takes the first pot's",
    run: () => {
      const s = room("a2-boss", { hard: true }), him = his(s, "cook"), takes = (points: number): number => him.hp - his(endTurn(game, lined(s, points), "thing").state, "cook").hp;
      expect([1020, 1120, 200].map(takes)).toEqual([1020, 1120, 150]);
    },
  },
  "one-shot-the-lord": {
    says: "fact",
    shows: "a million on each of his floors: he is up twice on the Clean Floor and once under the Collection, whole each time; in the Deep End he gets up on steps 1 and 2 and stays down on step 3",
    run: (a) => {
      const ready = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.n = Math.max(9, lineIn(game, es.state).spot.trick!.n)));
      let [ups, s] = [0, ready(room("a3-boss"))];
      const health = [his(s, "lord").hp];
      for (;;) {
        s = landsOn(s, "lord", HUGE);
        if (!on(s)) break;
        ups++;
        health.push(his(s, "lord").hp);
        expect(his(s, "lord").hp).toBe(his(s, "lord").maxHp);
        s = ready(s);
      }
      expect([ups, health.every((n, i) => i === 0 || n > health[i - 1]!)]).toEqual([2, true]);
      expect(a).toContain("he gets up twice");
      const hung = landsOn(room("a3-collection"), "lord_collection", HUGE);
      expect(his(hung, "lord_collection").hp).toBe(his(hung, "lord_collection").maxHp);
      expect(on(landsOn(hung, "lord_collection", HUGE))).toBe(false);
      expect(a).toContain("The Collection once");
      const step1 = room("a3-deep"), step2 = rides(step1), step3 = rides(step2);
      expect([step1, step2, step3].map((x) => on(landsOn(x, "lord_deep", HUGE)))).toEqual([true, true, false]);
      expect(a).toContain("from step 3 or deeper");
    },
  },
  "block-at-the-last": {
    says: "fact",
    shows: "the Receiver out and its hit met: Block for the hit alone leaves it bare; forty more go onto it, and its next move hits for twenty more",
    run: () => {
      const out = receiverOut();
      const show = (x: GameState): number => hitsOn(marked(blockIs(x, 0), { closing: 0 })).slice(1).reduce((n, h) => n + h, 0);
      const it = show(out);
      const with_ = (more: number): GameState => rides(blockIs(out, viewOf(out).closing.next + it + more));
      const [bare, wall] = [with_(0), with_(8)];
      expect([hp(bare), hp(wall)]).toEqual([hp(out), hp(out)]);
      expect([his(bare, "receiver").block, his(wall, "receiver").block]).toEqual([0, 8]);
      expect([blockOf(bare), blockOf(wall)]).toEqual([0, 0]);
      expect(show(wall) - show(bare)).toBe(4);
    },
  },
  "what-to-give": {
    says: "fact",
    shows: "on Hard it asks as many times as there are things, and has had each once; by the trick it takes twice as much for two tricks as for one, the quarter less of less health; its hit takes more each turn it isn't given, and after it it makes no move; on Regular it asks for nothing",
    run: () => {
      const asks = (s: GameState) => viewOf(s).tolls?.asks ?? [];
      const n = (s: GameState, toll: string): number => asks(s).find((t) => t.toll === toll)!.n;
      const give = (s: GameState, toll: string): GameState => act(game, s, asks(s).find((t) => t.toll === toll)!.key).state;
      const [one, two] = [receiverOut(["kickflip"], true), receiverOut(["kickflip", "kickflip"], true)];
      expect(n(two, "tricks")).toBe(2 * n(one, "tricks"));
      expect(n(edit(game, one, (es) => void (es.run.hp = 20)), "share")).toBeLessThan(n(edit(game, one, (es) => void (es.run.hp = 80)), "share"));
      expect([give(one, "hit"), give(one, "flat")].map((s) => his(s, "receiver").intent!.hesitate === true)).toEqual([true, false]);
      let s = one;
      const had: string[] = [], hits: number[] = [];
      for (let turn = 0; turn < 9 && on(s); turn++) {
        hits.push(n(s, "hit"));
        had.push(asks(s)[0]!.toll);
        s = lands(lined(give(s, had.at(-1)!), HUGE));
      }
      expect([had.at(-1), hits]).toEqual(["hit", [...new Set(hits)].sort((a, b) => a - b)]);
      expect([on(s), new Set(had).size, had.length]).toEqual([false, asks(one).length, asks(one).length]);
      expect(asks(receiverOut())).toEqual([]);
    },
  },
  "kept-cards": {
    says: "fact",
    shows: "four cards land and put it down: through all of the next turn they are in no pile of hers, as the one after starts they are among them again, and the next fight's deck has every card",
    run: () => {
      const s = receiverOut(["kickflip", "three_sixty", "fifty_fifty", "tail_grab"]);
      const kept = lineIn(game, s).seized.map((x) => x.uid);
      expect(kept).toHaveLength(4);
      expect(kept.map((u) => pileOf(s, u))).toEqual(["away", "away", "away", "away"]);
      const next = rides(s);
      expect(kept.map((u) => pileOf(next, u)).filter((p) => p === "away" || p === "nowhere")).toEqual([]);
      const piles = read(game, nextFight(game, s, fight("a1-bridge"))).enc.piles;
      expect([...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen]).toEqual(expect.arrayContaining(kept));
    },
  },
  // ---- a fight's own page ---------------------------------------------------------------------------------------------------
  "they-ran-off": {
    says: "yes",
    shows: "the Sergeant alone felled wins the fight with two men up, and its coin and its cards are those of the same fight with all three felled",
    run: () => {
      for (const n of [1, 2, 3]) {
        const s = later(room("a1-sacks", { seed: n, gold: 0 }));
        const [home, all] = [landsOn(s, "sergeant", his(s, "sergeant").hp), lands(lined(s, HUGE))];
        expect([home, all].map(on)).toEqual([false, false]);
        expect(home.run.gold).toBeGreaterThan(0);
        expect(home.run.gold).toBe(all.run.gold);
        expect(pays(home).shown).toEqual(pays(all).shown);
        expect(pagesOf(home)).toEqual(["card"]);
      }
    },
  },
  "tricks-kept": {
    says: "fact",
    shows: "on Regular tricks left in her hand are there again next turn and the plain card isn't; on turn 1 they cost nothing, on turn 2 the answer's number each past any Block; the landing that wins costs nothing; on Hard they go, and cost nothing",
    run: (a) => {
      const [from, each] = /from turn (\d+) on each of them costs you (\d+) health/.exec(a)!.slice(1).map(Number) as [number, number];
      const held = (s: GameState): GameState => edit(game, plantHand(game, s, ["kickflip", "tail_grab", "ollie"]), (es) => es.enc.enemies.forEach((e) => (e.intent = null)));
      const uids = (s: GameState): number[] => read(game, s).enc.piles.hand.map((h) => h.uid as number), again = (s: GameState): GameState => edit(game, held(s), (es) => void (es.enc.player.block = 80));
      const first = held(room("a3-first-brooms", { block: 80 })), kept = uids(first), second = rides(first);
      expect([hp(second), kept.map((uid) => pileOf(second, uid))]).toEqual([hp(first), ["hand", "hand", "discard"]]);
      expect(read(game, second).enc.turn).toBe(from);
      const now = again(second);
      expect(hp(now) - hp(rides(now))).toBe(2 * each);
      const last = edit(game, now, (es) => es.enc.waves.forEach((w) => (w.came = 1)));
      const won = lands(lined(edit(game, last, (es) => void es.enc.enemies.splice(1)), HUGE));
      expect([on(won), won.run.hp]).toEqual([false, hp(last)]);
      const hard = held(room("a3-first-brooms", { hard: true, block: 80 })), then = rides(hard), late = again(then);
      expect(uids(hard).map((uid) => pileOf(then, uid))).toEqual(["discard", "discard", "discard"]);
      expect(hp(rides(late))).toBe(hp(late));
    },
  },
  // ---- the dark gods --------------------------------------------------------------------------------------------------------
  "land-on-anybody": {
    says: "no",
    shows: "four grinds landed on a trooper pay the Scab: with his Bailiff standing, with him felled the turn before, and with only the other debt's Bailiff in; the landing that wins the fight pays too",
    run: () => {
      const four: Partial<Bar> = { grind: 4 };
      const pay = (s: GameState): GameState => landsOn(s, "trooper", 1, four);
      const s = room("a1-first-boots", { debt: owes([GIFT.grind]) });
      expect(standing(s)).toHaveLength(1);
      expect(owed(pay(s))).toBe(0);
      const out = lands(lined(s, 20), foes(s).indexOf(standing(s)[0]!));
      expect([standing(out).length, owed(out), owed(pay(out))]).toEqual([0, 1, 0]);
      const two = room("a1-first-boots", { debt: owes([GIFT.flip, GIFT.grind]) });
      expect(debtIn(game, two).standing.map((b) => b.god)).toEqual(["flip"]);
      expect(debtIn(game, pay(two)).owed.map((x) => x.god)).toEqual(["flip"]);
      const last = edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1))), won = landsOn(last, "trooper", 99, four);
      expect([on(won), debtRunOf(won.run)!.owed]).toEqual([false, []]);
    },
  },
  "bailiff-starts-small": {
    says: "yes",
    shows: "in every act a Bailiff alone with her: nothing on turn 1, then twice as much each turn until the answer's most, the Carver's too; and in the next fight nothing and then the small hit again",
    run: (a) => {
      const [early, late] = /up to (\d+) in the first two acts and (\d+) in the last two/.exec(a)!.slice(1).map(Number) as [number, number];
      const blows = (s0: GameState, turns: number): { readonly hits: readonly number[]; readonly s: GameState } => {
        let s = s0;
        const hits: number[] = [];
        for (let i = 0; i < turns; i++) {
          const alone = only(s, (e) => standing(s).includes(e.uid));
          hits.push(hitsOn(alone).slice(viewOf(alone).closing.next > 0 ? 1 : 0).reduce((n, h) => n + h, 0));
          s = rides(alone);
        }
        return { hits, s };
      };
      for (const actNo of [1, 2, 3, 4] as const)
        for (const god of ["hands", "spin"] as const) {
          const top = actNo < 3 ? early : late;
          const { hits, s } = blows(room("a1-first-boots", { act: actNo, debt: owes([GIFT[god]]) }), 9);
          expect(hits[0], `act ${actNo} ${god}`).toBe(0);
          expect(hits[1]).toBeGreaterThan(0);
          for (let i = 2; i < 9; i++) expect(hits[i]).toBe(Math.min(top, hits[1]! * 2 ** (i - 1)));
          expect(hits[8]).toBe(top);
          const again = blows(nextFight(game, s, fight("a1-first-boots")), 2);
          expect(again.hits).toEqual([0, hits[1]]);
        }
    },
  },
  "no-offer-here": {
    says: "fact",
    shows: "at a Rest of Act 1 with two blessings of the act the gods offer nothing, owed for or paid; with one they do; in Act 2 those two make way for more; with eight there is nothing anywhere",
    run: (a) => {
      const offers = (actNo: ActNo, ids: readonly BlessingId[], paid = false): boolean =>
        keysOf(atStop("rest", actNo, 3, (r) => void (r.mech = { ...r.mech, [DEBT]: owing(game, paid ? [] : ids, paid ? ids : []) as never }))).some((k) => k.startsWith("mech:debt:take:"));
      const two: readonly BlessingId[] = ["frenzy", "more"];
      expect([offers(1, []), offers(1, two.slice(1)), offers(1, two), offers(1, two, true)]).toEqual([true, true, false, false]);
      expect([offers(2, two), offers(2, two, true)]).toEqual([true, true]);
      const eight: readonly BlessingId[] = [...two, "edge", "bloodIn", "callus", "overgrowth", "again", "loophole"];
      // The last two of eight are of Act 4, so nothing but the run's own number shuts Act 3's Rest once its two are not of it.
      const spread = (r: RunState): void => {
        const debts = owing(game, [], eight);
        r.mech = { ...r.mech, [DEBT]: { ...debts, blessings: debts.blessings.map((b, i) => ({ ...b, act: i < 4 ? 1 : 2 })) } as never };
      };
      expect(keysOf(atStop("rest", 3, 3, spread)).some((k) => k.startsWith("mech:debt:take:"))).toBe(false);
      expect(a).toContain("two blessings an act and eight a run");
    },
  },
  "sign-here-and-debt": {
    says: "no",
    shows: "the knight's paper signed: as many cards drawn as the answer says, a Bailiff in the fight, nothing owed; and none of either in the next fight",
    run: (a) => {
      const s = rides(room("a3-oath"));
      expect(inHand(game, s, "sign_here")).toHaveLength(1);
      const cards = (x: GameState): number => read(game, x).enc.piles.hand.length;
      const signed = act(game, s, `play:${inHand(game, s, "sign_here")[0]}`).state;
      expect(a).toContain(`draw ${cards(signed) - cards(s) + 1} cards`);
      expect(enemies(signed).filter((e) => (e.enemy as string).startsWith("bailiff")).length).toBe(1);
      expect([owed(signed), debtRunOf(signed.run)!.owed.length]).toEqual([0, 0]);
      const next = nextFight(game, wonHere(signed), fight("a3-masks"));
      expect([owed(next), enemies(next).filter((e) => (e.enemy as string).startsWith("bailiff")).length]).toEqual([0, 0]);
    },
  },
  // ---- the run --------------------------------------------------------------------------------------------------------------
  "a-part-i-left": {
    says: "fact",
    shows: "over a dozen whole runs that leave every part, no choice and no shop shows one already shown in that act but the part a foe always has, on his own table, and parts of an earlier act are there again; a run that takes them is never shown one it has",
    run: () => {
      let [offers, back] = [0, 0];
      for (const [way, takes] of [[to("hard"), false], [takesParts, true]] as const)
        for (const n of SEEDS) {
          const shown = new Map<number, Set<string>>();
          let last = "";
          for (const s of run(n, "regular", way)) {
            const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
            const parts: readonly string[] = s.screen.screen === "fence" ? s.screen.stock.relics.map((r) => r.relic) : head !== undefined && /Relic$/.test(head.choice) && "options" in head ? (head.options as readonly string[]) : [];
            for (const p of parts) expect(s.run.relics, `run ${n}`).not.toContain(p);
            // A page stays while she does one thing after another on it.
            const here = `${s.run.act}:${s.run.map?.at}:${s.screen.screen}:${parts.join()}`;
            if (takes || parts.length === 0 || here === last) continue;
            last = here;
            offers++;
            const mine = shown.get(s.run.act) ?? new Set();
            for (const p of parts) {
              const place = game.content.relics[p as RelicId]!.place, his = place?.at === "case" && place.cases.includes(s.run.closed.at(-1)!);
              expect(mine.has(p) && !his, `run ${n}, Act ${s.run.act}: ${p}`).toBe(false);
              if ([...shown].some(([act, ps]) => act < s.run.act && ps.has(p))) back++;
            }
            shown.set(s.run.act, new Set([...mine, ...parts]));
          }
        }
      expect(offers).toBeGreaterThan(50);
      expect(back).toBeGreaterThan(10);
    },
  },
  "lose-a-part": {
    says: "no",
    shows: "over whole runs that take every part they can, nothing she can do at any stop or page leaves her a part short; and a choice of parts may be left",
    run: () => {
      let [tried, left] = [0, 0];
      for (const n of SEEDS.slice(0, 4))
        for (const s of run(n, "regular", takesParts)) {
          if (on(s) || s.screen.screen === "over") continue;
          const g = gameForRun(game, s.run);
          for (const l of legalActions(g, s)) {
            const r = step(g, s, l.action);
            if (!r.ok) continue;
            if (s.run.relics.length > 0) tried++;
            if (l.action.t === "leaveRelic") left++;
            expect(r.state.run.relics, l.key).toEqual(expect.arrayContaining([...s.run.relics]));
          }
        }
      expect(tried).toBeGreaterThan(500);
      expect(left).toBeGreaterThan(3);
    },
  },
  "plate-and-takers": {
    says: "yes",
    shows: "with the part her Block stands turn after turn, less the hits it stops; the Scab's Bailiff halves it before his hit, and after a Magnet's Strip the Armour there is none",
    run: () => {
      const parts: readonly PartKey[] = ["unbending_plate"];
      const alone = (s: GameState): GameState => only(s, (e) => standing(s).includes(e.uid));
      const s = blockIs(room("a1-bridge", { parts }), 500);
      expect(blockOf(rides(s))).toBe(500 - hitsOn(s).reduce((n, h) => n + h, 0));
      expect(blockOf(rides(blockIs(room("a1-bridge"), 500)))).toBe(0);
      const scab = blockIs(rides(alone(room("a1-first-boots", { parts, debt: owes([GIFT.grind]) }))), 500);
      const [closing, blow] = hitsOn(scab) as [number, number];
      expect(blockOf(rides(scab))).toBe(500 - closing - Math.round((500 - closing) / 2) - blow);
      const framer = blockIs(room("a3-bids", { parts }), 500);
      expect(shows(framer, his(framer, "framer"))).toBe("Strip the Armour");
      expect(blockOf(rides(framer))).toBe(0);
    },
  },
  "shop-again": {
    says: "no",
    shows: "over a dozen runs no way on from a shop, or from any stop after it, leads back to it, and the next shop sells other things",
    run: () => {
      let shops = 0;
      for (const n of SEEDS) {
        const been: string[] = [];
        const stocks: string[] = [];
        for (const s of run(n, "regular", to("shop"))) {
          for (const k of keysOf(s)) if (k.startsWith("travel:")) expect(been).not.toContain(`${s.run.act}:${k.slice(7)}`);
          if (s.screen.screen !== "fence") continue;
          const here = `${s.run.act}:${s.run.map!.at}`;
          if (been.at(-1) === here) continue;
          been.push(here);
          const stock = JSON.stringify([s.screen.stock.cards.map((c) => c.offer.card), s.screen.stock.relics.map((r) => r.relic)]);
          expect(stocks).not.toContain(stock);
          stocks.push(stock);
          shops++;
        }
      }
      expect(shops).toBeGreaterThan(SEEDS.length);
    },
  },
  "two-cards-out": {
    says: "no",
    shows: "a rich run takes one card out and the shop lists no other; the next shop asks the answer's number more; a Stash's card taken out leaves the price as it was",
    run: (a) => {
      const s = shop(1, (r) => void (r.gold = 9999));
      const out = keysOf(s).filter((k) => k.startsWith("removeCard:"));
      expect(out.length).toBeGreaterThan(1);
      const one = stepped(s, out[0]!);
      expect(keysOf(one).filter((k) => k.startsWith("removeCard:"))).toEqual([]);
      expect(a).toContain(`asks ${asksToRemove(one.run) - asksToRemove(s.run)} coin more`);
      let stash = 0;
      for (const n of SEEDS) {
        const at = atStop("stash", 1, n);
        const head = at.screen.screen === "reward" ? at.screen.queue[0] : undefined;
        const i = head?.choice === "thing" ? head.options.findIndex((x) => x.gives === "deck" && x.does === "remove") : -1;
        if (i < 0) continue;
        const into = stepped(at, keysOf(at).find((k) => k.startsWith("takeThing:") && k.endsWith(String(i)))!);
        const less = stepped(into, keysOf(into).find((k) => k.startsWith("removeCard:"))!);
        expect(Object.keys(less.run.deck)).toHaveLength(Object.keys(at.run.deck).length - 1);
        expect(asksToRemove(less.run)).toBe(asksToRemove(at.run));
        stash++;
      }
      expect(stash).toBeGreaterThan(0);
    },
  },
  "new-act-keeps": {
    says: "fact",
    shows: "runs with parts, coin and a debt cross into each act on both settings: the deck, the parts, the coin, the blessings and the debts are the same after, and she has the answer's share of her lost health back",
    run: (a) => {
      for (const difficulty of ["regular", "hard"] as const) {
        const got: string[] = [];
        for (let actNo = 2; actNo <= 4; actNo++) {
          let s = until(4, (x) => x.run.act === actNo - 1 && atBoss(x), difficulty, takesParts);
          s = structuredClone(s);
          Object.assign(s.run, { hp: 20, maxHp: 120, gold: 321, mech: { ...s.run.mech, [DEBT]: owing(game, ["frenzy"], ["callus"]) } });
          s = wonHere(nextFight(game, s, fight("a1-first-boots")));
          let before = s;
          for (let i = 0; s.run.act === actNo - 1; i++) {
            if (i > 40) throw new Error("the act goes on");
            before = s;
            s = stepped(s, onward(keysOf(s)));
          }
          const holds = (x: GameState) => ({ deck: Object.keys(x.run.deck).length, parts: x.run.relics, coin: x.run.gold, gifts: debtRunOf(x.run)!.blessings, owed: debtRunOf(x.run)!.owed });
          expect(before.run.relics.length).toBeGreaterThan(0);
          expect(holds(s)).toEqual(holds(before));
          const share = (s.run.hp - before.run.hp) / (before.run.maxHp - before.run.hp);
          got.push(share === 1 ? "all" : shareWord(share));
        }
        const [second, third, last] = got;
        if (difficulty === "regular") expect(third).toBe(second);
        expect(a).toContain(difficulty === "regular" ? `${second} the health you've lost, but only ${last} of it before the last fight` : `${second} going into Act 2, ${third} into Act 3 and ${last} before the last fight`);
      }
    },
  },
  "street-while-under": {
    says: "yes",
    shows: "on a dozen maps the way down leaves the third row alone; the first way up comes out on the street the answer's number of rows further on, the end of the road one more; and no stop of the street past that row leads down",
    run: (a) => {
      for (const n of SEEDS) {
        const { stops } = makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), 1);
        const by = (id: string) => stops.find((x) => x.id === id)!;
        const down = stops.filter((x) => x.detour === true), street = stops.filter((x) => x.detour !== true);
        const mouths = street.filter((x) => x.to.some((to) => by(to).detour === true));
        expect(mouths.map((x) => x.row)).toEqual(street.filter((x) => x.row === 2).map(() => 2));
        const missed = down.flatMap((x) => x.to.filter((to) => by(to).detour !== true).map((to) => by(to).row - 3));
        expect(missed).toEqual([3, 4]);
      }
      expect(a).toContain("three stops of the street, or four if you stay for the hard fight");
      expect(a).toContain("after your third stop");
    },
  },
  "after-a-lost-run": {
    says: "no",
    shows: "after ten runs lost on Hard in Act 3 a new one has the first one's deck, coin, health and no part, and no board lies out; after one won on Hard three do",
    run: () => {
      const over = (result: "won" | "lost"): GameState => {
        const s = structuredClone(until(2, (x) => x.run.act === 3, "hard"));
        s.screen = { screen: "over", result } as never;
        return s;
      };
      const starts = (profile: Profile) => {
        const { run: r } = newRun(game, { seed: seed(9), difficulty: "regular", profile });
        return { deck: Object.values(r.deck).map((c) => [c.card, c.tier]), coin: r.gold, health: [r.hp, r.maxHp], parts: r.relics };
      };
      let profile: Profile = NEW_PROFILE;
      const lost = over("lost");
      for (let i = 0; i < 10; i++) profile = profileAfterRun(profile, lost, game);
      expect(starts(profile)).toEqual(starts(NEW_PROFILE));
      expect(starts(profile).parts).toEqual([]);
      expect(DEALS.offered(profile)).toEqual([]);
      expect(DEALS.offered(profileAfterRun(profile, over("won"), game))).toHaveLength(3);
    },
  },
  "down-the-stairs": {
    says: "no",
    shows: "at Boots on the Stair the first ride lets one of three hit her, the next all three, and no foe has lost health; there is no second fall",
    run: () => {
      const s = marked(edit(game, fightOf(game, fight("a1-first-boots"), STARTER), (es) => void (es.run.hp = es.run.maxHp = 900)), { grip: 9 }), next = rides(s);
      const moves = (x: GameState): number => hitsOn(x).length;
      expect(viewOf(s).ride.trick?.n).toBe(2);
      expect(moves(next) - moves(s)).toBe(2);
      expect(foeHp(next)).toEqual(foeHp(s));
      expect(viewOf(next).ride.trick).toBeUndefined();
    },
  },
  "on-my-jacket": {
    says: "fact",
    shows: "at Scouts a landing with him holding on costs what the answer says on each setting and the one that wins nothing; a ride costs no Grip to tear loose, and he loses half of what the landing would have dealt",
    run: (a) => {
      for (const [difficulty, said] of [["regular", /costs you (\d+) health/], ["hard", /or (\d+) on Hard/]] as const) {
        const s = edit(game, fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2, difficulty }), (es) => { for (const e of es.enc.enemies) { e.hp = e.maxHp = 900; e.block = 0; } es.enc.player.block = 99; });
        const up = marked(lined(s, 40), { grip: 1 });
        expect(hp(up) - hp(lands(up)), difficulty).toBe(Number(said.exec(a)![1]));
        const dealt = foeHp(up)[0]! - foeHp(lands(up))[0]!, rode = rides(up);
        expect(foeHp(up)[0]! - foeHp(rode)[0]!).toBe(Math.floor(dealt / 2));
        expect([hp(up) - hp(rode) > 0, lineIn(game, rode).grip]).toEqual([true, 1]);
      }
    },
  },
  "bailiff-hits-harder": {
    says: "fact",
    shows: "a Bailiff alone with her hits for twice as much on turn 3 as on turn 2; knocked out he is back in the next fight (that paying him is for good: after-paying)",
    run: () => {
      let s = room("a1-first-boots", { debt: owes([GIFT.hands]) });
      const hits: number[] = [];
      for (let i = 0; i < 3; i++) {
        const alone = only(s, (e) => standing(s).includes(e.uid));
        hits.push(hitsOn(alone).slice(viewOf(alone).closing.next > 0 ? 1 : 0).reduce((n, h) => n + h, 0));
        s = rides(alone);
      }
      expect(hits[2]).toBe(hits[1]! * 2);
      const out = lands(lined(s, HUGE), foes(s).indexOf(standing(s)[0]!));
      expect(on(out), "he fell with the rest").toBe(false);
      expect(standing(nextFight(game, out, fight("a1-pilgrims")))).toHaveLength(1);
    },
  },
  "got-away": {
    says: "yes",
    shows: "in the trench the second ride in a row ends the fight with everybody standing; coin and a choice of cards follow, as after a landing that fells them all",
    run: () => {
      const s = lined(room("a2-trench"), 20), once = rides(s);
      expect(on(once)).toBe(true);
      const away = rides(once), won = wins(s);
      expect([on(away), on(won)]).toEqual([false, false]);
      expect(away.run.gold).toBeGreaterThan(once.run.gold);
      expect(away.screen.screen).toBe(won.screen.screen);
    },
  },
};
