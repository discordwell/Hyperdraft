// The proofs of what a player asks when a fight goes against her, and between the fights, by a question's id
// (wiki/questions.ts): floors of the pack's own cards in the pack's own hunts (helpers/water.ts), and runs between the
// fights (helpers/run.ts), all through the real `step`, every number read from the pack. test/helpers/proof.ts says what a
// proof is, and test/wiki-questions.test.ts plays them all.

import { expect } from "vitest";
import type { CardUid, EnemyId, EnemyState, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, deckCards, legalActions, newRun, relicPool, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import type { Engine, GameShape, StateOf } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { EACH_PAGE, come } from "../../client/test/stood.ts";
import { wonAt } from "../../client/test/won.ts";
import { EASIER, FOE_DEFS, HUNTER_SPECS, easierOf } from "../../content/foes.ts";
import type { FightKey } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, KIT, KIT_BODIES, STOP, hunterOf } from "../../content/keys.ts";
import { shownStrikes } from "../../mechanics/fall/block.ts";
import { foeOf, idOf } from "../../mechanics/fall/data.ts";
import { unknownAt } from "../../mechanics/fall/gang.ts";
import { byHand, leastIn, practicePrice } from "../../mechanics/fall/home.ts";
import { WOKE } from "../../mechanics/fall/own.ts";
import { FALL_TUNING } from "../../mechanics/fall/tuning.ts";
import { fallRunOf } from "../../mechanics/state.ts";
import type { FallRun } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { huntOfFoe } from "../../wiki/foes.ts";
import { fallIn, fightOf, nextFight, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { refused } from "../helpers/proof.ts";
import { down, fresh, id, runOf, shopping, take, taking, uidOf } from "../helpers/run.ts";
import type { Row } from "../helpers/water.ts";
import { Water, saidAs } from "../helpers/water.ts";

const t = FALL_TUNING;
const eco = game.content.economy;

// ---- a fight -------------------------------------------------------------------------------------------------------------

const spec = (hunt: FightKey) => HUNTER_SPECS[hunt]!;
/** A mark on a hunter's health that its rule has, on Regular. */
const markOf = (hunt: FightKey): number => Math.round(((spec(hunt).own as { readonly at: number }).at * EASIER.health) / 100);
/** A strike of the hunter's that turn on Regular, with what it Grew on turn 1: the nth of the turn as it is written. */
function blow(hunt: FightKey, turn: number, n: number): number {
  const { turns } = spec(hunt);
  const grew = turns[0].reduce((sum, m) => sum + (m.does === "grow" ? m.n : 0), 0);
  const strikes = turns[turn - 1]!.flatMap((m) => (m.does === "strike" ? [m.n] : []));
  return Math.max(1, strikes[n]! - easierOf(hunt).strike) + grew;
}
const blows = (hunt: FightKey, turn: number): number => spec(hunt).turns[turn - 1]!.filter((m) => m.does === "strike").reduce((sum, _, n) => sum + blow(hunt, turn, n), 0);

/** Whether the fight is over and won. */
const won = (w: Water): boolean => w.state.screen.screen === "reward";
const isWon = (w: Water): void => expect(won(w)).toBe(true);
const goesOn = (w: Water): void => expect(w.state.screen.screen).toBe("encounter");
/** Maren whole again, so that a long hunt can be looked at. */
const rested = (w: Water): Water => {
  w.state.run.hp = w.state.run.maxHp;
  return w;
};
/** The hunter in the water, which `Water.foe` gives by its uid alone. */
const hunter = (w: Water): EnemyState => w.es.enc.enemies.find((e) => e.uid === w.foe("hunter"))!;
/** The hunt won here and now, by a Nip of hers. */
function fell(w: Water): Water {
  Object.assign(hunter(w), { hp: 1 });
  return (w.hand.includes("nip") ? w : w.give("nip")).cast("nip", { at: "hunter" });
}
const grownOf = (w: Water): number => w.s.foes[String(w.foe("hunter"))]?.growth ?? 0;
const tired = (w: Water): readonly string[] => w.s.followers.filter((f) => f.tapped).map((f) => f.key);
const mouth = (w: Water): readonly string[] => (w.s.mouth ?? []).map((f) => f.key);
/** Health of the four of the Man o' War: the sail, the mouth, the tentacle, the brood. */
function four(w: Water): readonly number[] {
  const of = (kind: string): number => w.es.enc.enemies.find((e) => e.enemy === kind)?.hp ?? 0;
  const parts = ["kin_mouth_1", "kin_tentacle_1", "kin_brood_1"].map(of);
  return [hunter(w).hp - parts.reduce((a, b) => a + b, 0), ...parts];
}
const WAR = Math.round((spec("boss-1d").health * EASIER.health) / 100);

/** All of the cards a fight holds, wherever they lie in it, by key. */
function inFight(s: GameState): string[] {
  const { piles } = read(game, s).enc;
  return [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard].map((u) => s.run.deck[u as CardUid]!.card as string).sort();
}
/** What a foe took in this fight is hers again once it is won: in the deck, and in the next fight. */
function comesBack(w: Water, key: string): void {
  isWon(fell(w));
  const n = deckCards(w.state.run).filter((c) => c.card === id(key)).length;
  expect(n).toBeGreaterThan(0);
  expect(inFight(nextFight(game, w.state, "a1_first_threads")).filter((c) => c === id(key))).toHaveLength(n);
}

// ---- between the fights --------------------------------------------------------------------------------------------------

const SET = `setting:${FALL}`;
const keys = (s: GameState): readonly string[] => legalActions(game, s).map((l) => l.key as string);
const board = (s: GameState): GameState => ({ ...s, screen: { screen: "board" } });
const counted = (s: GameState): number => down(game, s).length;
/** Cards she takes on the way. */
const MORE = ["lanternfish", "glass-shrimp", "punch", "strawberry-squid", "coelacanth"];
/** A run played by hand that has taken so many of them, all in the deck. */
const with_ = (n: number): GameState => board(taking(game, { ...fresh(game), run: byHand(fresh(game).run) }, MORE.slice(0, n)));
/** The run that has beaten Broadbill, with the deck of this one: on through his pages to the next act. */
function onToActTwo(s: GameState, change: (run: GameState["run"]) => void = () => {}): { readonly before: GameState; readonly after: GameState } {
  const at = cloneState(wonAt("boss-1"));
  Object.assign(at.run, { deck: s.run.deck, nextCardUid: s.run.nextCardUid, mech: s.run.mech });
  change(at.run);
  const before = cloneState(at);
  const kept = take(game, at, keys(at).find((k) => k.startsWith("takeRelic:"))!);
  // A card left there leaves the deck as it was, and the pass pays.
  return { before, after: take(game, kept, "skipCard") };
}
/** A run of Act `act` at the Unknown of this name. */
function atUnknown(piece: string, act: 1 | 2 | 3, from: GameState = fresh(game)): GameState {
  for (let n = 1; n < 200; n++) {
    const s = cloneState(from);
    const map = fresh(game, n).run.map!;
    const [first] = map.stops;
    s.run.act = act;
    s.run.map = { ...map, act, at: first!.id, taken: [first!.id], stops: map.stops.map((x) => (x.id === first!.id ? { ...x, kind: STOP.unknown, case: null } : x)) };
    if (unknownAt(game, s.run, fallRunOf(s.run))?.piece === piece) return board(s);
  }
  throw new Error(`no run comes to ${piece}`);
}

// ---- UNDO ----------------------------------------------------------------------------------------------------------------

/** The page's own engine (client/engine.tsx), loaded as it runs: this project's tsconfig reads no tsx. */
type Page = { readonly engine: Engine<GameShape>; readonly draft: unknown };
const page = async (): Promise<Page> => {
  const at = (file: string): string => new URL(`../../client/${file}`, import.meta.url).href;
  const [{ engine }, { NO_DRAFT }] = (await Promise.all([import(at("engine.tsx")), import(at("turn.tsx"))])) as [{ engine: Engine<GameShape> }, { NO_DRAFT: unknown }];
  return { engine, draft: NO_DRAFT };
};
/** This state on the page, on this difficulty: what a press does and what UNDO takes back are the shell's and the game's own. */
function shown({ engine, draft }: Page, inner: GameState, difficulty: "regular" | "hard"): Session<GameShape> {
  const state = { inner: { ...inner, run: { ...inner.run, difficulty } }, draft, spending: false } as unknown as StateOf<GameShape>;
  return Session.fixture({ id: "pelagic", engine, ns: namespaceOf("pelagic") }, state, engine.profiles.fresh);
}
const legal = (s: Session<GameShape>): readonly string[] => s.legal().map((l) => l.key as string);
function press(s: Session<GameShape>, starts: string): Session<GameShape> {
  const key = legal(s).find((k) => k.startsWith(starts));
  if (key === undefined) throw new Error(`nothing to press begins with ${starts}: ${legal(s).join(", ")}`);
  expect(s.act(key).ok, key).toBe(true);
  return s;
}
const looks = (s: Session<GameShape>): string => JSON.stringify(s.obs());
/** Presses UNDO, and says whether there was anything to take back. */
const undo = (s: Session<GameShape>): boolean => s.undoDepth() > 0 && s.undo();
const END = "endTurn:";
const BOTH = ["regular", "hard"] as const;
/** What the page shows of her hand and of the hunt: her cards by uid, and each foe's move. */
type Seen = { readonly screen: { readonly view: string; readonly hand?: readonly { readonly uid: number }[]; readonly enemies?: readonly { readonly uid: number; readonly hp: number; readonly intent: unknown }[] } };
const hand = (s: Session<GameShape>): readonly number[] => (s.obs() as Seen).screen.hand!.map((c) => c.uid);
const moves = (s: Session<GameShape>): string => JSON.stringify((s.obs() as Seen).screen.enemies!.map((e) => [e.uid, e.intent]));

export const PROOFS: Proofs = {
  // ---- the hunter and its small ones
  "kin-heal": {
    says: "fact",
    shows: "a Nip leaves an Isopod at 3 of its 4 through her turn, and it has 4 again in the next; the hunter's 2 stay gone",
    plays: [
      [{ hand: ["nip"], kin: ["kin-isopod-1"] }, (w) => w.cast("nip", { at: "kin-isopod-1" }), { kin: ["kin-isopod-1 1/3"] }],
      [{ hand: ["nip"], kin: ["kin-isopod-1"] }, (w) => w.cast("nip", { at: "kin-isopod-1" }).end(), { kin: ["kin-isopod-1 1/4"] }],
      [{ hand: ["nip"] }, (w) => w.cast("nip", { at: "hunter" }).end().end(), { dealt: 2 }],
    ],
  },
  "kin-first-turn": {
    says: "yes",
    shows: "the first Gannet comes on turn 2 and strikes for its 3 in it, and steps before a Moray that strikes in it; the Thread of turn 2 shows a Wait and strikes nobody",
    plays: [
      [{ hunt: "a1-gannets" }, (w) => { expect(w.kin).toEqual(["kin-gannet-1 3/1"]); w.end(); }, { hurt: blows("a1-gannets", 2) + 3 }],
      [{ hunt: "a1-gannets", floor: ["moray"] }, (w) => w.end([["moray", "s"]]), { dealt: 0 }],
      [{ hunt: "a1-first-threads" }, (w) => { expect(w.kin).toEqual(["kin-thread-1 1/3"]); w.end(); }, { hurt: blows("a1-first-threads", 2) }],
    ],
  },
  "kin-sunk-come-back": {
    says: "no",
    shows: "the Stragglers' second squid comes on turn 3 whether the first was sunk or not, and none on turn 4; the Carrier Crab's own rule brings another Sponge",
    plays: [
      [{ hunt: "a1-first-stragglers", hand: ["nip"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).end(), { kin: ["kin-squid-1 2/2"] }],
      [{ hunt: "a1-first-stragglers", hand: ["nip"] }, (w) => w.end(), { kin: ["kin-squid-1 2/2", "kin-squid-1 2/2"] }],
      [{ hunt: "a1-first-stragglers", hand: ["nip"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).end().end(), { kin: ["kin-squid-1 2/2"] }],
      [{ hunt: "a3-carrier", hand: Array(5).fill("nip") as string[] }, (w) => { for (let i = 0; i < 5; i++) w.cast("nip", { at: "kin-sponge-3" }); expect(w.kin).toEqual([]); rested(w.end()).end(); }, { kin: ["kin-sponge-3 0/9"] }],
    ],
  },
  "grow-once": {
    says: "fact",
    shows: "the Pack Squid's strikes have grown 1 from turn 2 to the first turn of its frenzy and 1 more each turn after; the Tiger Shark's grow by what it eats; most hunters Grow 1 on turn 1; the Hooded Seal has grown 2, 4 and 6 after three turns asleep",
    run: () => {
      const w = new Water({ hunt: "a1-first-stragglers", first: "set" });
      const { frenzies } = foeOf(game, idOf(hunterOf("a1-first-stragglers")) as EnemyId)!.stages!;
      const grown = Array.from({ length: frenzies + 3 }, () => ((n) => (rested(w).end(), n))(grownOf(w)));
      expect(grown).toEqual([0, ...Array(frenzies - 1).fill(1), 2, 3, 4]);
      const fed = new Water({ hunt: "a1-tiger", food: 4 });
      expect([grownOf(fed), grownOf(fed.end())]).toEqual([1, 3]);
      const sleeper = new Water({ hunt: "a2-seal", first: "set" });
      expect([1, 2, 3].map(() => grownOf(rested(sleeper).end()))).toEqual([2, 4, 6]);
      const all = Object.values(HUNTER_SPECS);
      const once = all.filter((h) => h.turns[0].some((m) => m.does === "grow" && m.n === 1));
      expect(once.length).toBeGreaterThan((2 * all.length) / 3);
      for (const h of all) expect([...h.turns.slice(1), ...h.frenzy].some((turn) => turn.some((m) => m.does === "grow")), h.name).toBe(false);
    },
  },
  "next-turn-seen": {
    says: "yes",
    shows: "six hunters of Act 1 on three seeds each: what reaches her on every turn before the frenzy is what the page gives for it, and the strikes in the water are this turn's alone; the Barracudinas with 8 health left strike twice, as their plate says",
    run: () => {
      const HUNTS = ["a1-mackerel", "a1-thresher", "a1-humpback", "a1-shark", "a1-barracudinas", "boss-1"] as const;
      for (const key of HUNTS) {
        const told = huntOfFoe(idOf(hunterOf(key)), false)!.filter((p) => p.kind === "turn").map((p) => p.turns[0]!.blows.reduce((n, b) => n + b.n, 0) * p.turns[0]!.times);
        expect(new Set(told).size, key).toBeGreaterThan(2);
        for (const n of [1, 2, 3]) {
          let s = fightOf(game, idOf(key), Array(12).fill("nip") as string[], { seed: n });
          const came = told.map(() => {
            s.run.hp = s.run.maxHp;
            s = legalStep(s, END);
            return s.run.maxHp - s.run.hp;
          });
          expect(came, `${key}, seed ${n}`).toEqual(told);
        }
      }
      // The page has said of the turn after what the table shows only once it has come.
      const now = (w: Water): number => shownStrikes(w.es).reduce((n, x) => n + (typeof x.ref === "string" ? x.amount : 0), 0);
      const w = new Water({ hunt: "a1-thresher" });
      expect(blows("a1-thresher", 2)).not.toBe(blows("a1-thresher", 3));
      expect([now(w), now(rested(w).end())]).toEqual([blows("a1-thresher", 2), blows("a1-thresher", 3)]);
      expect(spec("a1-barracudinas").own!.says).toContain("once for every 4 health");
      expect(new Water({ hunt: "a1-barracudinas", health: 8 }).end().hurt).toBe(2 * blow("a1-barracudinas", 2, 0));
    },
  },
  "taken-cards-back": {
    says: "no",
    shows: "a card is inside the Lancetfish, the Swallower and Glim, in the Sea Lion's keeping and under Carmine's ink as each fight is won, and is in the deck and in the next fight",
    run: () => {
      const deck = [...(Array(9).fill("krill") as string[]), "nip"];
      const fangs = new Water({ hunt: "a1-first-fangs", floor: ["wreckfish"], deck }).end([["wreckfish", "g>h"]]);
      expect([mouth(fangs), fangs.floor]).toEqual([["wreckfish"], []]);
      comesBack(fangs, "wreckfish");
      const swallower = rested(new Water({ hunt: "a2-swallower", floor: ["wreckfish"], deck }).end()).end();
      expect([swallower.floor, swallower.spent]).toEqual([[], []]);
      comesBack(swallower, "wreckfish");
      const lion = new Water({ hunt: "boss-1c", hand: ["grouper"], deck }).end();
      expect(lion.s.loot).toHaveLength(1);
      expect(lion.hand).not.toContain("grouper");
      comesBack(lion, "grouper");
      const glim = new Water({ hunt: "boss-2", floor: ["wreckfish"], deck }).end([["wreckfish", "s"]]);
      expect(mouth(glim)).toEqual(["wreckfish"]);
      comesBack(glim, "wreckfish");
      const ink = rested(new Water({ hunt: "boss-3c", deck: [...(Array(4).fill("krill") as string[]), "moray", "moray", "moray", ...deck] }).end()).end();
      expect((ink.s.inked ?? []).length).toBeGreaterThan(0);
      const lost = ink.s.inked!.map((u) => ink.state.run.deck[u as CardUid]!.card as string);
      for (const key of new Set(lost)) comesBack(cloned(ink), key);
    },
  },
  // ---- one hunter's own
  "tail-strikers-only": {
    says: "no",
    shows: "under the tail of turn 3 one strikes, one eats and one guards, and only the striker is tired in the next turn; a striker of turn 2, with no tail up, is rested",
    plays: [
      [
        { hunt: "a1-thresher", floor: ["wreckfish", "goatfish", "rockfish^20"], food: 2 },
        (w) => w.end().end([["wreckfish", "s"], ["goatfish", "e"], ["rockfish", "g>h"]]),
        { floor: ["wreckfish 4/4", "goatfish 3/4", "rockfish 22/22"], also: (w) => { expect(tired(w)).toEqual(["wreckfish"]); refused((x) => x.end([["wreckfish", "g>h"]]))(w); w.end([["goatfish", "g>h"], ["rockfish", "g>h"]]); } },
      ],
      [{ hunt: "a1-thresher", floor: ["wreckfish"] }, (w) => w.end([["wreckfish", "s"]]), { also: (w) => expect(tired(w)).toEqual([]) }],
    ],
  },
  "mackerel-dive": {
    says: "yes",
    shows: "on turn 3 it dives: a Nip takes 2 and a Wreckfish 4, and nothing reaches her that turn",
    plays: [
      [{ hunt: "a1-mackerel", floor: ["wreckfish"], hand: ["nip"] }, (w) => { w.end(); expect(w.hurt).toBe(blows("a1-mackerel", 2)); w.cast("nip", { at: "hunter" }).end([["wreckfish", "s"]]); }, { dealt: 2 + 4, hurt: blows("a1-mackerel", 2), floor: ["wreckfish 4/4"] }],
    ],
  },
  "sword-second-guard": {
    says: "fact",
    shows: "a Ghost sinks before the sword and the Rockfish behind it lives and has all of it; where the Rockfish stands first and sinks, the Ghost behind it lives and has all of it",
    plays: [
      [{ hunt: "boss-1", floor: ["ghost", "rockfish^5"] }, (w) => w.end().end([["ghost", "g>h"], ["rockfish", "g>h"]]), { floor: [`rockfish ${7 + blow("boss-1", 3, 0)}/7`] }],
      [{ hunt: "boss-1", floor: ["ghost", "rockfish^6"] }, (w) => w.end().end([["rockfish", "g>h"], ["ghost", "g>h"]]), { floor: [`ghost ${blow("boss-1", 3, 0)}/3`] }],
      [{ hunt: "boss-1", floor: ["rockfish^12", "wreckfish^12"] }, (w) => w.end().end([["rockfish", "g>h"], ["wreckfish", "g>h"]]), { floor: [`rockfish ${14 + blow("boss-1", 3, 0)}/14`, "wreckfish 16/16"] }],
    ],
  },
  "sword-leaves": {
    says: "yes",
    shows: "the Rockfish with the sword goes back to her hand and is a plain 2/2 cast again, and one that sinks and is cast again too; Broadbill strikes without it from then on, and nothing of it stands in the run",
    plays: (() => {
      const given = { hunt: "boss-1", floor: ["ghost", "rockfish^5"], hand: ["undertow", "let-go"] } as const;
      const has = (w: Water): Water => rested(w.end().end([["ghost", "g>h"], ["rockfish", "g>h"]]));
      const swordless = (w: Water): void => {
        for (let i = 0; i < 4; i++) {
          const { action } = hunter(w).intent!;
          expect(action).toMatch(/^turned_/);
          expect(JSON.stringify(FOE_DEFS.find((d) => d.id === idOf(hunterOf("boss-1")))!.pattern.actions.find((a) => a.id === action))).not.toContain("sword");
          rested(w).end();
        }
      };
      return [
        [given, has, { floor: [`rockfish ${7 + blow("boss-1", 3, 0)}/7`] }],
        [given, (w) => has(w).cast("undertow", { name: ["rockfish"] }).cast("rockfish"), { floor: ["rockfish 2/2"], also: swordless }],
        [given, (w) => { has(w).cast("let-go", { name: ["rockfish"] }); expect(w.spent).toContain("rockfish"); }, { floor: [], also: swordless }],
        [given, (w) => fell(has(w)), { also: (w) => { isWon(w); expect(fallRunOf(w.state.run).grown).toBeUndefined(); } }],
      ] satisfies readonly Row[];
    })(),
  },
  "gloves-blood": {
    says: "no",
    shows: "three guards take all he strikes and the Silky bites nobody; with one of his strikes let through it bites her, and with a Nip in him it bites him",
    plays: (() => {
      const floor = Array(3).fill("wreckfish^4") as string[];
      const all = [["wreckfish", "g>h"], ["wreckfish", "g>h2"], ["wreckfish", "g>h3"]] as const;
      return [
        [{ hunt: "boss-1b", floor }, (w) => expect(saidAs(w, () => w.end(all)).join(" ")).toContain(`guards and takes ${blow("boss-1b", 2, 0)}`), { hurt: 0, dealt: 0 }],
        [{ hunt: "boss-1b", floor }, (w) => w.end(all.slice(0, 2)), { hurt: blow("boss-1b", 2, 2) + 2, dealt: 0 }],
        [{ hunt: "boss-1b", floor, hand: ["nip"] }, (w) => w.cast("nip", { at: "hunter" }).end(all), { hurt: 0, dealt: 2 + 2 }],
      ] satisfies readonly Row[];
    })(),
  },
  "lion-full-hand": {
    says: "no",
    shows: "brought to half in her turn he gives Bosun back into a hand of eight, and she holds nine till the turn ends; brought there by the last strike, what he had comes after the hand was counted",
    plays: (() => {
      const { limit } = t.hand;
      const half = markOf("boss-1c");
      const krill = (n: number): string[] => Array(n).fill("krill") as string[];
      return [
        [
          { hunt: "boss-1c", hand: ["grouper", ...krill(limit - 3), "nip", "nip"], deck: krill(12), health: half + 4 },
          (w) => {
            w.end();
            expect([w.s.loot?.length, w.hand.includes("grouper")]).toEqual([1, false]);
            const held = w.hand.length;
            w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" });
            expect([w.hand.length, w.hand.includes("grouper"), w.s.loot]).toEqual([held - 2 + 1, true, []]);
            expect(w.hand.length).toBeGreaterThan(limit);
            expect(w.spent).toEqual(["nip", "nip"]);
            // The limit counts as this turn ends: the krill above it go, and the turn's own draw comes after.
            const over = w.hand.length - limit;
            const go = w.es.enc.piles.hand.filter((h) => w.state.run.deck[h.uid]!.card === id("krill")).slice(0, over).map((h) => h.uid);
            w.take({ t: "endTurn", payload: `;spend:${go.join(".")}` });
            expect([w.spent.length, w.hand.includes("grouper")]).toEqual([2 + over, true]);
          },
          {},
        ],
        [
          { hunt: "boss-1c", floor: ["wreckfish"], hand: ["grouper", ...krill(limit)], deck: krill(12), health: half + 4 },
          (w) => {
            w.end();
            const [held, spent, took] = [w.hand.length, w.spent.length, w.s.loot!.length];
            rested(w).end([["wreckfish", "s"]]);
            expect(w.spent.length - spent).toBe(held - limit);
            expect(w.hand.length).toBe(limit + took + t.draw.perTurn);
          },
          { also: (w) => expect(w.s.loot).toEqual([]) },
        ],
      ] satisfies readonly Row[];
    })(),
  },
  "war-all-four": {
    says: "yes",
    shows: "a Wreckfish given up for 34 takes the sail down and no more, and the hunt goes on; the tentacle and the brood fall, and it is won with the mouth",
    plays: [
      [
        { hunt: "boss-1d", floor: Array(4).fill("wreckfish^30") as string[], hand: Array(4).fill("let-go") as string[], health: WAR },
        (w) => {
          expect(four(w).reduce((a, b) => a + b, 0)).toBe(WAR);
          for (const left of [3, 2, 1]) {
            w.cast("let-go", { name: ["wreckfish"] });
            goesOn(w);
            expect([four(w)[0], w.kin.length]).toEqual([0, left]);
          }
          // Those that are left strike on.
          expect(w.kin.map((k) => k.split(" ")[0])).toEqual(["kin-mouth-1"]);
          w.cast("let-go", { name: ["wreckfish"] });
        },
        { also: isWon },
      ],
    ],
  },
  "vent-four-parts": {
    says: "fact",
    shows: "a Heat card in the ink takes 1 off the sail and 3 off each other part; Vents take the sail down and nothing else, and once it is down they land on the tentacle, which has least",
    run: () => {
      const war = (given: object): Water => new Water({ hunt: "boss-1d", health: WAR, food: 12, ...given });
      const w = war({ hand: ["vent-shrimp"] });
      const was = four(w);
      expect(four(w.ink("vent-shrimp"))).toEqual(was.map((n, i) => n - (i === 0 ? t.ink.hunter : t.ink.kin)));
      const v = war({ hand: Array(4).fill("boil-up") as string[] });
      v.cast("boil-up");
      expect(four(v)).toEqual([was[0]! - 2 * t.vent, ...was.slice(1)]);
      v.cast("boil-up").cast("boil-up");
      // The tentacle and the brood have as much; the first of them has it, and is the one with least from then on.
      expect([four(v)[0], four(v)[1], four(v)[3]]).toEqual([0, was[1], was[3]]);
      const least = four(v)[2]!;
      expect(least).toBeLessThan(was[2]!);
      v.cast("boil-up");
      expect(four(v)).toEqual([0, was[1], least - 2 * t.vent, was[3]]);
    },
  },
  "seal-one-hit": {
    says: "yes",
    shows: "three fry that strike together and three Nips take 3 and 6 off it and it sleeps on; a Moray given up for 3, a Wreckfish's strike, one Vent and a Sting of 3 each wake it, a Sting of 2 does not",
    run: () => {
      const wakes = (given: object, does: (w: Water) => unknown): boolean => {
        const w = new Water({ hunt: "a2-seal", ...given });
        does(w);
        return w.s.flags[WOKE] !== undefined;
      };
      const strike = (floor: readonly string[]) => wakes({ floor, keepsakes: ["sea-glass"] }, (w) => w.end(floor.map((k) => [k, "s"] as const)));
      expect(strike(["fry", "fry", "fry"])).toBe(false);
      expect(strike(["wreckfish", "fry"])).toBe(true);
      expect(wakes({ hand: ["nip", "nip", "nip"] }, (w) => { for (let i = 0; i < 3; i++) w.cast("nip", { at: "hunter" }); expect(w.dealt).toBe(6); })).toBe(false);
      expect(wakes({ hand: ["let-go"], floor: ["moray"] }, (w) => { w.cast("let-go", { name: ["moray"] }); expect(w.dealt).toBe(3); })).toBe(true);
      expect(wakes({ hand: ["boil-up"] }, (w) => w.cast("boil-up"))).toBe(true);
      expect(wakes({ stung: 3 }, (w) => w.end())).toBe(true);
      expect(wakes({ stung: 2 }, (w) => w.end())).toBe(false);
    },
  },
  "oarfish-vent": {
    says: "fact",
    shows: "Spout burns 2 food and it loses 4 where any other hunter loses 6; a Sting of 7 takes 4",
    plays: [
      [{ hunt: "a2-oarfish", hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { food: 2, dealt: 4 }],
      [{ hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { food: 2, dealt: 2 * t.vent }],
      [{ hunt: "a2-oarfish", stung: 7 }, (w) => w.end(), { dealt: 4 }],
    ],
  },
  "whisk-glim": {
    says: "fact",
    shows: "her fight opens with Whisk in her mouth and in no pile, her light goes out and he stays there, and he is in the next fight; left at home he is not with her",
    run: () => {
      const w = new Water({ hunt: "boss-2", deck: ["nip", "goatfish", "krill", "moray", "nip"], first: "dealt" });
      expect(mouth(w)).toEqual(["goatfish"]);
      expect([...w.hand, ...w.deck, ...w.spent]).not.toContain("goatfish");
      const out = markOf("boss-2");
      Object.assign(hunter(w), { hp: out + 1 });
      w.cast("nip", { at: "hunter" });
      expect(w.s.flags["own.turned"]).toBeDefined();
      expect([mouth(w), w.floor]).toEqual([["goatfish"], []]);
      Object.assign(hunter(w), { hp: 1 });
      isWon(w.cast("nip", { at: "hunter" }));
      expect(inFight(nextFight(game, w.state, "a1_first_threads"))).toContain("goatfish");
      const home = new Water({ hunt: "boss-2", deck: ["nip", "krill", "moray"], home: ["goatfish"], first: "dealt" });
      expect(mouth(home)).toEqual([]);
    },
  },
  "slime-off": {
    says: "fact",
    shows: "a Wreckfish that struck the Hagfish Knot has half its power two turns on; with 1 food it has all of it again, and so it has cast anew from the hand",
    plays: (() => {
      const given = { hunt: "a3-first-slime", floor: ["wreckfish^20"], hand: ["undertow"], food: 9 } as const;
      const slimed = (w: Water): Water => {
        w.end([["wreckfish", "s"]]);
        expect(w.floor).toEqual(["wreckfish 12/24"]);
        return rested(w);
      };
      return [
        [given, (w) => slimed(w).end(), { floor: ["wreckfish 12/24"] }],
        [given, (w) => { slimed(w).s.fall = 1; w.end([["wreckfish", "e"]]); }, { floor: ["wreckfish 25/25"] }],
        [given, (w) => slimed(w).cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { floor: ["wreckfish 4/4"] }],
      ] satisfies readonly Row[];
    })(),
  },
  "carmine-rises": {
    says: "yes",
    shows: "with 2 health left he eats his two Pale Squid at a Nip and rises, and at his next last health the fight is won; at the whale and in his ink the first Nip wins it",
    run: () => {
      const at = (hunt: FightKey): Water => new Water({ hunt, hand: ["nip", "nip"], health: 2 });
      const w = at("boss-3").cast("nip", { at: "hunter" });
      const { second } = spec("boss-3");
      goesOn(w);
      expect([hunter(w).hp, w.kin]).toEqual([Math.round((second!.health * EASIER.health) / 100) + 2 * second!.each, []]);
      rested(w.end());
      Object.assign(hunter(w), { hp: 2 });
      isWon(w.cast("nip", { at: "hunter" }));
      for (const key of ["boss-3b", "boss-3c"] as const) isWon(at(key).cast("nip", { at: "hunter" }));
    },
  },
  // ---- the deck
  "deck-filled": {
    says: "fact",
    shows: "with twelve cards and two at home she beats Broadbill, and in Act 2 the deck is filled to twelve, a card she took before one she began with; with eleven in all she goes on with eleven",
    run: () => {
      const least = leastIn(game, 2);
      const s = with_(3);
      const [taken, scraps, nip] = ["lanternfish", "scraps", "nip"].map((k) => uidOf(s, k));
      const home = [taken, scraps, nip].reduce((x, uid) => take(game, x, `${SET}:home:${uid}`), s);
      expect([counted(home), runOf(home).home.length]).toEqual([leastIn(game, 1), 3]);
      const { after } = onToActTwo(home);
      expect([after.run.act, counted(after)]).toEqual([2, least]);
      expect(runOf(after).home).toHaveLength(1);
      expect(runOf(after).home).not.toContain(taken);
      const few = onToActTwo(with_(1)).after;
      expect([few.run.act, counted(few), runOf(few).home]).toEqual([2, leastIn(game, 1) + 1, []]);
      expect(counted(few)).toBeLessThan(least);
    },
  },
  // ---- between the fights
  "shop-undo": {
    says: "yes",
    shows: "on Regular and on Hard a card and then a keepsake are bought and put back by two presses of UNDO, the shop as it was; once she has gone on, Hard puts nothing back",
    run: async () => {
      const p = await page();
      const at = come(STOP.shop);
      for (const difficulty of BOTH) {
        const s = shown(p, at, difficulty);
        const first = looks(s);
        const one = looks(press(s, "buyCard:"));
        press(s, "buyRelic:");
        expect(undo(s)).toBe(true);
        expect(looks(s)).toBe(one);
        expect(undo(s)).toBe(true);
        expect(looks(s)).toBe(first);
        press(press(press(s, "buyCard:"), "leaveFence"), "travel:");
        expect(undo(s)).toBe(difficulty === "regular");
      }
    },
  },
  "new-act": {
    says: "fact",
    shows: "from Broadbill's pages into Act 2 with a keepsake, catch, a friend and three cards more: all of it is there, and nine tenths of the health that was lost",
    run: () => {
      const { before, after } = onToActTwo(with_(2), (run) => {
        Object.assign(run, { hp: 30, gold: 123, relics: [...run.relics, idOf("cairn")] });
        run.mech = { ...run.mech, [FALL]: { ...(run.mech![FALL] as unknown as FallRun), kit: ["kit-freed"] } as never };
      });
      expect([before.run.act, after.run.act]).toEqual([1, 2]);
      const cards = (s: GameState): string[] => deckCards(s.run).filter((c) => !(c.card as string).startsWith("source_")).map((c) => c.card as string).sort();
      expect(cards(after)).toEqual(cards(before));
      expect(after.run.relics).toEqual(expect.arrayContaining([idOf("cairn")]));
      expect(after.run.relics).toHaveLength(before.run.relics.length + 1);
      expect(after.run.gold).toBe(123 + t.pass.catch);
      expect(runOf(after).kit).toEqual(["kit-freed"]);
      const lost = after.run.maxHp - (30 + t.pass.heal);
      expect(after.run.maxHp - after.run.hp).toBe(Math.ceil((lost * (10000 - eco.bossHealMissing.regular)) / 10000));
    },
  },
  "unknown-health": {
    says: "no",
    shows: "Rainbows asks health for two of its ways: with no more than that she is offered neither, and with one more she is left at 1",
    run: () => {
      const way = (n: number): string => `mech:${FALL}:way:a2-rainbows:${n}`, price = t.unknown.littleHealth;
      const at = (hp: number): GameState => { const s = cloneState(with_(3)); s.run.hp = hp; return atUnknown("a2-rainbows", 2, s); };
      expect([1, 2].map((n) => keys(at(price)).includes(way(n)))).toEqual([false, false]);
      expect(keys(at(price + 1))).toContain(way(2));
      expect(take(game, at(price + 1), way(2)).run.hp).toBe(1);
    },
  },
  "bite-back": { says: "yes", plays: [[{ hunt: "a2-cookies", floor: ["wreckfish^10"], hand: ["undertow"] }, (w) => { w.end(); expect(w.floor[0]).not.toBe("wreckfish 14/14"); w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"); }, { floor: ["wreckfish 4/4"] }]] },
  "give-from-home": {
    says: "yes",
    shows: "with a Rockfish at home Leave one, take one asks for any of her followers, that one among them; it goes from her cards and the deck is as large as before",
    run: () => {
      const taken = with_(3);
      const rockfish = uidOf(taken, "rockfish");
      const s = atUnknown("a2-rainbows", 2, take(game, taken, `${SET}:home:${rockfish}`));
      const asked = take(game, s, `mech:${FALL}:way:a2-rainbows:0`);
      const gives = keys(asked).filter((k) => k.startsWith(`mech:${FALL}:give:`));
      expect(gives).toContain(`mech:${FALL}:give:${rockfish}`);
      const kinds = new Set(deckCards(s.run).filter((c) => game.content.cards[c.card] !== undefined && down(game, s).includes(c.card) && bodied(c.card)).map((c) => c.card));
      expect(new Set(gives.map((k) => asked.run.deck[Number(k.split(":").at(-1)) as CardUid]!.card))).toEqual(kinds);
      const gone = take(game, asked, `mech:${FALL}:give:${rockfish}`);
      expect(gone.run.deck[rockfish]).toBeUndefined();
      expect([counted(gone), runOf(gone).home]).toEqual([counted(s), []]);
    },
  },
  "friends-when": {
    says: "fact",
    shows: "the fish from the net is in no other fight of Act 3 and stands in each of the three last ones as they open; of nine friends six stand there, and a seventh comes once Carmine has eaten one",
    run: () => {
      const open = (key: string, kit: readonly string[]): GameState => fightOf(game, idOf(key), Array(12).fill("nip") as string[], { kit, act: 3 });
      const last = FIGHTS.filter((f) => f.act === 3 && f.tier === "boss").map((f) => f.key);
      expect(last).toHaveLength(3);
      for (const { key } of FIGHTS.filter((f) => f.act === 3)) expect(fallIn(game, open(key, ["kit-freed"])).followers.map((f) => f.key), key).toEqual(last.includes(key) ? ["kit_freed"] : []);
      const all = KIT.reduce((n, k) => n + KIT_BODIES[k], 0);
      const s = open("boss-3", KIT);
      const { followers, kitWaiting } = fallIn(game, s);
      expect(all).toBeGreaterThan(t.floor);
      expect([followers.length, kitWaiting.length]).toEqual([t.floor, all - t.floor]);
      // On turn 2 Carmine eats the smallest of them, and there is a place.
      const later = legalStep(legalStep(legalStep(s, `mech:${FALL}:stones:`), END), END);
      expect(fallIn(game, later).kitWaiting).toHaveLength(all - t.floor - 1);
      expect(fallIn(game, later).followers.length).toBe(t.floor);
    },
  },
  "rest-practice-price": {
    says: "no",
    shows: "a card practised at a Rest leaves the cleaners at their first price; each one they practise makes the next dearer, and it is as dear at their next stop",
    run: () => {
      const price = (s: GameState): number => practicePrice(game, runOf(s));
      const den = take(game, come(STOP.rest), "offDuty:study");
      const upgrade = keys(den).find((k) => k.startsWith("upgrade:"))!;
      const rested_ = take(game, den, upgrade);
      expect(rested_.run.deck[Number(upgrade.split(":")[1]) as CardUid]!.tier).toBe(1);
      expect([price(den), price(rested_)]).toEqual([t.practice.price, t.practice.price]);
      const practise = (s: GameState): GameState => take(game, s, keys(s).find((k) => k.startsWith(`mech:${FALL}:practice:`))!);
      const shop = shopping(game, board(rested_), 900);
      const once = practise(shop);
      const twice = practise(once);
      expect([shop.run.gold - once.run.gold, once.run.gold - twice.run.gold]).toEqual([t.practice.price, t.practice.price + t.practice.more]);
      expect(price(shopping(game, onToActTwo(board(twice)).after, 900))).toBe(t.practice.price + 2 * t.practice.more);
    },
  },
  "keepsake-left": {
    says: "yes",
    shows: "of a Treasure's three one is taken: the other two are in the draw again and a later shop sells one, never the one she has; of Broadbill's two the one she left is in no draw",
    run: () => {
      const s = come(STOP.treasure);
      const three = keys(s).filter((k) => k.startsWith("takeRelic:")).map((k) => k.slice("takeRelic:".length));
      expect(three).toHaveLength(3);
      const [mine, ...left] = three as [string, ...string[]];
      const after = take(game, s, `takeRelic:${mine}`);
      const pool = (x: GameState): readonly string[] => relicPool(game, x.run, ["common", "uncommon", "rare"]);
      expect(pool(after)).toEqual(expect.arrayContaining(left));
      expect(pool(after)).not.toContain(mine);
      const sold = Array.from({ length: 60 }, (_, n) => ({ ...cloneState(after).run, seed: seed(n + 1) })).flatMap((run) => rollFenceStock(game, run).relics.map((r) => r.relic as string));
      expect(sold.some((r) => left.includes(r))).toBe(true);
      expect(sold).not.toContain(mine);
      const boss = wonAt("boss-1");
      const two = keys(boss).filter((k) => k.startsWith("takeRelic:")).map((k) => k.slice("takeRelic:".length));
      expect(two).toHaveLength(2);
      const on = take(game, boss, `takeRelic:${two[0]}`);
      expect(pool(on)).not.toContain(two[1]);
    },
  },
  "weight-young": {
    says: "yes",
    shows: "a Wreckfish cast small drops nothing, a whole one after it its 2, and the small one grown up drops 2 three times; without the keepsake, once",
    plays: (() => {
      const grown = (w: Water): Water => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]);
      return [
        [{ hand: ["wreckfish", "wreckfish"], keepsakes: ["divers-weight"] }, (w) => { w.cast("wreckfish", { young: true }); expect(w.food).toBe(0); w.cast("wreckfish"); }, { food: 2 }],
        [{ hand: ["wreckfish"], keepsakes: ["divers-weight"], food: 4 }, grown, { floor: ["wreckfish 5/5"], food: 3 * 2 }],
        [{ hand: ["wreckfish"], food: 4 }, grown, { floor: ["wreckfish 5/5"], food: 2 }],
      ] satisfies readonly Row[];
    })(),
  },
  // ---- Hard, and UNDO
  "on-hard": {
    says: "fact",
    shows: "every hunter's health and strikes on both; the decks of two new runs, which differ by the Silt alone; a turn ended and a card drawn that UNDO takes back on Regular and not on Hard",
    run: async () => {
      for (const { key } of FIGHTS) {
        const def = FOE_DEFS.find((d) => d.id === idOf(hunterOf(key)))!;
        const { health, strike } = easierOf(key);
        expect(def.hardBaseHp! / def.hp, key).toBeCloseTo(100 / health, 1);
        for (const a of def.pattern.actions) {
          const n = (ops: typeof a.effect | undefined): number[] => (ops ?? []).flatMap((op) => (op.op === "attack" ? [Number(op.amount)] : []));
          // None strikes for less than 1.
          expect(n(a.effect), `${key} ${a.id}`).toEqual(n(a.hardEffect).map((x) => Math.max(1, x - strike)));
        }
      }
      const deck = (difficulty: "regular" | "hard"): string[] => deckCards(newRun(game, { seed: seed(1), difficulty }).run).map((c) => c.card as string).sort();
      expect(deck("hard")).toEqual([...deck("regular"), "silt"].sort());
      const p = await page();
      for (const difficulty of BOTH) {
        const ended = press(shown(p, EACH_PAGE["a hunt"](), difficulty), END);
        expect(undo(ended), `${difficulty}, a turn ended`).toBe(difficulty === "regular");
        const drew = new Water({ hunt: "a1-thresher", hand: ["spout"] });
        const s = shown(p, drew.state, difficulty);
        const held = hand(s).length;
        press(s, "play:");
        expect(hand(s)).toHaveLength(held);
        expect(undo(s), `${difficulty}, a card drawn`).toBe(difficulty === "regular");
      }
    },
  },
  "undo-same-draw": {
    says: "no",
    shows: "a turn is ended, taken back and ended again: the same page to the last word; ended after another card was played first, the same three cards come and the same move",
    run: async () => {
      const p = await page();
      const s = shown(p, new Water({ hunt: "a1-first-stragglers", hand: ["krill", "nip"] }).state, "regular");
      const start = hand(s);
      press(s, END);
      const [once, came, move] = [looks(s), hand(s).filter((c) => !start.includes(c)), moves(s)];
      expect(came).toHaveLength(t.draw.perTurn);
      expect(undo(s)).toBe(true);
      expect(looks(press(s, END))).toBe(once);
      expect(undo(s)).toBe(true);
      press(press(s, "play:"), END);
      expect(hand(s).filter((c) => !start.includes(c))).toEqual(came);
      expect(moves(s)).toBe(move);
    },
  },
  "undo-lost": {
    says: "yes",
    shows: "she ends a turn with 1 health left and is dead; on Regular UNDO puts her back before it, on Hard there is nothing to take back",
    run: async () => {
      const p = await page();
      const w = new Water({ hunt: "a1-thresher" });
      w.state.run.hp = 1;
      for (const difficulty of BOTH) {
        const s = shown(p, w.state, difficulty);
        const before = looks(s);
        press(s, END);
        expect((s.obs() as Seen).screen.view).toBe("over");
        expect(undo(s)).toBe(difficulty === "regular");
        if (difficulty === "regular") expect(looks(s)).toBe(before);
      }
    },
  },
};

// ---- small things the proofs share, which need no word of their own above ------------------------------------------------------

/** The first legal action whose key begins so, taken. */
function legalStep(s: GameState, starts: string): GameState {
  const key = keys(s).find((k) => k.startsWith(starts));
  if (key === undefined) throw new Error(`nothing begins with ${starts}`);
  return take(game, s, key);
}
/** The same water once more, from here. */
function cloned(w: Water): Water {
  const c = Object.create(Object.getPrototypeOf(w) as object) as Water;
  return Object.assign(c, w, { state: cloneState(w.state) });
}
/** Whether a card is a follower's. */
function bodied(card: string): boolean {
  return (game.content.cards[card as never] as unknown as { readonly mech?: { readonly fall?: { readonly kind?: string } } }).mech?.fall?.kind === "follower";
}
