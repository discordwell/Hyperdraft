// The lesson (packages/shell/src/game.ts `Coached`; the coordinator, 2026-12-23): six steps on the fight page, before a first
// run's first room. One small fight of two turns, dealt the same five starter cards each turn. In the first he is told
// each thing as it matters; in the second he is told what to do and not how: Hello, Everybody! alone runs both in, and
// his two Put Up Bars hold them, where a Surprise! before it makes them push more than his bars. Three Little Bears,
// since every other thing of the first rooms has a rule that would need a word of its own, and theirs does nothing among
// bears (mechanics/cage/foes/bear.ts).

import type { CardId, CardUid, CaseDef, Game } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encounterKey, newRun, rngKeys, seed, startEncounter } from "../../../packages/core/src/index.ts";
import type { Coached, TutorialSeen } from "../../../packages/shell/src/game.ts";
import { actOneThingId } from "../content/act1/things.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { engine } from "./engine.tsx";
import { lessonEnd } from "./lesson-end.tsx";
import type { BeastObs, BeastState, Model, Shape } from "./shape.tsx";
import { CONTROL, TAKES_THING } from "./shape.tsx";
import { cageOf, encounterOf, loudNumber, pageObs, presentedHand } from "./table.tsx";

type Seen = TutorialSeen<Shape>;

/** A step's words by the input in use: a finger taps, a mouse clicks, the keys pick. */
const by = (s: Seen, words: { readonly touch: string; readonly mouse: string; readonly keys: string }): string => words[s.input];

const CAGE = "[data-open-cage]", END_TURN = `[data-control="${CONTROL.endTurn}"]`;
/** A card that can be played on a thing now, never merely the first in the hand, which may be one that takes no thing. */
export const AIMED_CARD = `[${TAKES_THING}] [data-card-zone="hand"], [data-card-zone="hand"][${TAKES_THING}]`;

/** The first card of his hand that puts up bars as it is played now, by the plays' own previews; null for none. */
function barsCard(m: Model): number | null {
  const [turn, bars] = [pageObs(m)?.turn, cageOf(pageObs(m))?.bars ?? 0];
  const puts = (uid: number): boolean => m.legal.some((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid && (turn?.previews[l.key]?.bars ?? 0) > bars);
  return presentedHand(m)?.hand.find((h) => puts(h.uid))?.uid ?? null;
}

/** What the lesson points at as it says what the cage pushes: END TURN once the bars hold; until then a card that puts some up, and the cage with none in the hand. */
export function doorAt(m: Model): string {
  if ((cageOf(pageObs(m))?.door.short ?? 0) <= 0) return END_TURN;
  const card = barsCard(m);
  return card === null ? CAGE : `[data-card-zone="hand"][data-card-uid="${card}"]`;
}

/** Both turns' cards. */
const HAND: readonly KindKey[] = ["surprise", "surprise", "hello", "put_up_bars", "put_up_bars"];
const BEARS = 3;
/** Three come in and he is dealt his cards in no more time than a run's first thing and his cards take (as asked, 2026-12-25). */
const COMES = 1.3;

/** The first turn, and how it is come to: the bears come into the first room, and the first five cards are dealt him. */
function opening() {
  const room = game.content.cases[pieceCaseId({ key: "catcher" })]!;
  const bear = { enemy: actOneThingId("bear"), cast: null, ownStep: null };
  const bears: CaseDef = { ...room, enemies: Array.from({ length: BEARS }, () => bear), waves: [] };
  const played: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [room.id]: bears } } };
  const deck = [...HAND, ...HAND];
  // A deck's cards are numbered from 1 as they are listed, and its first shuffle leaves them so.
  const forced = { [rngKeys.shuffle(encounterKey(room.id, null), 1)]: { forced: "order", uids: deck.map((_, i) => (i + 1) as CardUid) } } as const;
  const state = newRun(played, { seed: seed(1), difficulty: "regular", profile: engine.profiles.fresh, forced, deck: deck.map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  state.screen = { screen: "board" };
  const before = cloneState(state, played), log = createLog(true);
  startEncounter({ game: played, state, log }, { caseId: room.id, soured: false, street: null });
  return { state, before, log: log.take(), rate: COMES };
}
export const firstTurn = (): BeastState => opening().state;

const isKind = (c: { readonly card: unknown }, k: KindKey): boolean => c.card === kindId(k);

/** The second turn as the first leaves it when it is played as its sentences say, for one who came out of it with anything else. */
export function secondTurn(): BeastState {
  let s = firstTurn();
  const front = encounterOf(engine.observe(s))!.enemies[0]!.uid;
  for (const k of [...HAND, null]) {
    const o = engine.observe(s);
    const card = k === null ? null : encounterOf(o)!.hand.find((h) => isKind(h, k))!.uid;
    const l = engine.legal(o).find(({ key, action: a }) => (card === null ? key === "endTurn:press" : a.t === "play" && a.card === card && (a.target === null || a.target === front)));
    if (l === undefined) throw new Error("the lesson's first turn no longer plays");
    const next = engine.step(s, l.key);
    if (!next.ok) throw new Error(next.reason);
    s = next.state;
  }
  return s;
}

const things = (o: BeastObs | null) => cageOf(o)?.things ?? [];
const cells = (o: BeastObs | null): number => cageOf(o)?.cells ?? 0;
const caged = (o: BeastObs | null): number => cageOf(o)?.door.heads ?? 0;
/** The turn has ended, or the fight, with the step not done. */
const turned = (s: Seen, from: BeastObs): boolean => encounterOf(s.obs)?.turn !== encounterOf(from)?.turn;

/** A Loud card is out this turn: one louder than a scare, whose noise the sentence has not spoken of yet. */
const shouted = (s: Seen): boolean => (presentedHand(s.model)?.out ?? []).some((c) => (loudNumber(s.obs, c) ?? 0) > 1);

/** The card of a kind in his hand, else what `or` names. */
const cardOf = (s: Seen, k: KindKey, or: string): string => {
  const c = encounterOf(s.obs)?.hand.find((h) => isKind(h, k));
  return c === undefined ? or : `[data-card-zone="hand"][data-card-uid="${c.uid}"]`;
};

/** With his bars picked up. */
const CAGE_NEXT = "Now the cage.";
// As asked, 2026-12-23: a "bar" is only ever one of the cage's.
const FILL = "Frighten it until it runs into your cage.";

/** The card he has picked up is of this kind. */
const held = (s: Seen, k: KindKey): boolean => encounterOf(s.obs)?.hand.some((h) => h.uid === s.model.aim && isKind(h, k)) ?? false;

export const coached: Coached<Shape> = {
  end: lessonEnd,
  steps: [
    {
      id: "aim",
      begins: firstTurn,
      comes: opening,
      says: (s) => (s.model.aim === null ? `${by(s, { touch: "Tap", mouse: "Click", keys: "Pick" })} a card.` : held(s, "surprise") ? "Now the thing to frighten." : held(s, "put_up_bars") ? CAGE_NEXT : "Now the room."),
      // With the card up the page outlines what it can go to.
      at: (s) => (s.model.aim === null ? AIMED_CARD : ""),
      done: (s, from) => things(s.obs).some((x) => x.fright > 1 + (things(from).find((y) => y.uid === x.uid)?.fright ?? 0)) || caged(s.obs) > 0,
      missed: turned,
    },
    { id: "fill", says: () => FILL, at: AIMED_CARD, done: (s) => caged(s.obs) > 0, missed: turned },
    {
      id: "loud",
      // A card for the whole room is picked up as any other: where it goes is said once.
      says: (s) => (held(s, "hello") ? "Now the room: they all hear it." : "Loud frightens everything, even in your cage."),
      at: (s) => (held(s, "hello") ? "" : cardOf(s, "hello", CAGE)),
      done: shouted,
      missed: turned,
    },
    {
      id: "bars",
      says: (s) => {
        const c = cageOf(s.obs)!;
        // He may have taken back the card that sent it in (UNDO).
        if (c.door.heads === 0) return FILL;
        if (held(s, "put_up_bars")) return CAGE_NEXT;
        return `It pushes ${c.push}. Put up ${c.door.short} ${c.bars > 0 ? "more " : ""}${c.door.short === 1 ? "bar" : "bars"}.`;
      },
      at: (s) => (caged(s.obs) === 0 ? AIMED_CARD : doorAt(s.model)),
      done: (s) => caged(s.obs) > 0 && cageOf(s.obs)!.door.short <= 0,
      missed: turned,
    },
    { id: "door", says: () => "End the turn. The door shuts it in.", at: END_TURN, done: (s, from) => cells(s.obs) > cells(from), missed: turned },
    {
      id: "both",
      begins: secondTurn,
      serves: (s) => things(s.obs).filter((x) => !x.inCage).length === 2 && things(s.obs).every((x) => x.fright >= 4 && x.fright < 8) && HAND.every((k) => encounterOf(s.obs)!.hand.some((h) => isKind(h, k))),
      says: () => "Shut both in together. It pays double.",
      puzzle: true,
      at: (s) => cardOf(s, "hello", doorAt(s.model)),
      done: (s) => encounterOf(s.obs) === null,
      missed: turned,
    },
  ],
};
