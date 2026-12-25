// What the page says an end of the turn does, where it once said something else than what came: each of these was found by
// playing fights by chance and holding every promise against the step (client/test/truth.test.tsx), and stands here planted,
// so that it is asked whatever the chance deals. Run: `pnpm vitest run games/only-skating/test/said.test.ts`.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { blowsOf, endTurnPlan, gameForRun, intentHidden, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHT_KEYS, STARTER } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { CAUGHT, lineAmountNow } from "../mechanics/line/observe.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import { closesAnyway } from "../mechanics/line/ride.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { KINDS, LINE_EV } from "../mechanics/types.ts";
import type { BlessingId, LineState } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { edit, endTurn, flat, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { spotFight, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

/** The debts of these gifts, each still owed. */
const owes = (...gifts: readonly BlessingId[]): Pick<FightOpts, "debt"> => ({
  debt: (r) => ({ ...r, blessings: gifts.map((id, i) => ({ id, god: blessingDef(id).god, act: 1 as const, debt: i + 1 })), owed: gifts.map((id, i) => ({ id: i + 1, god: blessingDef(id).god, blessing: id, act: 1 as const, from: "stash" as const })), nextId: gifts.length + 1 }),
});
const foeOf = (s: GameState, enemy: string): number => read(game, s).enc.enemies.find((e) => (e.enemy as string) === enemy)!.uid as number;
const stands = (s: GameState, uid: number): boolean => s.screen.screen === "encounter" && read(game, s).enc.enemies.some((e) => (e.uid as number) === uid);
const healthIn = (s: GameState, uid: number): number => read(game, s).enc.enemies.find((e) => (e.uid as number) === uid)?.hp ?? 0;
/** The Style of the deck out, as if played, and nobody only just in. */
const wears = (s: GameState, style: string): GameState => edit(game, s, (es) => {
  const uid = Object.values(es.run.deck).find((c) => (c.card as string) === style)!.uid, p = es.enc.piles;
  p.hand = p.hand.filter((h) => h.uid !== uid);
  p.unseen = p.unseen.filter((u) => u !== uid);
  p.window = p.window.filter((u) => u !== uid);
  p.habits.push(uid);
  for (const e of es.enc.enemies) e.justIn = false;
});
const withStyle = (style: string): readonly string[] => [...Array.from({ length: 8 }, () => "ollie"), style];
/** So late in the fight that they have had enough. */
const late = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.turn = lineTuning(game).closing.enough + 1));
const landsOn = (s: GameState, uid: number): string => viewOf(s).lands.find((l) => l.foe === uid)!.words;

describe("a landing says where a man stands only if he is still there", () => {
  it("not of a Bailiff whose debt it lets go: he leaves with it", () => {
    const s = tricksFor(spotFight("a1-first-boots", owes("upTheSleeve")), [[2, "grind"], [2, "hands"], [2, "flip"]]);
    const his = foeOf(s, "bailiff_hands");
    expect(landsOn(s, his)).toContain("lets one go");
    expect(landsOn(s, his)).not.toContain("stands at");
    expect(stands(endTurn(game, s, `land:${his}`).state, his)).toBe(false);
    // Nor, felled by it under Encore, that he gets back up: he is up, and leaves.
    const encore = gameForRun(game, { tuning: "deal-encore" }), weak = edit(encore, s, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === his)!.hp = 1));
    const l = viewOf(weak, encore).lands.find((x) => x.foe === his)!;
    expect([l.landing.fells.includes(his), /Bailiff (?:gets back up|stays down)/.test(l.words)]).toEqual([true, false]);
    expect(stands(endTurn(encore, weak, `land:${his}`).state, his)).toBe(false);
  });

  it("nor of one whose debt goes with whoever the place sends off", () => {
    const at = unhurt(spotFight("a2-debt", owes("upTheSleeve")));
    // He has been matched twice, and does the kind of trick her line ends on.
    const s = edit(game, tricksFor(at, [[2, "spin"]]), (es) => {
      const line = lineIn(game, es.state);
      line.tricksThisTurn = 1;
      Object.assign(line.spot.trick!, { n: 2, on: [0] });
    });
    const his = foeOf(s, "bailiff_hands");
    expect(landsOn(s, his)).toContain("your oldest debt goes with him.");
    expect(landsOn(s, his)).not.toContain("stands at");
    expect(stands(endTurn(game, s, `land:${his}`).state, his)).toBe(false);
  });

  it("and it fells nobody who goes home because the one it is about is down", () => {
    // Old No without a sign of his up, and a Bailiff on his right.
    const at = edit(game, spotFight("a1-under-last", owes("upTheSleeve")), (es) => {
      es.enc.enemies = es.enc.enemies.filter((e) => ["old_no", "bailiff_hands"].includes(e.enemy as string)).sort((a, b) => Number((b.enemy as string) === "old_no") - Number((a.enemy as string) === "old_no"));
      for (const e of es.enc.enemies) e.hp = 5;
    });
    const s = tricksFor(at, [[900, "spin"]]), boss = foeOf(s, "old_no");
    expect(read(game, s).enc.enemies).toHaveLength(2);
    const l = viewOf(s).lands.find((x) => x.foe === boss)!;
    expect([l.landing.fells, l.landing.endsFight]).toEqual([[boss], true]);
    expect(l.words).toContain("Whoever is left goes home.");
  });
});

describe("a landing says he stands where he stands once all of it is through with him", () => {
  it.each([
    // They close in all the same, and Mosh Pit Pass pays every one of them four times that.
    ["what a part of hers does to them", () => late(tricksFor(unhurt(spotFight("a1-first-boots", { parts: ["pit_pass"] })), [[2, "spin"]]))],
    // Every second turn a tram goes through the row, after the landing.
    ["what the place does to them", () => edit(game, tricksFor(unhurt(spotFight("a1-again")), [[2, "spin"]]), (es) => void (es.enc.turn = 2))],
    // Three kinds landed are 15 Block for Patchwork Deck, and Gravel Rash has the foe on least health take as much.
    ["what a Style does to one of them", () => wears(tricksFor(unhurt(spotFight("a1-first-boots", { parts: ["patchwork_deck"] }, withStyle("gravel_rash"))), [[1, "spin"], [1, "grind"], [1, "flip"]]), "gravel_rash")],
  ])("%s", (_, make) => {
    const s = edit(game, make(), (es) => es.enc.enemies.forEach((e, i) => {
      e.hp = e.maxHp = 200 + i;
      // They do nothing on their turn: where they stand after it is where the landing left them.
      e.intent = null;
    }));
    const { uid } = read(game, s).enc.enemies[0]!, said = Number(/ stands at (\d+)\./.exec(landsOn(s, uid))![1]);
    expect(said).toBe(healthIn(endTurn(game, s, `land:${uid}`).state, uid));
    expect(200 - said).toBeGreaterThan(viewOf(s).lands[0]!.landing.deals);
  });
});

it("a closing-in hit that Hangtime puts on her line is said to go there, and not to hurt her", () => {
  const s = late(wears(tricksFor(unhurt(spotFight("a1-first-boots", {}, withStyle("hangtime"))), [[2, "spin"]]), "hangtime"));
  const { uid } = read(game, s).enc.enemies[0]!, hit = closesAnyway(read(game, s), lineIn(game, s)), words = landsOn(s, uid);
  const after = lineIn(game, endTurn(game, s, `land:${uid}`).state);
  expect(hit).toBeGreaterThan(0);
  expect(after.plainPoints + after.trickPoints).toBe(hit * 5);
  expect(words).toContain(`They close in for ${hit} all the same: that's ${hit * 5} points on your line, and nothing off you.`);
});

it("who comes once the last of them has left with his debt finds the line landed and gone", () => {
  // The next one costs her a health for each spin on the line that lets him in.
  const at = unhurt(spotFight("a3-early", owes("upTheSleeve"))), s = edit(game, tricksFor(at, [[2, "spin"], [2, "hands"], [2, "flip"]]), (es) => {
    es.enc.enemies = es.enc.enemies.slice(-1);
    // A Hat Trick is enough for a debt.
    es.run.act = 1;
  });
  const { uid } = read(game, s).enc.enemies[0]!, l = viewOf(s).lands[0]!, to = endTurn(game, s, `land:${uid}`).state;
  expect([l.letsGo, stands(to, uid as number), read(game, to).enc.enemies.length]).toEqual([1, false, 1]);
  expect(l.words).not.toContain("you lose");
  expect(to.run.hp).toBe(s.run.hp);
});

it("who comes once the place has sent the last of them home with his debt finds the line still there", () => {
  const at = unhurt(spotFight("a3-early", owes("upTheSleeve"))), s = edit(game, tricksFor(at, [[2, "spin"], [2, "spin"]]), (es) => {
    const [first] = es.enc.enemies, last = es.enc.enemies.at(-1)!;
    Object.assign(first!, { hp: 1, block: 0 });
    es.enc.enemies = [first!, last];
  });
  const { uid } = read(game, s).enc.enemies[0]!, l = viewOf(s).lands.find((x) => x.foe === (uid as number))!, to = endTurn(game, s, `land:${uid}`).state;
  expect([l.letsGo, read(game, to).enc.enemies.length]).toEqual([0, 1]);
  expect(l.words).toContain("you lose 4 health");
  expect(s.run.hp - to.run.hp).toBe(4);
});

it("the Whistle takes every foe's turn, his too whose kind of trick is done again as she rides", () => {
  // Ghost Ride does the trick before it again: a hand trick, and the Bailiff who has come about those does nothing in a turn without one.
  const s = edit(game, unhurt(spotFight("a3-early", { parts: ["provosts_whistle"] }, ["ghost_ride", ...Array.from({ length: 8 }, () => "ollie")])), (es) => {
    const uid = Object.values(es.run.deck).find((c) => (c.card as string) === "ghost_ride")!.uid as number, other = Object.values(es.run.deck).find((c) => (c.card as string) === "ollie")!.uid as number;
    const hands = { spin: 0, grind: 0, hands: 1, flip: 0 }, line = lineIn(game, es.state);
    Object.assign(line, { ridden: 1, trickPoints: 8, bar: { ...hands }, cards: [{ uid: other, key: "tail_grab", tier: 0, points: 4, plain: false, put: hands }, { uid, key: "ghost_ride", tier: 0, points: 4, plain: false, put: { ...hands, hands: 0 } }] });
    for (const e of es.enc.enemies) e.justIn = false;
  });
  expect(viewOf(s).ride.words).toContain("Every foe loses its turn, and nobody closes in.");
  const { events } = endTurn(game, s, "ride");
  expect(mechEvents(events).some((e) => e.ev === LINE_EV.fired)).toBe(true);
  expect(flat(events as never).filter((e) => e.e === "hit" && e.target.unit === "player")).toEqual([]);
});

it("nobody closes in on a landing that leaves only somebody just come", () => {
  const s = edit(game, late(tricksFor(unhurt(spotFight("a1-first-boots")), [[40, "spin"]])), (es) => {
    es.enc.enemies = es.enc.enemies.slice(0, 2);
    es.enc.enemies.forEach((e, i) => Object.assign(e, i === 0 ? { hp: 5 } : { hp: 5000, maxHp: 5000, justIn: true }));
  });
  const { uid } = read(game, s).enc.enemies[0]!, to = endTurn(game, s, `land:${uid}`);
  expect(closesAnyway(read(game, s), lineIn(game, s))).toBeGreaterThan(0);
  expect(mechEvents(to.events).filter((e) => e.ev === LINE_EV.closedIn)).toEqual([]);
  expect(landsOn(s, uid as number)).not.toContain("They close in");
});

it("what is in her comes out on a landing that deals something, and on no other", () => {
  const at = edit(game, unhurt(spotFight("a4-park")), (es) => void (es.enc.enemies.find((e) => (e.enemy as string) === "velvet")!.hp = 1));
  for (const [points, comes] of [[4, true], [0, false]] as const) {
    const s = tricksFor(at, [[points, "spin"]]), her = foeOf(s, "velvet"), l = viewOf(s).lands.find((x) => x.foe === her)!;
    expect([l.landing.deals > 0, l.brings, l.words.includes("What's in her comes out.")], `${points}`).toEqual([comes, comes, comes]);
    expect(mechEvents(endTurn(game, s, `land:${her}`).events).some((e) => e.ev === LINE_EV.receiver), `${points}`).toBe(comes);
  }
});

// Regression (2026-12-25, played on Hard): with a Bailiff before her, LAND on him said only that he falls. What was left of it went on into Velvet at 1,
// and the Receiver stood there a turn early.
it("what is in her comes out where what is left of a landing on another reaches her, and LAND on him says so", () => {
  const at = edit(game, unhurt(spotFight("a4-park")), (es) => void (es.enc.enemies.find((e) => (e.enemy as string) === "velvet")!.hp = 1));
  const him = read(game, at).enc.enemies.find((e) => (e.enemy as string) !== "velvet")!;
  for (const [points, comes] of [[9999, true], [5, false]] as const) {
    const s = tricksFor(at, [[points, "grind"]]), l = viewOf(s).lands.find((x) => x.foe === (him.uid as number))!;
    expect([l.brings, l.words.includes("What's in Velvet comes out.")], `${points}`).toEqual([comes, comes]);
    expect(mechEvents(endTurn(game, s, `land:${him.uid}`).events).some((e) => e.ev === LINE_EV.receiver), `${points}`).toBe(comes);
  }
});

it("what pays for the landing that wins a fight pays where the place wins it by that landing, or later in that turn", () => {
  const parts = ["hat_on_the_ground", "strongbox"] as const;
  // The Sergeant's men go home once he is down.
  const men = edit(game, tricksFor(unhurt(spotFight("a1-sacks", { parts })), [[40, "spin"]]), (es) => {
    for (const e of es.enc.enemies) e.hp = e.maxHp = (e.enemy as string) === "sergeant" ? 5 : 4000;
  });
  // Regression (2026-12-25): the tram felled them after the landing and nothing was paid, so a turn more was worth 60 coin.
  const tram = tricksFor(edit(game, endTurn(game, unhurt(spotFight("a1-again", { parts })), "ride").state, (es) => {
    for (const e of es.enc.enemies) e.hp = 20;
  }), [[1, "spin"]]);
  for (const s of [men, tram]) {
    const boss = foeOf(s, "sergeant"), said = Number(/ (\d+) coin in the hat\./.exec(landsOn(s, boss))![1]), to = endTurn(game, s, `land:${boss}`);
    expect(said).toBe(lineTuning(game).parts.hatWin);
    expect(to.state.run.gold - s.run.gold).toBe(said + lineTuning(game).parts.strongboxPays);
  }
});

it("he is said to get back up where a sign of his that falls first is up again before the landing is on him", () => {
  // Under Encore everybody gets up once, his signs as well.
  const encore = gameForRun(game, { tuning: "deal-encore" });
  const at = edit(encore, spotFight("a1-under-last"), (es) => {
    for (const e of es.enc.enemies) e.hp = 5;
  });
  const s = tricksFor(at, [[900, "spin"]]), sign = read(encore, s).enc.enemies.find((e) => (e.enemy as string) !== "old_no")!.uid, boss = foeOf(s, "old_no");
  const l = viewOf(s, encore).lands.find((x) => x.foe === (sign as number))!;
  expect(l.landing.up).toContain(boss);
  expect(l.landing.endsFight).toBe(false);
  expect(stands(endTurn(encore, s, `land:${sign}`).state, boss)).toBe(true);
});

it("nothing is promised of a move that is hidden", () => {
  // He goes if none of their hits takes her health, and she can't see his.
  const at = tricksFor(unhurt(spotFight("a3-blind")), [[4, "spin"]]);
  const s = edit(game, at, (es) => {
    es.enc.turn = 3;
    es.enc.enemies = es.enc.enemies.filter((e) => (e.enemy as string) === "seer");
    lineIn(game, es.state).closing = 1;
    lineIn(game, es.state).ridden = 1;
  });
  expect(read(game, s).enc.enemies.some((e) => intentHidden(read(game, s), e.uid))).toBe(true);
  expect(viewOf(s).ride.trick).toBeUndefined();
  expect(viewOf(s).ride.words).not.toContain("he takes off his mask");
});

describe("a ride says of Decay what it takes", () => {
  it("whatever a loss puts on the bar just before it", () => {
    // Seeing Stars: falling off puts two spins on the bar as her turn starts, and then Decay takes one.
    const s = wears(tricksFor(unhurt(spotFight("a1-first-boots", {}, withStyle("seeing_stars"))), [[4, "spin"], [4, "grind"]]), "seeing_stars");
    const { state, events } = endTurn(game, s, "ride"), heard = mechEvents(events), { ride } = viewOf(s);
    expect(heard.some((e) => e.ev === LINE_EV.wipedOut)).toBe(true);
    expect(Object.values(ride.decay).reduce((a, b) => a + b, 0)).toBe(heard.find((e) => e.ev === LINE_EV.decayed)!.n);
    expect(ride.words).toContain("Decay takes a spin and a grind.");
    expect(lineIn(game, state).bar.grind).toBe(0);
  });
});

describe("a landing is said as the Block that comes before it leaves things", () => {
  /** On Guard with two Grip, and that Style out. */
  const guarded = (style: string, tricks: Parameters<typeof tricksFor>[1]): GameState =>
    edit(game, tricksFor(unhurt(spotFight("a1-first-boots", owes("foresight", "callus", "edge", "frenzy"), withStyle(style))), tricks), (es) => {
      lineIn(game, es.state).grip = 2;
      for (const e of es.enc.enemies) e.hp = e.maxHp = 500;
    });
  const isOn = (events: ReturnType<typeof endTurn>["events"], ev: string): boolean => mechEvents(events).some((e) => e.ev === ev);

  it("the grind It's All a Ledge puts on the bar for it is in the sum, and pays the debt it pays", () => {
    const s = wears(guarded("everything_is_a_ledge", [[4, "grind"], [4, "grind"], [4, "grind"]]), "everything_is_a_ledge"), l = viewOf(s).lands[0]!, was = healthIn(s, l.foe);
    const { state, events } = endTurn(game, s, `land:${l.foe}`);
    expect(was - healthIn(state, l.foe)).toBe(l.landing.deals);
    expect(l.letsGo).toBeGreaterThan(0);
    expect(l.letsGo).toBe(mechEvents(events).filter((e) => e.ev === "letGo").length);
    expect(l.words).toContain(" go.");
  });

  it("and so is it in what the place says a ride does, which comes after the same Block", () => {
    const s = wears(edit(game, tricksFor(unhurt(spotFight("a2-first-scouts", owes("foresight", "callus"), withStyle("everything_is_a_ledge"))), [[40, "grind"], [40, "grind"], [40, "spin"]]), (es) => {
      lineIn(game, es.state).grip = 2;
      for (const e of es.enc.enemies) e.hp = e.maxHp = 5000;
    }), "everything_is_a_ledge");
    const did = mechEvents(endTurn(game, s, "ride").events).find((e) => e.ev === LINE_EV.spotDone)!;
    expect(Number(/You drag him along: he takes (\d+)/.exec(viewOf(s).ride.words)![1])).toBe(did.n);
  });

  it("the points No Pads makes of it are in the sum", () => {
    const s = wears(guarded("no_pads", [[4, "grind"], [4, "spin"]]), "no_pads"), l = viewOf(s).lands[0]!, was = healthIn(s, l.foe);
    expect(l.landing.trickPoints + l.landing.plainPoints).toBeGreaterThan(8);
    expect(was - healthIn(endTurn(game, s, `land:${l.foe}`).state, l.foe)).toBe(l.landing.deals);
  });

  it("and are not in a landing her turn goes on after, which no Block comes before (Double Set)", () => {
    const s = edit(game, wears(guarded("no_pads", [[4, "grind"], [4, "spin"]]), "no_pads"), (es) => void es.run.relics.push("double_set" as (typeof es.run.relics)[number]));
    const l = viewOf(s).lands[0]!, was = healthIn(s, l.foe);
    expect(l.goesOn).toBe(true);
    expect(was - healthIn(endTurn(game, s, `land:${l.foe}`).state, l.foe)).toBe(l.landing.deals);
  });

  it("where Gravel Rash fells the last of them with it, the fight is won and nothing is said to be landed", () => {
    const s = edit(game, wears(guarded("gravel_rash", [[4, "spin"], [4, "grind"], [4, "flip"], [4, "hands"], [4, "spin"]]), "gravel_rash"), (es) => {
      es.enc.enemies = es.enc.enemies.slice(0, 1);
      es.enc.enemies[0]!.hp = 1;
      es.enc.waves = [];
    });
    const l = viewOf(s).lands[0]!, { state, events } = endTurn(game, s, `land:${l.foe}`);
    expect(state.screen.screen).not.toBe("encounter");
    expect(isOn(events, LINE_EV.landed)).toBe(false);
    expect([l.words, l.letsGo, l.longest]).toEqual(["The Block you get first fells the last of them: the fight is won before you land.", 0, undefined]);
  });

  it("where Gravel Rash fells him with it, the landing goes to the next one and is not lost", () => {
    const at = wears(guarded("gravel_rash", [[4, "spin"]]), "gravel_rash"), [him, next] = read(game, at).enc.enemies.map((e) => e.uid as number);
    const s = edit(game, at, (es) => void (es.enc.enemies[0]!.hp = 1)), l = viewOf(s).lands.find((x) => x.foe === him)!, was = healthIn(s, next!);
    const { state, events } = endTurn(game, s, `land:${him}`);
    expect(isOn(events, LINE_EV.landed)).toBe(true);
    expect(isOn(events, LINE_EV.rode)).toBe(false);
    expect(was - healthIn(state, next!)).toBe(l.landing.deals);
  });
});

it("who steps in is said to take his coin out of what this landing leaves in her purse", () => {
  // She has none, and the golden hand gives her some for a best line of five.
  const s = edit(game, tricksFor(unhurt(spotFight("a3-lost", { gold: 0 })), Array.from({ length: 5 }, () => [90, "spin"] as const)), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)));
  const l = viewOf(s).lands[0]!, { state } = endTurn(game, s, `land:${l.foe}`), each = Number(/Each of those who step in takes (\d+) coin\./.exec(l.words)?.[1]);
  expect(l.words).toMatch(/A (high five|fist bump) and 20 coin\./);
  expect(state.run.gold).toBe(20 - each * read(game, state).enc.enemies.length);
  expect(state.run.hp).toBe(s.run.hp);
});

it("coin the landing itself pays is said out of the purse it finds, before the golden hand's", () => {
  // The room takes 25 for each of the two that fall: she has it for one.
  const s = edit(game, tricksFor(unhurt(spotFight("a3-private", { gold: 25 })), Array.from({ length: 5 }, () => [90, "hands"] as const)), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)));
  const l = viewOf(s).lands[0]!, { state, events } = endTurn(game, s, `land:${l.foe}`), paid = mechEvents(events).filter((e) => e.ev === FOE_EV.paid).reduce((n, e) => n + e.n, 0);
  expect(l.words).toMatch(/A (high five|fist bump) and 20 coin\./);
  expect(paid).toBe(25);
  expect(l.words).toContain(`ake ${paid} coin as they step in.`);
  expect(state.run.gold).toBe(20);
});

it("what hangs over her is not said to land where the place fells the last of them after the landing", () => {
  // Three tricks bring the third bell down on the one the landing leaves.
  const s = edit(game, tricksFor(unhurt(spotFight("a1-bells")), [[1, "spin"], [1, "grind"], [2, "hands"]]), (es) => {
    lineIn(game, es.state).held = 2;
    es.enc.waves = [];
    const [a, b, last] = es.enc.enemies;
    for (const e of [a!, b!]) e.hp = 1;
    last!.hp = 12;
  });
  const first = read(game, s).enc.enemies[0]!.uid as number, { state, events } = endTurn(game, s, `land:${first}`);
  expect(state.screen.screen).not.toBe("encounter");
  expect(mechEvents(events).some((e) => e.ev === LINE_EV.heldLanded)).toBe(false);
  expect(landsOn(s, first)).toContain("The third bell comes down");
  expect(landsOn(s, first)).not.toContain("hanging lands on you");
});

it("one who gets up again though what had him do it fell just before is said to have what he then has", () => {
  // Under Encore Old No gets up without his sign too, with less.
  const encore = gameForRun(game, { tuning: "deal-encore" }), at = unhurt(spotFight("a1-under-last"));
  const s = edit(encore, tricksFor(at, [[900, "spin"]]), (es) => {
    // His signs have been up again once each, and stay down now.
    const l = lineIn(encore, es.state);
    for (const e of es.enc.enemies) if ((e.enemy as string) !== "old_no") l.gotUp.push(e.uid);
  });
  const sign = read(encore, s).enc.enemies.find((e) => (e.enemy as string) !== "old_no")!.uid, boss = foeOf(s, "old_no");
  const l = viewOf(s, encore).lands.find((x) => x.foe === (sign as number))!, says = /Old No gets back up with (\d+)\./.exec(l.words);
  expect(says).not.toBeNull();
  const up = flat(endTurn(encore, s, `land:${sign}`).events).flatMap((e) => (e.e === "arrived" && (e.enemy as number) === boss ? [e.hp] : []));
  expect(up).toEqual([Number(says![1])]);
});

it("a trick is said to go on the wall only if it is still there to be hung", () => {
  const at = edit(game, tricksFor(unhurt(spotFight("a3-hook")), [[40, "spin"]]), (es) => {
    es.enc.enemies = es.enc.enemies.slice(0, 1);
    es.enc.enemies[0]!.hp = 5;
  });
  // One of the Wood Chipper's copies is gone for this fight once it is played.
  const gone = edit(game, at, (es) => {
    const p = es.enc.piles, uid = lineIn(game, es.state).cards[0]!.uid;
    p.hand = p.hand.filter((h) => (h.uid as number) !== uid);
    for (const k of ["unseen", "window", "discard"] as const) p[k] = p[k].filter((u) => (u as number) !== uid);
    p.exhausted.push(uid as (typeof p.exhausted)[number]);
  });
  for (const [s, hung] of [[at, true], [gone, false]] as const) {
    const { uid } = read(game, s).enc.enemies[0]!;
    expect(/ hangs .+ on the wall/.test(landsOn(s, uid as number))).toBe(hung);
    expect(mechEvents(endTurn(game, s, `land:${uid}`).events).some((e) => e.ev === FOE_EV.seized)).toBe(hung);
  }
});

it("whoever has only just come in and gets up again still sits their turn out, as is said of him", () => {
  const encore = gameForRun(game, { tuning: "deal-encore" });
  const s = edit(encore, tricksFor(unhurt(spotFight("a1-first-boots")), [[900, "spin"]]), (es) => {
    for (const e of es.enc.enemies) Object.assign(e, { hp: 5, justIn: true });
  });
  const { state } = endTurn(encore, s, `land:${read(encore, s).enc.enemies[0]!.uid}`);
  expect(read(encore, state).enc.enemies.length).toBe(read(encore, s).enc.enemies.length);
  expect(state.run.hp).toBe(s.run.hp);
});

describe("what a ride brings about at the place is said as it comes, whatever of hers goes off with it", () => {
  const rides = (s: GameState) => ({ says: viewOf(s).ride.words, ...endTurn(game, s, "ride") });

  it("not of those who have fallen to her by then", () => {
    // Noise Complaint takes half the points in her line off each of them: 20 here.
    const line = wears(tricksFor(unhurt(spotFight("a1-first-boots", {}, withStyle("noise_complaint"))), [[40, "spin"]]), "noise_complaint");
    const [at, s] = [30, 20].map((hp) => edit(game, line, (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp, maxHp: 30 })))) as [GameState, GameState];
    expect(viewOf(at).ride.words).toContain("trip on the stairs");
    expect(rides(s).says).not.toContain("trip on the stairs");
  });

  it("and what one of her Styles brings about before it", () => {
    // Only where one of them is left does he go home: here On Guard's Block fells the other, by Gravel Rash.
    const at = wears(tricksFor(unhurt(spotFight("a3-lost", owes("foresight"), withStyle("gravel_rash"))), [[4, "spin"]]), "gravel_rash");
    const s = edit(game, at, (es) => {
      lineIn(game, es.state).grip = 2;
      es.enc.enemies = es.enc.enemies.slice(0, 2);
      es.enc.enemies[0]!.hp = 1;
    });
    const { says, state, events } = rides(s);
    expect(mechEvents(events).some((e) => e.ev === LINE_EV.spotDone)).toBe(true);
    expect(state.screen.screen).not.toBe("encounter");
    expect(says).toContain("the fight is over.");
  });

  it("and what they pay for the hit they close in with goes by the hit that comes", () => {
    // At a place of hand tricks each Grip takes 1 off it, and Death Grip gives two as she rides.
    const has = plantHand(game, unhurt(spotFight("a2-hunt", { parts: ["pit_pass"] }, ["death_grip", ...Array.from({ length: 8 }, () => "ollie")])), ["death_grip"]);
    const s = edit(game, play(game, has, inHand(game, has, "death_grip")[0]!).state, (es) => {
      Object.assign(lineIn(game, es.state), { grip: 2, closing: 2 });
      // Nobody else hits her, so what he takes is for closing in alone.
      for (const e of es.enc.enemies) Object.assign(e, { justIn: false, hp: 400, maxHp: 400, intent: { ...e.intent!, hesitate: true } });
    });
    const him = read(game, s).enc.enemies[0]!.uid as number, { says, state } = rides(s);
    expect(says).toContain(`Every foe takes ${400 - healthIn(state, him)}.`);
  });
});

it("a ride that mends her is said to cost what it costs", () => {
  // Ghost Ride does the Salad Grind before it again as she rides, and that heals.
  const has = plantHand(game, spotFight("a1-first-boots", { hp: 30 }, ["salad_grind", "ghost_ride", ...Array.from({ length: 8 }, () => "ollie")]), ["salad_grind", "ghost_ride"]);
  const s = edit(game, ["salad_grind", "ghost_ride"].reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, has), (es) => {
    es.enc.player.block = 0;
    for (const e of es.enc.enemies) e.justIn = false;
  });
  const { state, events } = endTurn(game, s, "ride");
  expect(flat(events).some((e) => e.e === "hp" && e.cause === "heal")).toBe(true);
  expect(viewOf(s).ride.takes).toBe(s.run.hp - state.run.hp);
});

it("Grip a trick of hers spends in their turn is not said to be taken off her", () => {
  // Kick Out lands as he hits her, and Disarm spends a Grip on that landing.
  const has = plantHand(game, unhurt(spotFight("a1-first-boots", {}, ["kick_out", "yank", ...Array.from({ length: 8 }, () => "ollie")])), ["kick_out", "yank"]);
  const up = ["kick_out", "yank"].reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, has);
  const s = edit(game, up, (es) => {
    lineIn(game, es.state).grip = 3;
    for (const e of es.enc.enemies) e.justIn = false;
  });
  expect(mechEvents(endTurn(game, s, "ride").events).some((e) => e.ev === LINE_EV.landed)).toBe(true);
  expect(viewOf(s).ride.words).toContain("Your tricks spend 1 Grip.");
  expect(viewOf(s).ride.words).not.toContain("Their turn takes");
});

it("a ride that does the place's one thing, and lands in their turn for the next, says both", () => {
  const has = plantHand(game, unhurt(spotFight("a2-bowl", {}, ["kick_out", ...Array.from({ length: 9 }, () => "ollie")])), ["kick_out"]);
  const s = edit(game, play(game, has, inHand(game, has, "kick_out")[0]!).state, (es) => {
    for (const e of es.enc.enemies) e.justIn = false;
  });
  const told = flat(endTurn(game, s, "ride").events).flatMap((e) => (e.e === "mech" && (e.ev === LINE_EV.spotMoved || e.ev === LINE_EV.spotDone) ? [e.told] : []));
  expect(told).toHaveLength(2);
  for (const x of told) expect(viewOf(s).ride.words).toContain(x);
});

it("the marks on his floor are what is on it as he falls: whoever falls after him has rubbed his out", () => {
  const s = edit(game, tricksFor(unhurt(spotFight("a3-boss")), [[900, "spin"]]), (es) => {
    lineIn(game, es.state).spot.trick!.n = 9;
    // He is the first the landing reaches, and it carries on to his Attendants.
    es.enc.enemies = [...es.enc.enemies].sort((a, b) => Number((b.enemy as string) === "lord") - Number((a.enemy as string) === "lord"));
    for (const e of es.enc.enemies) e.hp = 5;
  });
  const him = foeOf(s, "lord"), says = /(\d+) marks on his floor: you lose (\d+) health\./.exec(landsOn(s, him))!;
  expect(viewOf(s).lands.find((l) => l.foe === him)!.landing.fells.length).toBeGreaterThan(1);
  const { events } = endTurn(game, s, `land:${him}`);
  expect(mechEvents(events).find((e) => e.ev === LINE_EV.spotMoved)!.n).toBe(Number(says[1]));
});

it("nor is a mark left by an Attendant who falls before him and is up again: he has rubbed his out as well", () => {
  // Under Encore everybody gets up once.
  const encore = gameForRun(game, { tuning: "deal-encore" });
  const s = edit(encore, tricksFor(unhurt(spotFight("a3-boss")), [[900, "spin"]]), (es) => {
    lineIn(encore, es.state).spot.trick!.n = 9;
    for (const e of es.enc.enemies) e.hp = 5;
  });
  const first = read(encore, s).enc.enemies.find((e) => (e.enemy as string) !== "lord")!.uid as number, l = viewOf(s, encore).lands.find((x) => x.foe === first)!;
  expect(l.landing.up).toContain(first);
  const says = /(\d+) marks on his floor: you lose (\d+) health\./.exec(l.words)!, { events } = endTurn(encore, s, `land:${first}`);
  expect(mechEvents(events).find((e) => e.ev === LINE_EV.spotMoved)!.n).toBe(Number(says[1]));
});

it("whoever falls and is up again is there for the place yet: a Wright runs after the pram, and a sign's kind needs no new one", () => {
  // Under Encore everybody gets up once.
  const encore = gameForRun(game, { tuning: "deal-encore" });
  const weak = (s: GameState): GameState => edit(encore, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 5)));
  const shrine = weak(tricksFor(unhurt(spotFight("a1-first-shrine")), [[900, "spin"]])), l = viewOf(shrine, encore).lands[0]!;
  expect(l.landing.up).toHaveLength(read(encore, shrine).enc.enemies.length);
  expect(l.landing.trick).toBeDefined();
  expect(mechEvents(endTurn(encore, shrine, `land:${l.foe}`).events).some((e) => e.ev === LINE_EV.spotDone)).toBe(true);
  const signs = spotFight("a1-under-last"), sign = read(game, signs).enc.enemies.find((e) => (e.enemy as string) !== "old_no")!, kind = KINDS.find((k) => (sign.enemy as string).includes(k)) ?? "hands";
  const s = edit(game, tricksFor(unhurt(signs), [[9, kind]]), (es) => {
    lineIn(game, es.state).printed[kind] = 3;
    for (const e of es.enc.enemies) e.hp = e.uid === sign.uid ? 5 : 900;
  });
  const next = (g: typeof game): string | undefined => /Old No puts up a sign[^.]*\./.exec(viewOf(s, g).lands.find((x) => x.foe === (sign.uid as number))!.words)?.[0];
  expect([next(game) !== undefined, next(encore)]).toEqual([true, undefined]);
});

it("a landing that keeps the next ones away is not said to win while a Bailiff stands", () => {
  const s = edit(game, tricksFor(unhurt(spotFight("a3-first-play", owes("upTheSleeve"))), [[60, "spin"], [60, "grind"], [60, "flip"]]), (es) => {
    for (const e of es.enc.enemies) e.hp = (e.enemy as string) === "bailiff_hands" ? 5000 : 5;
  });
  const l = viewOf(s).lands.find((x) => x.foe === foeOf(s, "mummer"))!, after = endTurn(game, s, `land:${foeOf(s, "mummer")}`).state;
  expect(l.words).toContain("Three acts: nobody else comes.");
  expect(l.landing.endsFight).toBe(false);
  expect(stands(after, foeOf(s, "bailiff_hands"))).toBe(true);
  expect(viewOf(after).next).toEqual([]);
});

it("whoever a fall lets in is none of the others Dominoes fells, and does what LAND says he will", () => {
  const dealt = plantHand(game, unhurt(spotFight("a3-first-play", {}, [...STARTER, "dominoes", "kickflip"])), ["dominoes", "kickflip"]);
  const played = (["dominoes", "kickflip"] as const).reduce((s_, card) => play(game, s_, inHand(game, s_, card)[0]!).state, dealt);
  const s = edit(game, played, (es) => es.enc.enemies.forEach((e, i) => Object.assign(e, { hp: i === 0 ? 1 : 0 })));
  const at = edit(game, s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.hp > 0))), l = viewOf(at).lands[0]!;
  expect(l.words).toContain("Who steps in does it over again, and you lose 1 health.");
  const { state } = endTurn(game, at, `land:${l.foe}`), [next] = read(game, state).enc.enemies;
  expect(at.run.hp - state.run.hp).toBe(1);
  expect(next!.hp).toBe(next!.maxHp);
});

it("the Masks' third trick of a turn is said to score nothing in her hand, though the line begins with a fourth from a turn before", () => {
  const s = edit(game, plantHand(game, tricksFor(unhurt(spotFight("a3-masks", {}, [...STARTER, "kickflip"])), [[9, "spin"]]), ["kickflip"]), (es) => {
    const line = lineIn(game, es.state);
    Object.assign(line.cards[0]!, { nth: 4 });
    line.tricksThisTurn = 2;
  });
  const uid = inHand(game, s, "kickflip")[0]!, then = play(game, s, uid).state;
  expect(viewOf(s).brings[String(uid)]).toMatchObject({ times: 0, from: "A turn's third trick scores nothing until you play a fourth." });
  const points = (x: GameState): number => viewOf(x).lands[0]!.landing.trickPoints;
  expect(points(then)).toBe(points(s));
});

describe("who is next in is said to hit for what they show on the first turn they do anything", () => {
  it.each(["a2-bigger", "a2-first-swarm", "a1-under-robe", "a3-hook"])("%s", (key) => {
    let s = unhurt(spotFight(key)), met = 0;
    for (let i = 0; i < 6 && viewOf(s).next.length > 0; i++) {
      const said = viewOf(s).nextHits;
      const come = viewOf(s).next.reduce((n, x) => n + x.n, 0), was = read(game, s).enc.waves.filter((w) => w.came === 0).length;
      s = endTurn(game, edit(game, tricksFor(s, [[9000, "spin"]]), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1))), `land:${read(game, s).enc.enemies[0]!.uid}`).state;
      if (s.screen.screen !== "encounter" || read(game, s).enc.waves.filter((w) => w.came === 0).length === was || come !== read(game, s).enc.enemies.length) continue;
      const es = read(game, s);
      expect(es.enc.enemies.reduce((n, e) => n + blowsOf(es, e).reduce((x, y) => x + y, 0), 0)).toBe(said ?? 0);
      met++;
    }
    expect(met).toBeGreaterThan(0);
  });
});

describe("a card that spends all she has of a thing counts what she has as it asks", () => {
  /** What the words of that card in her hand say it comes to now, and what playing it does. */
  const asks = (s: GameState, key: string): { readonly says: number | null; readonly energy: number; readonly from: LineState; readonly to: LineState } => {
    const has = plantHand(game, s, [key]), uid = inHand(game, has, key)[0]!;
    return { says: lineAmountNow(read(game, has), lineIn(game, has), uid as never)?.n ?? null, energy: read(game, has).enc.player.energy, from: lineIn(game, has), to: lineIn(game, play(game, has, uid).state) };
  };
  const deckOf = (key: string): readonly string[] => [key, ...Array.from({ length: 8 }, () => "ollie")];

  it("the Block it gives her itself among it (Caveman)", () => {
    const { says, from, to } = asks(edit(game, unhurt(spotFight("a1-first-boots", {}, deckOf("caveman"))), (es) => void (es.enc.player.block = 3)), "caveman");
    expect(to.mult - from.mult).toBe(1);
    expect(says).toBe(1);
  });

  it("and not the Block a foe takes who is against the trick (Dead Weight at No Grinds)", () => {
    const { says, from, to } = asks(edit(game, unhurt(spotFight("a1-under-last", {}, deckOf("dead_weight"))), (es) => {
      es.enc.player.block = 6;
      es.enc.enemies = es.enc.enemies.filter((e) => ["old_no", "no_grind"].includes(e.enemy as string));
    }), "dead_weight");
    expect(says).toBeLessThan(6 + 4);
    expect(says).toBe(to.trickPoints + to.plainPoints - from.trickPoints - from.plainPoints);
  });

  it("and all the energy, where the second Full Send in a line puts up half a spin for each", () => {
    const has = plantHand(game, unhurt(spotFight("a1-first-boots", {}, deckOf("full_send"))), ["full_send"]);
    const { says, energy, from, to } = asks(play(game, has, inHand(game, has, "full_send")[0]!).state, "full_send");
    expect(energy).toBeGreaterThan(1);
    expect(says).toBe(energy);
    expect(to.trickPoints - from.trickPoints).toBe(energy * (6 / 2));
  });

  it("and the cards a Style draws before it asks (Blindside as the third trick, with Quick Feet)", () => {
    const has = wears(unhurt(spotFight("a1-first-boots", {}, ["quick_feet", "blindside", ...Array.from({ length: 10 }, () => "ollie")])), "quick_feet");
    const { says, from, to } = asks(edit(game, has, (es) => void (lineIn(game, es.state).tricksThisTurn = 2)), "blindside");
    // She holds nothing else, and draws two; its own spin besides.
    expect(says).toBe(2);
    expect(to.bar.spin - from.bar.spin).toBe(says! + 1);
  });

  it("and nothing for a trick that scores nothing (Darkslide after a grind, on a turn he has seen it before)", () => {
    const has = plantHand(game, unhurt(spotFight("a1-first-boots", {}, ["darkslide", "boardslide", ...Array.from({ length: 8 }, () => "ollie")])), ["boardslide"]);
    const at = edit(game, play(game, has, inHand(game, has, "boardslide")[0]!).state, (es) => void (lineIn(game, es.state).heckled = true));
    const { says, from, to } = asks(at, "darkslide");
    expect(to.trickPoints).toBe(from.trickPoints);
    expect(says).toBe(0);
  });

  it("and not the energy it costs her (Full Send, where the Flat Bar has every card cost 1)", () => {
    const { says, energy, from, to } = asks(unhurt(spotFight("a1-first-boots", { parts: ["flat_bar"] }, deckOf("full_send"))), "full_send");
    expect(to.trickPoints - from.trickPoints).toBe(6 * (energy - 1));
    expect(says).toBe(energy - 1);
  });
});

describe("what is coming at her is what comes", () => {
  /** The card of that key in her hand, with what its words say it comes to now, or null where they say none; and the Block it then gives. */
  const duck = (s: GameState): { readonly says: number | null; readonly gives: number; readonly then: GameState } => {
    const has = plantHand(game, s, ["duck"]), uid = inHand(game, has, "duck")[0]!;
    const now = lineAmountNow(read(game, has), lineIn(game, has), uid as never), then = play(game, has, uid).state;
    return { says: now?.n ?? null, gives: read(game, then).enc.player.block - read(game, has).enc.player.block, then };
  };
  const withDuck = Array.from({ length: 9 }, (_, i) => (i === 0 ? "duck" : "ollie"));

  it("with what hangs over her, where the closing-in hit brings it down on her", () => {
    const s = edit(game, tricksFor(spotFight("a1-first-boots", {}, withDuck), [[2, "hands"], [2, "hands"], [2, "hands"], [2, "hands"]]), (es) => {
      es.run.hp = 20;
      es.enc.player.block = 0;
      Object.assign(lineIn(game, es.state), { held: 14, closing: 3 });
    });
    const d = duck(s), due = 14 + viewOf(s).closing.next;
    expect(due).toBeGreaterThan(20);
    expect(d.gives).toBeGreaterThanOrEqual(due);
    expect(d.says).toBe(d.gives);
    expect(endTurn(game, d.then, "ride").state.run.hp).toBe(20);
  });

  it("where she is Whistled with tricks up: she cannot ride, and it still counts what they'd hit her for", () => {
    const s = edit(game, tricksFor(unhurt(spotFight("a1-first-boots", {}, withDuck)), [[2, "spin"]]), (es) => {
      es.enc.player.block = 0;
      Object.assign(lineIn(game, es.state), { closing: 1, whistled: true });
      for (const e of es.enc.enemies) e.justIn = false;
    });
    const d = duck(s);
    expect(d.gives).toBeGreaterThan(viewOf(s).closing.next);
    expect(d.says).toBe(d.gives);
  });

  it("with a move that is hidden: it says no number before, and gives enough", () => {
    const s = edit(game, tricksFor(unhurt(spotFight("a3-masks", {}, withDuck)), [[4, "spin"]]), (es) => {
      es.enc.player.block = 0;
      Object.assign(lineIn(game, es.state), { closing: 1, ridden: 1, grip: 0 });
      for (const e of es.enc.enemies) e.justIn = false;
    });
    expect(read(game, s).enc.enemies.every((e) => intentHidden(read(game, s), e.uid))).toBe(true);
    const d = duck(s);
    expect(d.says).toBeNull();
    expect(d.gives).toBeGreaterThan(viewOf(s).closing.next);
    expect(endTurn(game, d.then, "ride").state.run.hp).toBe(999);
  });

  // Regression (2026-12-24, the wiki's answers played again): of Long Masks who hid their move both cards said "4 now" and 74 came, and at Lord
  // Alabaster's Collection Come At Me said 12 and gave 22, since its own flip changes what the place does.
  it("in every fight, on its first turn and after a ride with a trick up: each card gives what it says, and says \"?\" where RIDE ON does", () => {
    const wrong: string[] = [], CARDS = { duck: "Duck!", come_at_me: "Come At Me" } as const, KEYS = ["duck", "come_at_me"] as const;
    let hidden = 0, hung = 0;
    for (const f of FIGHT_KEYS) {
      const first = plantHand(game, unhurt(spotFight(f, {}, [...STARTER, ...KEYS])), KEYS), up = tricksFor(first, [[2, "spin"], [2, "flip"]]);
      const rode = endTurn(game, up, "ride").state, bare = (s: GameState, held: number): GameState => edit(game, plantHand(game, s, KEYS), (es) => { es.enc.player.block = 0; lineIn(game, es.state).held = held; });
      for (const [at, s] of Object.entries({ first, up, ...(rode.screen.screen === "encounter" ? { rode: bare(rode, 0), hanging: bare(rode, 14) } : {}) })) {
        const hides = endTurnPlan(gameForRun(game, s.run), s, "ride")?.unknown.some((u) => u.why === "hiddenIntents") === true;
        const count = (x: GameState): number => read(game, x).enc.player.block + lineIn(game, x).trickPoints;
        for (const k of KEYS) {
          const view = observe(game, s).screen, uid = inHand(game, s, k)[0]!, gives = count(play(game, s, uid).state) - count(s);
          const says = view.view === "encounter" ? /\((\d+|\?) now\)/.exec(view.hand.find((c) => c.name.startsWith(CARDS[k]))?.text ?? "")?.[1] : undefined;
          if (says !== (hides ? "?" : `${gives}`)) wrong.push(`${f}, ${at}: ${CARDS[k]} says ${says} and gives ${gives}${hides ? ", with a move hidden" : ""}`);
        }
        if (hides) hidden++;
        if (at === "hanging" && !hides) hung++;
      }
    }
    expect(wrong).toEqual([]);
    expect([hidden > 0, hung > FIGHT_KEYS.length / 2]).toEqual([true, true]);
  });
});

// Regression (2026-12-24, fights by chance): at the Blindfold Run LAND said "He said so: you lose 3 health." in a turn Bail Money had already
// caught her in, and nothing went.
describe("once Bail Money has caught her, nothing but what she pays herself hurts her until her next turn", () => {
  const HURT = /you lose \d+ health|(?:hits?|bites) you (?:with .+ )?for \d+(?! next turn)|and no Block stops it/;
  it("and where an end of the turn tells of a hurt, it says last that none of it is hers, at any place", () => {
    const wrong: string[] = [], lines = [[[2, "spin"]], [[300, "hands"]], [[2, "grind"], [2, "hands"]], [[90, "spin"], [90, "grind"], [90, "hands"], [90, "flip"]]] as const;
    let hurts = 0;
    for (const f of FIGHT_KEYS)
      for (const line of lines)
        for (const when of [(s: GameState) => s, late]) {
          const free = edit(game, when(tricksFor(unhurt(spotFight(f, { gold: 0 })), line)), (es) => { es.enc.player.block = 0; for (const e of es.enc.enemies) e.justIn = false; });
          const caught = edit(game, free, (es) => void (lineIn(game, es.state).bailed = true));
          const ends = (s: GameState): readonly (readonly [string, string])[] => { const v = viewOf(s); return [...v.lands.map((l) => [`land:${l.foe}`, l.words] as const), ["ride", v.ride.words]]; };
          hurts += ends(free).filter(([, words]) => HURT.test(words)).length;
          for (const [end, words] of ends(caught)) {
            const lost = 999 - endTurn(game, caught, end).state.run.hp;
            if (lost > 0 || (HURT.test(words) && !words.includes(CAUGHT))) wrong.push(`${f}, ${end}: loses ${lost}, ${words}`);
            // The price of a landing at the place is its own, and stands on the button as a number: there is none.
            if (end !== "ride" && viewOf(caught).lands.some((l) => `land:${l.foe}` === end && l.costs !== undefined)) wrong.push(`${f}, ${end} has a price`);
          }
        }
    expect(wrong).toEqual([]);
    expect(hurts).toBeGreaterThan(20);
  });
});
