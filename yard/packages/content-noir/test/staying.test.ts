// A case that is won pays the same whether he closes it now or three turns later (the owner, 24 December 2026, of a card
// that waited beside a finished case: "this leads to optimal play being unfun where people cycle through their decks to
// pick the right card").

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { progressSteps } from "@yard/core";
import { LESSON, QUIET_JOB, noir } from "../src/index.ts";
import { act, edit, enc, end, play, setHand, start } from "./verify/helpers.ts";

/** Two cards that fill every step that is one symbol short, spent together, and two others that do as well. */
const ONE = [1, 2], OTHER = [3, 4];
const DECK = ["cross_reference", "index_cards", "cross_reference", "index_cards", ...Array<string>(30).fill("jab")];

type Room = {
  readonly case: string;
  /** What else is so as it opens. */
  readonly as?: (s: GameState) => void;
  /** What he has done in it by then. */
  readonly did?: (s: GameState) => GameState;
  /** What he does in a turn he stays, before he ends it with nothing spent; else he keeps two cards of his hand. */
  readonly stays?: (s: GameState) => GameState;
  /** How he closes it after that, where it is not with two other cards. */
  readonly then?: (s: GameState) => GameState;
};
/** Over the Side, which that room gives him every turn, on the first two cards beside it. */
function throwsTwo(s: GameState): GameState {
  const { hand } = enc(s).piles;
  const it = hand.find((h) => s.run.deck[h.uid]!.card === "over_the_side")!;
  return hand.filter((h) => h !== it).slice(0, 2).reduce((t, h) => act(noir, t, { t: "chooseCard", card: h.uid }).state, play(noir, s, it.uid));
}

const rooms: readonly Room[] = [
  // It grew by $10 a turn. He Blocks whatever they do to him.
  { case: "the_pot" },
  // Every hand he won paid $8 more, up to the third. He keeps too little to win one.
  { case: "the_back_room_at_dunphys" },
  // The last card laid was made better: he waited for his best.
  { case: "nobody_touches_him", as: (s) => { (enc(s) as { job?: unknown }).job = { id: LESSON, since: s.run.day }; } },
  // The fire took a poor card out of the deck for nothing, one a turn. He keeps his hand, so that it burns a card and no book.
  { case: "the_reading_room" },
  // A better blow had a better prize: he went through his deck for the biggest, the last symbol in his hand.
  { case: "ring_the_bell", then: (s) => play(noir, edit(setHand(s, [10]), (c) => { enc(c).player.statuses.grit = 40; }), 10, enc(s).enemies[0]!.uid) },
  // A boat light enough had somebody owe him one: every turn he stayed he threw two cards more over the side.
  { case: "too_heavy", as: (s) => { const { piles } = enc(s); piles.exhausted.push(...piles.unseen.splice(-6)); }, stays: throwsTwo },
  // The last wave's two were men who rode up with him, 2 more max health each. All who come out of the dark have come, and only the cage is left.
  {
    case: "down_number_nine",
    as: (s) => {
      const steps = progressSteps(enc(s).progress), cage = steps.at(-1)!;
      for (const st of steps) if (st !== cage && st !== enc(s).progress.optional) st.filled = true;
      enc(s).mech["case"] = { out: 3, up: 0 };
      enc(s).turn = 2;
      cage.placed = 0;
    },
  },
  // A Quiet Job with a man put down pays nothing. It paid the whole fee once he had got up again (found in play, 25 December 2026).
  {
    case: "the_paddy_wagon_act3",
    as: (s) => { (enc(s) as { job?: unknown }).job = { id: QUIET_JOB, since: s.run.day }; enc(s).enemies[0]!.hp = 1; },
    did: (s) => play(noir, setHand(s, [30]), 30, enc(s).enemies[0]!.uid),
  },
];

/** The room with every step one symbol short. */
const won = (r: Room): GameState => (r.did ?? ((x) => x))(edit(start(noir, { case: r.case, deck: DECK }), (s) => {
  for (const st of progressSteps(enc(s).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  r.as?.(s);
}));
/** Whatever hits him this turn he blocks. */
const safe = (s: GameState): GameState => edit(s, (c) => { enc(c).player.block = 900; });
const closes = (s: GameState, cards: number[]): GameState => end(noir, setHand(s, cards), cards);

/** All he has of it that is not health, before he picks anything. */
const pays = (s: GameState) => {
  expect(s.run.lastEncounter?.result).toBe("victory");
  const { screen, run } = s;
  return { gold: run.gold, deck: Object.values(run.deck), relics: run.relics, favors: run.favors ?? [], maxHp: run.maxHp, screen };
};

/** Three turns later, nothing spent and the case still open. */
function stayed(r: Room, now: GameState): GameState {
  let s = now;
  for (let turn = 0; turn < 3; turn++) {
    s = end(noir, safe(r.stays?.(s) ?? setHand(s, [10 + turn, 20 + turn])));
    expect(s.screen.screen).toBe("encounter");
  }
  return s;
}

describe("a case that is won", () => {
  it.each(rooms)("pays the same now and three turns later: $case", (r) => {
    const now = won(r);
    expect(pays((r.then ?? ((x) => closes(x, OTHER)))(stayed(r, now)))).toEqual(pays(closes(now, ONE)));
  });

  // The rooms that give health. He is nearly dead: one turn more was worth 55 of it.
  it.each<Room>([
    { case: "the_funhouse" },
    { case: "around_the_block" },
    // The papers are served, and the bishop is out of his chair.
    { case: "five_chairs", as: (s) => {
      for (const st of progressSteps(enc(s).progress).slice(0, 2)) st.filled = true;
      Object.assign(enc(s).enemies.find((e) => e.enemy === "red_sandals")!, { enemy: "bishop_carrow", intent: { action: "forgives_you", hesitate: false } });
    } },
  ])("leaves him no more health three turns later than now: $case", (r) => {
    const now = edit(won(r), (s) => { s.run.hp = 5; });
    expect(closes(stayed(r, now), OTHER).run.hp).toBeLessThanOrEqual(closes(now, ONE).run.hp);
  });
});
