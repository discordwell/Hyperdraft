// The first lesson (packages/shell/src/lesson): four small waters, each a turn of the real rules with one thing to do.
// The owner, 2026-12-23: "ohh I like the tutorial for the battleship!" What came of a turn is read from the rules playing
// it. Who goes from one to the next, and how it looks: look.tsx. test/lesson.test.tsx plays every open order of each.

import type { CardId } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { inputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { END } from "../../../../packages/shell/src/lesson/lead.ts";
import type { Lesson } from "../../../../packages/shell/src/lesson/play.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { FallState } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { FallView, Model, PgObs, PgState, Shape } from "../shape.tsx";
import { endedHere, mechOf } from "../shape.tsx";

/** A water as the page shows it, and, where a step begins, the state it is laid from. */
export type Water = { readonly turn: number; readonly obs: PgObs; readonly from?: PgState };

/** What the hunter does: it only grows, or it makes the one heavy strike of its third turn. */
type Does = "grows" | "strikes";
type Lying = {
  readonly maren: number;
  /** The hunter's health, where it is not all it has. */
  readonly hunter?: number;
  readonly does: Does;
  /** Bosun stands with her, and has eaten twice. */
  readonly bosun?: true;
  /** Both squids are there, and strike. */
  readonly squids?: true;
  readonly hand?: readonly string[];
  /** She may ink. In the other waters she has: her arm is down, and there is one thing less to try. */
  readonly inks?: true;
};

/** The turn all of them stand in: every squid of this hunt has come, and it frenzies late. */
const TURN = 3;
const BOSUN = "grouper";
/** The Pack Squid's: it has no rule of its own to read, and its kin are squids. */
const HUNT = fightId("a1-first-stragglers");
const DOES: Readonly<Record<Does | "kin", string>> = { grows: "turn_1", strikes: "turn_3", kin: "strike" };

function lay(o: Lying): Water {
  const cards = [...(o.bosun === true ? [BOSUN] : []), ...(o.hand ?? [])];
  const inner = newRun(game, { seed: seed(1), difficulty: "regular", deck: cards.map((k) => ({ card: k as CardId, upgraded: false, tier: 0 })) });
  startEncounter({ game, state: inner, log: createLog(false) }, { caseId: HUNT, soured: false, street: null });
  let s: PgState = { inner, draft: { orders: [], spend: [] }, spending: false, stands: true };
  const parts = () => {
    if (s.inner.screen.screen !== "encounter") throw new Error("the lesson's hunt is over before it is laid");
    const { enc } = s.inner.screen;
    return { run: s.inner.run, enc, fall: enc.mech![FALL] as unknown as FallState };
  };
  const press = (key: string): void => {
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`the lesson's water cannot be laid: ${key}: ${r.reason}`);
    s = structuredClone(r.state);
  };
  // The sources that follow a deck by themselves stay out of it, and nothing is left to draw.
  const { run: r, enc: e } = parts();
  const left = Object.values(r.deck);
  const hers = cards.map((k) => left.splice(left.findIndex((c) => c.card === k), 1)[0]!.uid);
  for (const c of left) delete r.deck[c.uid];
  Object.assign(e.piles, { hand: hers.map((uid) => ({ uid, paired: false })), unseen: [], window: [] });
  if (o.bosun === true) {
    parts().fall.mana.drift = 2;
    press(`play:${hers[0]}`);
  }
  while (parts().enc.turn < TURN) press(engine.observe(s).turn!.end.key!);
  const { run, enc, fall } = parts();
  run.hp = o.maren;
  for (const f of fall.followers) Object.assign(f, { isNew: false, damage: 0, growth: 2 });
  for (const f of Object.values(fall.foes)) f.growth = 0;
  for (const e of enc.enemies) (e.statuses as Record<string, number>)["grown"] = 0;
  if (o.squids !== true) enc.enemies.splice(1);
  enc.enemies.forEach((e, i) => Object.assign(e, { intent: { action: DOES[i === 0 ? o.does : "kin"], hesitate: false } }));
  enc.enemies[0]!.hp = o.hunter ?? enc.enemies[0]!.maxHp;
  if (o.inks !== true) fall.ledger.turn.inked = 1;
  return { turn: TURN, obs: engine.observe(s), from: s };
}

const fallOf = (w: Water): FallView => mechOf(w.obs)!.fall;
const sent = (w: Water, kinds: string): boolean => w.obs.turn?.draft.orders.some((o) => kinds.includes(o.kind)) === true;
const lives = (w: Water): boolean => w.obs.run.hp > 0;
/** For the hand that drags; with the keys nothing is dragged. */
const by = (says: string) => (): string => (inputKind() === "keys" ? says.replace("Drag", "Put") : says);
const ENDS = "End your turn.";
/** The water she has just tried and lost: why is said with what it asks again, not before. */
let missed: string | null = null;
export const misses = (over: string | null): void => void (missed = over);
const first = (over: string, says: string, again: string) => (): string => by(missed === over ? again : says)();

/** Laid when the lesson begins, and not before. */
export const waters = (): readonly Step<Water>[] => [
  {
    over: "Strike",
    state: lay({ maren: 80, hunter: 3, does: "grows", bosun: true }),
    moves: /^order:/,
    also: /^order:/,
    given: (w) => sent(w, "s"),
    asks: by("Drag your fish up to strike the hunter."),
    then: [ENDS],
    good: () => true,
    answer: "",
  },
  {
    over: "Guard",
    state: lay({ maren: 4, does: "strikes", bosun: true }),
    moves: /^order:/,
    also: /^order:/,
    given: (w) => sent(w, "sg"),
    asks: first("Guard", "Drag your fish in front of the strike, or it kills Maren.", "Nobody stopped it. Drag your fish in front of the strike."),
    then: [ENDS],
    good: lives,
    answer: "",
  },
  {
    over: "Cards",
    state: lay({ maren: 80, does: "grows", hand: ["source_glow", "goatfish"] }),
    moves: /^play:/,
    given: (w) => fallOf(w).followers.length > 0,
    asks: (w) => (fallOf(w).sources.length === 0 ? by("Drag the source into the water: it gives mana every turn.") : by("Whisk costs 1 mana. Drag him into the water."))(),
    then: [],
    good: () => true,
    answer: "",
  },
  {
    over: "Ink",
    state: lay({ maren: 4, does: "grows", squids: true, hand: ["source_glow"], inks: true }),
    moves: /^(play|mech:fall:ink):/,
    given: (w) => fallOf(w).hand.length === 0,
    asks: first("Ink", "Drag the card to Maren as ink: its light stops both squids.", "Nothing stopped them. Drag the card to Maren as ink."),
    then: [ENDS],
    good: lives,
    answer: "",
  },
];

export const lesson: Lesson<Shape, Water> = {
  steps: waters,
  run: (w) => w.from!,
  // One that is won or lost has had the end of its turn too.
  at: (obs) => (obs.screen.view === "encounter" ? { turn: obs.screen.turn + (endedHere(obs) ? 1 : 0), obs } : null),
  order: (key) => (key.startsWith("endTurn:") ? END : key),
};

/** Whether the water on the page has had its turn, and nothing of it plays any more. */
export const hadItsTurn = (m: Pick<Model, "obs" | "shell">): boolean => m.obs !== null && !m.shell.busy && (lesson.at(m.obs)?.turn ?? TURN) > TURN;
