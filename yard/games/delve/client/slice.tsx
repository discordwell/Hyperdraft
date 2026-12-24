// Delve's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action: a hand
// card picked up by a click, waiting for a block's click (a drag needs none); the card the forge raised on its page; a
// fight's opening; and the health a fight's end or a rest gave back. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick; a pick whose card left the hand, or was laid, goes; Escape lets go of
// it. Nothing is played over the page: the story's interruptions were taken out at the owner's ask (2026-12-13, through
// Codex: no intro, no row scene, no act seam's or ending's pictures).

import type { CardView } from "../../../packages/core/src/index.ts";
import { dugBy, paysAt } from "./place-times.ts";
import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { forgeOffers, forgePlaces, forgeStands, forgeTiles } from "./views.tsx";
import { hintsAfter } from "./hints.tsx";
import { encounterOf, lineKeyOf, packOf } from "./table.tsx";
import { NIGHT_ACT } from "../mechanics/course/bunk.ts";
import type { DelveEvent, DelveObs, DelveView, Fell, Gained, GivenNow, HintId, Local, Opening, PaidNow, Raised, Shape, Spent } from "./shape.tsx";
import { HINT_IDS, actWord } from "./shape.tsx";
import { tookOff } from "./taken.tsx";
import { walkOf } from "./walk.tsx";

// G2 (the architect, 2026-12-12): a card's peek held open, the first-time hints done and the credits are local too
// (shape.tsx `Local`). A step closes the peek and the credits; the hints done grow with each step (hints.tsx
// `hintsAfter`) and a reload keeps them (`kept`); Escape closes the peek, then lets go of the pick.
const NONE: Local = { aim: null, raised: null, opening: null, rested: 0, peek: null, hintsDone: [], credits: false };

/** The hints done as a save keeps them: ids of the game's hints, in order, each once. */
const hintsRead = (raw: unknown): readonly HintId[] | null => {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { hintsDone?: unknown }).hintsDone)) return null;
  const ids = (raw as { hintsDone: readonly unknown[] }).hintsDone;
  return HINT_IDS.filter((h) => ids.includes(h));
};

/** What a fight's end put in the run, as a save keeps it; null for anything else. */
function gainedRead(raw: unknown): Gained | null {
  if (typeof raw !== "object" || raw === null) return null;
  const g = raw as { readonly gold?: unknown; readonly ore?: unknown };
  const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0;
  if (!whole(g.gold) || !Array.isArray(g.ore)) return null;
  const ore = (g.ore as readonly unknown[]).flatMap((x) => {
    const o = (typeof x === "object" && x !== null ? x : {}) as { readonly metal?: unknown; readonly n?: unknown };
    return whole(o.metal) && whole(o.n) && o.n > 0 ? [{ metal: o.metal, n: o.n }] : [];
  });
  return g.gold === 0 && ore.length === 0 ? null : { gold: g.gold, ore };
}

/**
 * Who lies there after a fight won: the one its last Work felled last, and where he stood in the line as that Work began, with
 * whoever came in during it at its end. Regression (2026-12-24): it was the last in the line, whoever fell last, and he whom the
 * last blow threw down in front of him was gone from the page after it.
 */
export function fellOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">, local: Pick<Local, "fell">): Fell | null {
  if (leavesReward(step)) return local.fell ?? null;
  if (step.after.inner.screen.view !== "reward") return null;
  const was = step.before.inner.screen;
  if (was.view !== "encounter") return local.fell ?? null;
  const told = events(step.shown), line = new Map(was.enemies.map((x) => [x.uid as unknown as number, x.enemy as string]));
  for (const e of told) if (e.e === "arrived" && !line.has(e.enemy as unknown as number)) line.set(e.enemy as unknown as number, e.def);
  const last = told.findLast((e): e is Extract<DelveEvent, { readonly e: "defeated" }> => e.e === "defeated" && e.how !== "fled"), all = [...line], at = last === undefined ? -1 : all.findIndex(([uid]) => uid === (last.enemy as unknown as number)), i = at < 0 ? all.length - 1 : at;
  return all[i] === undefined ? null : { enemy: all[i][1], i, of: all.length, pack: packOf(step.before, was) };
}
/** The same as a save keeps it. */
function fellRead(raw: unknown): Fell | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { enemy, i, of, pack } = raw as { readonly enemy?: unknown; readonly i?: unknown; readonly of?: unknown; readonly pack?: unknown };
  return typeof enemy === "string" && Object.hasOwn(game.content.enemies, enemy) && Number.isInteger(i) && Number.isInteger(of) && (i as number) >= 0 && (of as number) > (i as number) && (of as number) < 9 ? { enemy, i: i as number, of: of as number, ...(Number.isInteger(pack) && (pack as number) > 0 && (pack as number) < 20 ? { pack: pack as number } : {}) } : null;
}

/** What the forge raised on the kind of page that stands there; null on any other. */
const raisedOn = (raised: Raised | null, page: DelveObs | null): Raised | null => (raised !== null && raised.on === page?.inner.screen.view ? raised : null);

/** Every event of a step's log, depth first. */
const events = (log: Committed<Shape>["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));

/**
 * The opening a step brings to a fight's stage: an act it began, by its number and its place ("Act two", "The King's
 * Stair"), or a boss's fight it opened, by the boss's name; null for any other step (T7 r3 fixer, 2026-12-09,
 * looker-rules 4, looker-first-timer F10: after the Great Tor the next act's first fight opened with nothing on the
 * screen to say Act 1 was over or where Wren was, and the Tor's own fight opened straight after a reward with no name).
 */
export function openingOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">): Omit<Opening, "n"> | null {
  const after = step.after.inner.screen;
  if (after.view !== "encounter") return null;
  const act = events(step.shown).find((e): e is Extract<DelveEvent, { readonly e: "actStarted" }> => e.e === "actStarted");
  if (act !== undefined) return { over: `Act ${actWord(act.act)}`, title: act.name };
  const was = step.before.inner.screen;
  const boss = after.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss");
  const fresh = was.view !== "encounter" || was.case.id !== after.case.id;
  // Over a boss's name, that this is the act's last fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7: the Great Tor
  // opened like any fight, and nothing said it was the last of Act 1).
  if (fresh && boss !== undefined) return { over: `Act ${actWord(step.after.inner.run.act)}'s last fight`, title: boss.name };
  // Any other fight opens with its room's name over the stage, and says nothing more (2026-12-23, content/told.ts).
  return fresh ? { over: null, title: after.case.name } : null;
}

/**
 * How many cards the fight a step opened deals, and which of them are more than the last fight opened with (2026-12-23, the
 * coordinator: "As a fight opens with a larger hand than the last one had, the card more is seen to come in as the extra
 * one (once, no words)"). Any other step keeps the count and has none more.
 */
export function handOpened(step: Pick<Committed<Shape>, "before" | "after">, local: Pick<Local, "hand">): { readonly hand: number | null; readonly more: readonly number[] } {
  const was = step.before.inner.screen;
  const now = step.after.inner.screen;
  const last = local.hand ?? null;
  if (now.view !== "encounter" || (was.view === "encounter" && was.case.id === now.case.id)) return { hand: last, more: [] };
  const uids = now.hand.map((c) => c.uid as unknown as number);
  return { hand: uids.length, more: last === null || uids.length <= last ? [] : uids.slice(last) };
}

const leavesReward = (step: Pick<Committed<Shape>, "before" | "after">): boolean => step.before.inner.screen.view === "reward" && step.after.inner.screen.view !== "reward";

/**
 * The health Wren got back as a fight ended (the heal after a fight won), kept while its reward stands, and through the
 * step that leaves it, whose page it still is while what she took flies (2026-12-23: the marks went as a card was
 * pressed, and the line beside them jumped), so the reward can say it, or from the choice taken at an event, while its page stands (2026-12-23) (T7 r6 fixer, 2026-12-09, looker-first-timer F10: the heal was said only in the screen reader's line, and the
 * top bar's health changed with no word).
 */
export function healedOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">, local: Pick<Local, "healed">): number {
  const chose = (step.after.event?.chose ?? null) !== null;
  if (leavesReward(step)) return local.healed ?? 0;
  if (step.after.inner.screen.view !== "reward" && !chose) return 0;
  if (chose ? step.before.event?.chose !== null : step.before.inner.screen.view !== "encounter") return local.healed ?? 0;
  return events(step.shown).reduce((n, e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
}

/**
 * What a fight's end put in the run, kept while its reward stands and through the step that leaves it (`healedOf`), so the reward can draw it: the gold, and the ore by
 * metal, each the step's own change (G2 r1 p1, looker-rules 5, looker-first-timer F9: the reward said the heal, and the
 * fight's 15 gold and the ore it dug went onto the bar of then with no word). Null off a reward, and when it put in nothing.
 */
export function gainedOf(step: Pick<Committed<Shape>, "before" | "after">, local: Pick<Local, "gained">): Gained | null {
  if (leavesReward(step)) return local.gained ?? null;
  if (step.after.inner.screen.view !== "reward") return null;
  if (step.before.inner.screen.view !== "encounter") return local.gained ?? null;
  const gold = Math.max(0, step.after.inner.run.gold - step.before.inner.run.gold);
  const metals = [...new Set([...Object.keys(step.before.ore), ...Object.keys(step.after.ore)])].map(Number).sort((a, b) => a - b);
  const ore = metals.flatMap((metal) => {
    const n = (step.after.ore[String(metal)] ?? 0) - (step.before.ore[String(metal)] ?? 0);
    return n > 0 ? [{ metal, n }] : [];
  });
  return gold === 0 && ore.length === 0 ? null : { gold, ore };
}

/**
 * The night a step spent at the bunk (content/map.ts `bunk`): asleep, at the forge or with a card burned; null for any
 * other step. Each ends the day (core run/days.ts), so the step may come to the run page, a fight or the boss's.
 */
export function nightOf(step: Pick<Committed<Shape>, "before" | "after" | "action">): { readonly on: "sleep"; readonly heals: number } | Spent | null {
  const a = step.action.t === "inner" ? step.action.action : null;
  if (a?.t === "offDuty" && a.what === "rest") return { on: "sleep", heals: Math.max(0, step.after.inner.run.hp - step.before.inner.run.hp) };
  const [, on, uid] = (a?.t === "mech" ? NIGHT_ACT.exec(a.payload) : null) ?? [];
  const card = (o: Committed<Shape>["before"]) => o.inner.run.deck.find((c) => String(c.uid) === uid);
  const was = card(step.before);
  const is = card(step.after);
  if (on === "sit" && is !== undefined) return { on, uid: is.uid as unknown as number, tier: is.tier };
  if (on !== "burn" || was === undefined) return null;
  const copies = (o: Committed<Shape>["before"]) => o.inner.run.deck.filter((c) => c.card === was.card && c.tier === was.tier).length;
  return { on, card: was, n: copies(step.before) - copies(step.after) };
}

/** What a step gave to keep at an event, dug or chosen at, at the trader's, or on a night at the forge (`night`); null for any other step. */
export function givenBy(step: Pick<Committed<Shape>, "before" | "after">, night: ReturnType<typeof nightOf>): GivenNow | null {
  const { relics: hadRelics, deck: hadCards } = step.before.inner.run;
  const { relics, deck } = step.after.inner.run;
  if (night !== null) return night.on === "sit" ? { relics: [], cards: [night.uid] } : null;
  if (step.after.event === undefined && step.after.inner.screen.view !== "fence") return null;
  const given = {
    relics: relics.flatMap((r) => (hadRelics.some((x) => x.relic === r.relic) ? [] : [r.relic as string])),
    cards: deck.flatMap((c) => (hadCards.some((x) => x.uid === c.uid) ? [] : [c.uid as unknown as number])),
  };
  return given.relics.length + given.cards.length === 0 ? null : given;
}

/** What a step at the stall, or at an event's place, paid with; null for any other step, and for one that leaves it. */
export function paidBy(step: Pick<Committed<Shape>, "before" | "after" | "action">): PaidNow | null {
  const { before, after, action: a } = step;
  if (paysAt(before.event, after.event)) {
    const left = before.inner.run.deck.find((c) => after.inner.run.deck.every((x) => x.uid !== c.uid));
    return { card: left ?? null, crushed: false, gold: Math.max(0, before.inner.run.gold - after.inner.run.gold) };
  }
  if (a.t !== "inner" || before.inner.screen.view !== "fence" || after.inner.screen.view !== "fence") return null;
  const crushed = removedBy(step), gave = a.action.t === "tradeCard" ? (a.action.give as unknown) : null;
  return { card: crushed ?? before.inner.run.deck.find((c) => (c.uid as unknown) === gave) ?? null, crushed: crushed !== null, gold: Math.max(0, before.inner.run.gold - after.inner.run.gold) };
}

/**
 * The card a step had the trader take out of the deck (a `removeCard`), as the deck held it before the step; null for any
 * other step (G2 r1 p1, looker-first-timer F2: after a removal no word said which card went).
 */
export function removedBy(step: Pick<Committed<Shape>, "before" | "action">): CardView | null {
  const a = step.action;
  if (a.t !== "inner" || a.action.t !== "removeCard") return null;
  const uid = a.action.card as unknown;
  return step.before.inner.run.deck.find((c) => (c.uid as unknown) === uid) ?? null;
}

/**
 * Escape (`Slice.cancel`): a peek held open closes, else the deck opened at the trader's shuts with nothing taken (LN539),
 * else what was pressed there to trade is let go,
 * else the bunk's list with the night still to spend, else the pick goes, or nothing is held.
 */
export const cancel = (l: Local): Local | null => {
  if ((l.peek ?? null) !== null) return { ...l, peek: null };
  if (l.removing === true) return { ...l, removing: false, removes: null };
  if ((l.picked ?? null) !== null) return { ...l, picked: null, refused: null };
  if ((l.night ?? null) !== null) return { ...l, night: null, nightPick: null };
  return l.aim === null ? null : { ...l, aim: null };
};
/** What only a page's films are told by. A page gone back to has none of it, as after a reload, and stands finished (as asked, 2026-12-24). */
const TOLD = { walk: null, passes: null, given: null, paid: null, dug: null, took: null } as const;

/**
 * The view on the page it is seen on. A Work's replay is over once whoever walks stands in his place, and its last event,
 * the row cleared, comes before that: till the page turns to the next turn, the Work on it stays done. Regression
 * (2026-12-24): for that while the walls it had built were gone from their blocks, and its old forecast stood there again.
 */
function viewOn(page: DelveObs | null, v: DelveView | null): DelveView | null {
  const was = encounterOf(page?.inner ?? null)?.turn, now = v?.inner.encounter?.turn;
  return v === null || v.fired > 0 || page?.turn == null || was === undefined || now === undefined || was === now ? v : { ...v, fired: page.turn.fires.length };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({
    obs: i.obs,
    shown: i.shown,
    view: viewOn(i.shown ?? i.obs, i.view),
    legal: i.legal,
    aim: i.local.aim,
    raised: raisedOn(i.local.raised, i.shown ?? i.obs),
    opening: i.local.opening,
    linePassed: i.local.linePassed ?? null,
    healed: i.local.healed ?? 0,
    gained: i.local.gained ?? null,
    fell: i.local.fell ?? null,
    rested: i.local.rested,
    spent: i.local.spent ?? null,
    passes: i.local.passes ?? null,
    night: i.local.night ?? null,
    nightPick: i.local.nightPick ?? null,
    peek: i.local.peek ?? null,
    hintsDone: i.local.hintsDone ?? [],
    credits: i.local.credits ?? false,
    removed: i.local.removed ?? null,
    removing: i.local.removing ?? false,
    removes: i.local.removes ?? null,
    more: i.local.more ?? [],
    given: i.local.given ?? null,
    paid: i.local.paid ?? null,
    dug: i.local.dug ?? null,
    picked: i.local.picked ?? null,
    refused: i.local.refused ?? null,
    walk: i.local.walk ?? null,
    took: i.local.took ?? null,
    ...(i.shell.back === true ? TOLD : {}),
    shell: i.shell,
  }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rested: msg.heal };
      case "peek":
        return { ...local, peek: msg.card };
      case "credits":
        return { ...local, credits: true };
      case "removing":
        return { ...local, removing: msg.open, removes: msg.open ? (msg.card ?? null) : null };
      case "picked":
        return { ...local, picked: msg.pick, refused: null };
      case "refused":
        return { ...local, picked: msg.why === null ? { mine: msg.uid, hers: null } : null, refused: { uid: msg.uid, why: msg.why, n: (local.refused?.n ?? 0) + 1 } };
      case "night":
        return { ...local, night: msg.open, nightPick: msg.pick ?? null };
    }
  },
  // Every local message writes the save again (the shell's store), CONTINUE's among them. What a fight's end gave back and
  // put in the run is kept, while its reward stands, so a reload there still says it
  // (G2 r2, looker-first-timer F10: after a reload on the reward page, "+15 gold +4 ore" was gone from beside "You won
  // the fight.").
  // A save from before the hints were the device's keeps its hints done too, read beside the device's.
  kept: {
    write: (local) => ({ healed: local.healed ?? 0, gained: local.gained ?? null, fell: local.fell ?? null, hand: local.hand ?? null }),
    read: (raw) => {
      if (typeof raw !== "object" || raw === null) return null;
      const r = raw as { readonly healed?: unknown; readonly gained?: unknown; readonly fell?: unknown; readonly hand?: unknown };
      const count = (n: unknown): number => (typeof n === "number" && Number.isInteger(n) && n > 0 ? n : 0);
      return { ...NONE, hintsDone: hintsRead(raw) ?? [], healed: count(r.healed), gained: gainedRead(r.gained), fell: fellRead(r.fell), hand: count(r.hand) || null };
    },
  },
  // The hints done are the device's, across runs (`Slice.device`; ask G2-device-flags, answered by harness HV-c,
  // dfadb46ca). Regression (the join of block world's two lines, 2026-12-13): they rode the save, which a new run
  // replaces, so every new run showed every first-fight hint again.
  device: {
    write: (local) => ({ hintsDone: local.hintsDone ?? [] }),
    read: (raw, local) => {
      const kept = hintsRead(raw) ?? [];
      return { ...local, hintsDone: HINT_IDS.filter((h) => kept.includes(h) || (local.hintsDone ?? []).includes(h)) };
    },
  },
  // A forge's raise is kept for its page, so the page shows the card raised and keeps the forge's place (T7 r1 p1 fixer,
  // 2026-12-09, looker-first-timer F11: after a raise the forge's row went and the reward's cards jumped down, and
  // nothing showed the card raised).
  onStep: (step, local) => {
    const offers = forgeOffers(step.before, step.before.legal);
    const offer = offers.find((f) => f.key === step.key);
    const forged = offer?.card ?? null;
    const made = raisedOn(local.raised, step.before);
    const places = forged === null ? [] : forgePlaces(forgeStands(step.before, forgeTiles(step.before, step.before.legal), made?.places));
    const opened = openingOf(step);
    const night = nightOf(step);
    // What was raised keeps its place while the forge it was raised at stands: past a dig on and a keepsake taken too, and
    // while the card she takes flies from the page. Regression (a run filmed 2026-12-23): with too little ore left for
    // another raise, every tile on the ledge went in one frame as the card was taken.
    const same = step.before.inner.screen.view === "reward" && (step.after.inner.screen.view === "reward" || leavesReward(step));
    // A raise paid for on the page after a night leaves that page standing.
    const stays = forged !== null && step.after.inner.screen.view === "board";
    return {
      aim: null,
      raised: forged === null ? (same ? made : null) : { on: step.before.inner.screen.view, uid: forged.uid as unknown as number, tier: offer!.to, places, opened: made?.opened ?? places.length, paid: offer!.ore === null ? null : { metal: offer!.ore.metal, n: offer!.ore.n } },
      opening: opened === null ? null : { ...opened, n: (local.opening?.n ?? 0) + 1 },
      // A4 carry (2026-12-19; ADDENDUM 10 item 6a): a line the stage held as the player acted is passed, a lay among the
      // acts, so it goes at the first action and stays gone (fight.tsx `StageLine` lets it go after a few seconds too).
      linePassed: lineKeyOf(step.before) ?? local.linePassed ?? null,
      healed: healedOf(step, local),
      gained: gainedOf(step, local),
      fell: fellOf(step, local),
      rested: night?.on === "sleep" ? night.heals : stays ? local.rested : 0,
      spent: night !== null && night.on !== "sleep" ? night : stays ? (local.spent ?? null) : null,
      passes: night?.on ?? null,
      night: null,
      nightPick: null,
      peek: null,
      hintsDone: hintsAfter(step, local.hintsDone ?? []),
      credits: false,
      removed: removedBy(step),
      removing: false,
      removes: null,
      ...handOpened(step, local),
      given: givenBy(step, night),
      paid: paidBy(step),
      dug: dugBy(step.before.event, step.after.event),
      picked: null,
      refused: null,
      walk: walkOf(step.before, step.after),
      took: tookOff(step),
    };
  },
  // A turn's `spots` hold every hand card not laid: a pick of any other card, or with no turn open, goes.
  onSettle: (obs, local) => (local.aim !== null && obs.turn?.spots[local.aim] !== undefined ? local : { ...local, aim: null, walk: null, took: null }),
  cancel,
};
