// The first lesson (packages/shell/src/lesson): one dive. A lone hunter, beaten by the first strike; and on from there into a
// small hunt of three turns, in which what one turn leaves is what the next one is about: the squid a guard stops sinks, he
// eats what it leaves and grows, another joins, and with the ink to stop the squids the two are just enough for the hunter.
// The owner, 2026-12-23: "ohh I like the tutorial for the battleship!" Every turn is the real rules': where a step begins is
// what the engine made of the one before it, and who came. How it looks: look.tsx. test/lesson.test.tsx plays every open
// order of each.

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
import { winsOf } from "../turn.tsx";

/** A water as the page shows it, and, where a step begins, the state it is laid from. */
export type Water = { readonly turn: number; readonly obs: PgObs; readonly from?: PgState };

/** The turn it begins in: every squid of this hunt has come, and it frenzies late. */
const TURN = 3;
/** Her health all the way, and all she has: one strike takes it. */
const LIFE = 2;
/** The two hunters' health: what Bosun takes as he is; and what he takes once he has eaten, with Whisk beside him. */
const HUNTER = { first: 2, second: 5 } as const;
/** Everyone in the second water is somebody else than in the first; and then more squids than two followers and a ghost can stop. */
const UID = { hunter: 11, squid: 2, more: [4, 5, 6, 7] } as const;
/** What goes into the ink is too dear to be played, and of no colour: she picks what it does. */
const CARDS = { bosun: "grouper", source: "source_glow", whisk: "goatfish", ink: "rockfish" } as const;
/** The Pack Squid's: it has no rule of its own to read, and its kin are squids. */
const HUNT = fightId("a1-first-stragglers");
/** What a foe does, by its actions' names: the hunter only grows, a squid strikes. */
const DOES = { hunter: "turn_1", squid: "strike" } as const;

function partsOf(s: PgState) {
  if (s.inner.screen.screen !== "encounter") throw new Error("the lesson's hunt is over before it is laid");
  const { enc } = s.inner.screen;
  return { run: s.inner.run, enc, fall: enc.mech![FALL] as unknown as FallState };
}
type Parts = ReturnType<typeof partsOf>;
type Foe = Parts["enc"]["enemies"][number];

const water = (from: PgState): Water => {
  const obs = engine.observe(from);
  return { turn: obs.screen.view === "encounter" ? obs.screen.turn : 0, obs, from };
};
const changed = (w: Water, change: (p: Parts) => void): Water => {
  const s = structuredClone(w.from!);
  change(partsOf(s));
  return water(s);
};
/** What the engine makes of it when these keys are pressed, one after another. */
const after = (w: Water, ...keys: readonly RegExp[]): Water =>
  water(
    keys.reduce((s, key) => {
      const l = engine.legal(engine.observe(s)).find((x) => key.test(x.key));
      const r = l === undefined ? null : engine.step(s, l.key);
      if (r?.ok !== true) throw new Error(`the lesson's water cannot be laid: ${key}`);
      return r.state;
    }, w.from!),
  );
const ENDED = /^endTurn:/;

/** The foes there, and what they are about to do. */
function foes(p: Parts, hunter: Foe, squids: readonly Foe[]): void {
  p.enc.enemies.splice(0, Infinity, hunter, ...squids);
  for (const e of p.enc.enemies) Object.assign(e, { intent: { action: e === hunter ? DOES.hunter : DOES.squid, hesitate: false } });
}
/** Her arm is down, as after an ink: where ink is not the thing to try there is one thing less. */
const inks = (p: Parts, may: boolean): void => void (p.fall.ledger.turn.inked = may ? 0 : 1);

/** Bosun beside her, a hunter with `health` left and nothing in her hand; and the cards and squids that come later. */
function laid() {
  const names = Object.values(CARDS);
  const inner = newRun(game, { seed: seed(1), difficulty: "regular", deck: names.map((k) => ({ card: k as CardId, upgraded: false, tier: 0 })) });
  startEncounter({ game, state: inner, log: createLog(false) }, { caseId: HUNT, soured: false, street: null });
  const open = water({ inner, draft: { orders: [], spend: [] }, spending: false, stands: true });
  const uid = {} as Record<keyof typeof CARDS, Parts["enc"]["piles"]["hand"][number]["uid"]>;
  let w = changed(open, ({ run, enc, fall }) => {
    // The sources that follow a deck by themselves stay out of it, and nothing is left to draw.
    const left = Object.values(run.deck);
    for (const [who, card] of Object.entries(CARDS)) uid[who as keyof typeof CARDS] = left.splice(left.findIndex((c) => c.card === card), 1)[0]!.uid;
    for (const c of left) delete run.deck[c.uid];
    Object.assign(enc.piles, { hand: [{ uid: uid.bosun, paired: false }], unseen: [], window: [] });
    fall.mana.drift = 2;
  });
  w = after(w, new RegExp(`^play:${uid.bosun}$`));
  while (w.turn < TURN) w = after(w, ENDED);
  const [, , squid] = partsOf(w.from!).enc.enemies;
  const alone = changed(w, (p) => {
    Object.assign(p.run, { hp: LIFE, maxHp: LIFE });
    for (const f of p.fall.followers) Object.assign(f, { isNew: false, damage: 0 });
    for (const f of Object.values(p.fall.foes)) f.growth = 0;
    (p.enc.enemies[0]!.statuses as Record<string, number>)["grown"] = 0;
  });
  return { alone, uid, squid: squid! };
}

/** Where each step begins. */
function dive() {
  const { alone, uid, squid } = laid();
  const named = (e: Foe, n: number): Foe => ({ ...structuredClone(e), uid: n as Foe["uid"] });
  const card = (p: Parts, ...which: readonly (keyof typeof uid)[]): void => void Object.assign(p.enc.piles, { hand: which.map((x) => ({ uid: uid[x], paired: false })) });
  const strike = changed(alone, (p) => {
    foes(p, { ...p.enc.enemies[0]!, hp: HUNTER.first }, []);
    inks(p, false);
  });
  const guard = changed(alone, (p) => {
    foes(p, { ...named(p.enc.enemies[0]!, UID.hunter), hp: HUNTER.second }, [named(squid, UID.squid)]);
    // It struck last turn too, so it lies turned: it cannot block, and only a guard stops it.
    p.fall.foes[UID.squid] = { growth: 0, tapped: true, blocked: false, stung: 0, dazzled: 0 };
    inks(p, false);
  });
  /** The turn after, with whoever comes for it. */
  const later = (w: Water, come: readonly Foe[]): Water => changed(w, (p) => {
    foes(p, p.enc.enemies[0]!, come);
    inks(p, false);
  });
  const feed = later(after(guard, /^order:\d+:g/, ENDED), []);
  const cards = changed(after(feed, /^order:\d+:e/), (p) => card(p, "source", "whisk"));
  const ink = changed(later(after(cards, new RegExp(`^play:${uid.source}$`), new RegExp(`^play:${uid.whisk}$`), ENDED), UID.more.map((n) => named(squid, n))), (p) => {
    inks(p, true);
    card(p, "ink");
  });
  return { strike, guard, feed, cards, ink };
}

const fallOf = (w: Water): FallView => mechOf(w.obs)!.fall;
const orders = (w: Water): readonly { readonly follower: number; readonly kind: string }[] => w.obs.turn?.draft.orders ?? [];
const sent = (w: Water, kinds: string): boolean => orders(w).some((o) => kinds.includes(o.kind));
const lives = (w: Water): boolean => w.obs.run.hp > 0;
const beaten = (w: Water): boolean => w.obs.screen.view === "encounter" && w.obs.screen.enemies.length === 0;
const squids = (w: Water): boolean => w.obs.screen.view === "encounter" && w.obs.screen.enemies.length > 1;
const inked = (w: Water): boolean => fallOf(w).hand.length === 0;
/** What END TURN would come to now. */
const comesTo = (w: Water): "won" | "lost" | null => {
  const o = w.obs.turn?.outcome ?? null;
  return winsOf(o, UID.hunter) ? "won" : o?.after?.hp === 0 ? "lost" : null;
};
/** For the hand that drags; with the keys nothing is dragged. */
const by = (says: string): string => (inputKind() === "keys" ? says.replace("Drag", "Put") : inputKind() === "touch" ? says.replace("Point at an ink", "Hold a finger on an ink") : says);
/** The water she has just tried and lost: why is said with what it asks again, not before. */
let missed: string | null = null;
export const misses = (over: string | null): void => void (missed = over);

/** What is taken hold of, and where it goes: for the bubbles that show it (look.tsx). A follower by its id, or a card of the hand. */
export type Move = { readonly take: { readonly follower: number } | "card"; readonly to: "strike" | "guard" | "food" | "water" | "maren" };
type Taught = Step<Water> & { /** It goes on in the water, and in the turn, the step before it left. */ readonly goesOn?: true; /** More of the hunt comes as it begins. */ readonly comes?: true; /** What is heard as it goes on. */ readonly heard?: string; /** What is to be done next, for as long as the page points at it; "end": END TURN. */ move(now: Water): Move | "end" | null; /** Said while a card stands in her arm and waits for its colour. */ readonly inArm?: () => string };

const WITH_INK = /^(order|play|mech:fall:ink):/;

const steps = (): readonly Taught[] => {
  const { strike, guard, feed, cards, ink } = dive();
  const bosun = fallOf(strike).followers[0]!.id;
  const guards = (): string => by(missed === "Guard" ? "Nobody stopped it. Drag your fish in front of the strike." : "Drag your fish in front of the strike, or it kills Maren.");
  return [
    {
      over: "Strike",
      state: strike,
      moves: /^order:/,
      also: /^order:/,
      given: (w) => sent(w, "s"),
      // Where it strikes is at the top of a phone's page, and the fish that was sent there.
      low: true,
      asks: () => by("You are Maren, the octopus. Drag your fish up to strike the hunter."),
      then: ["End your turn."],
      good: () => true,
      answer: "",
      move: (w) => (sent(w, "s") ? "end" : { take: { follower: bosun }, to: "strike" }),
    },
    {
      over: "Guard",
      state: guard,
      moves: /^order:/,
      also: /^order:/,
      // END TURN is open from the start: what it does to her is on it, and seen when it is pressed.
      given: () => true,
      asks: "",
      // Said for as long as the strike would reach her.
      then: [(w) => (sent(w, "g") ? "" : guards())],
      good: lives,
      answer: "",
      move: (w) => (sent(w, "g") ? "end" : { take: { follower: bosun }, to: "guard" }),
    },
    {
      over: "Feed",
      goesOn: true,
      state: feed,
      moves: /^order:/,
      given: (w) => sent(w, "e"),
      asks: () => by("Drag your fish to the food: it grows 1 for each."),
      then: [],
      good: () => true,
      answer: "",
      move: () => ({ take: { follower: bosun }, to: "food" }),
    },
    {
      over: "Cards",
      goesOn: true,
      heard: "draw.0",
      state: cards,
      moves: /^play:/,
      given: (w) => fallOf(w).followers.length > 1,
      asks: (w) => by(fallOf(w).sources.length === 0 ? "Drag the source into the water: it gives mana every turn." : "Whisk costs 1 mana. Drag him into the water."),
      then: [""],
      good: () => true,
      answer: "",
      move: (w) => (fallOf(w).followers.length > 1 ? "end" : { take: "card", to: "water" }),
    },
    {
      over: "Ink",
      goesOn: true,
      // Her arm, and what the card in it can do, reach up to where the sentence stands on a phone.
      low: true,
      comes: true,
      heard: "kin.comes",
      state: ink,
      moves: WITH_INK,
      also: WITH_INK,
      // Closed only where her turn would neither win nor lose it: the squids are dazzled, and not everyone strikes yet.
      given: (w) => !inked(w) || comesTo(w) !== null,
      // END TURN is shut meanwhile: what is left to do is said. Heat has left none of them.
      asks: (w) => `${squids(w) ? "Dazzled squids neither strike nor block." : "No squid is left."} Strike now.`,
      then: [(w) => {
        if (inked(w)) return comesTo(w) === "lost" ? "Three guards, four squids. Press UNDO." : "End your turn to win. This was the last lesson.";
        return by(missed === "Ink" ? "A squid got to Maren. Drag the card to her as ink." : "Four squids, two fish. Give up this card for ink: drag it to Maren.");
      }],
      inArm: () => (missed === "Ink" ? "Glow stops every squid. Heat kills every squid." : by("Point at an ink to read what it does. Pick one.")),
      good: beaten,
      answer: "",
      move: (w) => {
        if (!inked(w)) return { take: "card", to: "maren" };
        const is = comesTo(w);
        if (is !== null) return is === "won" ? "end" : null;
        const waits = fallOf(w).followers.find((f) => !orders(w).some((o) => o.follower === f.id && o.kind === "s"));
        return waits === undefined ? null : { take: { follower: waits.id }, to: "strike" };
      },
    },
  ];
};

/** Laid when the lesson begins, and not before; its states are the same every time. */
let made: readonly Taught[] | null = null;
export const waters = (): readonly Taught[] => (made ??= steps());

export const lesson: Lesson<Shape, Water> = {
  steps: waters,
  run: (w) => w.from!,
  // One that is won or lost has had the end of its turn too.
  at: (obs) => (obs.screen.view === "encounter" ? { turn: obs.screen.turn + (endedHere(obs) ? 1 : 0), obs } : null),
  order: (key) => (key.startsWith("endTurn:") ? END : key),
};

/** Whether the water on the page has had its turn, and nothing of it plays any more. `at`: which of them it is. */
export const hadItsTurn = (m: Pick<Model, "obs" | "shell">, at: number): boolean => m.obs !== null && !m.shell.busy && (lesson.at(m.obs)?.turn ?? 0) > waters()[at]!.state.turn;
