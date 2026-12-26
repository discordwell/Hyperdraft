// The foes with a rule of their own, each where a bug or a ruling was about him alone (KEPT.md, bugs 19 to 31, rulings 16, 17,
// 34 to 37 and 59). That all of them do as the page shows before the turn ends is as-shown.test.ts's.

import { afterEach, describe, expect, it } from "vitest";
import type { CardUid, CaseDef, EnemyId, EnemyOrigin, GameState } from "../../../packages/core/src/index.ts";
import { addEnemy, legalActions, mechFoePuts, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, rand, randomPolicy } from "../../../packages/sim/src/index.ts";
import { describeEnemy, foeOrder, plainSentence } from "../../../packages/wiki/src/behaviour.ts";
import { checkClaim, simulateFights } from "../../../packages/wiki/src/simulate.ts";
import { ACT_TWO_PIECES } from "../content/act2/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { UNDEALT } from "../content/undealt.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { Foe } from "../mechanics/cage/foes/foe.ts";
import { FOES } from "../mechanics/cage/foes/index.ts";
import { FAR } from "../mechanics/cage/foes/scp_1471.ts";
import { PECKS } from "../mechanics/cage/foes/scp_3199.ts";
import { GROWS } from "../mechanics/cage/foes/scp_682.ts";
import { quietFor } from "../mechanics/cage/foes/scp_939.ts";
import { slotsOf } from "../mechanics/cage/row.ts";
import { READINGS } from "../wiki/readings.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { cageIn, edit, flat, read } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, Told } from "./helpers/foe-fight.ts";
import { BEARS_LET_OUT, asShown, foeFight, lineOf, moveOf, opened, playIn, press, thingId, viewOf } from "./helpers/foe-fight.ts";

const five = (k: Entry): Entry[] => Array.from({ length: 5 }, () => k);
const health = (f: FoeFight): number => f.s.run.hp;
const piles = (f: FoeFight) => read(f.s, f.game).enc.piles;
/** What he holds now, for `playIn` to play by its place. */
const now = (f: FoeFight): FoeFight => ({ ...f, hand: piles(f).hand.map((c) => c.uid) });
/** The hits that land on him, before his Block. */
const hits = (t: Told): number[] => flat(t.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
/** What the first thing's sign says it hits for: each hit, and how many. */
function blow(f: FoeFight): readonly [each: number, times: number] {
  const { screen } = observe(f.game, f.s), part = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts[0] : undefined;
  return part?.part === "hit" ? [part.perHit, part.hits] : [0, 0];
}

describe("anybody with a rule of his own", () => {
  // Regressions (2026-12-24): Wait For It put the hand by first, so the Grub cut for none of the cards and SCP-106 took nothing.
  it.each([["grub", "cuts", 3], ["ink", "blanks", 3], ["scp_106", "sinks", 1]] as const)("%s finds the cards Wait For It keeps as the turn ends", (key, kind, n) => {
    const { signs } = asShown(playIn(foeFight([key], ["surprise", "wait_for_it", "duck", "surprise"]), 1));
    expect(signs.flatMap((x) => (x.kind !== kind ? [] : "cards" in x.on ? [x.on.cards.length] : [1]))).toEqual([n]);
  });

  // Regression (2026-12-22): the page hides every hit where the end clears the room, and Law's Left Hand hit him from inside.
  it("costs him nothing as the door shuts on the last of the room, with five cards left in the hand", () => {
    const cost: string[] = [];
    for (const key of Object.keys(FOES)) for (const hard of [false, true]) {
      const { after, lost } = asShown(foeFight([{ key, in: true }], ["surprise", "duck", "encore", "put_up_bars", "hello"], { bars: 60, hard }));
      if (lost > 0 && after.s.screen.screen !== "encounter") cost.push(`${key}: ${lost}`);
    }
    expect(cost).toEqual([]);
  });

  describe("who waits for another", () => {
    const table = FOES as Record<string, Foe>;
    afterEach(() => void delete table["eyes"]);
    // Regression (2026-12-22): one kept by a thing behind it in the row was asked before that one had gone in, and stayed out.
    it("runs in with him on the same card, though he stands behind it", () => {
      table["eyes"] = { says: () => "It keeps the others out.", waits: (x, th) => !x.inside && th.uid !== x.uid };
      const f = foeFight([{ key: "monitor", fright: 33 }, { key: "eyes", fright: 28 }], ["encore"]);
      expect(cageIn(playIn(f, 0).s, game).inCage).toEqual([f.things[1], f.things[0]]);
    });
  });

  // Regressions (2026-12-22 and 12-23): the Extra Dog's page said it alternates sitting and fetching, and two of three dogs that growl first "always open with Show Its Teeth".
  it("has on his page the moves he makes, in their order, with what a room has him open with and when one his rule puts in comes", () => {
    // Whose moves are not his alone to say, and a room for each way he opens.
    const those = (c: CaseDef) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].filter((e) => e.opensWith !== undefined || mechFoePuts(game, e.enemy) !== null);
    const seen = new Set<string>(), rooms = Object.values(game.content.cases).filter((c) => {
      const ways = those(c).map((e) => JSON.stringify([e.enemy, e.opensWith, e.hardOpensWith])).filter((way) => !seen.has(way));
      for (const way of ways) seen.add(way);
      return ways.length > 0;
    });
    const tracks = simulateFights(game, 3, rooms.map((c) => c.id), READINGS).enemies, wrong: string[] = [];
    const kinds = new Set(rooms.flatMap(those).map((e) => e.enemy));
    const [opens, put] = [new Set<string>(), new Set<string>()];
    for (const id of kinds) {
      const def = game.content.enemies[id]!, page = describeEnemy(game, def), puts = mechFoePuts(game, id);
      if (puts !== null) {
        put.add(id);
        const said = [page.sentences.map(plainSentence).join(" "), foeOrder(game, def)];
        if (!said.every((x) => x?.includes(puts.says) === true)) wrong.push(`${def.name} says nothing of ${puts.move}`);
      }
      for (const c of page.claims.filter((x) => ["opens", "opensWith", "cycle", "put"].includes(x.kind))) {
        if (c.kind === "opensWith") opens.add(id);
        const held = checkClaim(c, tracks.get(id)!, new Map(), new Map(), page.setByFight);
        // What a rule puts in only once he does something of it is seen in no fight nobody plays.
        if (!held.ok && !(c.kind === "put" && /^0 of /.test(held.detail ?? ""))) wrong.push(`${def.name}, ${c.kind}: ${JSON.stringify(held)}`);
      }
    }
    expect(wrong).toEqual([]);
    expect([opens.size > 1, put.size > 1]).toEqual([true, true]);
  });

  // A reader, 2026-12-26: SCP-4975 with a prize, still in the moves it makes once, had its order told without the one that comes next.
  it("makes after a move it loses the ones the text says, in their order, from its first move and from its second", () => {
    const wrong: string[] = [];
    let told = 0;
    for (const def of Object.values(game.content.enemies)) for (const from of [0, 1]) {
      const still = (f: FoeFight, loses = false): FoeFight => ({ ...f, s: edit(f.s, (es) => {
        es.run.hp = es.run.maxHp = 900;
        const [e] = es.enc.enemies;
        if (loses && e!.intent !== null) e!.intent = { ...e!.intent, hesitate: true };
      }, game) });
      const move = (f: FoeFight): string | undefined => (f.s.screen.screen !== "encounter" ? undefined : def.pattern.actions.find((a) => a.id === read(f.s, game).enc.enemies.find((e) => e.uid === f.things[0])?.intent?.action)?.name);
      let f = foeFight([def.id]);
      for (let k = 0; k < from; k++) f = press(still(f)).after;
      if (move(f) === undefined) continue;
      f = still(f, true);
      const { screen } = observe(game, f.s), line = (screen.view === "encounter" ? (screen.mechLines ?? []) : []).find((l) => /After the \w+ (?:he|she|it) loses: /.test(l));
      if (line === undefined) continue;
      told++;
      const then: (string | undefined)[] = [];
      for (let g = f; then.length < 3; then.push(move(g))) g = press(still(g)).after;
      if (!line.includes(`loses: ${then.join(", then ")}.`)) wrong.push(`${def.id}, from move ${from + 1}: ${line} It makes ${then.join(", ")}.`);
    }
    expect(wrong).toEqual([]);
    expect(told).toBeGreaterThan(50);
  });

  // Saves of before 2026-12-24 hold people whose places the wiki's numbers took, and those of before 12-22 nothing of anybody's rule.
  it("is played to the end of a fight saved with people no room has any more, with nothing told of their rules", () => {
    const gone = UNDEALT.map((id) => id as EnemyId).filter((id) => game.content.enemies[id]!.acts.includes(2));
    expect(gone.length).toBeGreaterThan(5);
    for (const [i, p] of ACT_TWO_PIECES.filter((x) => x.kind === "fight").entries()) {
      let s: GameState = edit(encounterState(game, { caseId: pieceCaseId(p), difficulty: "hard", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, i + 1), (es, c) => {
        es.enc.enemies.splice(0);
        for (const [n, id] of [gone[i % gone.length]!, gone[(i + 3) % gone.length]!].entries()) addEnemy(es, id, { origin: `s${n}` as EnemyOrigin, cast: null, ownStep: null, from: null });
        // Waves that room has since lost.
        es.enc.waves = [{ due: null, came: 0 }, { due: 2, came: 0 }, { due: 3, came: 0 }];
        if (i % 2 === 0) delete c.foes;
      }, game);
      const r = rand(i + 1);
      for (let n = 0; n < 3000 && s.screen.screen === "encounter"; n++) {
        const next = step(game, s, randomPolicy(r, legalActions(game, s)).action, { events: false });
        if (!next.ok) throw new Error(`${p.key}: not legal`);
        s = next.state;
      }
      expect([p.key, s.screen.screen]).not.toEqual([p.key, "encounter"]);
    }
  });
});

// Regression (2026-12-22): one Cornered by a burst cut for more than the sentence under it says.
it("Law's Left Hand hits as hard for each card whatever is on him", () => {
  const each = (f: FoeFight): number => hits(asShown(f))[0]! / piles(f).hand.length;
  const f = foeFight(["grub"], ["put_up_bars", "duck"], { hard: true });
  const starred = { ...f, s: edit(f.s, (es) => void Object.assign(es.enc.enemies[0]!.statuses, { starstruck: 1 }), game) };
  const out = press(foeFight([{ key: "grub", in: true }, "security"], [], { hard: true })).after;
  expect(lineOf(out, 0).out).toBe(1);
  expect([each(starred), each(out)]).toEqual([each(f), each(f)]);
});

// Regression (2026-12-22): a deck that frightens the whole room put its own noise on the push of a thing it could not yet shut in.
it("SCP-9192, a puddle until the next turn, takes no extra push before it is in the cage, and takes it there", () => {
  const f = foeFight(["squonk"], ["hello", "hello"], { bars: 90, pile: Array.from({ length: 10 }, () => "hello" as const) });
  const melts = playIn(foeFight([{ key: "squonk", fright: lineOf(f, 0).nerve - 1 }], ["hello", "hello"], { bars: 90, pile: Array.from({ length: 10 }, () => "hello" as const) }), 0);
  const day = now(asShown(playIn(melts, 1)).after), runs = playIn(day, 0), after = playIn(runs, 1);
  expect([melts, day, runs, after].map((x) => [lineOf(x, 0).inCage, lineOf(x, 0).panic > 0])).toEqual([[false, false], [false, false], [true, false], [true, true]]);
});

// Regression (2026-12-22): what the cap kept off counted as past its nerve, and Surprise!+ sent it on.
it("SCP-076-2 takes so much of one card, and the rest of it goes to nobody", () => {
  const most = lineOf(playIn(foeFight(["pole"], ["jump_scare"]), 0, 0), 0).fright;
  const f = playIn(foeFight(["pole", "monitor"], [["surprise", 1]]), 0, 0);
  const alone = playIn(foeFight(["monitor", "monitor"], [["surprise", 1]]), 0, 0);
  expect([lineOf(f, 0).fright, lineOf(f, 1).fright]).toEqual([most, lineOf(alone, 1).fright]);
  expect(lineOf(alone, 0).fright).toBeGreaterThan(most);
});

// Regression (a fresh player, 2026-12-22): HOLD DOOR was offered at 18 health, and the one behind it got out all the same.
it("SCP-1048 alone in the cage with a bear of its loose leaves no door to hold, and the page says why", () => {
  const ends = (f: FoeFight): readonly string[] => legalActions(game, f.s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
  const one = { key: "scp_1048", in: true } as const;
  const alone = foeFight([one, "bear"], [], { room: BEARS_LET_OUT }), beside = foeFight([one, { key: "monitor", in: true }, "bear"], [], { room: BEARS_LET_OUT });
  expect([ends(alone), viewOf(alone).door.keepsNobody]).toEqual([["press"], true]);
  expect([ends(beside), viewOf(beside).door.keepsNobody]).toEqual([["press", "hold"], undefined]);
});

// Regression (2026-12-24): a net kept one more card each turn, so in the end the same four came round for good.
it("Office Security's full net drops the card longest in it as it takes another", () => {
  const net = (f: FoeFight): readonly number[] => lineOf(f, 0).foe?.holds ?? [];
  let f = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]), was = net(f);
  for (let turn = 0; turn < 9; turn++) {
    f = asShown(f).after;
    const is = net(f);
    if (is.length <= was.length) {
      expect([is.slice(0, -1), piles(f).discard.map(Number).includes(was[0]!)]).toEqual([was.slice(1), true]);
      return;
    }
    was = is;
  }
  throw new Error("the net is never full");
});

// Regression (2026-12-22): a prize on the one in front left the second showing his own move, with a cell there to burn.
it("of two Snakes of Doors the one whose move is taken leaves the one cell to the other, who shows it at once", () => {
  const two = foeFight(["snake", "snake", "monitor"], ["prize"], { before: (_es, c) => void c.cells.push({ heads: 1, kinds: ["beast_a2_grub"], classes: ["safe"], row: 0, hundred: false }) }), f = playIn(two, 0, 0);
  expect([0, 1].map((i) => moveOf(asShown(two).after, i).includes("Come Unlocked"))).toEqual([true, false]);
  expect(moveOf(f, 1)).toContain("Come Unlocked");
  expect(asShown(f).signs).toEqual([{ foe: f.things[1], kind: "burns", on: { cell: 0 } }]);
});

// Regression (2026-12-24): a card that brought one more took back some of what the fight had come to.
it("one more gull takes back nothing of what the fight has come to", () => {
  const f = foeFight([{ key: "gull", in: true }, "monitor"], ["duck"], { bars: 40, before: (_es, c) => (c.cells.push({ heads: 1, kinds: ["beast_moth"], classes: ["safe"], row: 0, hundred: false }), void (c.written = 3)) });
  const at = (g: FoeFight): number => game.rules.mechanics.defining.progress!(read(g.s, game), cageIn(g.s, game) as never);
  const more = playIn(f, 0);
  expect(read(more.s, game).enc.enemies.length).toBeGreaterThan(2);
  expect([at(f) > 0, at(more)]).toEqual([true, at(f)]);
});

describe("SCP-914", () => {
  const room = (row: Parameters<typeof foeFight>[0], hand: readonly Entry[], opts: FoeFightOpts = {}): FoeFight => foeFight(row, hand, { ...opts, before: (es) => void Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_clockworks" }) }) });

  // Regression (2026-12-22): a copy walked out on turn 1 whatever he played, which no play could answer.
  it("puts nobody out who was not made of a card aimed at it: noise and what he aims at another are none", () => {
    const f = playIn(playIn(room(["scp_914", "copy"], ["hello", "surprise"]), 0), 1, 1), { after } = asShown(f);
    expect(read(after.s, game).enc.enemies).toHaveLength(2);
  });

  // BRIEF 5.160 (2026-12-25): nothing gets better by staying in a fight.
  it("lets two copies out in a fight, and shows none the third time round", () => {
    let f = room(["scp_914"], ["surprise"], { hp: 400, pile: Array.from({ length: 70 }, () => "surprise" as const) });
    const start = cageIn(f.s, game).written, came: number[] = [], shows: boolean[] = [];
    for (let turn = 1; turn <= 11; turn++) {
      const copies = turn % 5 === 1;
      if (copies) shows.push(moveOf((f = playIn(now(f), 0, 0)), 0).startsWith("A Wrong Copy"));
      f = asShown(f).after;
      if (copies) came.push(cageIn(f.s, game).written - start);
    }
    expect([shows, came]).toEqual([[true, true, false], [1, 2, 2]]);
  });
});

describe("SCP-939", () => {
  // Regression (two of forty beginner's runs on Hard, 2026-12-24, and a player by mouse, 12-25): whoever played nothing Loud lost nothing, so to sit still was the best play there was.
  it.each([false, true])("hears him breathe once he has been quiet long enough, a bite more for each turn, until a Loud card covers it (Hard: %s)", (hard) => {
    let at = foeFight(["scp_939"], [], { hard, hp: 500, room: "boss_939", pile: ["surprise", ...five("duck").slice(1)] });
    const heard: number[] = [];
    for (let turn = 1; turn <= quietFor(hard) + 3; turn++) {
      const [each, times] = blow(at), end = asShown(at);
      heard.push(times);
      expect(end.lost).toBe(times * each);
      at = end.after;
    }
    expect(heard).toEqual([...Array.from({ length: quietFor(hard) }, () => 0), 1, 2, 3]);
    // One Loud card is within what it has for his breath already, and the turn after it hears nothing again.
    const f = now(at), loud = playIn(f, f.hand.findIndex((uid) => f.s.run.deck[uid]!.card === kindId("surprise")), 0);
    expect([blow(loud), blow(asShown(loud).after)[1]]).toEqual([blow(at), 0]);
  });
});

describe("SCP-106", () => {
  const behind = (f: FoeFight): readonly (number | undefined)[] => ((at) => [at?.card, at?.next?.card])(lineOf(f, 0).foe?.behind);

  // 2026-12-23: a run is never left without cards to play, nor without the fight's only answer.
  it("never takes the deck's last card that frightens, nor its last that puts up bars", () => {
    const takes = (hand: readonly Entry[], pile: readonly Entry[]): boolean => asShown(foeFight(["scp_106"], hand, { pile })).signs.some((x) => x.kind === "sinks");
    for (const k of ["surprise", "put_up_bars"] as const) {
      const other = k === "surprise" ? "put_up_bars" : "surprise";
      expect([takes([k, "duck"], ["duck", other]), takes([k, "duck"], [k, other])], k).toEqual([false, true]);
    }
  });

  // 2026-12-23: the card he goes to next is certain before every play, by the row the page draws, whatever has been drawn into it or played out of it.
  it("goes to the card shown as next, the one that stands next on the page", () => {
    const cards = (f: FoeFight): number[] => piles(f).hand.map((h) => h.uid as number);
    let [moved, drawn] = [0, 0];
    for (const order of [[2, 0, 1], [4, 3, 0], [1, 2, 4], [3, 4, 2]]) {
      let f: FoeFight = foeFight(["scp_106"], ["surprise", "duck", "encore", "duck", "surprise"], { pile: ["surprise", "duck", "surprise", "duck", "surprise", "duck"] });
      let row = slotsOf(new Map(), cards(f));
      for (const i of order) {
        const [at, next] = behind(f);
        if (at === undefined) break;
        const stand = cards(f).filter((c) => c !== at).sort((a, b) => row.get(a)! - row.get(b)!), card = f.hand[i] as CardUid;
        expect(next).toBe(stand.find((c) => row.get(c)! > row.get(at)!) ?? stand[0]);
        f = { ...f, s: playIn(f, i, legalActions(game, f.s).some((l) => l.key === `play:${card}`) ? null : 0).s };
        drawn += cards(f).filter((c) => !row.has(c)).length;
        row = slotsOf(row, cards(f));
        if ((card as number) !== at && next !== card) expect(behind(f)[0]).toBe(next), moved++;
      }
    }
    expect([moved > 4, drawn > 1]).toEqual([true, true]);
  });
});

describe("SCP-1471", () => {
  const away = (f: FoeFight): number | undefined => lineOf(f, 0).foe?.away;

  it("strikes in the middle of the turn on the card that is its last step, for what its sign says, and is far away again", () => {
    const f = foeFight(["scp_1471"], five("put_up_bars"), { before: (es) => void es }), near = { ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.away = 2), game) };
    const one = playIn(near, 0), two = playIn(one, 1), three = playIn(two, 2);
    expect([one, two, three].map(away)).toEqual([1, FAR, FAR - 1]);
    expect([health(near) - health(one), health(one) - health(two)]).toEqual([0, blow(near)[0]]);
  });

  // 2026-12-24: what somebody pays who plays two cards a turn for ever.
  it("makes two cards a turn for ever cost a blow, and no cards at all still one in time", () => {
    const paid = (cards: number, turns: number): number => {
      let f: FoeFight = foeFight(["scp_1471"], five("put_up_bars"), { hp: 200, pile: Array.from({ length: 30 }, (): Entry => "put_up_bars") });
      const start = health(f);
      for (let t = 0; t < turns; t++) {
        for (let i = 0; i < cards; i++) f = playIn(now(f), 0);
        f = asShown(f).after;
      }
      return start - health(f);
    };
    const [none, two, all] = [paid(0, FAR), paid(2, FAR), paid(5, FAR)] as const;
    expect([none > 0, two > none, all > two]).toEqual([true, true, true]);
  });
});

describe("SCP-173", () => {
  /** What the page says of it: the cards it still lets pass, and what it hits for. */
  const says = (f: FoeFight): readonly [number | undefined, number | undefined] => [lineOf(f, 0).foe?.lets, lineOf(f, 0).foe?.snaps];
  /** Cards of the hand one after another, each by its place and whom it is aimed at, with the health each cost him. */
  function costs(f: FoeFight, ...plays: readonly (readonly [card: number, at?: number])[]): { readonly lost: readonly number[]; readonly f: FoeFight } {
    let at = f;
    const lost = plays.map(([card, on]) => {
      const was = health(at);
      at = playIn(at, card, on);
      return was - health(at);
    });
    return { lost, f: at };
  }

  // BRIEF 5.162 (2026-12-25): "but only if you don't play a card targeting him for 3 turns in a row. End turn also acts as a reset", read as three cards.
  it("hits on the third card in a row that is not aimed at it, and a card aimed at it or the turn's end starts the count again", () => {
    const f = foeFight(["scp_173", "tapper"], ["put_up_bars", "put_up_bars", "surprise", "surprise", "hello"], { pile: five("put_up_bars") }), [, hit] = says(f);
    expect(costs(f, [0], [1], [4]).lost).toEqual([0, 0, hit]);
    // Loud alone is no aim, and neither is a card aimed at another.
    expect(costs(f, [0], [3, 1], [4]).lost).toEqual([0, 0, hit]);
    expect(costs(f, [0], [1], [2, 0], [4], [3, 1]).lost).toEqual([0, 0, 0, 0, 0]);
    const { f: brink } = costs(f, [0], [4]), { after } = asShown(brink);
    expect([says(brink)[0], says(after)[0]]).toEqual([0, says(f)[0]]);
  });

  it("is the same in every act, on Hard too", () => {
    const rooms = Object.values(game.content.cases).filter((c) => c.enemies.some((e) => e.enemy === thingId("scp_173")));
    const is = rooms.map((c) => {
      const s = encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck: [{ card: kindId("duck"), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 70, act: c.act }, 1);
      const e = read(s, game).enc.enemies.find((x) => x.enemy === thingId("scp_173"))!, th = viewOf({ game, s, things: [], hand: [] }).things.find((x) => x.uid === e.uid)!;
      return JSON.stringify([e.maxHp, th.push, th.foe!.says]);
    });
    expect([new Set(rooms.map((c) => c.act)).size > 1, new Set(is).size]).toEqual([true, 1]);
  });

  // The Eye Pods never blink (SCP-131's own page; BRIEF 5.164).
  it("lets one card more pass while he carries The Eye Pods, and says so", () => {
    const [f, bare] = [foeFight(["scp_173"], five("put_up_bars"), { trophies: ["clipboard"] }), foeFight(["scp_173"], five("put_up_bars"))], [lets, hit] = says(f);
    expect(lets).toBe(says(bare)[0]! + 1);
    expect(costs(f, [0], [1], [2], [3], [4]).lost).toEqual([0, 0, 0, hit, 0]);
    expect(lineOf(f, 0).foe!.says).not.toBe(lineOf(bare, 0).foe!.says);
  });
});

// As asked (2026-12-24): it learns.
it("SCP-2006 takes a card's Fright whole the first time and half from then on, by the card's name, with or without its +", () => {
  const f = foeFight(["scp_2006"], ["surprise", "surprise", ["surprise", 1], "hello"]), fright = (x: FoeFight): number => lineOf(x, 0).fright + lineOf(x, 0).panic;
  const gives = (...cards: readonly number[]): readonly number[] => {
    let at: FoeFight = f;
    return cards.map((c) => {
      const was = fright(at);
      at = playIn(at, c, c === 3 ? null : 0);
      return fright(at) - was;
    });
  };
  const [first, again, better, other] = gives(0, 1, 2, 3) as [number, number, number, number], [plus, hello] = [gives(2)[0]!, gives(3)[0]!];
  expect([first, other]).toEqual([gives(0)[0], hello]);
  // Its Fright and its Loud are halved each by itself and rounded up.
  for (const [half, whole] of [[again, first], [better, plus]] as const) expect([half, half >= whole / 2 && half <= whole / 2 + 1]).toEqual([half, true]);
});

describe("SCP-3199", () => {
  const row = (f: FoeFight) => read(f.s, game).enc.enemies.map((e) => ({ breaks: e.maxHp, egg: viewOf(f).things.find((t) => t.uid === e.uid)!.foe?.egg === true }));
  /** The next turns, each ended with nothing played: how many there are, how many of them eggs, and what the turn takes. */
  const turns = (from: FoeFight, n: number) => {
    let f = from;
    return Array.from({ length: n }, () => {
      const r = row(f), end = asShown(f);
      f = end.after;
      return { all: r.length, eggs: r.filter((x) => x.egg).length, lost: end.lost };
    });
  };
  const alone = opened("a2_boss_3199", { hp: 400 });

  // As asked (2026-12-24): "THE BIGGER IT IS, THE HARDER IT PECKS", so a deck that ends it early has met it too.
  it("is one, then two, four and eight and never more, half of them eggs; each that has hatched pecks once, softer the smaller they are", () => {
    const seen = turns(alone, 6);
    expect(seen.map((x) => [x.all, x.eggs])).toEqual([[1, 0], [2, 1], [4, 2], [8, 4], [8, 0], [8, 0]]);
    expect(seen.map((x) => x.lost)).toEqual([[1, 0], [1, 1], [2, 2], [4, 3], [8, 3], [8, 3]].map(([n, size]) => n! * PECKS[size!]!));
    expect(PECKS.map((n, i) => i === 0 || n <= PECKS[i - 1]!)).toEqual([true, true, true, true]);
    expect(PECKS[3]).toBeLessThan(PECKS[0]);
  });

  // As asked (2026-12-24): turn one hurts no more for it.
  it("comes in with its first egg laid on Hard, half of all it has in it, so it is a turn further on, and pecks harder from turn two", () => {
    const hard = opened("a2_boss_3199", { hard: true, hp: 400 }), [big, egg] = row(hard);
    expect(row(hard).map((x) => x.egg)).toEqual([false, true]);
    expect(egg!.breaks).toBe(big!.breaks);
    const [first, ...later] = turns(hard, 4), [one, , ...same] = turns(alone, 5);
    expect(first!.lost).toBe(one!.lost);
    expect(later.map((x, i) => [x.all, x.eggs, x.lost > same[i]!.lost])).toEqual(same.map((x) => [x.all, x.eggs, true]));
  });
});

it("SCP-035 loses its move where somebody runs in, and SCP-682 grows back in place of its bite once one turn frightens it enough", () => {
  const mask = foeFight(["scp_035", { key: "monitor", fright: 33 }], ["surprise"], { bars: 90 });
  expect([asShown(mask).lost > asShown(foeFight(["monitor"])).lost, asShown(playIn(mask, 0, 1)).lost]).toEqual([true, 0]);
  const lizard = foeFight(["scp_682"], ["jump_scare", ...five("jump_scare")]), nearly = playIn(playIn(lizard, 0, 0), 1, 0);
  let f: FoeFight = nearly;
  for (let i = 2; i < 6 && !moveOf(f, 0).startsWith(GROWS.move); i++) f = playIn(f, i, 0);
  expect([moveOf(nearly, 0).startsWith(GROWS.move), moveOf(f, 0).startsWith(GROWS.move), asShown(f).lost]).toEqual([false, true, 0]);
  expect(lineOf(asShown(f).after, 0).fright).toBe(lineOf(f, 0).fright - GROWS.back);
});
