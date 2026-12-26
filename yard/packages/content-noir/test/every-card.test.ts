// Every card, both faces, every Habit and every relic does what its words say (docs/yard/four-dollars/tests.md, C3). They
// come from the pack's own lists, so a new card needs no test. What people met (B13, B24; 20 to 25 December 2026): a card
// said 3 three times and 4, 1 and 1 landed; "a card you draw" for one that was not drawn; Block given before anybody
// swings; two further hits lost when the first felled the man.

import { describe, expect, it } from "vitest";
import type { CardDef, EnemyDef, EventBlock, GameEvent, GameState, HandCardView, Trigger } from "@yard/core";
import { SCHEMA, actionId, cardText, cardUid, caseId, contentHash, createLog, enemyId, enemyUid, initialRun, legalActions, passivesText, relicText, seed, spendAction, startEncounter, step, stepKey } from "@yard/core";
import { ask, promisesOf, told } from "../../protocol/test/truth/checks.ts";
import { rand } from "../../protocol/test/truth/helpers.ts";
import { noir as shipped } from "../src/index.ts";
import { BITER, DUMMY, POST, caseOf, edit, enc, gameWith, start, symbolsGoal } from "./verify/helpers.ts";

const { cards, relics, cases } = shipped.content;
type Face = { readonly card: string; readonly upgraded: boolean };
const name = (f: Face) => `${f.card}${f.upgraded ? "+" : ""}`;
const faces: Face[] = Object.values(cards).filter((c) => c.type !== "junk" && c.favor !== true).flatMap((c) => [false, true].map((upgraded) => ({ card: c.id as string, upgraded })));

describe("every card, played", () => {
  const rooms = Object.values(cases).filter((c) => c.enemies.length > 1).map((c) => c.id as string);
  const HAND = 5;
  /** The hand's faces in one of the game's fights, with energy for any of them; `deep`: some turns on, with something on everybody. */
  const fight = (hand: readonly Face[], room: string, deep: boolean): GameState => {
    const rest = ["duck", "jab", "snoop", "case_file", "sweet_talk", "rough_up", "gumshoe", "duck", "jab", "snoop"];
    return edit(start(told.game, { case: room, deck: [...hand, ...rest], hp: 999, difficulty: deep ? "hard" : "regular" }), (s) => {
      const e = enc(s), { piles, player } = e;
      const at = (n: number) => piles.hand.some((h) => Number(h.uid) === n);
      const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
      piles.hand = all.filter((u) => Number(u) <= hand.length || (hand.length < HAND && at(Number(u)) && Number(u) <= HAND)).map((uid) => ({ uid, paired: deep }));
      const pile = all.filter((u) => !piles.hand.some((h) => h.uid === u));
      piles.window = deep ? pile.splice(0, 3) : [];
      piles.unseen = pile;
      player.energy = 9;
      if (!deep) return;
      player.statuses.grit = 2;
      player.block = 6;
      player.drunk = 2;
      piles.exhausted.push(...piles.unseen.splice(-2));
      for (const [i, x] of e.enemies.entries()) x.statuses = { ...x.statuses, exposed: i, shaken: 1, bleeding: 3 };
    });
  };
  const hands = Array.from({ length: Math.ceil(faces.length / HAND) }, (_, i) => faces.slice(i * HAND, (i + 1) * HAND));

  it.each([["as a fight begins", false], ["deep in one, Paired and with something on everybody", true]] as const)("does what its words say %s", (_when, deep) => {
    const bad: string[] = [];
    let checked = 0;
    hands.forEach((hand, i) => {
      const room = rooms[(i * 7 + (deep ? 3 : 0)) % rooms.length]!;
      const res = ask("plays", told, fight(hand, room, deep), rand(i));
      checked += res.checked;
      // What only empties circles has no number to keep; its own test plays it (by-name.test.ts).
      bad.push(...res.bad.filter((b) => !b.startsWith("unread: ")).map((b) => `${room}: ${b}`));
    });
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(faces.length);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// What waits for something: a Habit in play, a relic carried

const HEXER = enemyId("every_hexer");
const hex = { id: actionId("hex"), name: "Hex", effect: [{ op: "attack", amount: 7, times: 1 }, { op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }] } as EnemyDef["pattern"]["actions"][number];
const hexer: EnemyDef = { id: HEXER, name: "Hexer", acts: [1], role: "test", hp: 200, pattern: { actions: [hex], opener: [], then: { kind: "cycle", order: [hex.id] }, swaps: [] }, triggers: [] };
/** A room in which everything a thing can wait for happens: somebody weak to put down, blows, a status on you, somebody who comes in, steps that fill, an optional one, and then a step that takes boot alone. */
const room = caseOf("every_thing", {
  enemies: [BITER, HEXER, DUMMY, DUMMY],
  steps: [{ key: "one", goals: [symbolsGoal(2, "boot", "lens")] }, { key: "two", goals: [symbolsGoal(4, "key", "book")] }, { key: "last", goals: [symbolsGoal(40, "boot")] }] as never,
  waves: [{ turn: 2, enemies: [{ enemy: POST, cast: null, ownStep: null }] }] as never,
  optional: { key: stepKey("beside"), name: "beside", goal: symbolsGoal(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 1 } }] } as never,
});

type Holder = { readonly name: string; readonly triggers: readonly Trigger[]; readonly says: string; readonly relic?: string; readonly habit?: Face };
const tc = { game: shipped, combat: null };
const holders: Holder[] = [
  ...Object.values(relics).map((r) => ({ name: r.id as string, triggers: r.passives.triggers, says: relicText(tc, r), relic: r.id as string })),
  ...Object.values(cards).flatMap((c) => (c.type !== "habit" ? [] : [false, true].map((upgraded) => {
    const { passives } = (c as Extract<CardDef, { type: "habit" }>)[upgraded ? "upgraded" : "base"];
    return { name: name({ card: c.id, upgraded }), triggers: passives.triggers, says: passivesText(tc, passives), habit: { card: c.id as string, upgraded } };
  }))),
];
const g = gameWith({ cases: [room, { ...room, id: caseId("every_elite"), tier: "elite" }, { ...room, id: caseId("every_boss"), tier: "boss" }], enemies: [hexer] });
const flat = (blocks: readonly EventBlock[]): GameEvent[] => blocks.flatMap((b) => b.children.flatMap((x) => ("block" in x ? flat([x]) : [x])));

const [HELD, RYE, SNOOP, GRIT, LIPS, BLEED, ROUGH, JAB, MISSES, HUNCH, KEY, BOOK, FELLS] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
const DECK = ["shot_of_rye", "snoop", "knuckle_up", "sweet_talk", "cheap_shot", "rough_up", "jab", "jab", "deduce", "duck", "case_file", ...Array<string>(6).fill("jab"), ...Array<string>(16).fill("duck")];

/** Five turns in the room with the thing in play: what happened, and how things stood as each turn ended. */
function walk(h: Holder, without = false): { events: GameEvent[]; stood: unknown[] } {
  const events: GameEvent[] = [], stood: unknown[] = [];
  const deck = [h.habit ?? { card: "duck", upgraded: false }, ...DECK.map((card) => ({ card, upgraded: false }))];
  const run = initialRun(g, { seed: seed(1), difficulty: "regular", forced: {}, deck: deck as never, gold: 99, relics: (h.relic === undefined || without ? [] : [h.relic]) as never, flags: [] });
  Object.assign(run, { hp: 400, maxHp: 500 });
  const sim = { game: g, state: { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } } as GameState, log: createLog(true) };
  startEncounter(sim, { caseId: caseId(/boss case/.test(h.says) ? "every_boss" : /hard case/.test(h.says) ? "every_elite" : "every_thing"), soured: false, street: null });
  events.push(...flat(sim.log.take()));
  let s: GameState = sim.state;
  let asked = 0;
  const did = (action: Parameters<typeof step>[2]): void => {
    const r = step(g, s, action);
    if (!r.ok) throw new Error(`${h.name}: ${JSON.stringify(action)} is refused`);
    s = r.state;
    events.push(...flat(r.events));
    while (s.screen.screen === "encounter" && enc(s).pending !== null) { asked++; did(legalActions(g, s)[0]!.action); }
  };
  const hold = (uids: number[], more: (e: ReturnType<typeof enc>) => void = () => {}): void => {
    s = edit(s, (c) => {
      const e = enc(c), p = e.piles, named = (u: number) => uids.includes(u);
      p.discard.push(...p.hand.map((x) => x.uid).filter((u) => !named(Number(u))));
      for (const z of ["window", "unseen", "discard", "exhausted"] as const) p[z] = p[z].filter((u) => !named(Number(u)));
      p.hand = uids.map((u) => ({ uid: cardUid(u), paired: u === JAB || u === BOOK, ...(u === MISSES ? { miss: true as const } : {}) }));
      e.player.energy = 20;
      more(e);
    });
  };
  const play = (uid: number, target?: number): void => {
    const all = legalActions(g, s).filter((l) => l.action.t === "play" && Number(l.action.card) === uid);
    const l = all.find((x) => x.action.t === "play" && x.action.target === (target === undefined ? null : enemyUid(target))) ?? all[0];
    if (l !== undefined) did(l.action);
  };
  const look = (): void => {
    if (s.screen.screen !== "encounter") return;
    const e = enc(s);
    stood.push([s.run.hp, e.player, e.enemies.map((x) => [x.hp, x.block, x.statuses]), e.piles.hand, e.piles.window, legalActions(g, s).map((l) => l.key), e.progress, asked]);
  };
  const end = (most = 9): void => {
    look();
    // As much of the hand as may be spent, on the optional step first where it can.
    const ends = legalActions(g, s).flatMap((l) => (l.action.t === "endTurn" && l.action.payload.split(",").length <= most ? [l.action] : []));
    did(ends.reduce((x, y) => (y.payload.length > x.payload.length ? y : x)));
    look();
  };
  // Turn 1: the thing in play, a drink, a look, Grit, all three statuses, a blow that fells one and one that misses, and two paired cards that fill a step.
  hold([HELD, RYE, SNOOP, GRIT, LIPS, BLEED, ROUGH, FELLS, MISSES], (e) => {
    e.piles.exhausted.push(...e.piles.unseen.splice(-3));
    if (without && h.habit !== undefined) e.piles.exhausted.push(...e.piles.hand.splice(0, 1).map((x) => x.uid));
  });
  if (!without && h.habit !== undefined) play(HELD);
  for (const [uid, at] of [[RYE], [SNOOP], [GRIT], [LIPS, 2], [BLEED, 1], [ROUGH, 1], [FELLS, 3], [MISSES, 4]] as const) play(uid, at);
  hold([JAB, BOOK]);
  play(JAB, 1);
  hold([JAB, BOOK]);
  end();
  // Turn 2: a Hunch; a key for the next step. He is strong and behind his Block as it ends.
  hold([HUNCH, KEY, LIPS, RYE]);
  play(HUNCH);
  play(RYE);
  hold([KEY, LIPS], (e) => { e.player.statuses.grit = 6; e.player.block = 9; });
  end();
  // Turn 3: what fits nothing, one of them a drink.
  hold([RYE, LIPS, ROUGH]);
  end();
  // Turn 4: one card, which fills the step, and a Paired one kept back.
  hold([KEY, JAB]);
  end(1);
  // Turn 5: the last symbol closes the case.
  hold([JAB], (e) => { (e.progress.beats[2]!.steps[0] as { placed: number }).placed = 39; });
  if (s.screen.screen === "encounter") end();
  return { events, stood };
}

/** What a sentence says comes of it, without when: "Whenever you spend a boot card, gain 2 Grit." is "Gain 2 Grit."; null where its number is worked out. */
const comes = (sentence: string): string | null => {
  if (/for each|plus|equal to|instead|next turn/.test(sentence) || !/^(Whenever|When|Each|The first time|At)/.test(sentence)) return null;
  let text = sentence;
  for (let m; (m = /^(?:Whenever|When|Each|The first time|At|if|after)[^,]*, (.*)$/.exec(text)); ) text = m[1]!;
  return text.charAt(0).toUpperCase() + text.slice(1).replace(/ (to it|first)(?= twice|\.)/, "");
};
/** How much of it these events did: all that is said, for each of those it is done to. */
const kept = (said: ReturnType<typeof promisesOf>["expects"][number], after: readonly GameEvent[]): boolean => {
  const sum = (of: (e: GameEvent) => number) => after.reduce((n, e) => n + of(e), 0);
  switch (said.kind) {
    // A blow on somebody Exposed is half as much again.
    case "hit": return after.some((e) => e.e === "hit" && e.target.unit === "enemy" && [said.ns[0], Math.floor(said.ns[0]! * 1.5)].includes(e.amount));
    case "status": return after.some((e) => e.e === "status" && e.status === said.status && e.delta === said.n && (e.unit.unit === "player") === (said.on === "you"));
    case "block": return after.some((e) => e.e === "block" && e.unit.unit === "player" && e.delta === said.n);
    case "heal": return after.some((e) => e.e === "hp" && e.cause === "heal" && e.delta === said.n);
    case "energy": return after.some((e) => e.e === "energy" && e.delta === said.n);
    case "spendLimit": return after.some((e) => e.e === "spendLimit" && e.delta === said.n);
    case "drunkTo": return after.some((e) => e.e === "drunk" && e.after === said.n);
    case "draw": return sum((e) => (e.e === "cardMoved" && e.to === "hand" ? 1 : 0)) >= said.n;
    case "fill": return sum((e) => (e.e === "placed" ? e.n : e.e === "held" ? e.added : 0)) >= said.n;
    default: return true;
  }
};

/** The words of a face that say what is no number, and how one sees it: the state and the events after a play. */
const SEEN: readonly (readonly [RegExp, (s: GameState, events: readonly GameEvent[]) => boolean])[] = [
  [/^Exhaust\.$/, (s) => enc(s).piles.exhausted.some((u) => Number(u) === HELD)],
  [/^This goes back to your hand\.$/, (s) => enc(s).piles.hand.some((h) => Number(h.uid) === HELD)],
  [/^This goes on top of your draw pile\.$/, (s) => Number([...enc(s).piles.window, ...enc(s).piles.unseen][0]) === HELD],
  [/^Every card in your hand is Paired\.$/, (s) => enc(s).piles.hand.length > 0 && enc(s).piles.hand.every((h) => h.paired)],
  [/^Make every enemy Hesitate\.$/, (s) => enc(s).enemies.every((e) => (e.intent as { readonly hesitate?: boolean } | null)?.hesitate === true)],
  [/^Get a Hunch\.$/, (_s, events) => events.some((e) => e.e === "hunch")],
];

describe("every card's words without a number, and what it does when it is spent", () => {
  const with1 = (f: Face): GameState => edit(start(g, { case: room.id, deck: [f, ...DECK], hp: 60 }), (s) => { enc(s).player.energy = 9; });
  const saysOf = (f: Face) => { const def = cards[f.card as never] as CardDef; return cardText(tc, def, f.upgraded).split(/(?<=\.) /); };

  it("are kept", () => {
    const bad: string[] = [], met = new Set<string>();
    for (const f of faces) {
      const seen = saysOf(f).flatMap((says) => SEEN.filter(([words]) => words.test(says)).map(([, of]) => ({ says, of })));
      const s = with1(f), play = seen.length === 0 ? undefined : legalActions(g, s).find((l) => l.action.t === "play" && Number(l.action.card) === HELD);
      if (play === undefined) continue;
      let r = step(g, s, play.action);
      const events: GameEvent[] = [];
      while (r.ok) {
        events.push(...flat(r.events));
        if (r.state.screen.screen !== "encounter" || enc(r.state).pending === null) break;
        r = step(g, r.state, legalActions(g, r.state)[0]!.action);
      }
      if (!r.ok) throw new Error(`${name(f)} is refused`);
      for (const { says, of } of seen) { met.add(says); if (!of(r.state, events)) bad.push(`${name(f)}: ${says}`); }
    }
    expect(bad).toEqual([]);
    expect(met.size).toBe(SEEN.length);
  });

  it("come when it is spent", () => {
    const bad: string[] = [];
    let checked = 0;
    for (const f of faces) {
      const spent = saysOf(f).flatMap((x) => (x.startsWith("Spent: ") && !/for each|plus/.test(x) ? [x.slice(7).replace(/^(?:each of your next \d+ turns|next turn), /, "")] : []));
      const said = spent.flatMap((x) => promisesOf(shipped, { card: "jab", text: x.charAt(0).toUpperCase() + x.slice(1), paired: false, upgraded: false } as unknown as HandCardView).expects);
      if (said.length === 0) continue;
      checked++;
      const r = step(g, with1(f), spendAction([cardUid(HELD)]));
      if (!r.ok) throw new Error(`${name(f)} cannot be spent`);
      const events = flat(r.events);
      if (!said.every((x) => kept(x, events))) bad.push(`${name(f)}: ${spent.join(" ")}`);
    }
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(15);
  });
});

describe("every Habit in play and every relic carried", () => {
  const own = (h: Holder, e: GameEvent) => e.e === "triggered" && (h.relic !== undefined ? e.by.src === "relic" && e.by.relic === h.relic : e.by.src === "habit" && Number(e.by.card) === HELD);

  it("does something whenever it says it does, and as much as it says", () => {
    const bad: string[] = [];
    let numbers = 0;
    for (const h of holders.filter((x) => x.triggers.length > 0)) {
      const { events } = walk(h);
      for (const on of new Set(h.triggers.map((t) => t.on))) if (!events.some((e) => own(h, e) && e.e === "triggered" && e.on === on)) bad.push(`${h.name}: nothing came of ${on}`);
      // Up to the next thing that waited: what came of this one.
      const came = events.flatMap((e, i) => (own(h, e) ? [events.slice(i + 1, i + 1 + (events.slice(i + 1).findIndex((x) => x.e === "triggered") + 1 || events.length))] : []));
      for (const sentence of h.says.split(/(?<=\.) /)) {
        const text = comes(sentence);
        const said = text === null ? [] : promisesOf(shipped, { card: "jab", text, paired: false, upgraded: false } as unknown as HandCardView).expects;
        numbers += said.length;
        if (said.length > 0 && !came.some((after) => said.every((x) => kept(x, after)))) bad.push(`${h.name}: ${sentence}`);
      }
    }
    expect(bad).toEqual([]);
    expect(numbers).toBeGreaterThan(60);
  });

  // What only the day, the office or a later case shows is played there (relics-later, callers).
  const ELSEWHERE = ["pawnbrokers_loupe", "forged_library_card", "wanted_poster", "pullman_ticket", "a_broken_mirror"];
  it("changes the fight where it waits for nothing", () => {
    const same = holders.filter((h) => h.triggers.length === 0 && JSON.stringify(walk(h).stood) === JSON.stringify(walk(h, true).stood)).map((h) => h.name);
    expect(same).toEqual(ELSEWHERE);
  });
});
