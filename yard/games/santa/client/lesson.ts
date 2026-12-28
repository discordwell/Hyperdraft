// The Tutorial (packages/shell/src/game.ts `Coached`): the first house once, by itself, with a deck that lies in a known order. Six things, each
// learnt by doing it: a token that is spent stays spent; what the row over the clock is for; when there are 10 again; a present; what is left
// over is a fight won; and the desk, where the same present is worth something else. test/lesson.test.ts plays it, right and wrong.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardId, cloneState, enemyId, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Coached, TutorialSeen } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { LIMIT, WINDOW, livesAt } from "../content/limit.ts";
import type { Shape, Tried } from "./engine.tsx";
import { lessonEnd } from "./lesson-end.tsx";

type Seen = TutorialSeen<Shape>;

/** Each turn's hand, and last the one the present brings. */
const HANDS: readonly (readonly string[])[] = [
  // Whoever plays all of it has 1 token left for the next turn, and needs 3.
  ["fix", "fix", "refactor", "freeze", "check"],
  ["check", "check", "check", "fix", "fix"],
  ["check", "check", "check", "fix", "fix"],
  // All 10 to the last token, in any order, and too little in them to win by.
  ["freeze", "freeze", "blame", "check", "check"],
  ["refactor", "refactor", "refactor", "fix", "check"],
];
/** A night in whose first row Tomasz sleeps: his umbrella is on the bar at once and asks for nothing more. */
const NIGHT = 25, WHO = "tomasz";

/** The flat over the bakery, on its first turn. */
export function bakery(): GameState {
  let s = newRun(game, { seed: seed(NIGHT), difficulty: "regular", profile: NEW_PROFILE, deck: HANDS.flat().map((c) => ({ card: cardId(c), upgraded: false, tier: 0 })) });
  // Nobody goes in front yet: that is a rule more.
  for (const t of ["leaveRelic", "travel"] as const) {
    const ways = observe(game, s).legal.filter((l) => l.action.t === t), way = ways.find((l) => l.action.t === "travel" && livesAt(s.run, l.action.stop)?.id === WHO) ?? ways[0]!;
    const next = step(game, s, way.action);
    if (!next.ok) throw new Error(`lesson.ts: no ${t}`);
    s = cloneState(next.state);
  }
  if (s.screen.screen !== "encounter" || s.screen.enc.enemies[0]?.enemy !== enemyId("flaky")) throw new Error("lesson.ts: the first house has another in it");
  const { piles } = s.screen.enc, uids = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b), n = HANDS[0]!.length;
  Object.assign(piles, { hand: uids.slice(0, n).map((uid) => ({ uid, paired: false })), window: [], unseen: uids.slice(n) });
  return s;
}

const fight = (o: Seen["obs"]) => (o?.screen.view === "encounter" ? o.screen : null);
const tokens = (o: Seen["obs"]): number => fight(o)?.energy ?? 0;
const sack = (o: Seen["obs"]): number => Number((o as Tried | null)?.counts?.find((c) => c.id === "sack")?.n ?? 0);
const gave = (o: Seen["obs"]): number => (o as Tried | null)?.gave?.length ?? 0;
/** What the clock takes this turn, or in `ahead` turns. */
const hits = (o: Seen["obs"], ahead: number): number => { const i = Object.values((o as Tried | null)?.ahead?.[ahead]?.foes ?? {})[0]; return (i?.parts ?? []).reduce((sum, p) => sum + (p.part === "hit" ? p.perHit * p.hits : 0), 0); };
const inHand = (o: Seen["obs"], card: string) => (fight(o)?.hand ?? []).filter((h) => h.card === cardId(card));
const BLOCKS = 5;
/** Tokens it takes to block so much with Double-Checks. */
const forBlock = (n: number): number => Math.ceil(n / BLOCKS), some = (n: number): string => (n === 1 ? "1 token" : `${n} tokens`);
const at = (o: Seen["obs"], card: string): string => { const h = inHand(o, card)[0]; return h === undefined ? "" : `[data-card-zone="hand"][data-card-uid="${h.uid}"]`; };

const END = '[data-control="end-turn"]', CLOCK = '[data-region="limit"] [role="img"]:has([data-value-of="back"])', NEXT = '[data-region="then"]';
/** The sack, and once one is taken up its button. */
const SACK = '[data-region="fight"]:not(:has([data-region="present-up"])) [data-control="present"], [data-control="open-present"]';
/** The fight is over before its time. */
const won = (s: Seen): boolean => fight(s.obs) === null;

export const coached: Coached<Shape> = {
  steps: [
    {
      id: "turn",
      begins: bakery,
      says: (s) => (tokens(s.obs) === LIMIT ? "Cards cost tokens. You have 10. Play a card." : `It hits for ${hits(s.obs, 0)} now and for ${hits(s.obs, 1)} next turn. Keep ${some(forBlock(hits(s.obs, 1)))} for Block. End your turn.`),
      at: (s) => (tokens(s.obs) === LIMIT ? '[data-card-zone="hand"]' : tokens(s.obs) > forBlock(hits(s.obs, 1)) ? NEXT : END),
      done: (s) => fight(s.obs)?.turn === 2 && tokens(s.obs) >= forBlock(hits(s.obs, 0)),
      missed: (s) => won(s) || (fight(s.obs)!.turn === 1 ? tokens(s.obs) < forBlock(hits(s.obs, 1)) : true),
    },
    {
      id: "block",
      says: (s) => { const left = hits(s.obs, 0) - fight(s.obs)!.block; return left === hits(s.obs, 0) ? `Your tokens did not come back. It hits for ${left} now, so play ${forBlock(left)} Double-Checks.` : `Block ${left} more.`; },
      at: (s) => at(s.obs, "check"),
      done: (s) => fight(s.obs)?.turn === 2 && fight(s.obs)!.block >= hits(s.obs, 0),
      missed: (s) => won(s) || fight(s.obs)!.turn > 2 || fight(s.obs)!.block + BLOCKS * Math.min(tokens(s.obs), inHand(s.obs, "check").length) < hits(s.obs, 0),
    },
    {
      id: "clock",
      says: (s) => (fight(s.obs)?.turn === 2 ? "What you do not block costs you health. At 0 you lose. End your turn." : `This is the dry turn. After it you have ${LIMIT} tokens again. End your turn.`),
      at: (s) => (fight(s.obs)?.turn === 2 ? '[data-plate-owner="hero"]' : CLOCK),
      done: (s) => (fight(s.obs)?.turn ?? 0) > WINDOW,
      missed: won,
    },
    {
      id: "dry",
      says: (s) => (tokens(s.obs) === LIMIT ? `You have ${LIMIT} again. Spend them all: a present gives you ${LIMIT} more.` : tokens(s.obs) > 0 ? `Spend the last ${tokens(s.obs) === 1 ? "one" : tokens(s.obs)} too.` : `You have 0 tokens, and the clock resets in ${WINDOW} turns. Open a present.`),
      at: (s) => (tokens(s.obs) > 0 ? '[data-region="limit"]' : SACK),
      // One opened with tokens left has wasted them.
      done: (s, from) => sack(s.obs) < sack(from) && tokens(s.step?.before ?? null) === 0,
      missed: (s, from) => won(s) || fight(s.obs)!.turn !== fight(from)!.turn || (sack(s.obs) < sack(from) && tokens(s.step?.before ?? null) > 0),
    },
    { id: "win", says: () => `You have ${LIMIT} tokens and 5 new cards. Kill it.`, at: (s) => at(s.obs, "refactor"), done: won, missed: (s) => s.obs?.screen.view === "over" },
    {
      id: "desk",
      says: (s) => (s.obs?.screen.view === "reward" ? "Take a card, or none." : "They have 0 tokens too. Give them a present."),
      at: (s) => (s.obs?.screen.view === "reward" ? '[data-region="options"]' : '[data-control="desk-leave"]'),
      // What it brings is looked at first (views.tsx `LeftOver`).
      done: (s, from) => gave(s.obs) > gave(from) && s.model.left === null,
      missed: (s, from) => s.obs?.screen.view === "board" && gave(s.obs) === gave(from) && (s.obs.screen.hub ?? []).length === 0,
    },
  ],
  end: lessonEnd,
};
