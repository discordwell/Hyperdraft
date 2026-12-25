// The proofs of what a first evening asks (wiki/questions.ts), by a question's id (test/helpers/proof.ts says how one is
// written): the starting cards, the hand, the first things, the rooms one hand long, and the page. What a player reads off
// the page is read off the page as the shell draws it (`page`), beside what the step then does.

import { join } from "node:path";
import { expect } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { Action, DeckEntry, Difficulty, ExampleSetup, GameState, Json, MechCheck } from "../../../../packages/core/src/index.ts";
import { buildExampleState, cardTextAt, cloneState, createLog, legalActions, newRun, observe, seed, startEncounter, topTier } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import { sel } from "../../../../packages/shell/src/page.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../helpers/as-it-was.ts";
import { trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { saying } from "../../wiki/pack.ts";
import { SPENDS } from "../../wiki/questions.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { HP, LOST, WON, bars, block, board, canHold, canPlay, card as c, cageOf, cells, choose, end, gold, hand, hp, hype, many, now, onto, pile, play, push, seen, take, thing } from "../helpers/proof.ts";

// ---- a fight ------------------------------------------------------------------------------------------------------------

type Rest = Partial<Pick<ExampleSetup, "act" | "hp" | "shuffles" | "mech">> & { readonly relics?: readonly TrophyKey[] };
/** A room of the pack, its things labelled in the order they stand, those still to come after them. */
const fight = (room: string, enemies: readonly string[], deck: readonly DeckEntry[], { relics = [], ...rest }: Rest = {}): ExampleSetup => ({
  case: pieceCaseId({ key: room }), difficulty: "regular", hp: HP, gold: 0, deck, relics: relics.map(trophyId), flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: Object.fromEntries(enemies.map((e, i) => [e, i + 1])), ...rest,
});
/** One D-Class: he breaks at 8, pushes 4 and hits for 4, then 6. The room's bonus heals 7. */
const TENANT = (deck: readonly DeckEntry[], rest?: Rest): ExampleSetup => fight("tenant", ["Moth"], deck, rest);
/** Two of Site Security: each breaks at 14 and pushes 5, and neither hits before turn two. */
const GUARDS = (deck: readonly DeckEntry[], rest?: Rest): ExampleSetup => fight("guards", ["G1", "G2"], deck, rest);
/** Four Maz Hatters: each breaks at 9, pushes 3 and 1 more for each other in the cage, and hits for 3. No more than two run in. */
const LAB = (deck: readonly DeckEntry[], rest?: Rest): ExampleSetup => fight("a2_lab", ["S1", "S2", "S3", "S4"], deck, rest);
/** Two Researchers: each breaks at 8 and pushes 3. */
const CHAIRS = (deck: readonly DeckEntry[]): ExampleSetup => fight("wheels", ["C1", "C2"], deck);
/** SCP-650, which breaks at 36 and pushes 10. */
const WALL = (deck: readonly DeckEntry[], rest?: Rest): ExampleSetup => fight("padded", ["Wall"], deck, rest);

const dares = (at: string, is: Json): MechCheck => ({ check: "observed", id: "dare", at, is });

// ---- a run --------------------------------------------------------------------------------------------------------------

/** The state a play's script leaves, by core's own steps: its actions alone, each check left to `plays`. */
function after({ setup, script }: Play): GameState {
  const label = (l: string): number => setup.deck.findIndex((d) => d.label === l) + 1;
  return script.reduce((s, x) => {
    if (!("act" in x)) return s;
    const a = x.act;
    if (a.do === "play") return take(s, (l) => l.t === "play" && l.card === label(a.card) && l.target === (a.target === null ? null : setup.enemies[a.target]));
    if (a.do === "endTurn" && "payload" in a) return take(s, (l) => l.t === "endTurn" && l.payload === a.payload);
    throw new Error(`test/questions/first.ts: no ${a.do} here`);
  }, buildExampleState(game, setup));
}
/** His Hype in a fight. */
const hypeOf = (s: GameState): number => cageOf(s).hype;
/** The choices a reward page has, in order. */
const offers = (s: GameState): readonly string[] => {
  if (s.screen.screen !== "reward") throw new Error(`no reward: ${s.screen.screen}`);
  return s.screen.queue.map((x) => x.choice);
};
/** The kinds of card the Shop would take out of this deck, each once. */
const takenOut = (s: GameState): readonly string[] => [...new Set(legalActions(game, s).flatMap((l) => (l.action.t === "removeCard" ? [s.run.deck[l.action.card]!.card as string] : [])))].sort();
const kinds = (...ks: KindKey[]): readonly string[] => ks.map((k) => kindId(k) as string).sort();

// ---- the page -----------------------------------------------------------------------------------------------------------

type Legal = { readonly key: string; readonly action: Action };
type Tab = {
  newRun(difficulty: Difficulty, on: { readonly seed: number }): void;
  closeIntro(): void;
  endCoached(): void;
  settleNow(): void;
  press(key: string): string | null;
  continueRun(): boolean;
  getSnapshot(): { readonly obs: unknown; readonly legal: readonly Legal[] };
};
type Page = {
  /** A fight's page, `held` a card picked up. */
  readonly draw: (state: GameState, held?: number) => string;
  /** What a click on a hand card does (client/fight.tsx). */
  readonly cardClick: (at: { readonly keyboard: boolean; readonly choosing: boolean; readonly plays: readonly { readonly target: number | null }[]; readonly picked: boolean }) => string;
  /** One browser, which opens the game as often as it is called; and the page it then shows. */
  readonly browser: () => () => Tab;
  readonly shown: (tab: Tab) => string;
};
type Client = { readonly id: string; readonly ns: string; readonly engine: never; readonly gestures: (l: Legal, obs: unknown) => { readonly kind: string; readonly at?: string; readonly via?: readonly string[] } };

const YARD = join(import.meta.dirname, "../../../..");
const from = (file: string): string => JSON.stringify(join(YARD, file));
const PAGE = "virtual:beast-first-page";
/** The shell's own page over the client, in one module graph with it, so the two share one React. */
const SOURCE = `
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Page } from ${from("packages/shell/src/app/App.tsx")};
import { StoreContext } from ${from("packages/shell/src/app/context.tsx")};
import { Store } from ${from("packages/shell/src/app/store.ts")};
import { boxFor } from ${from("packages/shell/src/layout/screens.ts")};
import { memoryStore } from ${from("packages/shell/src/session/save.ts")};
import { ManualClock, fakeReplayer } from ${from("packages/shell/test/fixture/replayer.ts")};
import client from ${from("games/beast/client/index.tsx")};
export { cardClick } from ${from("games/beast/client/fight.tsx")};
const tab = (storage) => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
};
export const shown = (store) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Page, { box: boxFor({ w: 1440, h: 900 }).box })));
export const browser = () => ((storage) => () => tab(storage))(memoryStore());
export const draw = (state, held) => {
  const store = tab(null);
  store.loadFixture(state);
  store.settleNow();
  if (held !== undefined) store.send({ kind: "local", msg: { t: "aim", card: held } });
  return shown(store);
};
`;
const plugin = {
  name: "beast-first-page",
  enforce: "pre" as const,
  resolveId: (id: string) => (id === PAGE ? `\0${PAGE}` : null),
  load: (id: string) => (id === `\0${PAGE}` ? SOURCE : null),
};
let loaded: Promise<{ readonly client: Client; readonly other: Page }> | undefined;
/** The client takes seconds to load, so every page is drawn through one load of it. */
const page = (): NonNullable<typeof loaded> => (loaded ??= loadClientWith<Page, Client & never>(readManifest("beast"), PAGE, undefined, [plugin]));
const draw = async (state: GameState, held?: number): Promise<string> => (await page()).other.draw(state, held);

/** The number an end of the turn says it takes of his health, as it stands under its button: with "+?" where part of it is hidden, null for none. */
function costUnder(markup: string, end: "press" | "hold"): string | null {
  const at = new RegExp(`data-costs="${end}"[^>]*>(.*?)HEALTH<`).exec(markup)?.[1];
  return at === undefined ? null : at.replace(/<[^>]*>|−|&nbsp;/g, "").trim();
}
/** The prices on the cage's tag, the one lit in brackets. */
const prices = (markup: string): string => [...markup.matchAll(/<span data-rung="\d"([^>]*)>\s*<span[^>]*>(\d+)</g)].map(([, attrs, n]) => (attrs!.includes("data-lit") ? `[${n}]` : n)).join(" ");
/** Whether a card of the hand is drawn as one he can't play now. */
const grey = (markup: string, uid: number): boolean => new RegExp(`data-unplayable="now"(?:(?!data-unplayable).)*?data-card-uid="${uid}"|data-card-uid="${uid}"(?:(?!data-card-uid).)*?data-unplayable="now"`).test(markup);
const holdShown = (markup: string): boolean => markup.includes('data-control="hold-door"');

// ---- fights more than one answer plays ----------------------------------------------------------------------------------

const S = (n: number): DeckEntry[] => many(n, "Surprise", "surprise");
const HELLOS = (n: number): DeckEntry[] => many(n, "Hello", "hello");
const DUCK = c("Duck", "duck");
const TWO_ON = (thing: string): readonly Step[] => [play("Surprise1", thing), play("Surprise2", thing)];
/** A moth 4 past what it breaks at, pushing 8. */
const SCARED = (rest?: Rest): Play => ({ setup: TENANT([...S(2), DUCK, c("Bars1", "put_up_bars"), c("Still", "hold_still")], rest), script: TWO_ON("Moth") });
/** 6 bars, and Duck's calm, which brings that moth to a push of 6. */
const HELD_IN: readonly Step[] = [play("Bars1"), play("Duck")];
/** One of the two Same Things in the cage, which steps out of any door. */
const ONE_TWIN: Play = { setup: fight("pair", ["T1", "T2"], [c("Bet", "bet_cant", true), DUCK, ...S(2), c("Bars1", "put_up_bars")]), script: [play("Bet", "T1")] };

export const PROOFS: Proofs = {
  // ---- the starting cards -------------------------------------------------------------------------------------------------
  "card-picked-up": {
    says: "fact",
    shows: "Put Up Bars and Duck, clicked: the click picks the card up and plays nothing, the room lights up as the place it goes to, and a second click on the card puts it back. Played there, the one puts up 6 bars and the other gives 5 Block. A click in the lit room is pressed in client/test/aim.test.tsx.",
    plays: [{ setup: TENANT([c("Bars", "put_up_bars"), DUCK, ...S(2), c("Hello1", "hello")]), script: [play("Bars"), now(bars(6)), play("Duck"), now(block(5))] }],
    run: async () => {
      const { cardClick } = (await page()).other;
      const state = buildExampleState(game, TENANT([c("Bars", "put_up_bars"), DUCK, ...S(2), c("Hello1", "hello")]));
      const rest = await draw(state);
      expect(rest).not.toContain("data-room-lit");
      for (const card of [1, 2]) {
        const plays = legalActions(game, state).flatMap((l) => (l.action.t === "play" && l.action.card === card ? [{ target: l.action.target }] : []));
        expect(plays).toEqual([{ target: null }]);
        const click = (picked: boolean): string => cardClick({ keyboard: false, choosing: false, plays, picked });
        expect([click(false), click(true)]).toEqual(["aim", "drop"]);
        expect(await draw(state, card)).toContain("data-room-lit");
      }
    },
  },
  "bars-better-calm": {
    says: "yes",
    shows: "Two Hello, Everybody! bring a moth to exactly its 8. No card has calmed it, and Put Up Bars+ puts up 9 bars. With a third Hello, Everybody! on it before, 2 extra push, it puts up 6.",
    plays: [
      { setup: TENANT([...HELLOS(3), DUCK, c("Bars", "put_up_bars", true)]), script: [play("Hello1"), play("Hello2"), now(...thing(0, { panic: 0, inCage: true })), play("Bars"), now(bars(9))] },
      { setup: TENANT([...HELLOS(3), DUCK, c("Bars", "put_up_bars", true)]), script: [play("Hello1"), play("Hello2"), play("Hello3"), now(...thing(0, { panic: 2, inCage: true })), play("Bars"), now(bars(6))] },
    ],
  },
  "surprise-number": {
    says: "fact",
    shows: "Surprise! on one Night Guard gives him 6 and the other 1. Its face says 6 and Loud 1.",
    plays: [{ setup: GUARDS([...S(2), DUCK, ...HELLOS(2)]), script: [play("Surprise1", "G1"), now(...thing(0, { fright: 6 }), ...thing(1, { fright: 1 }))] }],
    run: () => expect(cardTextAt({ game, combat: null }, game.content.cards[kindId("surprise")]!, 0)).toBe("Frighten a thing 6. Loud 1."),
  },
  "spare-still-loud": {
    says: "yes",
    shows: "Surprise!+ on a specimen that needs 2: 6 go on to one that needs 7, the most of the three, and run it in with the Loud, and the first has 1 extra push. On one that needs all 9 there is none. On a moth alone that needs 2 the spare is gone, 1 extra push, where a plain Surprise! leaves 4.",
    plays: [
      {
        setup: LAB([...S(2), DUCK, c("Better", "surprise", true), c("Hello1", "hello")]),
        script: [play("Surprise1", "S1"), play("Surprise2", "S3"), now(...[7, 2, 7, 2].flatMap((fright, n) => thing(n, { fright }))), play("Better", "S1"), now(...thing(0, { panic: 1, inCage: true }), ...thing(1, { fright: 2 + 6 + 1, panic: 0, inCage: true }), ...thing(2, { fright: 8 }), ...thing(3, { fright: 3 }))],
      },
      { setup: LAB([...S(2), DUCK, c("Better", "surprise", true), c("Hello1", "hello")]), script: [play("Better", "S1"), now(...thing(0, { fright: 9, panic: 0, inCage: true }), ...thing(1, { fright: 1 }))] },
      { setup: TENANT([...S(2), DUCK, c("Better", "surprise", true), c("Hello1", "hello")]), script: [play("Surprise1", "Moth"), play("Better", "Moth"), now(...thing(0, { fright: 9, panic: 1, push: 5 }))] },
      { setup: TENANT([...S(2), DUCK, c("Better", "surprise", true), c("Hello1", "hello")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(...thing(0, { fright: 12, panic: 4, push: 8 }))] },
    ],
  },
  "duck-half": {
    says: "no",
    shows: "A moth pushes 8, 4 of its own and 4 extra. Duck leaves it at 6. One that broke at exactly its number pushes 4 before Duck and after.",
    plays: [
      { ...SCARED(), script: [...TWO_ON("Moth"), now(...thing(0, { panic: 4, push: 8 })), play("Duck"), now(...thing(0, { panic: 2, push: 6 }))] },
      { setup: TENANT([...HELLOS(2), DUCK, ...S(2)]), script: [play("Hello1"), play("Hello2"), now(...thing(0, { panic: 0, push: 4, inCage: true })), play("Duck"), now(...thing(0, { panic: 0, push: 4 }))] },
    ],
  },
  // ---- cards found early --------------------------------------------------------------------------------------------------
  "double-take-loud": {
    says: "fact",
    shows: "SCP-096 at 7 Fright: Double Take leaves it at 15, and gives a Night Guard its Loud 1.",
    plays: [{ setup: fight("room_096", ["Big", "G1", "G2"], [...S(2), DUCK, c("Take", "double_take"), c("Hello1", "hello")]), script: [play("Surprise1", "Big"), play("Surprise2", "G1"), now(...thing(0, { fright: 7 }), ...thing(2, { fright: 2 })), play("Take", "Big"), now(...thing(0, { fright: 14 + 1 }), ...thing(2, { fright: 3 }))] }],
  },
  "loud-points": {
    says: "fact",
    shows: "After one card, Hype Man with its Loud 3, Echo frightens 3 and 9 more. After Surprise!, one card of Loud 1, Echo frightens 3 and 3 more, and after Duck, which is quiet, its 3.",
    plays: [
      { setup: WALL([c("Man", "hype_man"), c("Echo", "air_horn"), DUCK, ...S(2)]), script: [play("Man"), now(...thing(0, { fright: 3 }), seen("noise", 3)), play("Echo"), now(...thing(0, { fright: 3 + 3 + 3 * 3 }))] },
      { setup: WALL([DUCK, ...many(2, "Echo", "air_horn"), ...S(2)]), script: [play("Duck"), play("Echo1"), now(...thing(0, { fright: 3 }))] },
      { setup: WALL([DUCK, ...many(2, "Echo", "air_horn"), ...S(2)]), script: [play("Surprise1", "Wall"), now(...thing(0, { fright: 6 })), play("Echo1"), now(...thing(0, { fright: 6 + 3 + 3 }))] },
    ],
  },
  "buffering-stays": {
    says: "no",
    shows: "The Shop on Hard takes out any kind of card he has two of, and never Buffering. Buffering can't be played. Bargain Bin uses it up, and with the fight won it is in the deck.",
    plays: [
      {
        setup: TENANT([{ label: "Stuck", card: game.content.hardJunk, upgraded: false }, c("Bin", "bargain_bin"), DUCK, c("Bars", "put_up_bars"), c("Hello1", "hello")]),
        script: [now(canPlay("Stuck", null, false)), play("Bin", "Moth"), choose("Stuck"), now(pile("exhausted", "Stuck"), ...thing(0, { inCage: true })), play("Bars"), end(), now(WON, { check: "inDeck", card: "Stuck", is: true })],
      },
    ],
    run: () => {
      const shop = onto("shop", (run) => void (run.gold = 99), 7, "hard");
      expect(Object.values(shop.run.deck).filter((x) => x.card === game.content.hardJunk)).toHaveLength(1);
      expect(takenOut(shop)).toEqual(kinds("duck", "put_up_bars", "surprise"));
    },
  },
  // ---- the hand and the page ----------------------------------------------------------------------------------------------
  "hand-left": {
    says: "no",
    shows: "Of five cards Echo, which stays until played, is in the hand beside the five drawn next, and the four others lie in the discard pile. With no draw pile left that pile is shuffled, and the four are in the hand again.",
    plays: [
      { setup: TENANT([c("Echo", "air_horn"), ...S(3), DUCK, ...many(5, "Next", "wait_for_it")]), script: [end(), now(hand("Echo", "Next1", "Next2", "Next3", "Next4", "Next5"), pile("discard", "Surprise1", "Surprise2", "Surprise3", "Duck"))] },
      { setup: TENANT([c("Echo", "air_horn"), ...S(3), DUCK], { shuffles: [["Echo", "Surprise1", "Surprise2", "Surprise3", "Duck"], ["Duck", "Surprise1", "Surprise2", "Surprise3"]] }), script: [end(), now(hand("Echo", "Duck", "Surprise1", "Surprise2", "Surprise3"), pile("discard"))] },
    ],
  },
  "end-turn-number": {
    says: "yes",
    shows: "One specimen in the cage pushing 6 on 5 bars, three loose, 5 Block. The four would hit for 13: the bars take 4 and the Block 5, the page says 4 under End Turn, and 4 go. Held, the bar short costs 2, the three hit for 9 on 5 Block, the page says 6 under Hold Door, and 6 go.",
    run: async () => {
      const short: Play = { setup: LAB([DUCK, ...S(2), c("Five", "measure"), c("Hello1", "hello")]), script: [play("Duck"), ...TWO_ON("S1"), play("Five")] };
      const state = after(short);
      const markup = await draw(state);
      expect([costUnder(markup, "press"), costUnder(markup, "hold")]).toEqual(["4", "6"]);
      for (const [payload, costs] of [["press", 4], ["hold", 6]] as const) expect(state.run.hp - take(state, (a) => a.t === "endTurn" && a.payload === payload).run.hp).toBe(costs);
      expect(13 - 4 - 5).toBe(4);
      expect(2 + 9 - 5).toBe(6);
    },
  },
  "run-saved": {
    says: "yes",
    shows: "A run left two cards into its first fight, and the game opened again in the same browser: CONTINUE stands on the title, and it goes back to the same hand, the same Fright and the same health. A browser with no run has no such button.",
    run: async () => {
      const { browser, shown } = (await page()).other;
      const open = browser();
      const first = open();
      expect(shown(first)).not.toContain('data-control="continue"');
      first.newRun("regular", { seed: 1 });
      first.closeIntro();
      first.endCoached();
      const fight = (t: Tab) => (t.getSnapshot().obs as { readonly screen: { readonly view: string; readonly turn: number; readonly hand: readonly unknown[] } }).screen;
      for (let i = 0; i < 2; i++) {
        first.settleNow();
        const card = first.getSnapshot().legal.find((l) => l.action.t === "play")!;
        expect(first.press(card.key)).toBeNull();
      }
      first.settleNow();
      expect([fight(first).view, fight(first).turn]).toEqual(["encounter", 1]);
      const again = open();
      expect(shown(again)).toMatch(/data-control="continue"(?:(?!<\/button>)[\s\S])*?>Continue</);
      expect(again.continueRun()).toBe(true);
      expect(again.getSnapshot().obs).toEqual(first.getSnapshot().obs);
    },
  },
  // ---- the cage and its door ----------------------------------------------------------------------------------------------
  "aim-caged": {
    says: "fact",
    shows: "With one specimen in the cage Surprise! goes to the three loose ones and not to it. With all three moths in, it goes to none and the page draws it grey. Hello, Everybody!, with its Loud 2, puts 2 more on each of them.",
    plays: [
      { setup: LAB([...S(3), DUCK, c("Hello1", "hello")]), script: [now(canPlay("Surprise3", "S1", true)), ...TWO_ON("S1"), now(...thing(0, { inCage: true }), canPlay("Surprise3", "S1", false), canPlay("Surprise3", "S2", true))] },
      { setup: fight("moths", ["M1", "M2", "M3"], [...S(3), DUCK, c("Hello1", "hello")]), script: [...TWO_ON("M1"), now(...[12, 2, 2].flatMap((fright, n) => thing(n, { fright, inCage: true })), { check: "canPlay", card: "Surprise3", is: false }), play("Hello1"), now(...[14, 4, 4].flatMap((fright, n) => thing(n, { fright })))] },
    ],
    run: async () => {
      const setup = fight("moths", ["M1", "M2", "M3"], [...S(3), DUCK, c("Hello1", "hello")]);
      expect(grey(await draw(buildExampleState(game, setup)), 3)).toBe(false);
      expect(grey(await draw(after({ setup, script: TWO_ON("M1") })), 3)).toBe(true);
    },
  },
  "cage-by-turn-end": {
    says: "no",
    shows: "A moth pushing 8 on 6 bars as the turn ends is out of the cage, at 4. Held, it is shut in; and with Duck's calm the 6 bars hold it, and it is shut in at no price.",
    plays: [
      { ...SCARED(), script: [...TWO_ON("Moth"), play("Bars1"), now(...thing(0, { inCage: true }), push(8), bars(6)), end(), now({ check: "turn", is: 2 }, ...thing(0, { inCage: false, fright: 4 }), cells(0))] },
      { ...SCARED(), script: [...TWO_ON("Moth"), play("Bars1"), end("hold"), now(WON)] },
      { ...SCARED(), script: [...TWO_ON("Moth"), ...HELD_IN, now(push(6), bars(6)), end(), now(WON, hp(HP))] },
    ],
  },
  "hold-missing": {
    says: "fact",
    shows: "Nothing in the cage: no Hold Door. A moth pushing 8 on no bars: Hold Door, for 16. With 17 health it is there, and with 16 it is not, though the bars are short. With the bars that hold the moth it is gone. With one of the two Same Things in the cage, which steps out of a door he holds, it is gone though the bars are short.",
    plays: [
      { ...SCARED(), script: [now(canHold(false)), ...TWO_ON("Moth"), now(seen("door.hold", 16), canHold(true)), ...HELD_IN, now(seen("door.short", 0), canHold(false))] },
      { ...SCARED({ hp: 17 }), script: [...TWO_ON("Moth"), now(canHold(true))] },
      { ...SCARED({ hp: 16 }), script: [...TWO_ON("Moth"), now(seen("door.short", 8), canHold(false))] },
      { ...ONE_TWIN, script: [...ONE_TWIN.script, now(...thing(0, { inCage: true }), ...thing(1, { inCage: false }), seen("door.short", 12), canHold(false))] },
    ],
    run: async () => {
      const at = async (p: Play): Promise<boolean> => holdShown(await draw(after(p)));
      expect([await at({ ...SCARED(), script: [] }), await at(SCARED()), await at({ ...SCARED(), script: [...TWO_ON("Moth"), ...HELD_IN] }), await at(SCARED({ hp: 16 })), await at(ONE_TWIN)]).toEqual([false, true, false, false, false]);
    },
  },
  "cage-prices": {
    says: "fact",
    shows: "The tag on the cage of four specimens reads 1 4 9 16, none lit, and with two of them in the cage the 4 is lit. Two chairs shut in together pay 4 as the fight is won, and a cell shut before that has paid nothing yet.",
    plays: [
      { setup: CHAIRS([...HELLOS(2), DUCK, c("Bars", "put_up_bars"), ...S(1)]), script: [play("Hello1"), play("Hello2"), play("Bars"), now(seen("pays.at", 2), gold(0)), end(), now(WON, gold(4))] },
      { setup: LAB([...S(2), DUCK, c("Bars", "put_up_bars"), c("Hello1", "hello")]), script: [...TWO_ON("S1"), play("Bars"), end(), now(cells(1), seen("pays.shut", [1]), gold(0))] },
    ],
    run: async () => {
      const setup = LAB([c("Bet", "bet_i_can"), DUCK, c("Bars", "put_up_bars"), ...S(2)]);
      expect(prices(await draw(buildExampleState(game, setup)))).toBe("1 4 9 16");
      expect(prices(await draw(after({ setup, script: [play("Bet")] })))).toBe("1 [4] 9 16");
    },
  },
  // ---- the rooms one hand long --------------------------------------------------------------------------------------------
  "one-hand-no-card": {
    says: "fact",
    shows: "Every room one hand long of the pack is over as its first turn ends, and its reward page has no card to choose. Feeding Time with the bear shut in pays its first sign, 10 prize money, and no card. The tenant's room, an Unknown room that is a fight, has the choice.",
    run: () => {
      const rooms = Object.values(game.content.cases).filter((x) => oneHandOf(game, x.id) !== null);
      expect(rooms.length).toBeGreaterThan(5);
      const deck = [DUCK, ...S(4)];
      for (const room of rooms) {
        const s = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" }));
        s.run.act = room.act;
        startEncounter({ game, state: s, log: createLog(false) }, { caseId: room.id, soured: false, street: null });
        const over = take(s, (a) => a.t === "endTurn" && a.payload === "press");
        expect([room.name, over.screen.screen === "encounter", over.screen.screen === "reward" && offers(over).includes("card")]).toEqual([room.name, false, false]);
      }
      const fed = after({ setup: fight("feeding", ["Bear", "Moth", "Shoes", "Guard"], deck), script: [play("Surprise1", "Bear"), play("Surprise2", "Bear"), end()] });
      expect([fed.run.gold, offers(fed).includes("card")]).toEqual([10, false]);
      const won = after({ setup: TENANT([...HELLOS(2), DUCK, c("Bars", "put_up_bars"), ...S(1)]), script: [play("Hello1"), play("Hello2"), play("Bars"), end()] });
      expect(offers(won)).toContain("card");
    },
  },
  "one-hand-noise": {
    says: "yes",
    shows: "Go Viral's Loud 4, twice, in Feeding Time: the bear and the moth have run in, the shoes and the guard have 8 and are asleep, nobody hits, and the two pay their signs. Surprise! on the shoes wakes them alone, and they hit for 6 as the turn ends.",
    plays: [
      {
        setup: fight("feeding", ["Bear", "Moth", "Shoes", "Guard"], [...many(2, "Viral", "go_viral"), DUCK, ...S(2)]),
        script: [now(seen("oneHand.asleep", [1, 2, 3, 4])), play("Viral1"), play("Viral2"), now(...[true, true, false, false].flatMap((inCage, n) => thing(n, { fright: 8, inCage })), seen("oneHand.asleep", [3, 4])), end(), now(WON, hp(HP), gold(10))],
      },
      { setup: fight("feeding", ["Bear", "Moth", "Shoes", "Guard"], [...many(2, "Viral", "go_viral"), DUCK, ...S(2)]), script: [play("Surprise1", "Shoes"), now(seen("oneHand.asleep", [1, 2, 4])), end(), now(WON, hp(HP - 6))] },
    ],
  },
  "lift-extra-push": {
    says: "yes",
    shows: "SCP-3168 in the Service Lift, brought in with no extra push, pushes 3, for the first sign's 10. It and SCP-3198 push 5 between them and the second sign asks for 7: with 4 extra push they push 9, and it pays. With enough noise for all three signs and too few bars the cage bursts, and it pays nothing.",
    plays: [
      { setup: fight("lift", ["House", "Squad", "Gorilla"], [c("Bump", "bump"), ...S(2), DUCK, c("Scream", "lights_out")]), script: [play("Bump"), now(...thing(0, { panic: 0, inCage: true }), push(3), seen("oneHand.rungs.0.now", "held"), seen("oneHand.rungs.1.push", 7)), end(), now(WON, gold(10))] },
      { setup: fight("lift", ["House", "Squad", "Gorilla"], [c("Bump", "bump"), ...S(1), c("Bars", "put_up_bars"), DUCK, c("Scream", "lights_out")]), script: [play("Bump"), play("Surprise1", "Squad"), play("Bars"), now(...thing(0, { panic: 1, push: 4 }), ...thing(1, { panic: 3, push: 5 }), push(9), seen("oneHand.rungs.1.now", "held")), end(), now(WON, gold(10))] },
      { setup: fight("lift", ["House", "Squad", "Gorilla"], [c("Bump", "bump"), ...S(2), DUCK, c("Scream", "lights_out")]), script: [play("Bump"), play("Scream"), now(push(12), seen("oneHand.rungs.2.push", 11), seen("door.press", "burst")), end(), now(WON, gold(0))] },
    ],
  },
  // ---- the first things ---------------------------------------------------------------------------------------------------
  "hidden-hits": {
    says: "yes",
    shows: "On turn one in the Radio Room the Fox Captain shows 8 and SCP-7566 hides. The page says 8+? under End Turn, and 13 go: its 5 too. With Under the Bed aimed at it first, the page says 13.",
    run: async () => {
      const setup = fight("a3_radio", ["Captain", "Door"], [c("Bed", "under_bed"), ...many(9, "Next", "wait_for_it")], { act: 3 });
      const one = after({ setup, script: [] });
      const intents = observe(game, one).screen;
      expect(intents.view === "encounter" ? intents.enemies.map((e) => e.intent !== null) : []).toEqual([true, false]);
      expect(costUnder(await draw(one), "press")).toBe("8+?");
      expect(one.run.hp - take(one, (a) => a.t === "endTurn").run.hp).toBe(13);
      expect(costUnder(await draw(after({ setup, script: [play("Bed", "Door")] })), "press")).toBe("13");
    },
  },
  // ---- the words ----------------------------------------------------------------------------------------------------------
  "guard-shuts": {
    says: "fact",
    shows: "A Researcher runs in while Site Security is loose. On 6 bars he is in a cell before the turn is over. On none he is out again at 4 of his 8, no health is gone, and no cell stands. In White Coats, with no guard, the same two cards leave him in the cage.",
    plays: [
      { setup: fight("chairs", ["C1", "C2", "Guard"], [c("Bars", "put_up_bars"), ...S(2), DUCK, c("Hello1", "hello")]), script: [play("Bars"), ...TWO_ON("C1"), now({ check: "turn", is: 1 }, board("C2", "Guard"), cells(1), bars(0))] },
      { setup: fight("chairs", ["C1", "C2", "Guard"], [c("Bars", "put_up_bars"), ...S(2), DUCK, c("Hello1", "hello")]), script: [...TWO_ON("C1"), now({ check: "turn", is: 1 }, board("C1", "C2", "Guard"), cells(0), hp(HP), ...thing(0, { fright: 4, inCage: false }))] },
      { setup: CHAIRS([c("Bars", "put_up_bars"), ...S(2), DUCK, c("Hello1", "hello")]), script: [play("Bars"), ...TWO_ON("C1"), now(cells(0), bars(6), ...thing(0, { inCage: true }))] },
    ],
  },
  "guard-himself": {
    says: "no",
    shows: "The first guard runs in, and the second shuts the door on him; then the second runs in with no bars up and is in the cage, and the bars go up after him and hold. With no bars up for the first, the second lets him walk out. Both in with one card, nobody shuts it.",
    plays: [
      {
        setup: GUARDS([c("Bars", "put_up_bars"), ...many(2, "Jump", "jump_scare"), DUCK, c("Still", "hold_still")]),
        script: [play("Bars"), play("Jump1", "G1"), now(board("G2"), cells(1), bars(0)), play("Jump2", "G2"), now(...thing(0, { inCage: true }), cells(1), bars(0)), play("Still"), now(seen("door.short", 0)), end(), now(WON)],
      },
      { setup: GUARDS([c("Bars", "put_up_bars"), ...many(2, "Jump", "jump_scare"), DUCK, c("Still", "hold_still")]), script: [play("Jump1", "G1"), now(board("G1", "G2"), cells(0), ...thing(0, { fright: 7, inCage: false }))] },
      { setup: GUARDS([...many(2, "Bet", "bet_i_can"), DUCK, c("Bars", "put_up_bars"), c("Still", "hold_still")]), script: [play("Bet1"), play("Bet2"), now(cells(0), ...thing(0, { inCage: true }), ...thing(1, { inCage: true }))] },
    ],
  },
  "guard-dare": {
    says: "yes",
    shows: "Last to Leave bets on two, and its bars are up as one guard runs in: the other shuts the door on that one, and the turn's end loses the dare, 7 health. Bet You Can't, with no bars up: the guard walks out, and on turn two the dare is open and no health is gone.",
    plays: [
      { setup: GUARDS([c("Dare", "last_to_leave"), c("Jump", "jump_scare"), DUCK, ...S(2)]), script: [play("Dare"), play("Jump", "G1"), now(cells(1)), end(), now({ check: "turn", is: 2 }, hp(HP - 7), dares("open", []))] },
      { setup: GUARDS([c("Bet", "bet_cant"), DUCK, ...S(3)]), script: [play("Bet", "G1"), now(cells(0), ...thing(0, { inCage: false })), end(), now({ check: "turn", is: 2 }, hp(HP), dares("open.0.bet", 2))] },
    ],
  },
  "chair-breaks-next": {
    says: "yes",
    shows: "Bet You Can't's 14 on the front Researcher breaks him with 6 to spare, and those and the Loud break the one behind. On the one behind it breaks the front one the same way. With both in the cage a Hello, Everybody! leaves no extra push on either.",
    plays: [
      ...["C1", "C2"].map((on): Play => ({ setup: CHAIRS([c("Bet", "bet_cant"), DUCK, ...S(2), c("Hello1", "hello")]), script: [play("Bet", on), now(...[0, 1].flatMap((n) => thing(n, { fright: 8, panic: 0, inCage: true }))), play("Hello1"), now(...[0, 1].flatMap((n) => thing(n, { fright: 8, panic: 0 })), push(6))] })),
      // Surprise! has too little to spare for that: the one behind takes 3 and the Loud, and stays out.
      { setup: CHAIRS([...S(2), DUCK, c("Bars", "put_up_bars"), c("Hello1", "hello")]), script: [...TWO_ON("C1"), now(...thing(0, { panic: 0, inCage: true }), ...thing(1, { fright: 1 + 3 + 1 + 1, inCage: false }))] },
    ],
  },
  "hype-spent": {
    says: "fact",
    shows: "With 4 Hype, Worth the Hype leaves the 4, and so does Crowd Barrier as it is played: with the door held 3 bars short at 6 Hype it leaves 3. Cool Down and Premiere Night each leave none. With Confetti Cannon each of the two leaves 2. The Big Reveal leaves the 4 until a card is taken, and then 1. No other card says it spends Hype, and each of them, played at 4 Hype, leaves 4 or more.",
    plays: [...(
      [
        ["unboxing", "Big", 4],
        ["crowd_barrier", null, 4],
        ["cool_down", null, 0],
        ["premiere", "Big", 0],
        ["big_reveal", null, 4],
        ["cool_down", null, 2, ["confetti"]],
        ["premiere", "Big", 2, ["confetti"]],
      ] as readonly (readonly [KindKey, string | null, number, (readonly TrophyKey[])?])[]
    ).map(([card, on, left, relics = []]) => ({ setup: fight("a2_rot", ["Big"], [c("Man", "hype_man"), c("Card", card), DUCK, ...S(3)], { relics }), script: [play("Man"), now(hype(4)), play("Card", on), now(hype(left))] })),
      { setup: CHAIRS([c("Man", "hype_man"), c("Barrier", "crowd_barrier"), DUCK, ...S(2)]), script: [play("Man"), play("Surprise1", "C1"), play("Barrier"), now(hype(6), push(3), bars(0)), end("hold"), now(cells(1), hype(3))] },
    ],
    run: () => {
      const spend = Object.values(game.content.cards).filter((x) => /spend/i.test(cardTextAt({ game, combat: null }, x, 0)));
      expect(spend.map((x) => x.name).sort()).toEqual([...saying(...SPENDS), game.content.cards[kindId("big_reveal")]!.name].sort());
      const others = Object.values(game.content.cards).filter((x) => x.type !== "junk" && !spend.includes(x));
      const left = others.flatMap((x) => {
        const setup = fight("a2_rot", ["Big"], [c("Man", "hype_man"), { label: "Card", card: x.id, upgraded: false }, DUCK, ...S(2)]);
        const at4 = after({ setup, script: [play("Man")] });
        const l = legalActions(game, at4).find(({ action: a }) => a.t === "play" && a.card === 2);
        if (l === undefined) return [];
        const then = take(at4, (a) => a.t === "play" && a.card === 2);
        // You Won a House! sends the one thing here away, and the fight is won.
        return then.screen.screen === "encounter" ? [{ name: x.name, hype: hypeOf(then) }] : [];
      });
      expect(left.length).toBeGreaterThan(others.length - 13);
      expect(left.filter((x) => x.hype < 4)).toEqual([]);
    },
  },
  "hype-flame": {
    says: "fact",
    shows: "After Trending he has 2 Hype, and the page draws the flame, the glyph it has for Hype, with a 2 beside it. After Hype Man too it is 8.",
    run: async () => {
      const setup = GUARDS([c("Up", "turn_it_up"), c("Man", "hype_man"), DUCK, c("Box", "unboxing"), c("Bars", "put_up_bars")]);
      const flame = (markup: string): string | undefined => /data-thing="t:hype"[\s\S]*?data-glyph="hype"[\s\S]*?data-value-of="hype"[^>]*>(\d+)</.exec(markup)?.[1];
      for (const [script, n] of [[[play("Up")], 2], [[play("Up"), play("Man")], 8]] as const) {
        const s = after({ setup, script });
        expect(hypeOf(s)).toBe(n);
        expect(flame(await draw(s))).toBe(String(n));
      }
    },
  },
  "dare-can-kill": {
    says: "yes",
    shows: "Last to Leave's dare on two lost by a door on one: at 5 health the run is over as the next turn starts, and at 8 it goes on with 1. Lost by the door that wins the fight, its 7 are owed, and at 5 health the next fight's start ends the run.",
    plays: [
      ...([[5, LOST], [8, hp(1)]] as const).map(([health, then]) => ({ setup: GUARDS([c("Dare", "last_to_leave"), c("Jump", "jump_scare"), DUCK, ...S(2)], { hp: health }), script: [play("Dare"), play("Jump", "G1"), now(cells(1), hp(health)), end(), now(then)] })),
      { setup: TENANT([c("Dare", "last_to_leave"), ...HELLOS(2), DUCK, ...S(1)], { hp: 5 }), script: [play("Dare"), play("Hello1"), play("Hello2"), end(), now(WON, { check: "carried", id: "dare", at: "owed", is: [7] })] },
      { setup: TENANT([DUCK, ...S(4)], { hp: 5, mech: { dare: { owed: [7] } } }), script: [now(LOST)] },
      { setup: TENANT([DUCK, ...S(4)], { hp: 8, mech: { dare: { owed: [7] } } }), script: [now({ check: "turn", is: 1 }, hp(1))] },
    ],
  },
  // ---- between the fights -------------------------------------------------------------------------------------------------
  "tray-press-twice": {
    says: "fact",
    shows: "Every tray is bought by the button that pays, and the press before it is on the tray itself, which only takes it up; the button that ends his stay takes one press. Bought, its trophy and its card are both his.",
    run: async () => {
      const { client } = await page();
      const shop = onto("shop", (run) => void (run.gold = 200));
      const obs = observe(game, shop);
      const trays = legalActions(game, shop).filter((l) => l.action.t === "buyRelic");
      expect(trays.length).toBeGreaterThan(1);
      for (const l of trays) {
        const how = client.gestures({ key: l.key, action: l.action }, obs);
        expect([how.kind, how.at, how.via]).toEqual(["click", sel.action(l.key), [sel.goods(l.key)]]);
      }
      const leave = legalActions(game, shop).find((l) => l.action.t === "leaveFence")!;
      const go = client.gestures({ key: leave.key, action: leave.action }, obs);
      expect([go.kind, go.via]).toEqual(["click", undefined]);
      const bought = take(shop, (a) => a.t === "buyRelic");
      expect([bought.run.relics.length - shop.run.relics.length, Object.keys(bought.run.deck).length - Object.keys(shop.run.deck).length]).toEqual([1, 1]);
    },
  },
  "better-once": {
    says: "no",
    shows: "At a Rest stop Read lists every card of the deck once, and a card made better there is on the list no more. No card has a face past its plus.",
    run: () => {
      let s = take(onto("rest"), (a) => a.t === "offDuty" && a.what === "study");
      const listed = (x: GameState): number[] => legalActions(game, x).flatMap((l) => (l.action.t === "upgrade" ? [l.action.card as number] : []));
      expect(listed(s)).toHaveLength(Object.keys(s.run.deck).length);
      const first = listed(s)[0]!;
      s = take(s, (a) => a.t === "upgrade" && a.card === first);
      expect([s.run.deck[first as never]!.tier, listed(s).includes(first), listed(s).length]).toEqual([1, false, Object.keys(s.run.deck).length - 1]);
      expect(topTier(game)).toBe(1);
    },
  },
  "footage-any-number": {
    says: "no",
    shows: "Under Found Footage each of three moths starts with 5 Chills and pushes 6, not its 4. One with 9 pushes 6 too. Once Lights Flicker has turned the Chills into Fright, each pushes its 4 and its extra push alone. Without the trophy a moth with 4 Chills pushes 4.",
    plays: [
      {
        setup: fight("moths", ["M1", "M2", "M3"], [DUCK, c("Bed", "under_bed"), c("Flicker", "flicker"), ...S(2)], { relics: ["found_footage"] }),
        script: [now(...[0, 1, 2].flatMap((n) => [...thing(n, { push: 6 }), seen(`things.${n}.family.0.n`, 5)])), play("Duck"), play("Bed", "M1"), now(seen("things.0.family.0.n", 9), ...[0, 1, 2].flatMap((n) => thing(n, { push: 6 }))), play("Flicker"), now(...thing(0, { panic: 27, push: 4 + 27 }), ...thing(1, { panic: 13, push: 4 + 13 }))],
      },
      { setup: fight("moths", ["M1", "M2", "M3"], [DUCK, c("Bed", "under_bed"), c("Flicker", "flicker"), ...S(2)]), script: [play("Duck"), play("Bed", "M1"), now(seen("things.0.family.0.n", 4), ...thing(0, { push: 4 }))] },
    ],
  },
  "lamp-once": {
    says: "no",
    shows: "Under The Seeker's Lamp the Thing in the Wall pushes 10 until a card is aimed at it, and 12 after one, two and three. Each of the three frightens it 9, and Hello, Everybody!, aimed at nobody, its 4.",
    plays: [
      {
        setup: WALL([c("Hello1", "hello"), ...S(3), DUCK], { relics: ["seekers_lamp"] }),
        script: [play("Hello1"), now(...thing(0, { fright: 4, push: 10 })), ...[1, 2, 3].flatMap((n) => [play(`Surprise${n}`, "Wall"), now(...thing(0, { fright: 4 + 9 * n, push: 12 }))])],
      },
      { setup: WALL([c("Hello1", "hello"), ...S(3), DUCK]), script: [play("Hello1"), play("Surprise1", "Wall"), now(...thing(0, { fright: 4 + 6, push: 10 }))] },
    ],
  },
};
