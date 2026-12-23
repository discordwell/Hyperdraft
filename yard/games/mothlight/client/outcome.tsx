// What the card in your hand would do, shown on the foes before you let go of it: the play itself, run on a copy.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { GameEvent, GameState, IntentView, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { WickView } from "../mechanics/wick.ts";
import { lanternOf } from "../mechanics/wick.ts";
import type { Placed } from "./table.tsx";
import { played } from "./played.ts";

/** `lost` is null for a foe the play does not strike; `block` what it is left with, where that is not what it has. */
type Taken = { readonly lost: number | null; readonly falls: boolean; readonly block: number | null };

export type Outcome = {
  /** Health you lose to the play itself: spines, a foe's fifth card. */
  readonly you: number;
  readonly foes: Readonly<Record<number, Taken>>;
  /** Each foe's move as the play leaves it, by uid. */
  readonly next: Readonly<Record<number, IntentView | null>>;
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

const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
const unseen = (e: GameEvent): boolean => e.e === "shuffled" || (e.e === "cardMoved" && (e.from === "unseen" || e.to === "revealed"));

/** What a play leads to, as far as you can know it: nothing after a card you have not seen comes up is counted. */
export function outcomeOf(obs: object | null, key: string | null): Outcome | null {
  const state = obs === null ? undefined : states.get(obs);
  if (obs === null || state === undefined || key === null) return null;
  const mine = known.get(obs) ?? known.set(obs, new Map()).get(obs)!;
  if (!mine.has(key)) mine.set(key, tried(state, key));
  return mine.get(key)!;
}

/** What the lantern would be left with by the first of these plays that wins the fight. */
export const wonBy = (outcomes: readonly (Outcome | null)[]): Outcome["won"] => outcomes.find((x) => x !== null && x.won !== null)?.won ?? null;

function tried(state: GameState, key: string): Outcome | null {
  const g = played(state);
  const legal = legalAction(g, state, key);
  const r = legal === null || legal.action.t !== "play" ? null : step(g, state, legal.action);
  if (r === null || !r.ok) return null;
  const events = flat(r.events);
  const end = events.findIndex(unseen);
  const foes: Record<number, { lost: number | null; falls: boolean; block: number | null }> = {};
  const on = (uid: number) => (foes[uid] ??= { lost: null, falls: false, block: null });
  let you = 0;
  for (const e of end < 0 ? events : events.slice(0, end)) {
    if (e.e === "hit" && e.target.unit === "enemy") on(e.target.uid).lost ??= 0;
    if (e.e === "hp" && e.delta < 0) {
      if (e.unit.unit === "player") you -= e.delta;
      else on(e.unit.uid).lost = (on(e.unit.uid).lost ?? 0) - e.delta;
    }
    if (e.e === "block" && e.unit.unit === "enemy") on(e.unit.uid).block = e.after;
    if (e.e === "defeated") on(e.enemy).falls = true;
  }
  const page = observe(g, r.state).screen;
  const wins = end < 0 && events.some((e) => e.e === "encounterEnded" && e.result === "victory");
  return { you, foes, next: page.view === "encounter" ? Object.fromEntries(page.enemies.map((e) => [e.uid, e.intent])) : {}, won: wins ? leftBy(r.state) : null };
}

function leftBy(state: GameState): Outcome["won"] {
  const { lit, last, gave = 0, healed = 0 } = lanternOf(state.run);
  return last === null ? null : { lit, last, pays: 0, gave, heals: healed };
}

/** What a play would take, over the plate it takes it from; and beside it the Block it would leave there. */
export function Loss({ at, lost, falls = false, block = null }: { readonly at: Placed } & Partial<Taken>) {
  const words = [...(lost == null ? [] : [`−${lost}`]), ...(falls ? ["falls"] : [])].join(" ");
  const left = block !== null && (block > 0 || lost === 0) && !falls ? block : null;
  if (words === "" && left === null) return null;
  return (
    <span data-outcome={at.id} aria-hidden="true" className="display" style={{ position: "absolute", left: at.plate.x + at.plate.w / 2, top: at.plate.y - 6, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", pointerEvents: "none", padding: "2px 10px", borderRadius: 8, fontSize: 26, lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--on-chip)", background: "var(--chip)", border: "2px solid var(--focus)", display: "flex", alignItems: "center", gap: 10 }}>
      {words !== "" && <span>{words}</span>}
      {left !== null && <span data-block-left="" style={{ display: "flex", alignItems: "center", gap: 3 }}><Glyph name="guard" size={22} />{left}</span>}
    </span>
  );
}

/** Whose mouth holds cards, by the mark on its plate: where the middle of it is from its feet, and how large a card is in it, in its heights. */
const MOUTHS: Readonly<Record<string, { readonly x: number; readonly y: number; readonly w: number }>> = { "foe-swallows": { x: -0.95, y: -0.71, w: 0.02 }, "foe-thief": { x: -0.456, y: -0.34, w: 0.16 } };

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
