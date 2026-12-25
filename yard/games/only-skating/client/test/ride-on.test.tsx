// RIDE ON's number: all the health she loses if she presses it now, in one number, the one the step takes off her; what it
// is made of stands under the pointer and adds up to it.
//
// Regression (2026-12-23, a stranger's report): "RIDE ON: -13 and -4 with a different sign for each. I read 13 and lost 17."
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/ride-on.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, gameForRun, legalActions, observe, redrawOtherwise, step } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import type { DebtRun, LineState } from "../../mechanics/types.ts";
import { LINE, LINE_EV } from "../../mechanics/types.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { debtIn, edit, endTurn as endTurnIn, fightOf, flat, inHand, lineIn, mechEvents, play, read } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, tricksFor, unhurt, viewOf as turnView } from "../../test/helpers/spots.ts";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { comesTo } from "../bill.ts";
import type { Left, SeenPart } from "../costs.ts";
import { costsOf, isAll, leftsOf } from "../costs.ts";
import { PartSign } from "../cost.tsx";
import { COSTS } from "../skin/palette.ts";
import { endsOn } from "../fight.tsx";
import { encounterOf, foePlate, intentOf, layoutFor } from "../table.tsx";
import { Line } from "../kerb-line.tsx";
import { LandMark } from "../land.tsx";
import { afterLine, landLine, partLine, rideLine, sumLine } from "../bill-words.ts";
import { engine } from "../engine.tsx";
import { laidChips, lessOff } from "../fight.tsx";
import type { End, Shape, SkateObs } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { litTricks, numbersOf, playLooked, played, ridden } from "../would.ts";
import { RideOn } from "../tail.tsx";
import { turnOf } from "../turn.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const inPage = (what: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what));
/** The tail on the page for a state. */
function page(s: GameState, parts?: readonly SeenPart[]): string {
  const turn = turnOf(s), block = read(gameOf(s), s).enc.player.block, c = costsOf(turn, null, null, { hp: s.run.hp, block }, null);
  return inPage(createElement(RideOn, { form: "desk", turn, name: () => "him", price: c.prices.get(turn!.sticker!), parts: parts ?? c.tail, thing: null, block, open: true, offSign: null, noGrip: false, choosing: null, asked: false, over: false, playing: false, hp: s.run.hp }));
}
/** What is written on it. */
function face(s: GameState): { readonly price: string; readonly parts: readonly string[]; /** Written under the price. */ readonly numbers: readonly string[] } {
  const m = page(s);
  return { price: /data-price="([^"]*)"/.exec(m)![1]!, parts: [...m.matchAll(/data-part="(\w+)" data-part-n="([^"]*)"/g)].map((x) => `${x[1]} ${x[2]}`), numbers: (/data-ride-parts=""[^>]*>(.*)$/s.exec(m)?.[1] ?? "").replace(/<[^>]*>/g, " ").split(/\s+/).filter((x) => x !== "") };
}
const gameOf = (s: GameState) => gameForRun(game, s.run);
const endTurn = (s: GameState): GameState => endTurnIn(gameOf(s), s).state;
const rideOf = (s: GameState): End | null => turnOf(s)?.ends.find((e) => e.kind === "ride") ?? null;
const inFight = (s: GameState): boolean => s.screen.screen === "encounter" && rideOf(s) !== null;

/** The fights of a run, each as it opens and as it is ridden on for three turns, a card played before each ride. */
function* rides(): Generator<{ readonly at: string; readonly s: GameState }> {
  for (const f of script().frames) {
    if (f.save === null) continue;
    let s = f.save as GameState;
    for (let turn = 0; turn < 4 && inFight(s); turn++) {
      yield { at: `${f.id}, ride ${turn + 1}`, s };
      const play = legalActions(gameOf(s), s).find((l) => l.action.t === "play");
      if (play !== undefined) {
        const r = step(gameOf(s), s, play.action);
        if (r.ok && inFight(r.state)) {
          s = r.state;
          yield { at: `${f.id}, ride ${turn + 1} with a card`, s };
        }
      }
      s = endTurn(s);
    }
  }
}

// Regression (2026-12-25, eight pictures of the Two Brothers and the Giant read by somebody new): LAND had a sign with the 42 that
// comes back for it, RIDE ON said 0 and no more, and it was read that nobody hits her if she rides. 12 came, and her Block took it.
describe("the blow that riding brings, where every LAND says the one that comes after it", () => {
  const behind = (key: string, block: number): GameState => edit(game, lineFor(unhurt(spotFight(key)), 40), (es) => void (es.enc.player.block = block));
  const blow = (s: GameState): number => rideOf(s)!.bill.blows.reduce((n, b) => n + (b.n ?? 0), 0);

  it("stands beside the price before her Block, however much of it that takes, and pale only while a landing is pointed at", () => {
    for (const key of ["a1-giant", "a2-ring", "a2-plank"]) {
      const s = behind(key, 99), n = blow(s), turn = turnOf(s)!, land = turn.ends.find((e) => e.kind === "land")!;
      expect(n, key).toBeGreaterThan(0);
      expect(land.trick?.mark?.most, key).toBe(true);
      expect([face(s).price, face(s).parts[0]], key).toEqual(["0", `blow ${n}`]);
      const pale = (asked: string | null): boolean | undefined => costsOf(turn, null, asked, { hp: 999, block: 99 }, null).tail.find((p) => p.part.why === "blow")?.pale;
      expect([pale(null), pale(turn.sticker), pale(land.key)], key).toEqual([false, false, true]);
    }
  });
  it("is left to the number over him where no LAND has one", () => {
    for (const key of ["a1-first-boots", "a3-boss", "a1-clock"] as const) expect(face(behind(key, 99)).parts.filter((p) => p.startsWith("blow")), key).toEqual([]);
  });
});

describe("what RIDE ON does to them", () => {
  const hold = (hp: number): GameState =>
    edit(game, lineFor(unhurt(fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2 })), 60), (es) => void (es.enc.enemies.find((e) => (e.enemy as string) === "brute")!.hp = hp));

  // Regression (2026-12-23, a player at Scouts, in hand): the way on said what the ride takes off her, and that it takes half the
  // line off him who holds her, and may fell him, stood in its tooltip alone.
  it("is on their bars while it is pointed at: how much the drag leaves him who has hold of her, and that he falls when he does", () => {
    for (const hp of [200, 5]) {
      const s = hold(hp), turn = turnOf(s)!, foes = read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp }));
      const him = read(game, s).enc.enemies.find((e) => (e.enemy as string) === "brute")!, after = read(game, endTurn(s)).enc.enemies.find((e) => e.uid === him.uid)?.hp ?? 0;
      const lefts = leftsOf(turn, null, turn.sticker, foes);
      expect(after).toBeLessThan(hp);
      expect(lefts.get(him.uid as number)).toMatchObject({ leaves: after, falls: after === 0 });
      expect([...lefts.keys()]).toEqual([him.uid]);
      // A bar has no sign of whose doing it is: his own words say that it is hers who rides on, and nothing of LAND's, which stands under it.
      const o = observe(game, s) as SkateObs, enc = encounterOf(o)!, words = (left: Left | null): string => foePlate(enc.enemies.find((e) => e.uid === him.uid)!, enc, null, null, o.gods, [], false, undefined, left).tip!;
      expect(words(lefts.get(him.uid as number)!)).toContain(after === 0 ? "Riding on puts this one out of the fight." : `Health ${hp} of ${him.maxHp}. Riding on leaves ${after} of it.`);
      expect(words(leftsOf(turn, null, null, foes).get(him.uid as number)!)).not.toContain("Riding on");
    }
  });
});

// Regression (2026-12-24, somebody new at the Ditch): with 500 on the line the flood took both of them, and the one she wasn't
// landing on kept a full red bar.
describe("whoever something besides the blow takes away", () => {
  const lefts = (s: GameState, asked: string | null = null) => leftsOf(turnOf(s), null, asked, read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp })));
  const owes = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "regrowth", god: "grind", act: 1, debt: 1 }], owed: [{ id: 1, god: "grind", blessing: "regrowth", act: 1, from: "stash" }], nextId: 2 });
  const at = (key: string, act: 1 | 2 | 3, opts = {}): GameState => unhurt(fightOf(game, fight(key), STARTER, { act, difficulty: "hard", ...opts }));
  const uids = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);

  it("has it on his own bar as a fall has it: all the flood takes, whoever is landed on, and none it leaves dry", () => {
    const s = lineFor(at("a3-ditch", 3, { debt: owes }), 900), his = debtIn(game, s).standing[0]!.uid, theirs = uids(s).filter((uid) => uid !== his);
    expect(theirs.length).toBeGreaterThan(1);
    for (const uid of theirs) expect([...lefts(s, `endTurn:land:${uid}`)].map(([x, l]) => [x, l.falls]), `landing on ${uid}`).toEqual(theirs.map((x) => [x, true]));
    expect(theirs.map((uid) => lefts(s).get(uid)?.falls)).toEqual(theirs.map(() => true));
    // Dry, and hit by nothing.
    expect(lefts(s, `endTurn:land:${theirs[0]}`).get(his)).toBeUndefined();
    // Short of it only the one she lands on is touched.
    const dry = lineFor(s, 100);
    expect([...lefts(dry, `endTurn:land:${theirs[0]}`).keys()]).toEqual([theirs[0]]);
  });

  it("is the one who leaves the Play, the one the sale lets go, and all who go home with the last one on a ride", () => {
    const play = tricksFor(at("a3-first-play", 3), [[1, "spin"], [1, "grind"], [1, "flip"]]), [a, b] = uids(play);
    expect([lefts(play, `endTurn:land:${a}`).get(a!)?.falls, lefts(play, `endTurn:land:${a}`).get(b!)?.falls]).toEqual([false, true]);
    const sale = lineFor(at("a3-bids", 3), 1), [one, other] = uids(sale);
    expect(lefts(sale, `endTurn:land:${other}`).get(one!)?.falls).toBe(true);
    const lost = edit(game, at("a3-lost", 3), (es) => void es.enc.enemies.splice(1)), turn = turnOf(lost)!;
    expect(lefts(lost, turn.sticker).get(uids(lost)[0]!)?.falls).toBe(true);
  });

  it("is named by the words of the landing that takes him, and by no others", () => {
    const s = lineFor(at("a3-ditch", 3), 900), [a, b] = uids(s), end = turnOf(s)!.ends.find((e) => e.key === `endTurn:land:${a}`)!;
    expect(end.took.find((t) => t.uid === b)).toMatchObject({ hp: 0, goes: true });
    expect(landLine(end, (uid) => `foe ${uid}`, read(game, s).enc.enemies[0]!.hp, s.run.hp).match(new RegExp(`foe ${b}[^,.]*`, "g"))).toEqual([`foe ${b} is gone`]);
  });
});

it("says which debt goes where Kick Out lands the line as they hit, as LAND does of its own, and nothing with none going", () => {
  // Regression (2026-12-24, the wiki's answers played again): the ride paid the debt, and RIDE ON said nothing of it.
  const owes = (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, god: "hands", blessing: null, act: 1, from: "stash" }], nextId: 2 });
  const up = (...keys: string[]): GameState => keys.reduce((s, k) => play(game, s, inHand(game, s, k)[0]!).state, plantHand(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, ...keys], { debt: owes })), keys, 9));
  const says = (s: GameState): readonly string[] => turnOf(s)!.ends.map((e) => (e.kind === "ride" ? rideLine(e, () => "Trooper", s.run.hp) : landLine(e, () => "Trooper", 90, s.run.hp)));
  const pays = up("kick_out", "hang_on"), short = up("kick_out", "nose_grab"), owed = (s: GameState): number => debtIn(game, s).owed.length;
  expect([owed(pays), owed(endTurn(pays))]).toEqual([1, 0]);
  expect(says(pays).length).toBeGreaterThan(1);
  for (const line of says(pays)) expect(line).toMatch(/^[^.]*, and the Catch lets one go\. You /);
  expect(owed(endTurn(short))).toBe(1);
  for (const line of says(short)) expect(line).not.toContain("lets one go");
});

// Regression (2026-12-24, the same answers): the words said the debt goes, LAND's bar had him gone, and with RIDE ON pointed at he kept a full one.
it("has a Bailiff who goes with his debt gone on his bar, by RIDE ON with Kick Out as by LAND", () => {
  const owes = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "regrowth", god: "hands", act: 1, debt: 1 }], owed: [{ id: 1, god: "hands", blessing: "regrowth", act: 1, from: "stash" }], nextId: 2 });
  const s = ["kick_out", "hang_on"].reduce((s, k) => play(game, s, inHand(game, s, k)[0]!).state, plantHand(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, "kick_out", "hang_on"], { debt: owes })), ["kick_out", "hang_on"], 9));
  const his = debtIn(game, s).standing[0]!.uid, foes = read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp }));
  expect(read(game, endTurn(s)).enc.enemies.some((e) => e.uid === his)).toBe(false);
  for (const e of turnOf(s)!.ends) expect(leftsOf(turnOf(s), null, e.key, foes).get(his as number), e.key).toMatchObject({ falls: true, signs: ["debt"] });
});

/** A trick in the line. */
const TRICKED = { cards: [{ uid: 1, key: "kickflip", tier: 0, points: 5, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 1 } }], trickPoints: 5, bar: { spin: 0, grind: 0, hands: 0, flip: 1 } };

it("names what Decay takes whatever else the ride does, at every place, and names none where nothing goes", () => {
  // Regression (2026-12-24, somebody new in the Deep Pool): the ride did something there, its words said that, and two symbols went unsaid.
  let besides = 0, none = 0;
  for (const key of FIGHT_KEYS)
    for (const bar of [[[4, "spin"], [5, "hands"]], [[4, "flip"]], []] as const) {
      const s = tricksFor(unhurt(spotFight(key)), bar), ride = rideOf(s);
      if (ride === null) continue;
      const { state, events } = endTurnIn(game, s, "ride"), went = flat(events).find((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.decayed), said = rideLine(ride, String, s.run.hp);
      if (state.screen.screen !== "encounter" || state.screen.enc.outcome !== null) continue;
      expect(/Decay takes /.test(said), `${key}: ${said}`).toBe(went !== undefined);
      if (went === undefined) none += 1;
      else if (ride.rides!.more.length > 0 || ride.took.length > 0) besides += 1;
    }
  expect(besides).toBeGreaterThan(3);
  expect(none).toBeGreaterThan(50);
});

it("tells nothing of a hidden move by what her own cards do for it, and names Decay where none of them does", () => {
  // Regression (2026-12-24): Kick Out lands the line on whoever hits her, so "Long Mask takes 80" told her that his hidden move was a hit, and
  // Decay, said to take three symbols, found a bar that had been landed.
  const at = (key: string): GameState => {
    const dealt = plantHand(game, unhurt(fightOf(game, fight("a3-blind"), [...STARTER, key], { act: 3 })), [key], 9);
    return edit(game, play(game, dealt, inHand(game, dealt, key)[0]!).state, (es) => {
      es.enc.turn = 3;
      es.enc.enemies = es.enc.enemies.filter((e) => (e.enemy as string) === "seer").slice(0, 1);
      Object.assign(lineIn(game, es.state), { closing: 1, ridden: 1 });
    });
  };
  const says = (s: GameState): string => rideLine(rideOf(s)!, () => "Long Mask", s.run.hp), kicks = at("kick_out"), grabs = at("nose_grab");
  expect(flat(endTurnIn(game, kicks, "ride").events).some((e) => e.e === "mech" && e.ev === LINE_EV.landed)).toBe(true);
  expect([rideOf(kicks)!.after, rideOf(kicks)!.took]).toEqual([null, []]);
  expect(says(kicks)).toBe("Their next moves are hidden, so you can't know what you take.");
  expect(says(grabs)).toBe("Their next moves are hidden, so you can't know what you take, only that Decay takes a hand trick.");
});

it("says that their moves are hidden only where one is, though a card in her draw pile goes for good", () => {
  // Regression (2026-12-24): the Stamp of Approval turned the line's first trick, shuffled in again by then, into a copy.
  const dealt = plantHand(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, "five_forty"], { parts: ["stamp_of_approval"] })), ["ollie", "five_forty"]);
  const both = ["ollie", "five_forty"].reduce((s, key) => play(game, s, inHand(game, s, key)[0]!).state, dealt);
  const s = edit(game, both, (es) => {
    const { piles } = es.enc, first = piles.discard.find((uid) => (uid as number) === lineIn(game, es.state).cards[0]!.uid)!;
    piles.discard = piles.discard.filter((uid) => uid !== first);
    piles.unseen = [...piles.unseen, first];
    for (const e of es.enc.enemies) e.hp = e.maxHp = 500;
  });
  const land = turnOf(s)!.ends.find((e) => e.kind === "land")!, after = step(game, s, legalActions(game, s).find((l) => (l.key as string) === land.key)!.action);
  expect(landLine(land, () => "him", 500, s.run.hp)).not.toContain("hidden");
  const then = after.ok ? after.state.run : null, gone = lineIn(game, s).cards[0]!.uid as keyof GameState["run"]["deck"];
  expect(then!.deck[gone]?.lifetime).not.toBe("run");
  expect(land.after!.takes).toBe(s.run.hp - then!.hp);
  expect(land.after!.takes).toBeGreaterThan(0);
});

describe("RIDE ON's number", () => {
  it("is the health riding on takes, over a run's fights, and what it is made of adds up to it", () => {
    let known = 0;
    for (const { at, s } of rides()) {
      const ride = rideOf(s)!, after = endTurn(s), lost = s.run.hp - after.run.hp, { price } = face(s);
      if (ride.after === null) {
        // A move of theirs is hidden: it takes health, and how much nobody knows.
        expect(price, at).toBe("−?");
        continue;
      }
      known += 1;
      if (ride.after.bail !== undefined) {
        expect(price, at).toBe(`0 → ${after.run.hp}`);
        continue;
      }
      // Where it is all she has it says the whole of it, and so how much Block she is short of.
      const comes = comesTo(ride.bill, read(gameOf(s), s).enc.player.block);
      if (lost >= s.run.hp) expect(comes, at).toBeGreaterThanOrEqual(lost);
      else expect(comes, at).toBe(lost);
      expect(price, at).toBe(comes < 0 ? `+${-comes}` : comes === 0 ? "0" : `−${comes}`);
      expect(ride.bill.parts.filter((x) => x.why === "asks" && x.name === undefined), at).toEqual([]);
    }
    expect(known).toBeGreaterThan(200);
  }, 240_000);

  it("hangs on no card nobody has seen", () => {
    for (const { at, s } of rides())
      for (let way = 0; way < 2; way++) {
        const other = cloneState(s);
        redrawOtherwise(other, way);
        expect(rideOf(other)?.after?.takes ?? null, at).toBe(rideOf(s)!.after?.takes ?? null);
      }
  }, 240_000);

  it("holds their hits, their closing in and falling off in one number, with a line for each under the pointer", () => {
    // Three rides in with no Grip and a trick in the line: they hit her, close in, and she falls off.
    const s = edit(game, fightOf(game, fight("a1-example"), STARTER), (es) => {
      es.enc.player.block = 0;
      const line = es.enc.mech![LINE] as unknown as LineState;
      Object.assign(line, { ...TRICKED, closing: 2, grip: 0 });
    });
    const ride = rideOf(s)!, lost = s.run.hp - endTurn(s).run.hp;
    const of = (why: string): number => ride.bill.parts.find((x) => x.why === why)?.n ?? 0, hits = ride.bill.blows.reduce((n, b) => n + (b.n ?? 0), 0);
    expect(of("closes")).toBeGreaterThan(0);
    expect(of("falls")).toBeGreaterThan(0);
    expect(hits + of("closes") + of("falls")).toBe(lost);
    // The hits stand over whoever deals them, and what riding adds beside the price.
    expect(face(s).price).toBe(`−${lost}`);
    expect([...face(s).parts].sort()).toEqual([`closes ${of("closes")}`, "energy 2", `falls ${of("falls")}`]);
    expect(sumLine(ride, 0)).toBe(`${hits} from their hits, ${of("closes")} as they close in and ${of("falls")} for the wipe-out.`);
    expect(afterLine(ride, s.run.hp)).toBe(`You take ${lost}, wipe out and begin your next turn with 2 energy.`);
  });

  // Regression (2026-12-24, a player's reading of the page): a sign of a man with an arrow and 4 stood on the button, and the
  // words said nothing of it where her Block took it all.
  it("names what they close in with by the number on it, and what her Block takes in a line of its own", () => {
    const s = edit(game, lineFor(fightOf(game, fight("a1-example"), STARTER), 12), (es) => {
      Object.assign(es.enc.mech![LINE] as unknown as LineState, { closing: 2, grip: 1 });
      es.enc.player.block = 99;
    });
    const ride = rideOf(s)!, closes = ride.bill.parts.find((p) => p.why === "closes")!.n, hits = ride.bill.blows.reduce((n, b) => n + (b.n ?? 0), 0);
    expect([ride.after!.takes, face(s).parts]).toEqual([0, [`closes ${closes}`]]);
    expect(sumLine(ride, 99)).toBe(`${hits} from their hits and ${closes} as they close in, less the ${hits + closes} your Block takes.`);
  });

  // Regression (2026-12-24, the same player, who tore loose of a Greedygut with no Grip): 2 energy came next turn in place of 3,
  // and nothing on the page had said so. "You tear loose and wipe out: 4 of that." had to be read twice.
  it("has the energy her next turn begins with beside what a fall takes of her health, whether she had no Grip for their hits or tore loose of one who held her", () => {
    const at = (grip: number, held: boolean): GameState => edit(game, held ? fightOf(game, fight("a2-larder"), STARTER, { act: 2 }) : fightOf(game, fight("a1-example"), STARTER), (es) => {
      es.enc.player.block = 0;
      Object.assign(es.enc.mech![LINE] as unknown as LineState, { ...TRICKED, closing: 2, ...(held ? { grabbedBy: es.enc.enemies.find((e) => (e.enemy as string) === "brute")!.uid } : {}), grip });
    });
    const energy = (s: GameState): number => read(game, endTurn(s)).enc.player.energy;
    for (const [s, stays] of [[at(0, false), energy(at(9, false))], [at(1, true), energy(at(9, true))]] as const) {
      const ride = rideOf(s)!, falls = ride.bill.parts.find((p) => p.why === "falls")!;
      expect(ride.after!.wipeOut).toBe(true);
      expect(energy(s)).toBeLessThan(stays);
      expect(face(s).parts).toEqual(expect.arrayContaining([`falls ${falls.n}`, `energy ${energy(s)}`]));
      expect(sumLine(ride, 0)).toContain(`${falls.n} for the wipe-out`);
      expect(afterLine(ride, s.run.hp)).toContain(`begin your next turn with ${energy(s)} energy`);
      expect(partLine(ride.bill.parts.find((p) => p.why === "energy")!)).toBe(`Your next turn begins with ${energy(s)} energy instead of ${stays}.`);
    }
    expect(rideLine(rideOf(at(1, true))!, String, 60)).toContain("Tearing loose takes 2 Grip and you have 1, so you wipe out.");
  });

  // Regression (2026-12-24, three readers new to the page): the bolt and its number were read as a price of energy, and the 1 of
  // her Grip as the number of the man who closes in beside it.
  it("wears the clock before the energy her next turn begins with, and a minus on the Grip that keeps her on", () => {
    const at = (grip: number): GameState => edit(game, fightOf(game, fight("a1-example"), STARTER), (es) => {
      es.enc.player.block = 0;
      Object.assign(es.enc.mech![LINE] as unknown as LineState, { ...TRICKED, closing: 2, grip });
    });
    const signs = (s: GameState, why: string): readonly string[] => [...(new RegExp(`data-part="${why}".*?(?=data-part=|data-sign-told|$)`, "s").exec(page(s))?.[0] ?? "").matchAll(/data-glyph="(\w+)"/g)].map((m) => m[1]!);
    expect(signs(at(0), "energy")).toEqual(["turns", "energy"]);
    expect(face(at(2)).numbers).toContain("−1");
  });

  // Regression (2026-12-24, somebody new at the Prizefighter): four falls in one turn took four energy of the next, and nothing on RIDE ON or on LAND showed it.
  it("shows by every end what falls off a card leave of the next turn's energy, and nothing where it is what every turn has", () => {
    const falls = "hospital_flip";
    // Whatever gives energy every turn: Loose Trucks, Frenzy, and Pay to Play in the fight it is paid for.
    const frenzy = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1 }], letGo: [1], nextId: 2 });
    for (const [n, more, has] of [[0, 0, {}], [1, 0, {}], [4, 0, {}], ...[0, 1, 2].flatMap((n) => [[n, 1, { parts: ["loose_trucks"] }], [n, 1, { debt: frenzy }], [n, 2, { parts: ["loose_trucks"], debt: frenzy }], [n, 2, { parts: ["sponsors_sticker"], gold: 90 }]] as const)] as readonly (readonly [number, number, FightOpts])[]) {
      let s = edit(game, plantHand(game, fightOf(game, fight("a1-example"), Array.from({ length: 12 }, () => falls), { hp: 90, ...has }), Array.from({ length: Math.max(1, n) }, () => falls)), (es) => {
        es.enc.player.energy = 9;
        for (const f of es.enc.enemies) f.hp = f.maxHp = 900;
      });
      for (let i = 0; i < n; i++) s = unhurt(play(game, s, inHand(game, s, falls)[0]!).state);
      if (n === 0) s = lineFor(s, 12);
      s = edit(game, s, (es) => void ((es.enc.mech![LINE] as unknown as LineState).grip = 9));
      const usual = 3 + more;
      for (const e of turnOf(s)!.ends) {
        const begins = read(game, endTurnIn(game, s, e.key.replace("endTurn:", "")).state).enc.player.energy;
        expect([begins, e.bill.parts.filter((p) => p.why === "energy").map((p) => [p.n, p.usual])], `${e.key} after ${n} falls, ${JSON.stringify(has)}`).toEqual([Math.max(0, usual - n), n === 0 ? [] : [[begins, usual]]]);
        const strip = costsOf(turnOf(s), null, null, { hp: s.run.hp, block: 0 }, null).strips.get(e.key);
        if (e.kind === "land") expect(strip!.some((p) => p.part.why === "energy")).toBe(n > 0);
      }
      expect(face(s).parts.filter((p) => p.startsWith("energy"))).toEqual(n === 0 ? [] : [`energy ${Math.max(0, usual - n)}`]);
    }
  });

  it("has words of its own on each sign beside the price, the ones it says them in itself", () => {
    const s = edit(game, lineFor(fightOf(game, fight("a1-example"), STARTER), 12), (es) => Object.assign(es.enc.mech![LINE] as unknown as LineState, { closing: 2, grip: 0 }));
    const said = rideOf(s)!.bill.parts.map(partLine), signs = [...page(s).matchAll(/<span[^>]*data-part="(\w+)"[^>]*>/g)].map((x) => /data-tip-line="([^"]*)"/.exec(x[0])?.[1]!.replaceAll("&#x27;", "'"));
    expect(signs.length).toBeGreaterThan(1);
    for (const line of signs) expect(said).toContain(line);
  });

  // One number stands on the button once: a sign alone beside the price has none (`isAll`). Beside one that has its number it has its own.
  it("says by the place's sign what the place takes, wherever another sign stands beside it", () => {
    const clock = (block: number, difficulty: "hard" | "regular" = "hard"): GameState => edit(game, lineFor(fightOf(game, fight("a1-clock"), STARTER, { difficulty, hp: 60 }), 60), (es) => {
      es.enc.turn = 2;
      es.enc.player.block = block;
      (es.enc.mech![LINE] as unknown as LineState).spot.trick!.n = 8;
    });
    const [held, open] = [clock(50), clock(0)], n = rideOf(held)!.after!.takes;
    expect(n).toBeGreaterThan(0);
    expect(face(held).price).toBe(`−${n}`);
    expect(face(held).parts.length).toBeGreaterThan(1);
    expect([face(held).parts, face(held).numbers]).toEqual([expect.arrayContaining([`place ${n}`]), expect.arrayContaining([String(n)])]);
    expect(rideOf(open)!.after!.takes).toBeGreaterThan(n);
    expect(face(open).numbers).toContain(String(n));
    // The hour the hand stays at is by the dial where it is another number than what it costs: half of it, on Regular.
    const half = clock(50, "regular"), by = (s: GameState) => costsOf(turnOf(s)!, null, null, { hp: 60, block: 50 }, null).tail.find((p) => p.part.why === "place");
    expect([by(held), by(half)]).toMatchObject([{ n: 8 }, { n: 4, stays: "8" }]);
    expect(by(held)!.stays).toBeUndefined();
    expect(face(half).numbers).toContain("8");
    expect(rideOf(half)!.words).toContain("the hand stays at eight.");
    // Nor a fourth time at the top left (somebody new, 2026-12-24): it stands over the clock and on both ends.
    const o = client.engine.observe(held), at = { theirs: false, line: null, ride: false, thing: false, foe: null } as const;
    expect(endsOn(o, encounterOf(o)!, null, at).costs.place).toBeNull();
  });
});

// Regression (2026-12-23, seen on a phone at the Last Park): the row of what the Receiver takes stood under a narrow LAND and
// pushed it up over the line's counts, so that neither was read.
describe("LAND on a phone", () => {
  it("is one row at one height, whatever the Receiver would take", () => {
    const s = lineFor(fightOf(game, fight("a1-example"), STARTER), 12), turn = turnOf(s)!, end = turn.ends.find((e) => e.kind === "land")!;
    const price = costsOf(turn, null, null, { hp: s.run.hp, block: 0 }, null).prices.get(end.key)!;
    const [plain, collected] = [end, { ...end, collects: { n: 78, blow: { n: 46, times: 1 } } }].map((e) => inPage(createElement(LandMark, { end: e, price, at: { x: 40, y: 100 }, look: { size: "phone", parts: 1 }, name: () => "him", his: 40, hp: s.run.hp, block: 0, points: false, aimed: false, parts: [], thing: null, taken: false })));
    const strip = (m: string): string => /<span data-strip.*$/s.exec(m)![0];
    expect(collected).toMatch(/<button[^>]*top:100px/);
    expect(strip(collected!)).toBe(strip(plain!));
  });
});

describe("what stands beside a price", () => {
  const part = (why: "asks" | "grip" | "energy", n: number): SeenPart => ({ key: why, part: { why, n, ...(why === "asks" ? { name: "Rail Burn" } : {}) }, n, pale: false, would: false });
  // Regressions (2026-12-24, somebody who added up nineteen turns from the page): the Grip a ride costs was a mint number, as what
  // she gains is; and beside another sign Rail Burn's had no number, for being all of the price.
  it("is a cost with its minus where it is a Grip, and has its number where another stands beside it", () => {
    const [burn, grip] = [part("asks", 4), part("grip", 1)], drawn = inPage(createElement(PartSign, { part: grip, h: 20, thing: null }));
    expect(drawn).toContain("\u22121");
    expect(drawn).not.toContain(COSTS.hers);
    expect([isAll(burn, { n: 4, fatal: false }, [burn]), isAll(burn, { n: 4, fatal: false }, [burn, grip])]).toEqual([true, false]);
  });

  // Regression (2026-12-24, seen on the page): a number in no splash stood last on RIDE ON, and the tail's rim went through it.
  it("ends in a splash on RIDE ON, where the tail is round", () => {
    const m = page(fightOf(game, fight("a1-example"), STARTER), [part("asks", 4), part("grip", 1)]);
    expect([...m.matchAll(/data-part="(\w+)"/g)].map((x) => x[1])).toEqual(["grip", "asks"]);
  });
});

describe("what a foe's next turn is said to be", () => {
  const first = (s: GameState, enemy: string) => {
    const enc = observe(game, s).screen as Extract<ReturnType<typeof observe>["screen"], { readonly view: "encounter" }>, e = enc.enemies.find((x) => (x.enemy as string) === enemy)!;
    return intentOf(e, enc)!.chips;
  };
  // Regression (2026-12-24, somebody new at Suet the Cook): the arrow with 11 beside his cleaver was taken for next turn's blow, and is three turns off.
  it("has no sign of a harder hit that isn't in it, whose number is in the hit's own words", () => {
    const chips = first(spotFight("a2-boss"), "cook"), { grows } = turnView(spotFight("a2-boss"));
    expect(grows.map((g) => g.soon)).toEqual([false]);
    expect(chips.map((c) => c.glyph)).not.toContain("grows");
    expect(chips[0]!.tip).toContain(`The next Cleaver does ${grows[0]!.to}.`);
  });
  // Regression (the same): a Greedygut nobody had hurt said only what he bites for, and healed 3 of the landing.
  it("says what he heals if he is hurt by then, once she has a line to hurt him with", () => {
    const bites = edit(game, spotFight("a2-larder"), (es) => void es.enc.enemies.forEach((e) => (e.intent = { ...e.intent!, action: game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.name === "Take a Bite")!.id }))), says = (s: GameState): string => first(s, "brute")[0]!.tip;
    expect(says(bites)).not.toContain("Heals");
    expect(says(lineFor(bites, 20))).toMatch(/Heals itself for \d+, if hurt by then\.$/);
  });
});

describe("a gift of the gods that a landing pays for", () => {
  // Regression (2026-12-24, seen on the page): Blood In takes 1 as she lands, wherever she is, and it stood in the place's sign as the place's.
  it("stands on the strip under the gift's name, and not in the place's sign", () => {
    const id = "bloodIn", s = lineFor(unhurt(fightOf(game, fight("a1-example"), STARTER, { debt: (r) => ({ ...r, blessings: [{ id, god: blessingDef(id).god, act: 1, debt: 1 }] }) })), 12);
    const turn = turnOf(s)!, c = costsOf(turn, null, null, { hp: s.run.hp, block: read(game, s).enc.player.block }, null), landing = turn.ends.find((e) => e.kind === "land")!;
    expect(c.place).toBeNull();
    expect(c.strips.get(landing.key)!.map((p) => p.part)).toContainEqual(expect.objectContaining({ why: "asks", name: blessingDef(id).name, god: blessingDef(id).god, n: 1 }));
    // Under the pointer too (2026-12-24, somebody new: "many landings cost 1 health and LAND does not say what for").
    expect(sumLine(landing, read(game, s).enc.player.block)).toContain(`1 to ${blessingDef(id).name}`);
    expect(partLine(landing.bill.parts.find((p) => p.why === "asks")!)).toBe("It takes 1 health.");
  });
});

describe("a ride past Crumple Zone and One of These Days", () => {
  const up = (keys: readonly CardKey[], o: { readonly block?: number; readonly fixed?: readonly CardKey[] } = {}): GameState => {
    const dealt = edit(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, ...keys])), (es) => { for (const c of Object.values(es.run.deck)) if (o.fixed?.includes(c.card as string as CardKey) === true) Object.assign(c, { tier: 1 }); });
    return edit(game, keys.reduce((s, k) => play(game, s, inHand(game, s, k)[0]!).state, plantHand(game, dealt, keys, 9)), (es) => void (es.enc.player.block = o.block ?? 0));
  };
  const line = (s: GameState): LineState => read(game, s).enc.mech![LINE] as unknown as LineState;
  const points = (s: GameState): number => line(s).trickPoints + line(s).plainPoints;

  it("says how many points go off the line in her place, and its parts and the blows come to what she takes", () => {
    for (const [keys, o] of [[["nine_hundred", "crumple_zone"], {}], [["crumple_zone"], {}], [["crumple_zone"], { fixed: ["crumple_zone"] }], [["nine_hundred", "crumple_zone"], { block: 3, fixed: ["crumple_zone"] }]] as const) {
      const s = up(keys, o), ride = rideOf(s)!, after = endTurn(s), block = read(game, s).enc.player.block, off = ride.bill.parts.find((p) => p.why === "line")!;
      expect(off.n, keys.join()).toBe(points(s) - points(after));
      expect(comesTo(ride.bill, block), keys.join()).toBe(s.run.hp - after.run.hp);
      expect(ride.after!.takes).toBe(s.run.hp - after.run.hp);
      expect(face(s).parts).toContain(`line ${off.n}`);
    }
    const s = up(["nine_hundred", "crumple_zone"]);
    expect(rideOf(s)!.after!.takes).toBe(0);
    expect(rideLine(rideOf(s)!, () => "him", s.run.hp)).toMatch(/(^| )Their hits take \d+ points off your line\. You take nothing(, and Decay takes [^.]+)?\.$/);
    // Each blow stands over whoever makes it, though the line takes the whole of them all.
    const blows = flat(endTurnIn(gameOf(s), s).events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" && e.attack ? [e.amount] : []));
    expect([rideOf(s)!.bill.blows.map((b) => b.n), blows.length > 0]).toEqual([blows, true]);
  });

  it("strikes the points that would go off each trick of the line, down to what the ride leaves it", () => {
    const s = up(["nine_hundred", "crumple_zone"]), o = engine.observe(s), left = ridden(o)!, chips = laidChips(mechOf(o)!.line, o, [], left, true);
    expect(chips.map((c) => [c.had, c.points])).toEqual(line(s).cards.map((c, i) => [c.points, line(endTurn(s)).cards[i]!.points]));
    const hits = mechEvents(endTurnIn(gameOf(s), s).events).flatMap((e) => (e.ev === LINE_EV.crumpled ? [e.n] : []));
    expect(hits.length).toBeGreaterThan(1);
    expect(lessOff(mechOf(o), hits)!.line.cards.map((c) => c.points)).toEqual(line(endTurn(s)).cards.map((c) => c.points));
  });

  // Regression (somebody new to it, 2026-12-24): they rode on for the line of 20 to stay, and it was 13; the ride had only its health on it.
  it("strikes the sign that would go off the bar on its card, and the number she has before the smaller one", () => {
    const s = up(["ollie_flip", "ollie_180"]), o = engine.observe(s), v = mechOf(o)!.line, left = ridden(o)!, chips = laidChips(v, o, [], left, true), after = mechOf(engine.observe(endTurn(s)))!.line;
    expect(chips.map((c) => c.going)).toEqual([{ flip: 1 }, undefined]);
    expect([v.bar.flip, after.bar.flip, after.bar.spin]).toEqual([1, 0, 1]);
    const lies = layoutFor({ size: { w: 1728, h: 934 }, form: "desk" } as Parameters<typeof layoutFor>[0], encounterOf(o)!).line, lineSeen = (then: typeof left | null) => inPage(createElement(Line, { line: v, lies, cards: then === null ? laidChips(v, o, [], null) : chips, turn: o.turn, dealt: true, land: () => undefined, blocked: () => false, then, k: 1 }));
    expect(lineSeen(left)).toMatch(/data-puts="flip:1" data-goes-off=""/);
    expect(/data-total-had="(\d+)"/.exec(lineSeen(left))?.[1]).toBe(String(Math.round(numbersOf(o)!.line.total as number)));
    expect(lineSeen(null)).not.toMatch(/data-goes-off|data-total-had/);
  });

  it("says beside the fall what it makes One of These Days, the once", () => {
    const s = up(["one_of_these_days"]), after = endTurn(s);
    expect(face(s).parts).toContain("learns 5");
    expect(rideOf(s)!.bill.parts.find((p) => p.why === "learns")).toMatchObject({ name: "One of These Days", n: points(after) - points(s) });
    expect(face(edit(game, after, (es) => void (es.enc.player.block = 0))).parts.some((p) => p.startsWith("learns"))).toBe(false);
  });
});

it("lights the tricks that From the Top would bring back while it is held, and those of the landing she points at once it lies there", () => {
  const s = plantHand(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, "kickflip", "salad_grind", "from_the_top"])), ["kickflip", "salad_grind", "from_the_top"], 9);
  const put = (x: GameState, k: CardKey): GameState => play(game, x, inHand(game, x, k)[0]!).state;
  const two = put(put(s, "kickflip"), "salad_grind"), o = engine.observe(two), uid = inHand(game, two, "from_the_top")[0]!;
  const then = played(two, playLooked(o, uid, null)!)!, uids = (x: GameState): number[] => (read(game, x).enc.mech![LINE] as unknown as LineState).cards.map((c) => c.uid as number);
  expect([...litTricks(o, { now: numbersOf(o)!, then }, null)].filter((x) => uids(two).includes(x))).toEqual([uids(two)[0]]);
  expect(litTricks(o, null, null).size).toBe(0);
  const three = put(two, "from_the_top"), on = engine.observe(three), land = on.turn!.ends.find((e) => e.kind === "land")!.key;
  expect([...litTricks(on, null, land)].sort()).toEqual([uids(three)[0], uids(three)[2]].sort());
  expect(laidChips(mechOf(on)!.line, on, [], null, false, litTricks(on, null, land)).map((c) => c.lit === true)).toEqual([true, false, true]);
});

it("whoever a landing fells and is up again is told of with the health he is left, once all it sets off is over", () => {
  // Under Encore all of them get up, and Dominoes then takes the health of each off the others: the small ones are down for good, the big one has a little less, and loses nothing for his own.
  const tuning = "deal-encore", dealt = plantHand(game, unhurt(fightOf(game, fight("a1-first-boots"), [...STARTER, "dominoes", "nine_hundred"])), ["dominoes", "nine_hundred"], 9);
  const line = (["dominoes", "nine_hundred"] as const).reduce((s, k) => play(game, s, inHand(game, s, k)[0]!).state, dealt);
  const s = edit(game, { ...line, run: { ...line.run, tuning } }, (es) => es.enc.enemies.forEach((e, i) => Object.assign(e, { hp: 5, maxHp: i < 2 ? 20 : 2000 })));
  const foe = read(gameOf(s), s).enc.enemies[0]!.uid as number, end = turnOf(s)!.ends.find((e) => e.key === `endTurn:land:${foe}`)!;
  const left = read(gameOf(s), endTurnIn(gameOf(s), s, `land:${foe}`).state).enc.enemies.map((e) => [e.uid as number, e.hp]);
  expect(end.took.flatMap((t) => (t.twice === true ? [] : [[t.uid, t.up]]))).toEqual(left);
  expect(left).toEqual([[end.took.at(-1)!.uid, 420]]);
});
