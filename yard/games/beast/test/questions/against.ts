// The proofs of what is asked against the things and between the fights (wiki/questions.ts), by a question's id
// (test/helpers/proof.ts says how one is written). UNDO's press the shell's own session with the game's client engine.

import { join } from "node:path";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { Action, ActNo, Check, DeckEntry, Difficulty, EncSim, ExampleSetup, GameState, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, bossesOf, cloneState, createLog, dealTable, legalActions, makeMap, newRun, observe, profileAfterRun, relicPool, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { loadClientPart } from "../../../../packages/shell/node/load.ts";
import { expect } from "vitest";
import { game } from "../helpers/as-it-was.ts";
import { ACT_ONE_THINGS } from "../../content/act1/things.ts";
import { ACT_TWO_THINGS } from "../../content/act2/things.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { COUNTED, trophyId } from "../../content/keys.ts";
import { THINGS } from "../../content/things.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { edit, putIn, toHand } from "../helpers/cage-fixture.ts";
import type { Play, Proofs } from "../helpers/proof.ts";
import { HP, WON, atBoss, bars, board, cageOf, canPlay, card as c, cells, end, hand, hp, inFight, intent, many, now, onto, play, take, thing, turn, won } from "../helpers/proof.ts";

// ---- a fight ------------------------------------------------------------------------------------------------------------

/** Cards that make no noise, give no Block and are no quiet Block card, so the first hand is the deck's first five. */
const quiet = (n: number, label = "Idle"): DeckEntry[] => many(n, label, "wait_for_it");
const actIn = (room: string): ActNo => (room.startsWith("a2_") ? 2 : room.startsWith("a3_") ? 3 : 1);
type Rest = Partial<Pick<ExampleSetup, "hp" | "difficulty">> & { readonly relics?: readonly TrophyKey[] };
/** A room of the pack, its things labelled in the order they stand. */
const fight = (room: string, enemies: readonly string[], deck: readonly DeckEntry[], { relics = [], ...rest }: Rest = {}): ExampleSetup => ({
  case: pieceCaseId({ key: room }), difficulty: "regular", hp: HP, gold: 0, deck, relics: relics.map(trophyId), flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: Object.fromEntries(enemies.map((e, i) => [e, i + 1])), act: actIn(room), ...rest,
});
const stacks = (unit: string, status: string, is: number): Check => ({ check: "status", unit, status: status as never, is });
/** What a move of a thing takes in all. */
const hit = (m: { readonly hit: number; readonly times: number }): number => m.hit * m.times;

const GUARD = THINGS.guard.moves.map(hit);
const GREY = THINGS.grey.moves.map(hit);
const BITE = ACT_ONE_THINGS.scp_939.moves[0]!.hit;
/** Her guard's shots, in order. */
const NET_GUN = ACT_TWO_THINGS.security.moves.map(hit) as [number, number];

// ---- a run --------------------------------------------------------------------------------------------------------------

const CARDS = game.content.cards;
const press = (s: GameState): GameState => take(s, (a) => a.t === "endTurn" && a.payload === "press");
const start = (n = 7, difficulty: Difficulty = "regular"): GameState => cloneState(newRun(game, { seed: seed(n), difficulty }));
/** The reward's choices, each passed over. */
function passed(s: GameState): GameState {
  let st = s;
  while (st.screen.screen === "reward") st = take(st, (a) => a.t === "skipCard" || a.t === "leaveRelic");
  return st;
}
/** The cards a won fight offers, whatever is offered before them. */
function cardsShown(s: GameState): number {
  for (let st = s; st.screen.screen === "reward"; st = take(st, (a) => a.t === "skipCard" || a.t === "leaveRelic")) {
    const [head] = st.screen.queue;
    if (head?.choice === "card") return head.options.length;
  }
  return 0;
}
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((x) => `${x.card}/${x.tier}`).sort();
/** Everything of the fight that can be shut in stands in the cage behind bars enough. */
export const allIn = (s: GameState, only: (enemy: string) => boolean = () => true): GameState =>
  edit(s, (es: EncSim, cage: CageState) => {
    for (const e of es.enc.enemies) if (only(e.enemy as string)) putIn(es, cage, e.uid);
    cage.bars = 999;
  }, game);
/** A fight of a room at the start of a run, on these cards, the first of them in his hand. */
export function room(key: string, cards: readonly KindKey[], health = HP): GameState {
  const s = start();
  s.run.act = actIn(key);
  s.run.hp = health;
  s.run.closed.push(pieceCaseId({ key: "lockers" }));
  Object.values(s.run.deck).forEach((own, i) => Object.assign(own, { card: kindId(cards[i] ?? "wait_for_it"), tier: 0 }));
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: pieceCaseId({ key }), soured: false, street: null });
  return edit(s, (es) => cards.forEach((_, i) => toHand(es, Number(Object.keys(s.run.deck)[i]) as never)), game);
}

// ---- UNDO ---------------------------------------------------------------------------------------------------------------

/** The game's own client engine (client/engine.tsx): what the page reads of a state, and what UNDO may take back. */
const clientEngine = async (): Promise<{ readonly observe: (s: GameState) => unknown }> => (await loadClientPart<{ readonly engine: { readonly observe: (s: GameState) => unknown } }>(readManifest("beast"), join(import.meta.dirname, "../../client/engine.tsx"))).part.engine;

export type Pressed = { readonly act: (key: string) => { readonly ok: boolean }; readonly undoDepth: () => number; readonly undo: () => boolean };
type ShellSession = { readonly fixture: (g: { readonly id: string; readonly ns: string; readonly engine: unknown }, state: GameState, profile: unknown) => Pressed };
/** The page's own run of a fight: the shell's session over the game's client engine, as a press meets them. */
export async function pageOf(): Promise<(s: GameState) => Pressed> {
  const m = readManifest("beast"), shell = join(import.meta.dirname, "../../../../packages/shell/src/session/session.ts");
  const engine = await clientEngine();
  const { Session } = (await loadClientPart<{ readonly Session: ShellSession }>(m, shell)).part;
  return (s) => Session.fixture({ id: "beast", ns: "beast", engine }, s, NEW_PROFILE);
}
/** The same run on this difficulty, which is how far UNDO goes. */
export const on = (s: GameState, difficulty: Difficulty): GameState => {
  const as = cloneState(s);
  Object.assign(as.run, { difficulty });
  return as;
};
/** The key that plays the hand's card of a kind, on a thing by its place. */
export function keyOf(s: GameState, kind: KindKey, at?: number): string {
  const uid = inFight(s).piles.hand.map((h) => h.uid).find((u) => s.run.deck[u]!.card === kindId(kind));
  if (uid === undefined) throw new Error(`no ${kind} in the hand`);
  return at === undefined ? `play:${uid}` : `play:${uid}:e${inFight(s).enemies[at]!.uid}`;
}

const S3 = many(3, "Surprise", "surprise");
const BARS2 = many(2, "Bars", "put_up_bars");
const HELLOS = many(2, "Hello", "hello");
/** Two guards, the first broken by three Surprise!s: 18 Fright on 14. */

export const PROOFS: Proofs = {
  // ---- the things of Act 1 ----------------------------------------------------------------------------------------------
  "shy-noise": {
    says: "no",
    shows: "Hello, Everybody! puts 4 on SCP-096 and its sign stays; two turns on it sobs for 4. One Surprise! aimed at it, and the sign is the run for 12 at once.",
    plays: [
      { setup: fight("room_096", ["Shy", "G1", "G2"], [...HELLOS, ...quiet(13)]), script: [play("Hello1"), now(...thing(0, { fright: 4 }), intent("Shy", "Hide Its Face: winds up, and hits for 4 next turn")), end(), now(intent("Shy", "Sob 4"))] },
      { setup: fight("room_096", ["Shy", "G1", "G2"], [...S3, ...quiet(12)]), script: [play("Surprise1", "Shy"), now(intent("Shy", "Run at You 12"))] },
    ],
  },
  "grey-takes-card": {
    says: "no",
    shows: "The second card of the turn, and a Duck that was in the hand is in the discard pile and in no other. With the draw pile empty it is dealt again on the next turn. Bars on the House, which counts the cards used up as Bargain Bin does, puts up its 6 after a card is thrown out, and 9 after a Gift Card.",
    plays: [
      {
        setup: { ...fight("boss", ["Grey"], [c("Surprise", "surprise"), c("Duck", "duck"), c("Hello", "hello"), c("House", "bars_house"), c("Last", "duck")]), rolls: [{ key: "handPick/{enc}/1/2", index: 0 }] },
        script: [play("Surprise", "Grey"), play("Duck"), now({ check: "pile", pile: "discard", is: ["Surprise", "Hello", "Duck"] }), play("House"), now(bars(6))],
      },
      { setup: fight("boss", ["Grey"], [c("Gift", "gift_card"), c("House", "bars_house"), ...quiet(3)]), script: [play("Gift"), play("House"), now(bars(6 + 3))] },
      {
        setup: fight("boss", ["Grey"], [...many(2, "Surprise", "surprise"), c("Duck", "duck")]),
        script: [play("Surprise1", "Grey"), now(hand("Surprise2", "Duck")), play("Surprise2", "Grey"), now(hand(), { check: "pile", pile: "discard", is: ["Surprise1", "Duck", "Surprise2"] }, { check: "pile", pile: "exhausted", is: [] }), end(), now(turn(2), canPlay("Duck", null, true))],
      },
    ],
  },
  "grey-sign": {
    says: "fact",
    shows: "After two moves the count on him is 2 and his Grey Hands say 6 twice where they are written 4 twice; his push is 23 as it was. A turn later it is 3. A prize takes his first move and no health goes, and his count is 1 on turn two as it is with no prize.",
    plays: [
      { setup: fight("boss", ["Grey"], [c("Prize", "prize"), ...quiet(12)]), script: [play("Prize", "Grey"), end(), now(hp(HP), stacks("Grey", COUNTED, 1), intent("Grey", `Slip Past ${GREY[1]! + 1}`))] },
      { setup: fight("boss", ["Grey"], quiet(13)), script: [end(), now(hp(HP - GREY[0]!), stacks("Grey", COUNTED, 1))] },
      {
        setup: fight("boss", ["Grey"], quiet(20)),
        script: [now(stacks("Grey", COUNTED, 0), ...thing(0, { push: THINGS.grey.push })), end(), now(stacks("Grey", COUNTED, 1)), end(), now(stacks("Grey", COUNTED, 2), intent("Grey", `Grey Hands ${THINGS.grey.moves[2]!.hit + 2}x2`), ...thing(0, { push: THINGS.grey.push })), end(), now(stacks("Grey", COUNTED, 3), ...thing(0, { push: THINGS.grey.push }))],
      },
    ],
  },
  "blind-hushed": {
    says: "no",
    shows: "A Surprise! under Indoor Voice, or after Quiet on Set!, and SCP-939 bites nobody as the turn ends. The same card bare brings one bite, and so it does with Earplugs.",
    plays: [
      { setup: fight("boss_939", ["Blind"], [...S3, ...quiet(9)], { relics: ["indoor"] }), script: [play("Surprise1", "Blind"), end(), now(hp(HP))] },
      { setup: fight("boss_939", ["Blind"], [c("Set", "quiet_set"), ...S3, ...quiet(9)]), script: [play("Set"), play("Surprise1", "Blind"), end(), now(hp(HP))] },
      ...([[], ["earplugs"]] as const).map((relics): Play => ({ setup: fight("boss_939", ["Blind"], [...S3, ...quiet(9)], { relics }), script: [play("Surprise1", "Blind"), end(), now(hp(HP - BITE))] })),
    ],
  },

  // ---- the things of Act 2 ----------------------------------------------------------------------------------------------
  "machine-this-fight": {
    says: "no",
    shows: "SCP-914 is given a card on each setting of its dial: one comes out upgraded, one is two, one is gone, one is halved. The fight won, the deck is card for card what it was before it.",
    run: () => {
      for (const [turns, does] of [[1, "was"], [2, "copy"], [3, "gone"], [4, "halved"]] as const) {
        let s = room("a2_clockworks", ["surprise"], 300);
        const before = deckOf(s);
        for (let i = 0; i < turns; i++) s = press(edit(s, (es) => void (es.run.hp = 300), game));
        s = edit(s, (es) => toHand(es, Number(Object.keys(es.run.deck)[0]) as never), game);
        const machine = inFight(s).enemies[0]!.uid;
        s = press(take(s, (a) => a.t === "play" && a.target === machine));
        // What the page says the machine has made of his cards: one upgraded, one more of it, one gone, one halved.
        const { screen } = observe(game, s);
        const { made = {} } = (screen.view === "encounter" ? screen.mech?.[CAGE] : {}) as { readonly made?: Readonly<Record<string, object>> };
        expect(Object.values(made).some((x) => does in x), does).toBe(true);
        s = press(allIn(edit(s, (es) => void (es.run.hp = 300), game)));
        expect(s.run.lastEncounter?.result, does).toBe("victory");
        expect(deckOf(s), does).toEqual(before);
      }
    },
  },

  // ---- the things of the last act ----------------------------------------------------------------------------------------
  "doorman-unlocks": {
    says: "fact",
    shows: "In each of the three ways he comes, the first form shut in, by the turn's door and by A Hundred Days, and a second stands there. That one shut in, he comes no more: the open door stands alone.",
    run: () => {
      const doorman = (enemy: string): boolean => /gate_(?:one|two|chains|fire)$/.test(enemy);
      const there = (s: GameState): string[] => inFight(s).enemies.map((e) => e.enemy as string);
      for (const way of ["a3_gate", "a3_gate_chains", "a3_gate_fire"]) {
        for (const by of ["door", "hundred"] as const) {
          let s = room(way, ["hundred_days"], 300);
          const shut = (): GameState => (by === "door" ? press(allIn(s, doorman)) : take(allIn(s, doorman), (a) => a.t === "play" && s.run.deck[a.card]!.card === kindId("hundred_days")));
          expect(there(s), way).toEqual(["beast_a3_gate_one"]);
          s = shut();
          const second = there(s).filter(doorman);
          expect([second.length, second.includes("beast_a3_gate_one")], `${way} by ${by}`).toEqual([1, false]);
          s = press(allIn(s, doorman));
          expect(there(s), `${way} by ${by}`).toEqual(["beast_a3_door"]);
        }
      }
    },
  },
  "door-lost": {
    says: "no",
    shows: "Both his forms shut in and the door open: in at 5 health and down to the first hit, the run is lost. Away from the same door, it is won.",
    run: () => {
      const open = press(allIn(press(allIn(room("a3_gate", ["surprise"], 5)))));
      expect(inFight(open).enemies.map((e) => e.enemy as string)).toEqual(["beast_a3_door"]);
      const away = press(open);
      expect(away.screen).toMatchObject({ screen: "over", result: "won" });
      const inside = take(open, (a) => a.t === "endTurn" && a.payload === "enter");
      expect(inside.screen.screen).toBe("encounter");
      expect(press(inside).screen).toMatchObject({ screen: "over", result: "lost" });
    },
  },

  // ---- the cage and the turn ---------------------------------------------------------------------------------------------
  // Regression (2026-12-24): the answer was a bare "No.", and the one that Hard has at the door hits on the turn it comes in.
  "just-came-in": {
    says: "fact",
    shows: "The moth shut in and the next guard walks in, as the turn ends and, with Slam the Door, in the middle of it. Each time he shows his Baton 6 and no health goes that turn; on the next he hits for it. The Filing Room on Hard: nobody of Office Security is there on turn one, he comes in as turn two starts with his Net Gun over him, and it lands as that turn ends.",
    plays: [
      { setup: fight("catcher", ["Moth", "Guard"], [...HELLOS, c("Bars", "put_up_bars"), ...quiet(7)]), script: [play("Hello1"), play("Hello2"), play("Bars"), end(), now(turn(2), board("Guard"), hp(HP)), end(), now(hp(HP - GUARD[0]!))] },
      {
        setup: fight("catcher", ["Moth", "Guard"], [...HELLOS, c("Bars", "put_up_bars"), c("Slam", "slam"), ...quiet(11)]),
        script: [play("Hello1"), play("Hello2"), play("Bars"), play("Slam"), now(turn(1), board("Guard"), intent("Guard", `Baton ${GUARD[0]!}`), { check: "incoming", is: 0 }), end(), now(turn(2), hp(HP)), end(), now(hp(HP - GUARD[0]!))],
      },
    ],
    run: () => {
      let s = onto("fight", () => {}, 7, "hard");
      s.run.act = 2;
      s.run.hp = 300;
      startEncounter({ game, state: s, log: createLog(false) }, { caseId: pieceCaseId({ key: "a2_filing" }), soured: false, street: null });
      const guards = () => inFight(s).enemies.filter((e) => (e.enemy as string) === "beast_a2_security");
      expect(guards()).toEqual([]);
      s = press(s);
      expect([inFight(s).turn, guards().length]).toEqual([2, 1]);
      const { screen } = observe(game, s);
      const sign = screen.view === "encounter" ? screen.enemies.find((e) => e.uid === guards()[0]!.uid)!.intent : null;
      expect(sign?.text).toBe(`Net Gun ${NET_GUN[0]}`);
      // The same turn with that guard's move taken costs just that less.
      const without = edit(s, (es) => void (es.enc.enemies.find((e) => e.uid === guards()[0]!.uid)!.intent!.hesitate = true), game);
      expect(press(without).run.hp - press(s).run.hp).toBe(NET_GUN[0]);
    },
  },
  "undo-grey": {
    says: "fact",
    shows: "On the page's own session, after a Duck: an Encore, which draws a card; a Slam the Door that lets the next one of the room in; a Surprise! on SCP-7566, which hides; a Slam the Door that ends the fight; and a second card against the Grey Man, for which one of three left goes. On Hard not one can be taken back, nor the Duck before it. On Regular each can, and the Duck. A Slam that lets nobody in and ends nothing can be taken back on both.",
    run: async () => {
      const page = await pageOf();
      const caged = (key: string): GameState =>
        edit(room(key, ["duck", "slam"]), (es, cage) => {
          putIn(es, cage, es.enc.enemies[0]!.uid);
          cage.bars = 9;
        }, game);
      const news: readonly (readonly [GameState, KindKey, number?])[] = [
        [room("moths", ["duck", "encore"]), "encore"],
        [caged("catcher"), "slam"],
        [room("a3_radio", ["duck", "surprise"]), "surprise", 1],
        [caged("tenant"), "slam"],
        [room("boss", ["duck", "take_cover"]), "take_cover"],
      ];
      const depths = (s: GameState, kind: KindKey, at: number | undefined, difficulty: Difficulty) => {
        const p = page(on(s, difficulty));
        expect(p.act(keyOf(s, "duck")).ok).toBe(true);
        expect(p.undoDepth()).toBe(1);
        expect(p.act(keyOf(s, kind, at)).ok).toBe(true);
        return [p.undoDepth(), p.undo()];
      };
      for (const [s, kind, at] of news) {
        expect(depths(s, kind, at, "hard"), kind).toEqual([0, false]);
        expect(depths(s, kind, at, "regular"), kind).toEqual([2, true]);
      }
      for (const difficulty of ["regular", "hard"] as const) expect(depths(caged("moths"), "slam", undefined, difficulty)).toEqual([2, true]);
    },
  },
  "undo-end-turn": {
    says: "fact",
    shows: "On Regular a turn ended, the fight won, the card taken after it and the way to the next stop are taken back one by one, and the page is what it was at the start; the boss of Act 1 beaten ends it. On Hard the turn ended stands, and so does a stop once he sets out. A card taken after a fight, a tray bought and a card taken out in the Shop can be taken back there; the trophy of a Hard fight, with the cards after it still unseen, can't.",
    run: async () => {
      const page = await pageOf();
      const walk = (from: GameState, ...is: readonly ((a: Action) => boolean)[]) => {
        const p = page(from) as Pressed & { readonly obs: () => unknown };
        const before = JSON.stringify(p.obs());
        let s = from;
        for (const which of is) {
          expect(p.act(legalActions(game, s).find((l) => which(l.action))!.key).ok).toBe(true);
          s = take(s, which);
        }
        const depth = p.undoDepth();
        while (p.undo());
        return { depth, back: JSON.stringify(p.obs()) === before };
      };
      const ends = (a: Action): boolean => a.t === "endTurn" && a.payload === "press";
      const [takes, goes] = (["takeCard", "travel"] as const).map((t) => (a: Action): boolean => a.t === t) as [(a: Action) => boolean, (a: Action) => boolean];
      const caught = allIn(onto("fight"));
      expect(walk(caught, ends, takes, goes)).toEqual({ depth: 3, back: true });
      expect(walk(onto("fight"), ends, ends)).toEqual({ depth: 2, back: true });
      expect(walk(allIn(atBoss(1, HP)), ends)).toEqual({ depth: 0, back: false });
      expect(walk(on(onto("fight"), "hard"), ends)).toEqual({ depth: 0, back: false });
      const paid = on(won(onto("fight")), "hard");
      expect(walk(paid, takes)).toEqual({ depth: 1, back: true });
      expect(walk(paid, takes, goes).depth).toBe(0);
      expect(walk(on(won(onto("hard")), "hard"), (a) => a.t === "takeRelic").depth).toBe(0);
      const shop = on(onto("shop", (run) => void (run.gold = 200)), "hard");
      const buys = legalActions(game, shop).filter((l) => l.action.t.startsWith("buy"));
      expect(buys.length).toBeGreaterThan(0);
      for (const is of [(a: Action) => a.t === "removeCard", ...buys.map((b) => (a: Action) => JSON.stringify(a) === JSON.stringify(b.action))]) expect(walk(shop, is)).toEqual({ depth: 1, back: true });
    },
  },
  "undo-card": {
    says: "yes",
    shows: "On Regular and on Hard, five cards played in a turn are taken back one by one, and the health and the hand are what they were; played again, they are taken back again.",
    run: async () => {
      const page = await pageOf();
      for (const difficulty of ["regular", "hard"] as const) {
        const s = on(room("moths", ["duck", "take_cover", "put_up_bars", "surprise", "wait_for_it"]), difficulty);
        const p = page(s) as Pressed & { readonly obs: () => unknown };
        const before = JSON.stringify(p.obs());
        for (let round = 0; round < 3; round++) {
          for (const k of [keyOf(s, "duck"), keyOf(s, "take_cover"), keyOf(s, "put_up_bars"), keyOf(s, "surprise", 0), keyOf(s, "wait_for_it")]) expect(p.act(k).ok, `${difficulty} ${k}`).toBe(true);
          expect(p.undoDepth()).toBe(5);
          for (let i = 0; i < 5; i++) expect(p.undo()).toBe(true);
          expect(JSON.stringify(p.obs())).toBe(before);
        }
      }
    },
  },
  "asleep-left": {
    says: "fact",
    shows: "In every room one hand long the turn is ended with no card played: the room is over, the health and the prize money are what they were, and nothing is chosen or given.",
    run: () => {
      const rooms = Object.values(game.content.cases).filter((x) => oneHandOf(game, x.id) !== null);
      expect(rooms.length).toBeGreaterThan(8);
      for (const x of rooms) {
        const s = start();
        s.run.act = x.act as ActNo;
        s.run.map = makeMap(game, s.run, x.act as ActNo);
        s.run.hp = 41;
        s.run.closed.push(pieceCaseId({ key: "lockers" }));
        startEncounter({ game, state: s, log: createLog(false) }, { caseId: x.id, soured: false, street: null });
        const after = press(s);
        expect([after.run.lastEncounter?.result, after.run.hp, after.run.gold, after.run.relics.length, deckOf(after).length], x.name).toEqual(["victory", 41, s.run.gold, s.run.relics.length, deckOf(s).length]);
        expect(["reward", "study"].includes(after.screen.screen), x.name).toBe(false);
      }
    },
  },

  // ---- between the fights ------------------------------------------------------------------------------------------------
  "at-the-door-early": {
    says: "yes",
    shows: "The Filing Room on Hard, both Clerks shut in on turn one, by the turn's door and by Slam the Door: Office Security comes in at once, nobody hits, and the fight goes on. On Regular it is won.",
    plays: [
      ...(["press", "slam"] as const).map((by): Play => {
        const deck = [...many(3, "Hello", "hello"), ...BARS2, c("Slam", "slam"), ...quiet(1), ...quiet(8, "More")];
        return {
          setup: fight("a2_filing", ["C1", "C2", "Door"], deck, { difficulty: "hard", relics: ["clipboard"] }),
          script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), ...(by === "slam" ? [play("Slam"), now(turn(1), board("Door"))] : []), end(), now(turn(2), board("Door"), hp(HP))],
        };
      }),
      { setup: fight("a2_filing", ["C1", "C2"], [...many(3, "Hello", "hello"), ...BARS2]), script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), end(), now(WON)] },
    ],
  },
  "dare-at-the-boss": {
    says: "yes",
    shows: "Last to Leave bets on two, and the door that wins the act shuts on the boss alone. At 40 health he pays nothing there, heals to 70, and the next act's first fight starts at 63. With no dare it starts at 70.",
    run: () => {
      for (const act of [1, 2] as const) {
        const next = (dare: boolean): readonly number[] => {
          let s = atBoss(act, 40, (run) => void Object.assign(Object.values(run.deck)[0]!, { card: kindId("last_to_leave") }));
          s = edit(s, (es) => {
            toHand(es, Number(Object.keys(es.run.deck)[0]) as never);
          }, game);
          if (dare) s = take(s, (a) => a.t === "play" && s.run.deck[a.card]!.card === kindId("last_to_leave"));
          s = press(allIn(s));
          expect(s.run.lastEncounter?.result).toBe("victory");
          const won = s.run.hp;
          let on = passed(s);
          for (let i = 0; on.screen.screen !== "encounter" && i < 9; i++) on = take(on, () => true);
          expect([on.run.act, inFight(on).turn]).toEqual([act + 1, 1]);
          return [won, on.run.hp];
        };
        expect([next(true), next(false)]).toEqual([[40, 70 - 7], [40, 70]]);
      }
    },
  },
  "cards-by-cell": {
    says: "fact",
    shows: "A plain fight won with one, two, three, four and six in its fullest cell shows two, three, four, five and five cards, and three cells of one show two. A Hard fight and a boss show three whatever the cells.",
    run: () => {
      const at = onto("fight");
      expect([[1], [2], [3], [4], [6], [1, 1, 1], [1, 2]].map((cellsOf) => cardsShown(won(at, cellsOf)))).toEqual([2, 3, 4, 5, 5, 2, 3]);
      for (const n of [1, 4]) expect([cardsShown(won(onto("hard"), [n])), cardsShown(won(atBoss(1, 50), [n]))]).toEqual([3, 3]);
    },
  },
  "shop-keeps": {
    says: "fact",
    shows: "On Hard the Shop takes out any Surprise!, bars and Duck of the starting deck, and neither Buffering nor the one Hello, Everybody!. With one of each left it takes none, the Surprise! being the last he can aim; any other card of the pack beside them it does. One taken out, it takes no second.",
    run: () => {
      const names = (s: GameState): string[] => [...new Set(legalActions(game, s).flatMap((l) => (l.action.t === "removeCard" ? [CARDS[s.run.deck[l.action.card]!.card]!.name] : [])))].sort();
      const shop = (keep: (name: string, nth: number) => boolean) =>
        onto("shop", (run) => {
          run.gold = 99;
          const seenOf = new Map<string, number>();
          for (const [uid, own] of Object.entries(run.deck)) {
            const { name } = CARDS[own.card]!, nth = seenOf.get(name) ?? 0;
            seenOf.set(name, nth + 1);
            if (!keep(name, nth)) delete (run.deck as Record<string, unknown>)[uid];
          }
        }, 7, "hard");
      const whole = shop(() => true);
      expect(deckOf(whole).some((x) => x.includes("buffering"))).toBe(true);
      expect(names(whole)).toEqual(["Duck", "Put Up Bars", "Surprise!"]);
      expect(names(shop((name, nth) => name === "Surprise!" || nth === 0))).toEqual(["Surprise!"]);
      expect(names(take(whole, (a) => a.t === "removeCard"))).toEqual([]);
      // One of each left: the Surprise! is the last card he can aim, and stays. Beside it any other card can go, whatever it
      // is, and one he aims lets the Surprise! go too.
      const one = shop((name, nth) => nth === 0);
      expect(names(one)).toEqual([]);
      const kept: readonly string[] = [kindId("surprise"), kindId("hello"), kindId("duck"), kindId("put_up_bars"), game.content.hardJunk];
      for (const [id, def] of Object.entries(CARDS).filter(([x]) => !kept.includes(x))) {
        const more = cloneState(one);
        more.run.deck[99 as never] = { ...Object.values(more.run.deck)[0]!, uid: 99 as never, card: id as never };
        expect(names(more), id).toEqual([def.name, ...(def.type === "attack" ? ["Surprise!"] : [])].sort());
      }
    },
  },
  "trophy-left": {
    says: "yes",
    shows: "One of two trophies taken at the Lockers and the other left. Over every seed of sixty whose map has all three stops, no Lockers, no Hard fight and no boss offers one left before, and some Shop does; none has one of a boss's. With every other trophy in his hands but one, the Lockers offer that one and one he left.",
    run: () => {
      const first = onto("stores");
      const offered = (s: GameState): readonly RelicId[] => (s.screen.screen === "reward" ? s.screen.queue.flatMap((q) => (q.choice === "prizeRelic" || q.choice === "eliteRelic" ? (q.options as readonly RelicId[]) : [])) : []);
      expect(offered(first)).toHaveLength(2);
      const took = take(first, (a) => a.t === "takeRelic");
      const [left] = offered(first).filter((r) => !took.run.relics.includes(r));
      expect(took.run.leftBehind?.relics).toEqual([left]);
      // Ten more he left, so that sixty seeds say it of more than one trophy.
      const lefts = [left!, ...relicPool(game, first.run, ["common", "uncommon", "rare"]).filter((r) => r !== left).slice(0, 10)];
      const bossOnes = relicPool(game, first.run, ["boss"]);
      const hasLeft = (xs: readonly RelicId[]): boolean => xs.some((r) => lefts.includes(r));
      const later = (kind: string, n: number, change: (run: RunState) => void = () => {}): GameState => onto(kind, (run) => {
        run.leftBehind = { cards: [], relics: lefts };
        change(run);
      }, n);
      const all = Array.from({ length: 60 }, (_, i) => i + 1);
      const seeds = all.filter((n) => ["stores", "hard", "shop"].every((kind) => start(n).run.map!.stops.some((x) => x.kind === kind)));
      expect(seeds.length).toBeGreaterThan(30);
      const chosen = (kind: string) => seeds.flatMap((n) => offered(kind === "hard" ? won(later("hard", n)) : later(kind, n)));
      expect([chosen("stores").length, hasLeft(chosen("stores")), hasLeft(chosen("hard"))]).toEqual([2 * seeds.length, false, false]);
      expect(chosen("hard")).toHaveLength(2 * seeds.length);
      // A boss's own trophies too.
      const bosses = seeds.flatMap((n) => {
        const s = atBoss(1, 50, (run) => {
          Object.assign(run, { seed: seed(n) });
          run.leftBehind = { cards: [], relics: bossOnes.slice(0, 3) };
        });
        const { screen } = won(s);
        return screen.screen === "reward" ? screen.queue.flatMap((q) => (q.choice === "bossRelic" ? (q.options as readonly RelicId[]) : [])) : [];
      });
      expect([bosses.length > seeds.length, bosses.some((x) => bossOnes.slice(0, 3).includes(x))]).toEqual([true, false]);
      // The same stops where he left nothing do offer it, so it is the leaving that keeps it back.
      expect(hasLeft(seeds.flatMap((n) => offered(onto("stores", () => {}, n))))).toBe(true);
      const trays = seeds.flatMap((n) => {
        const { screen } = later("shop", n);
        return screen.screen === "fence" ? screen.stock.relics.map((t) => t.relic) : [];
      });
      expect(hasLeft(trays)).toBe(true);
      expect(trays.filter((r) => bossOnes.includes(r))).toEqual([]);
      const ordinary = Object.values(game.content.relics).filter((r) => r.rarity !== "boss" && (r.acts === undefined || r.acts.includes(1))).map((r) => r.id).filter((r) => r !== left);
      const few = offered(later("stores", 7, (run) => {
        run.leftBehind = { cards: [], relics: [left!] };
        run.relics.push(...ordinary.slice(1));
      }));
      expect([...few].sort()).toEqual([ordinary[0], left].sort());
    },
  },
  "next-act-keeps": {
    says: "yes",
    shows: "The first act's boss and the second's beaten with 33 prize money, two trophies and a deck with a card made better: the next act starts with the same cards, the same trophies and the money the boss paid on top. Its map has none of the stops he took.",
    run: () => {
      for (const act of [1, 2] as const) {
        const s = atBoss(act, 50, (run) => {
          run.gold = 33;
          run.relics.push(trophyId("toolbox"), trophyId("ring_light"));
          Object.assign(Object.values(run.deck)[0]!, { tier: 1 });
        });
        const beaten = won(s);
        const next = passed(beaten);
        expect([next.run.act, next.run.gold, next.run.relics, deckOf(next)]).toEqual([act + 1, beaten.run.gold, s.run.relics, deckOf(s)]);
        expect(beaten.run.gold).toBeGreaterThan(33);
        expect([JSON.stringify(next.run.map!.stops) === JSON.stringify(s.run.map!.stops), next.run.map!.taken.length]).toEqual([false, 1]);
      }
    },
  },
  "boss-ahead": {
    says: "yes",
    shows: "On twenty runs the page's own reading of the map names, on the act's first stop, the boss the act's last fight then is. Each of the first two acts lists three, and over the runs each of the three is met.",
    run: async () => {
      const m = readManifest("beast"), part = (file: string) => join(import.meta.dirname, "../../client", file);
      const engine = await clientEngine();
      const { lastCaseOf } = (await loadClientPart<{ readonly lastCaseOf: (g: typeof game, o: unknown) => (typeof game.content.cases)[keyof typeof game.content.cases] | undefined }>(m, part("behind.ts"))).part;
      const { bossSays } = (await loadClientPart<{ readonly bossSays: (g: typeof game, kase: unknown) => { readonly title: string; readonly line: string } | null }>(m, part("boss-says.ts"))).part;
      for (const act of [1, 2] as const) {
        const met = new Set<string>();
        for (let n = 1; n <= 20; n++) {
          const s = start(n);
          s.run.act = act;
          s.run.map = makeMap(game, s.run, act);
          const drawn = lastCaseOf(game, engine.observe(s));
          const boss = bossCase(game, s.run);
          expect(drawn?.id).toBe(boss);
          expect(bossSays(game, drawn)!.title).toBe(`Boss: ${game.content.enemies[game.content.cases[boss]!.enemies[0]!.enemy]!.name}`);
          met.add(boss);
        }
        expect([bossesOf(game.content.acts[act - 1]!).length, met.size]).toEqual([3, 3]);
      }
    },
  },
  "hype-next-fight": {
    says: "no",
    shows: "A fight won with 9 Hype, 7 bars and a card used up: the next starts with no Hype and no bars, and every card of the deck is in its piles. With the Tickle Monster and the Complete Multitool it starts with 3 and 8.",
    run: () => {
      for (const [relics, hype, up] of [[[], 0, 0], [["biscuit", "toolbox"], 3, 8]] as const) {
        const s = edit(onto("fight", (run) => void run.relics.push(...relics.map(trophyId))), (es, cage) => {
          cage.hype = 9;
          cage.bars = 7;
          es.enc.piles.exhausted.push(es.enc.piles.hand.shift()!.uid);
        }, game);
        let next = passed(won(s));
        // On to the next fight, whatever stops lie between.
        next = cloneState(next);
        startEncounter({ game, state: next, log: createLog(false) }, { caseId: pieceCaseId({ key: "gym" }), soured: false, street: null });
        const { piles } = inFight(next);
        expect([cageOf(next).hype, cageOf(next).bars, piles.exhausted.length, piles.hand.length + piles.window.length + piles.unseen.length + piles.discard.length]).toEqual([hype, up, 0, deckOf(s).length]);
      }
    },
  },
  "lost-run-leaves": {
    says: "no",
    shows: "A run lost with 80 prize money, a trophy and a card more: the next starts on the starting deck with 20 and no trophy. Lost on Regular, or on Hard in Act 1 or 2, no sponsor's deal is laid out; lost on Hard in Act 3, one is, then two, three and no more.",
    run: () => {
      const lostIn = (act: ActNo, difficulty: Difficulty): GameState => {
        const s = start(7, difficulty);
        s.run.act = act;
        s.run.gold = 80;
        s.run.relics.push(trophyId("toolbox"));
        s.run.deck[99 as never] = { ...Object.values(s.run.deck)[0]!, uid: 99 as never, card: kindId("go_viral") };
        s.screen = { screen: "over", result: "lost" };
        return s;
      };
      const offered = (p: typeof NEW_PROFILE): number => dealTable(game)!.offered(p).length;
      const fresh = start(7);
      for (const difficulty of ["regular", "hard"] as const) {
        const after = profileAfterRun(NEW_PROFILE, lostIn(2, difficulty), game);
        const next = newRun(game, { seed: seed(7), difficulty: "regular", profile: after });
        expect([deckOf(next), next.run.gold, next.run.relics, offered(after)]).toEqual([deckOf(fresh), game.content.economy.startGold, [], 0]);
      }
      expect(offered(profileAfterRun(NEW_PROFILE, lostIn(3, "regular"), game))).toBe(0);
      let p = NEW_PROFILE;
      const laid = [1, 2, 3, 4].map(() => offered((p = profileAfterRun(p, lostIn(3, "hard"), game))));
      expect(laid).toEqual([1, 2, 3, 3]);
    },
  },
};
