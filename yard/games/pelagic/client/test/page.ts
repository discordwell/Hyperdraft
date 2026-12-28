// What the page's tests share: a state of the game on the page, the page drawn, and runs and turns played to stand on.

import type { ComponentType, ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape, Input } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Msg, PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { anyhow } from "./loose.ts";

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};
export const DESK = boxOf(1728, 934, "desk");
export const PHONE = boxOf(844, 390, "phone");
export const BOTH = [DESK, PHONE] as const;

/** A pack's state, or a made-up water, as the page holds it at the start of a turn. */
export const stateOf = (of: GameState | Water): PgState => ({ inner: "state" in of ? of.state : of, draft: NO_DRAFT, spending: false });

/** A turn with fish, a kin, sources and a spent pile, this card the first of her hand, and mana for anything: whatever a card asks for is there. */
export const busy = (card: string): PgState => stateOf(new Water({ hunt: "a1-tiger", floor: ["grouper", "wreckfish", "krill"], kin: ["kin-squid-1", "kin-isopod-1"], hand: [card, "nip", "rockfish", "scraps", "krill"], sources: ["source-glow", "source-heat"], spent: ["wreckfish", "nip"], food: 6 }));

/** The turn with copies of its hand's first card (of the deck's, where the hand is empty) dealt in, to two past the hand's limit: END TURN asks which are spent. */
export function overLimit(s: PgState): PgState {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { uid: number }> }; screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] } } } };
  const { hand } = inner.screen.enc.piles;
  const first = inner.run.deck[String(hand[0]?.uid)] ?? Object.values(inner.run.deck)[0]!;
  let uid = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  for (const { handLimit } = mechOf(engine.observe(s))!.fall; hand.length < handLimit + 2; uid++) {
    inner.run.deck[String(uid)] = { ...structuredClone(first), uid };
    hand.push({ uid, paired: false });
  }
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The turn with `inks` inks behind it this fight and none this turn: the next takes one card more than that. */
export function afterInks(s: PgState, inks: number): PgState {
  const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { ledger: { turn: { inked: number }; fight: { inks: number } } } } } } };
  const { ledger } = inner.screen.enc.mech.fall;
  ledger.fight.inks = inks;
  ledger.turn.inked = 0;
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The turn with `n` mana stones that have no colour yet, as a fight of Act 2 (one) or 3 (two) opens. */
export function withStones(s: PgState, n: number): PgState {
  const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { stones: object } } } } };
  inner.screen.enc.mech.fall.stones = { n, colours: null };
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

/** The page's store, on this state. */
export function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
export const modelOf = (s: PgState): Model => storeOf(s).getSnapshot().model;

/** A view as the shell draws it for the store as it stands; the fight, where none is said. */
export function drawn(store: Store<Shape>, box: DesignBox = DESK, view: ComponentType<never> = Fight as ComponentType<never>, more: object = {}): string {
  return renderToStaticMarkup(viewOf(store, box, view, more)).replaceAll("&#x27;", "'");
}
/** The same as an element, for a page that stands (the shell's test/mounted.ts). */
export function viewOf(store: Store<Shape>, box: DesignBox = DESK, view: ComponentType<never> = Fight as ComponentType<never>, more: object = {}): ReactElement {
  const props = { model: store.getSnapshot().model, send: store.send, box, ...more } as never;
  return createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(view, props)));
}
/** A value as it stands in an attribute of the page. */
export const esc = (s: string): string => s.replaceAll("&", "&amp;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** A step, refused loudly. */
export function took(s: PgState, key: string) {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r;
}
export const go = (s: PgState, ...keys: readonly string[]): PgState => keys.reduce((at, key) => took(at, key).state, s);
export const keysOf = (s: PgState): string[] => engine.legal(engine.observe(s)).map((l) => l.key);
export const sessionOf = (s: PgState): Session<Shape> => new Session({ id: "pelagic", engine, ns: namespaceOf("pelagic") }, s, { mode: "fixture", store: null, profile: engine.profiles.fresh });

/** What a key of the fight sends on this page, or null. */
export function pressed(key: string, model: Model): Input<Msg> | null {
  let sent: Input<Msg> | null = null;
  fightKeys!({ key, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, model, (x) => void (sent = x));
  return sent;
}

export const start = (seed: number, difficulty: "regular" | "hard" = "regular"): PgState => engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
export type Taken = { readonly s: PgState; readonly key: ActionKey };
/** A run by keys taken at random from what the page lists (loose.ts), Maren with health to spare so that it goes on: each state with the key taken from it. */
export function playOf(seed: number, cap: number, difficulty: "regular" | "hard" = "regular"): Taken[] {
  const player = anyhow(seed), first = start(seed, difficulty), out: Taken[] = [];
  let s: PgState = { ...first, inner: { ...first.inner, run: { ...first.inner.run, hp: 400, maxHp: 400 } } };
  while (out.length < cap) for (const key of player(s)) {
    const r = took(s, key);
    out.push({ s, key });
    s = r.state;
    if (engine.ended(r.log) !== null) return out;
  }
  return out;
}

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
/** A step's events, or those inside its blocks of these names (`endTurn`, Maren's end of the turn; `enemyTurn`, the hunt's). */
export const eventsOf = (log: unknown, ...names: readonly string[]): GameEvent[] => flat(names.length === 0 ? (log as readonly LogEntry[]) : (log as readonly LogEntry[]).flatMap((x) => ("block" in x && names.includes(x.block) ? x.children : [])));
