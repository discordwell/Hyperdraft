// What the card in your hand would do, shown on the foes before you let go of it: the play itself, run on a copy.

import type { CSSProperties } from "react";
import { Fragment, useRef } from "react";
import type { EncounterView, EnemyId, GameEvent, GameState, IntentView } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { useBesideArrow } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { FoesView } from "../mechanics/foes.ts";
import type { WickView } from "../mechanics/wick.ts";
import { wickOf } from "../mechanics/wick.ts";
import type { Placed } from "./table.tsx";
import { HERO } from "./table.tsx";
import { played } from "./played.ts";
import { Sums } from "./token.tsx";
import type { TurnEnd } from "./turn-end.ts";
import { flat, nextEnergyOf, turnEndOf, unseen, wonOf } from "./turn-end.ts";

/** What the play gives beside its blows: Block, health back, a status, each by its glyph; below 0 what it takes from a foe. */
type Gets = readonly { readonly glyph: string; readonly n: number }[];
/** What of the play goes on into those who come for the ones it fells, a list for each lot of them: the health each loses, or the Block it is left with. */
type Onto = readonly (readonly { readonly lost: number; readonly block: number | null }[])[];
/** `lost` is null for a foe the play does not strike, and more than the health left where a blow is; `block` what it is left with, where that is not what it has. */
type Taken = { readonly lost: number | null; readonly falls: boolean; readonly block: number | null; readonly gets: Gets; /** The health it gets up again with, in place of falling for good (the Buoy King). */ readonly up?: number; /** On the last one that falls. */ readonly onto?: Onto };

export type Outcome = {
  /** Health you lose to the play itself: spines, a foe's fifth card. */
  readonly you: number;
  readonly gets: Gets;
  readonly foes: Readonly<Record<number, Taken>>;
  /** Each foe's move as the play leaves it, by uid. */
  readonly next: Readonly<Record<number, IntentView | null>>;
  /** The signs of each foe's own rules as the play leaves them, by uid. */
  readonly marks: FoesView["foes"];
  /** How many of each foe's hits would then miss, by its uid. */
  readonly missing: WickView["missing"];
  /** It wins the fight. */
  readonly wins: boolean;
  /** What the lantern is left with where the play wins the fight; null where it does not. */
  readonly won: WickView["won"];
};

const states = new WeakMap<object, GameState>();
const known = new WeakMap<object, Map<string, Outcome | null>>();

/** Remembers which state a page was read from, so a card held over it can be tried. */
export function readFrom<T extends object>(obs: T, state: GameState): T {
  states.set(obs, state);
  return obs;
}

export const stateOf = (obs: object): GameState | undefined => states.get(obs);

/** What of a blow gets past Block: the number that flies off whoever it lands on (beats.tsx), though less health is left. */
export const throughOf = (e: Extract<GameEvent, { e: "hit" }>): number => Math.max(0, e.amount - (e.taken ?? 0) - e.absorbed);

/** What a play leads to, as far as you can know it: nothing after a card you have not seen comes up is counted. */
export function outcomeOf(obs: object | null, key: string | null): Outcome | null {
  const state = obs === null ? undefined : states.get(obs);
  if (obs === null || state === undefined || key === null) return null;
  const mine = known.get(obs) ?? known.set(obs, new Map()).get(obs)!;
  if (!mine.has(key)) mine.set(key, tried(state, key));
  return mine.get(key)!;
}

/** What a play at this foe does to it, before it is held over any: nothing, where another takes the blow for it. */
export const aloneOn = (play: Outcome | null, uid: number): Taken | undefined => play?.foes[uid] ?? (play !== null && Object.keys(play.foes).length > 0 ? { lost: 0, falls: false, block: null, gets: [] } : undefined);

/** What these plays all give and cost you alike; null where they differ. */
export const sameFor = (all: readonly (Outcome | null)[]): Pick<Outcome, "you" | "gets"> | null => {
  const [one] = all;
  return one == null || all.some((x) => x === null || x.you !== one.you || JSON.stringify(x.gets) !== JSON.stringify(one.gets)) ? null : one;
};

/** Who has righted itself in this fight, as the foes' own rules keep it. */
const righted = (of: GameState): readonly EnemyId[] => (of.screen.screen === "encounter" ? (of.screen.enc.mech?.["foes"] as { readonly righted?: readonly EnemyId[] } | undefined)?.righted : undefined) ?? [];

/** What the lantern would be left with by the first of these plays that wins the fight. */
export const wonBy = (outcomes: readonly (Outcome | null)[]): Outcome["won"] => outcomes.find((x) => x !== null && x.won !== null)?.won ?? null;

function tried(state: GameState, key: string): Outcome | null {
  const g = played(state);
  const legal = legalAction(g, state, key);
  const r = legal === null || legal.action.t !== "play" ? null : step(g, state, legal.action);
  if (r === null || !r.ok) return null;
  const events = flat(r.events);
  const end = events.findIndex(unseen);
  const foes: Record<number, { lost: number | null; falls: boolean; block: number | null; gets: Map<string, number> }> = {};
  const on = (uid: number) => (foes[uid] ??= { lost: null, falls: false, block: null, gets: new Map() });
  const here = new Set(state.screen.screen === "encounter" ? state.screen.enc.enemies.map((e) => e.uid as number) : []), came: number[][] = [];
  let you = 0, struck: number | null = null, last: number | null = null, opens = true;
  const mine = new Map<string, number>(), add = (to: Map<string, number>, glyph: string, n: number) => to.set(glyph, (to.get(glyph) ?? 0) + n);
  for (const e of end < 0 ? events : events.slice(0, end)) {
    if (e.e === "arrived" && !here.has(e.enemy)) {
      if (opens) came.push([]);
      came.at(-1)!.push(e.enemy);
      opens = false;
    }
    if (e.e === "hit" && e.target.unit === "enemy") {
      opens = true;
      const through = throughOf(e), foe = on(e.target.uid);
      foe.lost = (foe.lost ?? 0) + through;
      struck = through > 0 ? e.target.uid : null;
    }
    if (e.e === "hp" && e.delta < 0) {
      if (e.unit.unit === "player") you -= e.delta;
      // The health a blow takes is said by the blow itself.
      else if (e.cause === "damage" && struck === e.unit.uid) struck = null;
      else on(e.unit.uid).lost = (on(e.unit.uid).lost ?? 0) - e.delta;
    }
    // The Lamprey mends by a card that costs nothing.
    if (e.e === "hp" && e.delta > 0) add(e.unit.unit === "player" ? mine : on(e.unit.uid).gets, "health", e.delta);
    if (e.e === "block" && e.unit.unit === "enemy") {
      // Block that changes sides is told on both, as what it takes and gives.
      if (e.to !== undefined) add(on(e.unit.uid).gets, "guard", e.delta);
      else on(e.unit.uid).block = e.after;
    }
    if (e.e === "block" && e.unit.unit === "player") add(mine, "guard", e.delta);
    if (e.e === "status") add(e.unit.unit === "player" ? mine : on(e.unit.uid).gets, e.status, e.delta);
    if (e.e === "defeated") {
      on(e.enemy).falls = true;
      if (here.has(e.enemy) && e.how !== "fled") last = e.enemy;
    }
  }
  const page = observe(g, r.state).screen;
  const wins = end < 0 && events.some((e) => e.e === "encounterEnded" && e.result === "victory");
  // Of what leaves a foe only its Flame and its Block are told, which are yours then (Moth to a Flame, Moth-Eaten); of what leaves Pip only Flame.
  const listed = (of: ReadonlyMap<string, number>): Gets => [...of].flatMap(([glyph, n]) => (n > 0 || (n < 0 && (glyph === "grit" || (of !== mine && glyph === "guard"))) ? [{ glyph, n }] : []));
  // "Falls" was said of the Buoy King on the very blow after which he stood there again with 60 health (a judge of the films, 2026-12-24).
  const again = righted(r.state).find((id) => !righted(state).includes(id)), risen = page.view === "encounter" ? page.enemies.find((e) => e.enemy === again) : undefined;
  const fell = state.screen.screen === "encounter" ? state.screen.enc.enemies.find((e) => e.enemy === again)?.uid : undefined;
  if (risen !== undefined && fell !== undefined && foes[fell]?.falls === true) Object.assign(foes[fell], { falls: false, up: risen.hp });
  // Before it fell, who comes next took nothing of the blow; now what is left of it goes on into them, and is read here first.
  const onto = came.map((lot) => lot.flatMap((uid) => { const f = foes[uid]; return f === undefined || uid === risen?.uid || (f.lost === null && f.block === null) ? [] : [{ lost: f.lost ?? 0, block: f.block }]; })).filter((lot) => lot.length > 0);
  if (last !== null && onto.length > 0) Object.assign(foes[last]!, { onto });
  return { you, gets: listed(mine), foes: Object.fromEntries(Object.entries(foes).map(([uid, f]) => [uid, { ...f, gets: listed(f.gets) }])), next: page.view === "encounter" ? Object.fromEntries(page.enemies.map((e) => [e.uid, e.intent])) : {}, marks: (page.view === "encounter" ? (page.mech?.["foes"] as unknown as FoesView | undefined)?.foes : undefined) ?? {}, missing: (page.view === "encounter" ? wickOf(page)?.missing : undefined) ?? {}, wins, won: wins ? wonOf(g, state, r.state, events) : null };
}

/** The turn's end as a play would leave it: what it would cost, and the fight as it would stand. */
export type After = { readonly turnEnd: TurnEnd | null; readonly enc: EncounterView; readonly hp: number; /** The energy the next turn starts with, where the play sets it. */ readonly next: number | null };
const ends = new WeakMap<object, Map<string, After | null>>();

/** What ending the turn would come to after every one of these plays, where they all come to the same; null where they do not, and for none. */
export function afterAll(obs: object | null, keys: readonly string[]): After | null {
  const all = keys.map((key) => afterPlay(obs, key)), [one] = all;
  return one == null || all.some((x) => JSON.stringify(x?.turnEnd) !== JSON.stringify(one.turnEnd) || x?.enc.energy !== one.enc.energy || x.enc.statuses.grit !== one.enc.statuses.grit) ? null : one;
}

function afterPlay(obs: object | null, key: string): After | null {
  const state = obs === null ? undefined : states.get(obs);
  if (obs === null || state === undefined) return null;
  const mine = ends.get(obs) ?? ends.set(obs, new Map()).get(obs)!;
  if (!mine.has(key)) mine.set(key, ended(state, key));
  return mine.get(key)!;
}

function ended(state: GameState, key: string): After | null {
  const g = played(state), legal = legalAction(g, state, key);
  const r = legal === null || legal.action.t !== "play" ? null : step(g, state, legal.action);
  if (r === null || !r.ok || r.state.screen.screen !== "encounter") return null;
  // A card it draws is not known yet, so whatever that one does in the hand is not said.
  const drawn = new Set(flat(r.events).flatMap((e) => (e.e === "cardMoved" && e.to === "hand" && e.from === "unseen" ? [e.card] : [])));
  const { screen } = r.state, { enc } = screen, known = { ...r.state, screen: { ...screen, enc: { ...enc, piles: { ...enc.piles, hand: enc.piles.hand.filter((h) => !drawn.has(h.uid)) } } } };
  const turnEnd = turnEndOf(known), page = observe(g, known).screen;
  return turnEnd === null || page.view !== "encounter" ? null : { turnEnd, enc: page, hp: known.run.hp, next: wickOf(page)?.owes === true ? nextEnergyOf(known) : null };
}

/** How large what a play would do to one is, about: a line of numbers. */
const SAID = { w: 120, h: 33 } as const;

/**
 * What a play would do to one, over its plate: the health it takes, the Block it would leave there, and what it gives (to
 * Pip with a plus). While the arrow of an aimed card is on that one it stands beside the arrow's point.
 */
export function Loss({ at, over = 0, arrow = null, carried = false, lost, falls = false, block = null, gets = [], up, onto = [] }: { readonly at: Placed; /** What stands on its plate already. */ readonly over?: number; /** How wide the page is, while the arrow is on this one. */ readonly arrow?: number | null; /** A card is carried over the page: what it would do is said over it, not under it. */ readonly carried?: boolean } & Partial<Taken>) {
  const ref = useRef<HTMLSpanElement>(null);
  useBesideArrow(ref, arrow !== null, { size: SAID, wide: arrow ?? 0 });
  const words = [...(lost == null ? [] : [`−${lost}`]), ...(falls ? ["falls"] : [])].join(" ");
  const left = block !== null && (block > 0 || lost === 0) && !falls ? block : null;
  if (words === "" && left === null && gets.length === 0 && up === undefined) return null;
  return (
    <span ref={ref} data-outcome={at.id} aria-hidden="true" className="display" style={{ position: "absolute", left: at.plate.x + at.plate.w / 2, top: at.plate.y - 6 - over - SAID.h / 2, transform: "translate(-50%, -50%)", zIndex: carried ? "calc(var(--z-flight) + 1)" : "var(--z-live)", pointerEvents: "none", padding: "2px 10px", borderRadius: 8, fontSize: 26, lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--on-chip)", background: "var(--chip)", border: "2px solid var(--focus)", display: "flex", alignItems: "center", gap: 10 }}>
      {words !== "" && <span>{words}</span>}
      {up !== undefined && <span data-gets-up="" role="img" aria-label={`gets up again with ${up} health`} style={{ display: "flex", alignItems: "center", gap: 3 }}><Glyph name="foe-rights" size={24} />{up}</span>}
      {left !== null && <span data-block-left="" style={{ display: "flex", alignItems: "center", gap: 3 }}><Glyph name="guard" size={22} />{left}</span>}
      {onto.map((lot, i) => (
        <span key={i} data-goes-on={lot.map((x) => x.lost).join(" ")} style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <Glyph name="foe-next" size={24} />
          {lot.every((x) => x.lost > 0 || x.block === null) ? lot.map((x) => `−${x.lost}`).join(" ") : lot.map((x, k) => <Fragment key={k}>{x.lost > 0 || x.block === null ? `−${x.lost}` : <><Glyph name="guard" size={22} />{x.block}</>}</Fragment>)}
        </span>
      ))}
      {gets.map(({ glyph, n }) => <span key={glyph} data-gets={glyph} style={{ display: "flex", alignItems: "center", gap: 3 }}><Glyph name={glyph} size={22} />{n < 0 ? `−${-n}` : at.id === HERO || glyph === "health" ? `+${n}` : n}</span>)}
    </span>
  );
}

/** Whose mouth holds cards, by the mark on its plate: where the middle of it is from its feet, and how large a card is in it, in its heights. */
const MOUTHS: Readonly<Record<string, { readonly x: number; readonly y: number; readonly w: number }>> = { "foe-swallows": { x: -0.95, y: -0.71, w: 0.02 }, "foe-thief": { x: -0.456, y: -0.34, w: 0.16 }, "foe-buries": { x: -0.6, y: -0.3, w: 0.12 } };

/** The page's place for what the thief `id` holds: each its own, for two may rob you at once. */
export const beakOf = (id: string): string => `beak-${id}`;

/** The mouths of those who take cards: where these go, and come back from. One is there after its foe has gone, for what comes back as that falls. */
export function Mouths({ foes }: { readonly foes: readonly { readonly id: string; readonly at: Placed; readonly marks: readonly { readonly glyph: string }[] }[] }) {
  const seen = useRef(new Map<string, CSSProperties>());
  for (const { id, at: { feet, height }, marks } of foes) for (const { glyph } of marks) {
    const m = MOUTHS[glyph];
    if (m !== undefined) seen.current.set(glyph === "foe-thief" ? beakOf(id) : "taken", { left: feet.x + height * (m.x - m.w / 2), top: feet.y + height * (m.y - m.w * 0.7), width: height * m.w, height: height * m.w * 1.4 });
  }
  return [...seen.current].map(([zone, where]) => <span key={zone} data-zone={zone} aria-hidden="true" style={{ position: "absolute", pointerEvents: "none", ...where }} />);
}
