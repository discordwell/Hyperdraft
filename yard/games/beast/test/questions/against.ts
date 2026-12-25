// The proofs of what is asked against the things and between the fights (wiki/questions.ts), by a question's id
// (test/helpers/proof.ts says how one is written). UNDO's press the shell's own session with the game's client engine.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { Action, ActNo, Check, DeckEntry, Difficulty, EncSim, ExampleSetup, GameState, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, bossesOf, cloneState, createLog, dealTable, legalActions, makeMap, newRun, observe, profileAfterRun, relicPool, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { loadClientPart } from "../../../../packages/shell/node/load.ts";
import { expect } from "vitest";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { ACT_ONE_THINGS } from "../../content/act1/things.ts";
import { ACT_TWO_THINGS } from "../../content/act2/things.ts";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { CORNERED, COUNTED, trophyId } from "../../content/keys.ts";
import { THINGS } from "../../content/things.ts";
import { nameAndUnit, unitOf } from "../../content/units.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { BREATH_FROM } from "../../mechanics/cage/foes/scp_939.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { edit, putIn, toHand } from "../helpers/cage-fixture.ts";
import type { Play, Proofs } from "../helpers/proof.ts";
import { HP, WON, atBoss, bars, board, cageOf, canHold, canPlay, card as c, cells, end, hand, hp, inFight, intent, many, now, onto, play, seen, take, thing, turn, won } from "../helpers/proof.ts";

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

const CLASS = THINGS.moth.moves.map(hit);
const GUARD = THINGS.guard.moves.map(hit);
const GREY = THINGS.grey.moves.map(hit);
const BITES = ACT_ONE_THINGS.scp_939.moves.map(hit);
const BITE = BITES[0]!;
/** What its bites for his breath have taken by the end of the first `turns` turns it hears him in: one, two, three, each as hard as that turn's move. */
const forBreath = (turns: number): number => Array.from({ length: turns }, (_, i) => (i + 1) * BITES[(BREATH_FROM - 1 + i) % BITES.length]!).reduce((a, b) => a + b, 0);
const LEANS = hit(ACT_ONE_THINGS.tapper.moves[0]!);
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
/** Two of Site Security, the first broken by three Surprise!s: 18 Fright on 14. */
const guardOut = (first: readonly DeckEntry[]): ExampleSetup => fight("guards", ["G1", "G2"], [...first, ...S3, ...quiet(9)]);
const BREAK_G1 = [play("Surprise1", "G1"), play("Surprise2", "G1"), play("Surprise3", "G1")];
/** What the Fox Captain pushes in the cage with this many of his room in there beside him. */
function pushOfCaptain(others: number, where: "third_chair" | "showers" = "third_chair"): number {
  const s = room(where, ["surprise"]), all = inFight(s).enemies, him = all.find((e) => e.enemy === "beast_captain")!;
  const o = observe(game, edit(s, (es, cage) => { for (const e of [him, ...all.filter((x) => x !== him).slice(0, others)]) putIn(es, cage, e.uid); }, game));
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return (o.screen.mech![CAGE] as unknown as { readonly things: readonly { readonly uid: number; readonly push: number }[] }).things.find((x) => x.uid === him.uid)!.push;
}

export const PROOFS: Proofs = {
  // ---- the things of Act 1 ----------------------------------------------------------------------------------------------
  "d-class-who": {
    says: "fact",
    shows: "Of three D-Class at the start one hits for his 4 as the turn ends; and with the first one broken the two others run in behind him.",
    plays: [
      { setup: fight("tenant", ["Class"], quiet(10)), script: [end(), now(turn(2), hp(HP - CLASS[0]!))] },
      { setup: fight("moths", ["D1", "D2", "D3"], [...S3, ...quiet(2)]), script: [play("Surprise1", "D2"), play("Surprise2", "D2"), now(...[0, 1, 2].flatMap((n) => thing(n, { inCage: true })))] },
    ],
  },
  "class-stays-out": {
    says: "fact",
    shows: "Of three D-Class the two not frightened run in behind the first. Behind the Shields the first shield runs in and the D-Class stays out, for the second shield stands before him; as that one runs in he follows. In Feeding Time the bear runs in and the D-Class does not.",
    plays: [
      { setup: fight("moths", ["D1", "D2", "D3"], [...S3, ...quiet(2)]), script: [play("Surprise1", "D1"), play("Surprise2", "D1"), now(...[0, 1, 2].flatMap((n) => thing(n, { inCage: true })))] },
      {
        setup: fight("drain", ["F1", "F2", "Class"], [...many(4, "Surprise", "surprise"), ...quiet(1)]),
        script: [play("Surprise1", "F1"), play("Surprise2", "F1"), now(...thing(0, { inCage: true }), ...thing(2, { inCage: false })), play("Surprise3", "F2"), play("Surprise4", "F2"), now(...thing(1, { inCage: true }), ...thing(2, { fright: 4, inCage: true }))],
      },
      { setup: fight("feeding", ["Bear", "Class", "Nine", "Guard"], [...S3, ...quiet(2)]), script: [play("Surprise1", "Bear"), play("Surprise2", "Bear"), now(...thing(0, { inCage: true }), ...thing(1, { inCage: false }))] },
    ],
    // No room one hand long has a D-Class keep his rule.
    run: () => {
      const rooms = Object.values(game.content.cases).filter((x) => oneHandOf(game, x.id) !== null && x.enemies.some((e) => e.enemy === "beast_moth"));
      expect(rooms.length).toBeGreaterThan(1);
      for (const x of rooms) expect((x.mech![CAGE] as { readonly plain?: readonly string[] }).plain, x.name).toContain("beast_moth");
    },
  },
  "guard-no-hold": {
    says: "no",
    shows: "Three Surprise!s break the first guard on no bars: the second shuts the door in the middle of the turn, the first is loose again at half his 14, the health is whole and there is no door to hold. With the bars up first he is shut in. Out with 6 bars up, the 6 stand, no harder hits are on him and his 15 lands as 15; let out by a burst, a D-Class's hits are half again as hard.",
    plays: [
      { setup: guardOut([]), script: [...BREAK_G1, now(board("G1", "G2"), ...thing(0, { fright: 7, inCage: false }), hp(HP), turn(1), cells(0), canHold(false))] },
      { setup: fight("guards", ["G1", "G2"], [...BARS2, ...S3]), script: [play("Bars1"), play("Bars2"), ...BREAK_G1, now(board("G2"), cells(1), turn(1))] },
      { setup: guardOut([c("Bars", "put_up_bars")]), script: [play("Bars"), ...BREAK_G1, now(...thing(0, { fright: 7, inCage: false }), bars(6), stacks("G1", CORNERED, 0)), end(), now(turn(2), intent("G1", `Baton and Net ${GUARD[0]! + GUARD[1]!}`)), end(), now(hp(HP - GUARD[0]! - GUARD[1]!))] },
      { setup: fight("tenant", ["Class"], [...S3, ...quiet(9)]), script: [play("Surprise1", "Class"), play("Surprise2", "Class"), end(), now(intent("Class", `Wild Swing ${CLASS[1]! * 1.5}`))] },
    ],
  },
  "nine-tailed-fox": {
    says: "fact",
    shows: "Of the things a player meets before the last act, the three Foxes and nobody else are of Epsilon-11, which is Nine-Tailed Fox.",
    run: () => {
      const early = Object.values(game.content.enemies).filter((e) => Math.min(...e.acts) < 3);
      expect(early.filter((e) => unitOf(e.id)?.number === "Epsilon-11").map((e) => e.name).sort()).toEqual(["Fox Breacher", "Fox Captain", "Fox Shield"]);
      expect(unitOf("beast_hands")?.name).toBe("Nine-Tailed Fox");
    },
  },
  "unit-number": {
    says: "fact",
    shows: "Fox Shield's name stands with Epsilon-11 after it and Red Right Hand's with Alpha-1, more than five forces are in the game, one number each, and no rule of the fight reads them: the file of the forces is loaded by no mechanic.",
    run: () => {
      expect([nameAndUnit("beast_hands", "Fox Shield"), nameAndUnit("beast_a2_security", "Red Right Hand")]).toEqual(["Fox Shield, Epsilon-11", "Red Right Hand, Alpha-1"]);
      expect(unitOf("beast_a2_security")?.name).toBe("Red Right Hand");
      const units = Object.keys(game.content.enemies).flatMap((id) => unitOf(id) ?? []);
      expect(new Set(units.map((x) => x.number)).size).toBeGreaterThan(5);
      expect(new Set(units.map((x) => `${x.number} ${x.name}`)).size).toBe(new Set(units.map((x) => x.number)).size);
      const mechanics = join(import.meta.dirname, "../../mechanics");
      const read = readdirSync(mechanics, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
      expect(read.length).toBeGreaterThan(50);
      expect(read.filter((f) => /content\/units/.test(readFileSync(join(mechanics, f), "utf8")))).toEqual([]);
    },
  },
  "captain-who": {
    says: "fact",
    shows: "The Fox Captain is of Nine-Tailed Fox, and one more beside him in the cage is 2 more push. His bare head and his baton are his drawing's (client/skin/units1.ts).",
    run: () => {
      expect(unitOf("beast_captain")?.name).toBe("Nine-Tailed Fox");
      expect([pushOfCaptain(0), pushOfCaptain(1)]).toEqual([2, 4]);
    },
  },
  "captain-pushes": {
    says: "fact",
    shows: "In the cage alone the Fox Captain pushes 2, with a Fox Shield 4, and with the shield and the Breacher 6. A D-Class counts as a soldier does.",
    run: () => expect([...[0, 1, 2].map((n) => pushOfCaptain(n)), pushOfCaptain(1, "showers")]).toEqual([2, 4, 6, 4]),
  },
  "not-in-picture": {
    says: "fact",
    shows: "Before the first card the front one is in the picture and the second is not; after one card it is the other way round, and so on through the turn. The card played while the front one is out leaves it at the Fright it had, and the next one lands.",
    plays: [
      {
        setup: fight("gym", ["Guard", "Front", "Back"], [...many(4, "Selfie", "selfie"), c("Idle", "wait_for_it"), ...quiet(5, "More")]),
        script: [
          now(seen("things.2.foe.misses", true)),
          play("Selfie1", "Front"), now(...thing(1, { fright: 4 }), seen("things.1.foe.misses", true)),
          play("Selfie2", "Front"), now(...thing(1, { fright: 4 }), seen("things.2.foe.misses", true)),
          play("Selfie3", "Back"), now(...thing(2, { fright: 0 }), seen("things.1.foe.misses", true)),
          play("Selfie4", "Back"), now(...thing(2, { fright: 4 })),
        ],
      },
    ],
  },
  "every-card-counts": {
    says: "yes",
    shows: "Put Up Bars first, and the Surprise! after it misses the front one and the next one lands. Without it the first card, a Selfie, lands and the second misses; after three cards that turn, the first of the next lands again.",
    plays: [
      { setup: fight("gym", ["Guard", "Front", "Back"], [c("Bars", "put_up_bars"), ...S3, ...quiet(9)]), script: [play("Bars"), play("Surprise1", "Front"), now(...thing(1, { fright: 0 })), play("Surprise2", "Front"), now(...thing(1, { fright: 6 }))] },
      {
        setup: fight("gym", ["Guard", "Front", "Back"], [...many(2, "Selfie", "selfie"), c("Bars", "put_up_bars"), ...quiet(2), c("Next", "selfie"), ...quiet(6, "More")]),
        script: [play("Selfie1", "Front"), now(...thing(1, { fright: 4 })), play("Selfie2", "Front"), now(...thing(1, { fright: 4 })), play("Bars"), end(), now(turn(2)), play("Next", "Front"), now(...thing(1, { fright: 8 }))],
      },
    ],
  },
  "statue-quiet": {
    says: "yes",
    shows: "Five quiet cards, two of them bars, one aimed at it and one a Duck, and it is in the cage and the door shuts on it. One Trending, Loud 1, in their place, and it stays out and hits.",
    plays: [
      { setup: fight("padded", ["Statue"], [...BARS2, c("Bed", "under_bed"), c("Lean", "lean_on_it"), c("Duck", "duck")]), script: [play("Bars1"), play("Bars2"), play("Bed", "Statue"), play("Lean"), play("Duck"), now(...thing(0, { inCage: false })), end(), now(WON)] },
      { setup: fight("padded", ["Statue"], [...BARS2, c("Loud", "turn_it_up"), ...quiet(8)]), script: [play("Bars1"), play("Bars2"), play("Loud"), end(), now(turn(2), ...thing(0, { inCage: false }), hp(HP - LEANS), cells(0))] },
    ],
  },
  "old-bars": {
    says: "fact",
    shows: "It pushes 8. Broken on turn one behind 12 bars of that turn, none counts and the door is short by its whole push. The same 12 put up a turn before hold it. One Steel Bars played on turn one is 6 then and 6 more as turn two starts, and all 12 count on turn two.",
    plays: [
      { setup: fight("years", ["Tall"], [...BARS2, c("Found", "found_you"), c("Scare", "jump_scare"), c("Surprise", "surprise")]), script: [play("Bars1"), play("Bars2"), play("Found", "Tall"), play("Scare", "Tall"), play("Surprise", "Tall"), now(...thing(0, { push: 8 + 5, inCage: true }), bars(12), seen("door.short", 8 + 5))] },
      {
        setup: fight("years", ["Tall"], [...BARS2, ...quiet(3), c("Scare", "jump_scare"), c("Found", "found_you"), ...quiet(3, "More")]),
        script: [play("Bars1"), play("Bars2"), end(), play("Scare", "Tall"), play("Found", "Tall"), now(...thing(0, { push: 8 + 3, inCage: true }), bars(12), seen("door.short", 0)), end(), now(cells(1))],
      },
      { setup: fight("years", ["Tall"], [c("Steel", "steel_bars"), ...quiet(4), c("Scare", "jump_scare"), c("Found", "found_you"), ...quiet(3, "More")]), script: [play("Steel"), now(bars(6)), end(), now(turn(2), bars(12)), play("Scare", "Tall"), play("Found", "Tall"), now(...thing(0, { push: 8 + 3, inCage: true }), seen("door.short", 0))] },
    ],
  },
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
  "blind-breath": {
    says: "fact",
    shows: "Nothing Loud is ever played before SCP-939. Eleven turns cost no health, the twelfth one bite, the thirteenth two and the fourteenth three.",
    plays: [{ setup: fight("boss_939", ["Blind"], quiet(50)), script: [...Array.from({ length: BREATH_FROM - 1 }, () => end()), now(hp(HP)), ...[1, 2, 3].flatMap((turns) => [end(), now(hp(HP - forBreath(turns)))])] }],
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
  "net-does": {
    says: "fact",
    shows: "With a Red Right Hand loose four of the five cards dealt are in the hand, turn after turn, and all five once he has run in. Site Security's net hits for its 15 with the Baton, and the next hand is five cards.",
    plays: [
      { setup: fight("a2_nets", ["Red"], quiet(12)), script: [now(hand("Idle1", "Idle2", "Idle3", "Idle4"))] },
      { setup: fight("guards", ["G1", "G2"], quiet(20)), script: [end(), end(), now(turn(3), hp(HP - GUARD[0]! - GUARD[1]!), hand("Idle11", "Idle12", "Idle13", "Idle14", "Idle15"))] },
    ],
  },
  "net-back": {
    says: "fact",
    shows: "Five are dealt and one hangs in the net: four in the hand, and the fifth in no pile he draws from. The Red Right Hand breaks and runs in, and it is in the hand that instant and can be played.",
    plays: [
      {
        setup: fight("a2_nets", ["Red"], [c("Scare", "jump_scare"), c("Found", "found_you"), ...quiet(2), c("Fifth", "hello"), ...quiet(5, "More")]),
        script: [now(hand("Scare", "Found", "Idle1", "Idle2"), { check: "pile", pile: "discard", is: [] }), play("Scare", "Red"), now(canPlay("Fifth", null, false)), play("Found", "Red"), now(...thing(0, { inCage: true }), hand("Idle1", "Idle2", "Fifth"), turn(1), canPlay("Fifth", null, true))],
      },
    ],
  },
  "plays-into-cage": {
    says: "fact",
    shows: "Jump Scare, Loud 3, breaks a Sound Man: he pushes 7, and the 9 bars of a better Cage Match hold it. As the turn ends another plays the 3 back: he pushes 10, and the cage bursts.",
    plays: [
      {
        setup: fight("a2_typing", ["T1", "T2", "T3"], [c("Bars", "cage_match", true), c("Scare", "jump_scare"), ...quiet(8)]),
        script: [play("Bars"), play("Scare", "T1"), now(...thing(0, { push: 7, inCage: true }), bars(9), seen("push", 7)), end(), now(turn(2), board("T1", "T2", "T3"), cells(0))],
      },
    ],
  },
  "burned-cell-pay": {
    says: "yes",
    shows: "A Maz Hatter is shut in and the Fire Eater burns his cell: no cell stands, and he is loose with 4 of the 9 it breaks at. With all three shut in behind one door afterwards the fight pays 9, a cell of three, and nothing for the burned one.",
    plays: [
      {
        setup: fight("a2_burned", ["M1", "Fire", "M2", "Back"], [c("Scare1", "jump_scare"), ...BARS2, ...quiet(2), ...many(3, "Again", "jump_scare"), ...many(2, "Hello", "hello")], { hp: 300 }),
        script: [play("Scare1", "M1"), play("Bars1"), play("Bars2"), now(cells(0)), end(), now(turn(2), cells(0), board("Fire", "M2", "Back"), ...thing(2, { fright: 4, inCage: false }))],
      },
    ],
    run: () => {
      const paid = (burned: boolean): number => {
        let s = room("a2_burned", ["surprise"], 300);
        const first = inFight(s).enemies[0]!.uid;
        s = edit(s, (es, cage) => {
          putIn(es, cage, first);
          cage.bars = 99;
          if (!burned) cage.foes![inFight(s).enemies[1]!.uid]!.spent = true;
        }, game);
        s = press(s);
        expect(cageOf(s).cells.length).toBe(burned ? 0 : 1);
        const before = s.run.gold;
        return press(allIn(s)).run.gold - before;
      };
      // One cell of three; or the one that stands and a cell of two.
      expect([paid(true), paid(false)]).toEqual([9, 1 + 4]);
    },
  },
  "dots-name": {
    says: "fact",
    shows: "The dots in the groups of its name, counted, are the number of the page its credit names; and no name or rule of a thing in the pack writes that number.",
    run: () => {
      const it = Object.values(game.content.enemies).find((e) => e.id === "beast_a2_quiet")!;
      const number = it.name.split("|").map((x) => x.length).join("");
      expect((story.strings ?? []).some((s) => s.path === `credits/entries/scp-${number}` && s.text.includes(it.name))).toBe(true);
      expect(Object.values(game.content.enemies).filter((e) => JSON.stringify(e).includes(number)).map((e) => e.name)).toEqual([]);
    },
  },

  // ---- the things of the last act ----------------------------------------------------------------------------------------
  "doorman-unlocks": {
    says: "fact",
    shows: "In each of the three ways he comes, the first form shut in, by the turn's door and by A Hundred Days, and a second stands there. That one shut in, he comes no more, and the fight is won.",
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
          expect(press(allIn(s, doorman)).run.lastEncounter?.result, `${way} by ${by}`).toBe("victory");
        }
      }
    },
  },
  "went-on-lost": {
    says: "no",
    shows: "Both his forms shut in, he is asked. On with Ruth, back at full health, and no card played: the run is lost. The win taken there, it is won.",
    run: () => {
      const won = press(allIn(press(allIn(room("a3_gate", ["surprise"], 5)))));
      expect(won.screen.screen).toBe("board");
      expect(take(won, (a) => a.t === "mech" && a.payload === "leave").screen).toMatchObject({ screen: "over", result: "won" });
      let inside = take(won, (a) => a.t === "mech" && a.payload === "enter");
      expect(inside.run.hp).toBe(inside.run.maxHp);
      for (let turn = 0; turn < 8 && inside.screen.screen === "encounter"; turn++) inside = press(inside);
      expect(inside.screen).toMatchObject({ screen: "over", result: "lost" });
    },
  },
  "where-is-ruth": {
    says: "fact",
    shows: "Nobody but SCP-3125 is in the first fight, and Ruth stands there once the second one's first turn is over.",
    run: () => {
      const there = (s: GameState): string[] => inFight(s).enemies.map((e) => e.enemy as string);
      const won = press(allIn(press(allIn(room("a3_gate", ["surprise"], 5)))));
      const first = take(won, (a) => a.t === "mech" && a.payload === "enter");
      expect(there(first)).toEqual(["beast_a3_scp_3125"]);
      const again = press(allIn(first));
      expect(there(again)).toEqual(["beast_a3_portal"]);
      expect(there(press(again))).toContain("beast_a3_terminal");
    },
  },
  "spare-bars": {
    says: "fact",
    shows: "A Mole Rat pushes 6 on 14 bars, 8 to spare. Hype Man's Loud 3 makes it 9 on 14. Rattle the Bars makes it 6 on 7, and the door shuts on him, where on 14 he slips out.",
    plays: [
      {
        setup: fight("a3_dock", ["C1", "C2", "C3"], [...S3, c("Bars", "put_up_bars"), c("Loud", "hype_man")], { relics: ["toolbox"] }),
        script: [...["Surprise1", "Surprise2", "Surprise3"].map((x) => play(x, "C1")), play("Bars"), now(bars(14), ...thing(0, { push: 6, inCage: true })), play("Loud"), now(bars(14), ...thing(0, { push: 9 })), end(), now(cells(0), board("C1", "C2", "C3"))],
      },
      {
        setup: fight("a3_dock", ["C1", "C2", "C3"], [...S3, c("Bars", "put_up_bars"), c("Rattle", "rattle"), ...quiet(5)], { relics: ["toolbox"] }),
        script: [...["Surprise1", "Surprise2", "Surprise3"].map((x) => play(x, "C1")), play("Bars"), play("Rattle"), now(bars(7), seen("push", 6)), end(), now(cells(1), board("C2", "C3"))],
      },
    ],
  },
  "dog-gets-up": {
    says: "yes",
    shows: "With the Foxhound loose SCP-023 sits and only the Foxhound bites. With the Foxhound shut in by the turn's own door, SCP-023 hits three times in that same turn.",
    plays: [
      { setup: fight("a3_extra_dog", ["Big", "Small"], quiet(10)), script: [end(), now(hp(HP - hit(ACT_THREE_THINGS.kennel_dog.opener![0]!)))] },
      {
        setup: fight("a3_extra_dog", ["Big", "Small"], [c("Scare", "jump_scare"), c("Surprise", "surprise"), ...BARS2, ...quiet(6)]),
        script: [play("Scare", "Small"), play("Surprise", "Small"), now(...thing(1, { inCage: true })), play("Bars1"), play("Bars2"), end(), now(turn(2), cells(1), board("Big"), hp(HP - hit(ACT_THREE_THINGS.extra_dog.besides![0]!)))],
      },
    ],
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
    shows: "On the page's own session, after a Duck: an Encore, which draws a card; a Slam the Door that lets the next one of the room in; a Surprise! on a clerk that hides; a Slam the Door that ends the fight; and a second card against the Grey Man, for which one of three left goes. On Hard not one can be taken back, nor the Duck before it. On Regular each can, and the Duck. A Slam that lets nobody in and ends nothing can be taken back on both.",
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
        [room("a2_filing", ["duck", "surprise"]), "surprise", 0],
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
  "full-but-outside": {
    says: "fact",
    shows: "A D-Class at 10 of 8 stays out behind a loose shield, and goes in with him. One at 12 of 8 behind a shield hits for his 4 as the turn ends, and a Maz Hatter who waits and D-9341 hit too. Of four Maz Hatters broken by one card two run in and two wait. D-9341 at 12 of 12 stays out, and runs in with the next turn's first card, a Duck.",
    plays: [
      { setup: fight("drain", ["F1", "F2", "Class"], [c("Surprise", "surprise"), ...many(3, "Hello", "hello"), ...quiet(1)]), script: [play("Surprise", "Class"), play("Hello1"), now(...thing(2, { fright: 10, inCage: false })), play("Hello2"), play("Hello3"), now(...[0, 1, 2].flatMap((n) => thing(n, { inCage: true })))] },
      { setup: fight("a2_lab", ["S1", "S2", "S3", "S4"], [...many(3, "Hello", "hello"), ...quiet(2)]), script: [play("Hello1"), play("Hello2"), play("Hello3"), now(...[0, 1, 2, 3].flatMap((n) => thing(n, { fright: 12, inCage: n < 2 })))] },
      {
        setup: fight("a2_white_room", ["Left", "White"], [...S3, ...quiet(1), c("First", "duck"), ...many(5, "Duck", "duck")]),
        script: [play("Surprise1", "White"), play("Surprise2", "White"), now(...thing(1, { fright: 12, inCage: false })), play("Surprise3", "White"), end(), now(turn(2), ...thing(1, { fright: 12, inCage: false })), play("Duck1"), now(...thing(1, { inCage: true }))],
      },
      { setup: fight("drain", ["F1", "F2", "Class"], [...S3, ...quiet(9)]), script: [play("Surprise1", "Class"), play("Surprise2", "Class"), now(...thing(2, { fright: 12, inCage: false })), end(), now(hp(HP - CLASS[0]!))] },
      // Two Maz Hatters behind a door that holds, and the two who wait hose him down as they were.
      { setup: fight("a2_lab", ["S1", "S2", "S3", "S4"], [...many(3, "Hello", "hello"), ...BARS2]), script: [...["Hello1", "Hello2", "Hello3", "Bars1", "Bars2"].map((x) => play(x)), end(), now(cells(1), board("S3", "S4"), hp(HP - 2 * hit(ACT_TWO_THINGS.specimen.moves[0]!)))] },
      // Broken behind a prize on Law's Left Hand, who then only shoots for the cards kept: D-9341's own move still lands.
      { setup: fight("a2_white_room", ["Left", "White"], [...S3, c("Prize", "prize"), c("First", "duck")]), script: [play("Prize", "Left"), play("Surprise1", "White"), play("Surprise2", "White"), play("Surprise3", "Left"), now(...thing(1, { fright: 12, inCage: false })), play("First"), end(), now(turn(2), hp(HP - Math.max(0, hit(ACT_TWO_THINGS.white.moves[0]!) - 5)))] },
    ],
  },
  "out-past-the-bars": {
    says: "fact",
    shows: "One of the two broken behind bars enough: it is loose again at 9 of 18, the bars are gone and no cell stands. A second time the same. The third time the door keeps it. The other of the two steps out twice as well. Of the things of the first two acts that ask this in every room, it is the only one.",
    run: () => {
      let s = room("pair", ["surprise"], 300);
      const [one, other] = inFight(s).enemies.map((e) => e.uid);
      const doors = [other!, other!, one!, one!, one!].map((uid) => {
        s = press(edit(s, (es, cage) => {
          putIn(es, cage, uid);
          cage.bars = 20;
          es.run.hp = 300;
        }, game));
        const e = inFight(s).enemies.find((x) => x.uid === uid);
        return { loose: e === undefined ? null : e.maxHp - e.hp, bars: cageOf(s).bars, cells: cageOf(s).cells.length };
      });
      expect(doors).toEqual([...Array.from({ length: 4 }, () => ({ loose: 9, bars: 0, cells: 0 })), { loose: null, bars: 0, cells: 1 }]);
      expect(inFight(s).enemies.map((e) => e.uid)).toEqual([other]);
      // Both in at once, and both stay in.
      expect(cageOf(press(allIn(room("laundry", ["surprise"])))).cells.length).toBe(1);
      expect(press(allIn(room("pair", ["surprise"]))).run.lastEncounter?.result).toBe("victory");
      const slips = Object.entries(FOES).filter(([, f]) => f.slips !== undefined && f.slipsSays === undefined && f.onlySlips !== true).map(([k]) => k);
      const early = slips.filter((k) => Object.values(game.content.enemies).some((e) => (e.mech?.[CAGE] as { readonly asks?: string } | undefined)?.asks === k && Math.min(...e.acts) < 3) || k in ACT_ONE_THINGS || k in ACT_TWO_THINGS || k in THINGS);
      expect(early).toEqual(["twin"]);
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
    shows: "A fight won with 9 Hype, 7 bars and a card used up: the next starts with no Hype and no bars, and every card of the deck is in its piles. With the Biscuit Tin and the Toolbox it starts with 3 and 8.",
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
