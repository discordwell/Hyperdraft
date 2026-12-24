// What a page says that the DOM does not (packages/shell/src/game.ts `FactsTable`), and the frames the graphics loop
// draws before anyone plays (`FrameSource`). Last Train's: the contract is shape.tsx, its page the early slice's
// contract.md, section 9.
//
// - The facts read the client's observation (`LtObs`): the pack's, the act seam the last step played, and the
//   fight's train with the cards laid on it. A card is where the screen draws it: in the hand, laid on its flatcar
//   (`lay:<n>`), coupled in its car (`car:<n>`, LN222), discarded or spent.
// - The frames are `LtState`s built from core states, never from the client's engine: a seeded run played by a fixed
//   policy that lays as well as plays (END TURN couples what it laid), the first page of each
//   kind it meets and each act seam the content declares, a run that is lost, every case's first turn with its staging
//   blow, and fights changed to show what the pack seldom deals (a choice from the hand, where a card asks one).

import type { Action, CardInstance, CaseDef, EndingPanel, EventBlock, Game, GameState, LegalAction, PartView } from "../../../packages/core/src/index.ts";
import { actionKey, addEnemy, arrivalOrigin, createLog, encSim, enemyId, gameForRun, legalAction, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { FactsTable, FrameRecord, FrameSource, Log } from "../../../packages/shell/src/game.ts";
import { cuesOf, introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BERTH, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { Bet } from "../mechanics/train/foe-words/bets.ts";
import { startState } from "../content/starts.ts";
import { layPayload } from "../mechanics/train/lays.ts";
import { payloadOf } from "../mechanics/train/payload.ts";
import { stopNow } from "../mechanics/road/index.ts";
import { ROAD_ACT } from "../mechanics/road/stops.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { neverActs, strikesFirst } from "./ahead.tsx";
import { CREDITS } from "./credits.ts";
import { seamOf } from "./engine.tsx";
import { BET_SIGNS, foeSign, signNumber } from "./foe-signs.ts";
import { INTRO } from "./intro.ts";
import type { BerthSet, LtEvent, LtObs, LtState, Shape, Won } from "./shape.tsx";
import { berthSetBy, pickedBy, wonBy, wonOfTag, wonTag } from "./slice.tsx";
import { movedOff } from "./struck.tsx";
import type { TurnAhead } from "./shape.tsx";
import { FIG, VALUE, ZONE, inPictures, keptDeck } from "./shape.tsx";
import { asItLands, isBet, townWork } from "./table.tsx";

// ---- the facts -----------------------------------------------------------------------------------------------------

/**
 * An intent's part as the state holds it, by the glyph the fight draws it with: a hit, Block as a guard, a status by
 * its id (Strength is `grit`), and the train's words (Drag, a boarding, the hook, the Devil's reach, the Town's move),
 * each with its number where it has one.
 */
export function heldChip(p: PartView): { readonly glyph: string; readonly n: number | null; readonly times: number } {
  switch (p.part) {
    case "hit":
      return { glyph: (p.flags ?? []).some((f) => f.startsWith("car:")) ? "car-hit" : "hit", n: p.perHit, times: p.hits };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1 };
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1 };
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.length, times: 1 };
    case "flees":
      return { glyph: "flee", n: null, times: 1 };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1 };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1 };
    case "mech":
      return { glyph: foeSign(p.ev)?.glyph ?? "act", n: signNumber(p.ev, p.n), times: 1 };
    default:
      return { glyph: "act", n: null, times: 1 };
  }
}

/** An intent's parts by the glyphs the fight draws them with: the Town's word as the turn has it, the model it builds and its two shells (table.tsx `townChips`), and a bet with how much of it there is and the hit it is while it is not met, or alone where it is counted a turn later (`betChips`). */
export const heldChips = (parts: readonly PartView[], turn: TurnAhead | null, uid: number, bets: readonly Bet[] = []): readonly ReturnType<typeof heldChip>[] => {
  const town = townWork(turn, uid);
  const act = turn?.acts.find((a) => a.foe === uid) ?? null;
  if (act?.bursts !== undefined) return [{ glyph: "bursts", n: act.bursts, times: 1 }];
  if (act?.comesBack !== undefined) return [{ glyph: "beside", n: act.comesBack, times: 1 }];
  const bet = act?.bet ?? bets.find((b) => b.foe === uid);
  return asItLands(parts, act).flatMap((p) => {
    if (bet?.waits === true && isBet(p)) return [{ glyph: BET_SIGNS[bet.on], n: bet.n, times: 1 }];
    if (bet !== undefined && isBet(p)) return [{ glyph: BET_SIGNS[bet.on], n: bet.count, times: 1 }, ...(bet.count >= bet.n ? [] : [{ ...heldChip(p), glyph: "hit", n: act?.hits[0]?.amount ?? heldChip(p).n }])];
    if (p.part !== "mech" || p.ev !== "town" || town === undefined) return [heldChip(p)];
    return [...(town === null ? [] : [{ ...heldChip(p), n: town }]), ...["hit", "car-hit"].map((glyph) => ({ glyph, n: p.n, times: 1 }))];
  });
};

/** A status table with only the statuses held (a count of 0 is not held). */
const held = (s: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(s).filter(([, n]) => n !== 0));

export const facts: FactsTable<Shape> = {
  // The client template's budgets but two; the fight's is the owner's, from the targets, never the game's. The water
  // tower's page is the chart with the heal and the stoker's line over it, so it takes the chart's 40; an ending says
  // its two lines of the story by their speakers (Devil and Daisy, Clinker and Daisy), so it takes delve's 20. His wins in
  // a row (2026-12-22) are 8 words more on the title; an ending
  // says them, what beat her and the two ways to another run in 18 more.
  budgets: { title: 24, run: 40, reward: 30, service: 40, rest: 40, ending: 38 },
  // What a play paid, from its step's log: the first energy event, a payment when it takes energy. A card that gives
  // energy back (Second Wind, the Dining Car) would otherwise read as costing what it nets, and its cost mark as untrue.
  paid: (field, log) => {
    if (field !== VALUE.energy) return undefined;
    for (const cue of cuesOf(log)) if (cue.t === "event" && cue.event.e === "energy") return Math.max(0, -cue.event.delta);
    return 0;
  },
  truth: (o) => {
    const run = o.inner.run;
    const t: Record<string, number> = { [valueField.hp(FIG.hero)]: run.hp, [valueField.maxHp(FIG.hero)]: run.maxHp, [VALUE.gold]: run.gold, [VALUE.deck]: keptDeck(run.deck).length };
    const sc = o.inner.screen;
    if (sc.view === "board") t[VALUE.restHeal] = sc.restHeals;
    if (sc.view !== "encounter") return t;
    t[valueField.block(FIG.hero)] = sc.block;
    t[VALUE.draw] = sc.unseenCount;
    t[VALUE.discard] = sc.discard.length;
    if (o.fight !== null) {
      t[VALUE.energy] = o.fight.energy;
      t[VALUE.heat] = o.fight.train.heat;
      t[VALUE.drag] = o.fight.train.drag;
      if (o.fight.ash !== null) t[VALUE.cinders] = o.fight.ash.pan;
    }
    if (sc.pending !== null && sc.pending.choice !== "scryPlace") t[VALUE.choiceLeft] = sc.pending.remaining;
    for (const e of sc.enemies) {
      const id = FIG.foe(e.uid as number);
      Object.assign(t, { [valueField.hp(id)]: e.hp, [valueField.maxHp(id)]: e.maxHp, [valueField.block(id)]: e.block });
    }
    return t;
  },
  // Where each card of the fight is, as the screen draws it (page.ts `Says` names `card:<uid>`; LN222's check reads a
  // place with a slot as the zone the card must be drawn in): in the hand, laid on a flatcar, coupled in a car, in the
  // discard pile, or spent (exhausted, the Hangman's hook among them).
  where: (o) => {
    const sc = o.inner.screen;
    if (sc.view !== "encounter") return {};
    const laid = new Map(o.lays.map((l) => [l.card, l.flatcar] as const));
    const coupled = new Map((o.fight?.train.flatcars ?? []).flatMap((f) => (f.card === null ? [] : [[f.card.uid, f.flatcar] as const])));
    const at: Record<string, string> = {};
    for (const c of sc.hand) at[`card:${c.uid}`] = ZONE.hand;
    for (const c of sc.discard) at[`card:${c.uid}`] = ZONE.discard;
    for (const c of sc.exhausted) {
      const [car, on] = [coupled.get(c.uid as number), laid.get(c.uid as number)];
      at[`card:${c.uid}`] = car !== undefined ? ZONE.car(car) : on !== undefined ? ZONE.lay(on) : ZONE.exhausted;
    }
    return at;
  },
  reach: [ZONE.hand],
  // Daisy and each foe as the observation holds them: statuses, and each intent's parts as the chips the fight draws,
  // or unread in the smoke; none over a foe that falls before it can act.
  figures: (o) => {
    const sc = o.inner.screen;
    if (sc.view !== "encounter") return [];
    const end = o.fight?.end ?? null;
    const aboard = new Set((o.fight?.train.flatcars ?? []).flatMap((f) => (f.laid ?? f.card)?.uid ?? []));
    const signs = (uid: number, parts: readonly PartView[]) => strikesFirst(movedOff(heldChips(parts, end, uid, o.fight?.train.bets), end, uid, aboard), end, uid);
    return [
      { figure: FIG.hero, statuses: held(sc.statuses), intent: null },
      ...sc.enemies.map((x) => ({
        figure: FIG.foe(x.uid as number),
        statuses: held(x.statuses),
        intent: x.intentHidden === true ? { unread: true, chips: [] } : x.intent === null || neverActs(end, x.uid as number) ? null : { unread: false, chips: signs(x.uid as number, x.intent.parts) },
      })),
    ];
  },
  pending: (o) => (o.inner.screen.view === "encounter" ? (o.inner.screen.pending?.choice ?? null) : null),
  // The pictures the last step played, each with every line said in it: its act seam (the act's closing, then the next
  // act's opening; core `actEnded`, `actStarted`), then the scenes of the row it came to on the act's map (core
  // `MapView.scenes`). The pages' `over` draws them over the page until the player goes on.
  scenes: (o) => [...o.seam, ...(o.inner.run.map?.scenes ?? []).flatMap((x) => x.panels)].map((p) => ({ id: p.panel, lines: p.lines.map((l) => l.says) })),
  // On a fight, Daisy acts on the foes standing, by the names the screen gives them.
  staging: (o) => (o.inner.screen.view !== "encounter" ? null : { actor: o.inner.words?.hero ?? game.words?.hero ?? "Daisy", on: [...new Set(o.inner.screen.enemies.map((e) => e.name))], by: [] }),
};

// ---- the fixed policy ----------------------------------------------------------------------------------------------

/** A frame's state: the pack's, and the act seam the step played. */
const lt = (inner: GameState, seam: readonly EndingPanel[] = []): LtState => ({ inner, seam });

/** END TURN or HIGHBALL: the pack's own key. */
const endKey = (highball = false): string => `endTurn:${payloadOf({ lays: [], lever: highball ? "highball" : "end" })}`;

/** The fight waiting on the player's turn with no choice open, or null. */
function fightOn(s: GameState) {
  if (s.screen.screen !== "encounter") return null;
  const enc = s.screen.enc;
  return enc.phase === "player" && enc.pending === null && enc.outcome === null ? enc : null;
}

/** The train of a fight's state. */
const trainOf = (s: GameState): TrainState | null => (s.screen.screen === "encounter" ? ((s.screen.enc.mech?.[TRAIN] ?? null) as unknown as TrainState | null) : null);

/** How many cars are coupled. */
const coupled = (s: GameState): number => Object.keys(trainOf(s)?.cars ?? {}).length;

/** The turn with up to `most` cards of the hand laid, each on the next free flatcar from the locomotive: the first card the train takes there. */
function laid(g: Game, s: GameState, most: number): GameState {
  let now = s;
  for (let f = 1, n = 0; f <= (trainOf(s)?.flatcars ?? 0) && n < most; f++) {
    if (trainOf(now)?.cars[String(f)] !== undefined) continue;
    for (const { uid } of fightOn(now)?.piles.hand ?? []) {
      const lay = legalAction(g, now, actionKey({ t: "mech", id: TRAIN, payload: layPayload({ card: uid as number, flatcar: f }) }));
      const after = lay === null ? null : go(g, now, lay.action);
      if (after === null) continue;
      now = after.s;
      n++;
      break;
    }
  }
  return now;
}

/** What the policy shows a frame builder as a turn goes: the turn as it opens, with its cards laid, after each play. */
type Look = {
  opened?(s: GameState): void;
  laid?(s: GameState): void;
  played?(s: GameState): void;
};

/** The state after an action the policy chose, with its events; null when the engine refuses it. */
function go(g: Game, s: GameState, a: Action): { readonly s: GameState; readonly events: readonly EventBlock[] } | null {
  const r = step(g, s, a);
  return r.ok ? { s: r.state, events: r.events } : null;
}

/**
 * One step of the policy, whatever the page: on a fight's turn, the turn played whole (up to `most` cards laid, every play,
 * then the end); a choice open, its first answer; a reward, its card or its fitting taken; anywhere else (the chart's first
 * stop open, a station's first offer), the first action. Null when it can go no further.
 */
function policyStep(g: Game, s: GameState, most: number, look: Look = {}): { readonly s: GameState; readonly events: readonly EventBlock[] } | null {
  if (fightOn(s) !== null) {
    look.opened?.(s);
    let now = laid(g, s, most);
    look.laid?.(now);
    for (let k = 0; k < 40; k++) {
      const p = legalActions(g, now).find((l) => l.action.t === "play");
      const r = p === undefined ? null : go(g, now, p.action);
      if (r === null) break;
      now = r.s;
      if (fightOn(now) === null) return r;
      look.played?.(now);
    }
    const end = legalAction(g, now, endKey());
    return end === null ? null : go(g, now, end.action);
  }
  const legal = legalActions(g, s);
  const pick = s.screen.screen === "reward" ? (legal.find((l) => l.action.t === "takeCard") ?? legal.find((l) => l.action.t === "takeRelic")) : undefined;
  const a = (pick ?? legal[0])?.action;
  return a === undefined ? null : go(g, s, a);
}

// ---- the frames ----------------------------------------------------------------------------------------------------

/** The health a walk is played with: the policy is no player, so Daisy is made tough to see the whole line. */
const TOUGH = 99_999;

/** The game a frame's state plays under: the pack, or the pack under a variant (core `gameForRun`). */
const under = (variant: string | null): Game => (variant === null ? game : gameForRun(game, { tuning: variant }));

/** A new run's first state, under a variant when one is named (the run names it, as a save does). */
const firstState = (variant: string | null): GameState => newRun(game, { seed: seed(1), difficulty: "regular", ...(variant === null ? {} : { tuning: variant }) });

const withHealth = (s: GameState, hp: number, maxHp: number): GameState => ({ ...s, run: { ...s.run, hp, maxHp } });

/** A fight's state changed, as a frame of a moment the pack seldom deals. */
function changed(s: GameState, change: (train: TrainState, s: GameState) => void): GameState {
  const out = structuredClone(s);
  const train = trainOf(out);
  if (train !== null) change(train, out);
  return out;
}

/**
 * A fight's state with foes of these kinds come in (core `addEnemy`, as the Company Town brings its models): just in, so
 * each shows the move it makes after the coming turn.
 */
function withFoes(g: Game, s: GameState, kinds: readonly string[]): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const es = encSim({ game: g, state: out, log: createLog(false) });
  for (const k of kinds) addEnemy(es, enemyId(k), { origin: arrivalOrigin(es, enemyId(k)), cast: null, ownStep: null, from: null });
  return out;
}

/**
 * A state whose fight's hand holds `n` cards: the deck's, then copies of them past its size, every other pile empty
 * (the client template's). Built on a fight with no car coupled, so no card is in two places.
 */
export function withHand(s: GameState, n: number): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const all = Object.values(deck);
  const top = Math.max(...all.map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  // A card made in the fight takes the next number of its own.
  out.run.nextCardUid = Math.max(out.run.nextCardUid, top + Math.max(0, n - all.length) + 1);
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

/** A fight with a hand of five whose first card is a new one of this kind, and that card's uid; null off a fight. */
function holding(s: GameState, kind: string): { readonly at: GameState; readonly uid: number } | null {
  const at = withHand(s, 5);
  if (at.screen.screen !== "encounter") return null;
  const deck = at.run.deck as unknown as Record<number, CardInstance>;
  const uid = at.run.nextCardUid++;
  deck[uid] = { ...Object.values(deck)[0]!, uid: uid as never, card: kind as never, tier: 0 };
  at.screen.enc.piles.hand[0] = { uid: uid as never, paired: false };
  return { at, uid };
}

/**
 * A fight at rest with a choice from the hand open (L100: the hand-veil check reads the cards in reach under it), when a
 * card of the pack asks one: on a fight's first turn with energy to spare, each card kind of the pack in turn played
 * from a hand of five, until a play leaves a choice open with cards still in the hand. Null when no card asks one (the
 * trunk's pack, 2026-12-14: each card is one act of the train module, which never pauses).
 */
export function choiceAt(g: Game, s: GameState): GameState | null {
  if (fightOn(s) === null) return null;
  for (const kind of Object.keys(g.content.cards).sort()) {
    const held = holding(s, kind);
    if (held === null) return null;
    const { at, uid } = held;
    if (at.screen.screen !== "encounter") return null;
    at.screen.enc.player.energy = 99;
    const play = legalActions(g, at).find((l) => l.action.t === "play" && l.action.card === uid);
    const r = play === undefined ? null : go(g, at, play.action);
    const enc = r?.s.screen.screen === "encounter" ? r.s.screen.enc : null;
    if (r !== null && enc !== null && enc.pending !== null && enc.outcome === null && enc.piles.hand.length > 0) return r.s;
  }
  return null;
}

/** A page's kind as a tag (`page:fight`, `page:board`), so a reader can find the frames of a kind. */
const pageTag = (g: Game, s: GameState): string => {
  const v = observe(g, s).screen.view;
  return v === "encounter" ? "page:fight" : `page:${v}`;
};

/** The run's first fight on its first turn: Buck's cards left by the switch, which opens it. */
export function firstFight(g: Game, run: GameState): GameState {
  const leave = legalActions(g, run).find((l) => l.action.t === "mech" && l.action.payload === `${TRAIN_ACTS.buck}:pass`);
  const at = leave === undefined ? run : (go(g, run, leave.action)?.s ?? run);
  if (fightOn(at) === null) throw new Error("the run does not open on a fight once Buck's cards are answered");
  return at;
}

/** A fight's encounter and its act (`case:<id>`, `act:<n>`), so the wiring check and a reader find it; none off a fight. */
const caseTags = (s: GameState): readonly string[] => (s.screen.screen === "encounter" ? [encounterTag(s.screen.enc.caseId), `act:${s.run.act}`] : []);

/** The first turn of a case, entered from a new run's first state in the case's own act; null when it ends as it starts. */
function atEncounter(variant: string | null, c: CaseDef): GameState | null {
  const state = structuredClone(firstState(variant));
  state.run.act = c.act;
  startEncounter({ game: under(variant), state, log: createLog(false) }, { caseId: c.id, soured: false, street: c.street ? { act: c.act, day: 2 } : null });
  return fightOn(state) === null ? null : state;
}

/**
 * The case's fight played by the policy, Daisy tough, until a turn opens on a state `wanted` holds (that state, or
 * null when the fight ends first). `setup` changes the fight before its first turn is played.
 */
function fightUntil(variant: string | null, caseId: string, wanted: (s: GameState) => boolean, most = 1, setup: (s: GameState) => GameState = (s) => s): GameState | null {
  const c = (game.content.cases as Readonly<Record<string, CaseDef | undefined>>)[caseId];
  const start = c === undefined ? null : atEncounter(variant, c);
  if (start === null) return null;
  const g = under(variant);
  let s = setup(withHealth(start, TOUGH, TOUGH));
  for (let i = 0; i < 30; i++) {
    if (fightOn(s) === null) return null;
    if (wanted(s)) return s;
    const r = policyStep(g, s, most);
    if (r === null) return null;
    s = r.s;
  }
  return null;
}

/** A frame of the shop with Daisy's deck open (`removing`): `frames.place` opens it. */
export const REMOVING_TAG = "removing";

/** The frames of each variant, made once: the shell, the loops and the sweep each ask for them many times. */
const made = new Map<string | null, readonly FrameRecord[]>();

/**
 * The frames: the title, its settings and the credits (when any); the introduction's screens; a
 * seeded run played by the fixed policy (one lay a turn on the next free flatcar, every play that keeps it, then the
 * whistle; the first lead; a card or a fitting taken) with the first page of each kind it meets and each act seam it
 * crosses (a seam the content declares no picture for plays none), and a run played the same way at Daisy's own health
 * to its loss; every case's first turn with its staging blow; and fights changed to show what the pack seldom deals.
 * Under a variant (the graphics loop's `--variant`), every state is that variant's.
 */
function scripted(variant: string | null = null): readonly FrameRecord[] {
  const cached = made.get(variant);
  if (cached !== undefined) return cached;
  const g = under(variant);
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    // The credits page, for a game that credits what it takes (credits.ts).
    ...(CREDITS.length > 0 ? [{ id: "title-credits", tags: ["drawer:credits"], save: null }] : []),
  ];
  const first = firstState(variant);
  // The run's introduction over its first page, as a new run opens it: one frame of each of its screens, in order.
  introScreens(INTRO).forEach((_, i) => out.push({ id: i === 0 ? "intro" : `intro-${i + 1}`, tags: [pageTag(g, first), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`], save: lt(first) }));

  const ids = new Set<string>();
  const push = (id: string, s: LtState, tags: readonly string[] = []): void => {
    if (ids.has(id)) return;
    ids.add(id);
    out.push({ id, tags: [pageTag(g, s.inner), ...caseTags(s.inner), ...tags], save: s });
  };
  const has = (id: string): boolean => ids.has(id);
  /** Fittings offered (a hard fight's, a Wreck's better one), and the page the run goes on to once one is taken. */
  const fittingsOffered = (at: GameState): boolean => at.screen.screen === "reward" && at.screen.queue[0]?.choice !== "card";
  const offered = (at: GameState): void => {
    if (has("reward-relic")) return;
    push("reward-relic", lt(own(at)));
    const take = legalActions(g, at).find((l) => l.action.t === "takeRelic");
    const t = take === undefined ? null : go(g, at, take.action);
    if (t !== null) push("relic-taken", lt(own(t.s)));
  };

  // Daisy's own health on every frame of the walk: what she has lost, under the tough count, from her own, never under half.
  const { maxHp } = first.run;
  const own = (s: GameState): GameState => withHealth(s, Math.max(Math.ceil(maxHp / 2), maxHp - (TOUGH - s.run.hp)), maxHp);
  /**
   * The pictures a step plays: each act seam it crosses, then the scenes of the row it comes to on the act's map (core
   * `MapView.scenes`), a frame of each picture (`seam:<k>`, the pictures gone on from); the state after it.
   */
  const seamFrames = (r: { readonly s: GameState; readonly events: readonly EventBlock[] }, before: GameState): GameState => {
    const seam = seamOf(r.events);
    let k = 0;
    for (; k < inPictures(seam).length; k++) push(`seam-${before.run.act}${k === 0 ? "" : `-${k + 1}`}`, lt(own(r.s), seam), [`seam:${k}`]);
    for (const x of observe(g, r.s).run.map?.scenes ?? [])
      for (let i = 0; i < inPictures(x.panels).length; i++, k++) push(`scene-${x.id}${i === 0 ? "" : `-${i + 1}`}`, lt(own(r.s), seam), [`seam:${k}`]);
    return r.s;
  };
  /** The kind of stop a map's stop is, by what the chassis does there (content `StopDoes`), or null. */
  const stopDoes = (at: GameState, stop: string): string | null => {
    const kind = at.run.map?.stops.find((x) => x.id === stop)?.kind;
    return kind === undefined ? null : (g.content.map?.kinds[kind]?.does.does ?? null);
  };

  // The walk: the whole line, Daisy tough.
  let s = withHealth(first, TOUGH, TOUGH);
  // What the last fight won paid, for the reward's page (`won:` tag; the page's heading and haul); a Pick-up the last
  // step made, for the chart's note (`picked:` tag).
  let won: Won | null = null;
  let picked: number | null = null;
  for (let i = 0; i < 2000 && s.screen.screen !== "over"; i++) {
    const o = observe(g, s);
    const sc = o.screen;
    if (sc.view === "encounter" && fightOn(s) !== null) {
      const foes = sc.enemies.length;
      const look: Look = {
        opened: (at) => {
          const page = lt(own(at));
          push(foes === 1 ? "fight" : `fight-${foes}`, page);
          if (foes === 1) push("fight-deck", page, ["drawer:deck"]);
          if (foes === 1) push("fight-map", page, ["drawer:map"]);
          if (sc.hand.length >= 10) push("fight-hand-10", page);
          const train = trainOf(at);
          // The highball offered where it does something: a car coupled to run, or Drag to clear.
          if ((coupled(at) > 0 || (train?.drag ?? 0) > 0) && legalAction(g, at, endKey(true)) !== null) push("fight-highball", page);
          if (train !== null && Object.keys(train.boarders).length > 0) push("fight-aboard", page);
          if (train !== null && train.drag > 0) push("fight-drag", page);
          if (train !== null && train.hook.length > 0) push("fight-hook", page);
          if (train !== null && train.built >= 2) push("fight-town", page);
          // A card picked up with more than one foe to take it (`aim:<uid>`): its foes' drop boxes and plates.
          const aimed = o.legal.filter((l) => l.action.t === "play" && l.action.target !== null);
          const many = aimed.find((l) => aimed.filter((x) => (x.action as { card: number }).card === (l.action as { card: number }).card).length > 1);
          if (many !== undefined) push("fight-aim", page, [`aim:${(many.action as { card: number }).card}`]);
        },
        laid: (at) => {
          if ((trainOf(at)?.laid.length ?? 0) > 0) push("fight-lay", lt(own(at)));
          // A train with coupled cars, the whistle's forecast over them.
          if (coupled(at) >= 2) push("fight-train", lt(own(at)));
        },
        played: (at) => push("fight-played", lt(own(at))),
      };
      const r = policyStep(g, s, 1, look);
      if (r === null) break;
      won = wonBy({ inner: o } as LtObs, { inner: observe(g, r.s) } as LtObs, r.events as Log<LtEvent>);
      s = seamFrames(r, s);
      continue;
    }
    if (sc.view === "board" && o.legal.some((l) => l.action.t === "mech" && l.action.payload.startsWith(`${TRAIN_ACTS.buck}:`))) {
      // Buck's cards, held out before the run goes on; the pages of the chart are the boards after them. On a phone he has said who he is by then.
      push("run-buck", lt(own(s)), ["seam:1", ...(picked === null ? [] : [pickedTag(picked)])]);
    } else if (sc.view === "board") {
      // Each board by what it offers (the stops of the next row, a stop's offers), a Pick-up just made
      // said under the chart; the first with two stops open or more (the chart's choice, read against the act ahead:
      // screen.map-shows-ahead); the first where a stop asks something.
      const kinds = [...new Set(o.legal.map((l) => l.action.t))].sort().join("+");
      push(`run-${kinds}`, lt(own(s)));
      if (o.legal.filter((l) => l.action.t === "travel").length >= 2) push("run-ways", lt(own(s)));
      if (o.legal.some((l) => l.action.t === "mech" && l.action.payload.startsWith(ROAD_ACT))) push("run-stop", lt(own(s)));
      // And the first of each kind of stop that asks (`run-pickup`, `run-wreck`, `run-unknown`, `run-deal`), and of a page asking which card.
      const now = stopNow(g, s.run);
      if (now !== null) push(now.asking ? "run-which" : `run-${now.kind}`, lt(own(s)));
      if (picked !== null) push("run-picked", lt(own(s)), [pickedTag(picked)]);
      // From the first board that offers each, taken aside: a station's drink at a health it heals, the engine shed, the shop's stop.
      for (const [what, id] of [["rest", "rest"], ["fence", "shop"], ["study", "shed"]] as const) {
        if (has(id)) continue;
        const l = o.legal.find((x) => (x.action.t === "offDuty" && x.action.what === what) || (x.action.t === "travel" && stopDoes(s, x.action.stop) === what));
        const from = what === "rest" ? withHealth(s, Math.ceil(maxHp * 0.6), maxHp) : own(s);
        const t = l === undefined ? null : go(g, from, l.action);
        if (t === null) continue;
        push(id, lt(t.s), what === "rest" ? [`rest:${t.s.run.hp - from.run.hp}`] : []);
        // The shop with Daisy's deck open to take a card off her hands (LN539: it opens only on a press of its control).
        if (what === "fence") push("shop-remove", lt(t.s), [REMOVING_TAG]);
      }
      // The chart with a Berth's card to pick under it (the Berth held, no card in it yet), the card picked and the carriages it may ride, and the card set (`berthed:`).
      if (!has("run-berth")) {
        const b = own(withBerth(s));
        push("run-berth", lt(b));
        const act = (at: GameState, on: string) => legalActions(g, at).find((l) => l.action.t === "mech" && l.action.payload.startsWith(on));
        const card = act(b, "berth:");
        const asks = card === undefined ? null : go(g, b, card.action);
        if (asks !== null) push("run-berth-carriage", lt(asks.s));
        const pick = asks === null ? undefined : act(asks.s, "berth_2:");
        const t = asks === null || pick === undefined ? null : go(g, asks.s, pick.action);
        const set = t === null || pick === undefined || pick.action.t !== "mech" ? null : berthSetBy(pick.action, { inner: observe(g, t.s) } as LtObs);
        if (t !== null && set !== null) push("run-berth-set", lt(t.s), [berthTag(set)]);
      }
    } else if (sc.view === "reward" && sc.choice.choice === "card") {
      // The reward of a fight that hurt her: its page says what she was paid and what she was healed.
      if (won !== null && won.heal > 0) push("reward", lt(own(s)), [wonTag(won)]);
    } else if (sc.view === "reward") {
      offered(s);
    } else if (sc.view !== "encounter") {
      push(sc.view, lt(own(s)));
    }
    const r = policyStep(g, s, 1);
    if (r === null) break;
    picked = r.s.screen.screen === "board" ? pickedBy(r.events as Log<LtEvent>) : null;
    s = seamFrames(r, s);
  }
  if (s.screen.screen === "over") push(`ending-${s.screen.result}`, lt(own(s)));

  // The same policy at Daisy's own health, to the run's loss.
  let lost = first;
  for (let i = 0; i < 2000 && lost.screen.screen !== "over"; i++) {
    const r = policyStep(g, lost, 1);
    if (r === null) break;
    lost = r.s;
  }
  if (lost.screen.screen === "over" && lost.screen.result === "lost") push("ending-lost", lt(lost));

  // What the walk may not meet on the chart, from the first seed's run whose policy, Daisy tough, comes to it: a board with
  // two stops open or more in Act 1; what a stop of the road asks, such a stop taken where the chart offers one; the fittings
  // a hard fight pays, by the same.
  const asks = (t: GameState): boolean => legalActions(g, t).some((l) => l.action.t === "mech" && l.action.payload.startsWith(ROAD_ACT));
  const askingStop = (t: GameState, stop: string): boolean => {
    const kind = t.run.map?.stops.find((x) => x.id === stop)?.kind;
    const d = kind === undefined ? undefined : g.content.map?.kinds[kind]?.does;
    return d?.does === "event";
  };
  const chartFinds: readonly (readonly [id: string, act: number | null, want: (t: GameState) => boolean, prefer: (t: GameState, stop: string) => boolean])[] = [
    ["run-ways", 1, (t) => t.screen.screen === "board" && legalActions(g, t).filter((l) => l.action.t === "travel").length >= 2, () => false],
    ["run-stop", null, (t) => t.screen.screen === "board" && asks(t), askingStop],
    ["reward-relic", null, fittingsOffered, (t, stop) => t.run.map?.stops.find((x) => x.id === stop)?.kind === "hard"],
  ];
  for (const [id, act, want, prefer] of chartFinds) {
    for (let k = 2; k <= 40 && !has(id); k++) {
      let t: GameState = withHealth(newRun(g, { seed: seed(k), difficulty: "regular", ...(variant === null ? {} : { tuning: variant }) }), TOUGH, TOUGH);
      for (let i = 0; i < 2000 && t.screen.screen !== "over" && (act === null || t.run.act <= act); i++) {
        if (want(t)) {
          if (id === "reward-relic") offered(t);
          else push(id, lt(own(t)));
          break;
        }
        const to = t.screen.screen === "board" ? legalActions(g, t).find((l) => l.action.t === "travel" && prefer(t, l.action.stop)) : undefined;
        const r = to === undefined ? policyStep(g, t, 1) : go(g, t, to.action);
        if (r === null) break;
        t = r.s;
      }
    }
  }

  // What the walk may not meet, built on a fight's state: each from the case that deals it, played by the policy.
  const opening = firstFight(g, first);
  if (!has("fight-hand-10")) push("fight-hand-10", lt(withHand(opening, 10)));
  push("fight-hand-15", lt(withHand(opening, 15)));
  const choice = choiceAt(g, opening);
  if (choice !== null) push("fight-choice", lt(choice));
  const rare: readonly (readonly [string, string, (x: GameState) => boolean])[] = [
    ["fight-aboard", "a1_rustlers", (x) => Object.keys(trainOf(x)?.boarders ?? {}).length > 0],
    ["fight-drag", "a1_gate", (x) => (trainOf(x)?.drag ?? 0) > 0],
    ["fight-hook", "a1_hangman", (x) => (trainOf(x)?.hook.length ?? 0) > 0],
    ["fight-town", "a2_town", (x) => (trainOf(x)?.built ?? 0) >= 2],
  ];
  for (const [id, caseId, wanted] of rare) {
    if (has(id)) continue;
    const at = fightUntil(variant, caseId, wanted);
    if (at !== null) push(id, lt(own(at)));
  }
  // A foe in each place the line has (LN219; the stage scene Codex draws by, LN342): one aboard a car, one ahead on the
  // line, one alongside, the last two brought in on the aboard fight.
  const aboard = out.find((f) => f.id === "fight-aboard")?.save as LtState | undefined;
  if (aboard !== undefined) push("fight-three-places", lt(withFoes(g, aboard.inner, ["yard_bull", "heeler"])));
  // Ten flatcars (Long Siding, LN290), the policy laying all it can on each turn of a long fight until most are coupled.
  const long = fightUntil(variant, "a2_gang", (x) => coupled(x) >= 6, 3, (x) => changed(x, (train) => void (train.flatcars = 10)));
  if (long !== null) push("fight-ten-flatcars", lt(own(long)));
  // Act 3's burning ties past the first turn, the policy laying a card a turn until every flatcar's car is coupled: the
  // fight as it stands most of its length, the opening line said and gone (art/screens.ts FRAMES, Over the Moon's
  // screen; G1 r2, LN221, LN222).
  const ties = fightUntil(variant, "a3_ties", (x) => coupled(x) >= (trainOf(x)?.flatcars ?? Number.POSITIVE_INFINITY));
  if (ties !== null) push("fight-a3-coupled", lt(own(ties)));
  // The Slag Run (content starts.ts): its first turn, four carriages coupled and two foes to choose between.
  push("fight-slag", lt(startState(g, "slag", seed(2))));
  // A Mail Car laid: the card it draws as the turn ends is kept for the next one, said beside the draw pile (ahead.tsx `NextTurn`).
  const mail = holding(opening, "mail_car");
  const kept = mail === null ? null : go(g, mail.at, { t: "mech", id: TRAIN, payload: layPayload({ card: mail.uid, flatcar: 1 }) });
  if (kept !== null) push("fight-next-turn", lt(kept.s));

  // Every case of the pack, by act: its first turn, entered in its own act. Its staging (page.ts STAGING_TAG): the
  // turn's first blow, held where it lands (MOMENT_TAG), at each motion level; a frame at rest shows nobody acting.
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of cases) {
    const at = atEncounter(variant, c);
    if (at === null) continue;
    push(`encounter-${c.id}`, lt(at));
    const blow = legalActions(g, at).find((l) => l.action.t === "play" && l.action.target !== null);
    if (blow !== undefined) for (const level of ["light", "off", "lively"]) push(`encounter-${c.id}-blow-${level}`, lt(at), [STAGING_TAG, `${MOMENT_TAG}:${blow.key}`, `${MOTION_TAG}:${level}`]);
  }
  made.set(variant, out);
  return out;
}

/** The state with the Berth bolted on and no card in it: the train's hub then offers it each card of the deck. */
function withBerth(s: GameState): GameState {
  const b = structuredClone(s);
  if (!b.run.relics.includes(fitting(BERTH))) b.run.relics.push(fitting(BERTH));
  return b;
}

/** A Berth's card just set, as a frame's tag (`berthed:<flatcar>:<the card's name>`), which `frames.place` opens. */
const berthTag = (b: BerthSet): string => `berthed:${b.flatcar}:${encodeURIComponent(b.name)}`;

/** A `berthed` tag's value read back, or null. */
function berthOfTag(v: string | undefined): BerthSet | null {
  const m = v === undefined ? null : /^(\d+):(.*)$/.exec(v);
  return m === null ? null : { flatcar: Number(m[1]), name: decodeURIComponent(m[2]!) };
}

/** A Pick-up just made, as a frame's tag (`picked:<the flatcars now, 0 at the cap>`), which `frames.place` opens. */
const pickedTag = (n: number): string => `picked:${n}`;

/** A tag's value (`rest:7` → "7"), or undefined. */
const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`) and the introduction itself. Here:
  // `rest:<n>` opens the page a station that healed n opens; `seam:<n>` goes on from n pictures the step played (its act seam, its row's scenes); `aim:<uid>`
  // picks up that card, waiting for its foe; `won:` says what the fight paid; `berthed:` says the Berth's card just set;
  // `picked:<n>` says the Pick-up just made; `removing` opens the shop's deck to take a card off Daisy's hands.
  place: (tags, send) => {
    const rest = tagValue(tags, "rest");
    if (rest !== undefined) send({ kind: "local", msg: { t: "rested", rest: { heal: Number(rest) } } });
    for (let k = Number(tagValue(tags, "seam") ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "seam" } });
    const aim = tagValue(tags, "aim");
    if (aim !== undefined) send({ kind: "local", msg: { t: "aim", card: Number(aim) } });
    const won = wonOfTag(tagValue(tags, "won"));
    if (won !== null) send({ kind: "local", msg: { t: "won", won } });
    const berthed = berthOfTag(tagValue(tags, "berthed"));
    if (berthed !== null) send({ kind: "local", msg: { t: "berthed", berthed } });
    const picked = tagValue(tags, "picked");
    if (picked !== undefined) send({ kind: "local", msg: { t: "picked", flatcars: Number(picked) } });
    if (tags.includes(REMOVING_TAG)) send({ kind: "local", msg: { t: "removing", open: true } });
  },
};
