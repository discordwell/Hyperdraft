// The generated sweep of a game's pages (WHY.md asks 7 and 8): every card kind of the game's pack, in every place the
// pack names, drawn in hand, laid or played, and offered, through the shell's own Page over the game's own client. Two
// readings, each for any game and with no code of the game's own:
//
// - Every card renders: a page that throws, or draws nothing, or leaves the card out, is a fault (the second game's
//   fight page went blank whenever its starter's scaler was in hand, after an engine operation was renamed).
// - The page keeps no copy of an engine rule: each claim the page draws (page.ts `Says`: a cost mark, a forecast's
//   words, a tooltip's word on what stays or leaves) is held to what the engine's own step does when that action is
//   taken (the second game's page said a light would leave its block, and the engine kept it there). The claims on the
//   page of each of the client's scripted frames are read too, the frame placed as the graphics loop places it, so a
//   claim on any action a game scripts (a turn's end with the game's own staging set: the third game's door set to
//   shut) is held (ask T7-sweep-press: a claim of what a shutting press leaves was dropped and 148 claims still held).
//
// What it reads of the client: its engine (with `pack.enter` when its state is not the pack's), its views through the
// shell's Page, `facts.truth` for the numbers a claim names and `facts.where` for the things. It runs in a test (vitest
// transforms the client) and in a check (harness/run/first-pages.ts loads it through vite's module runner, as the build would). It builds
// the pack's states with the engine, which nothing the shell sends to a page imports (test/no-game.test.ts `CHECKS`).
// The check reads it whole (`whole`); a client's unit test reads its first place at the narrow size (sweep-types.ts).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardDef, CaseDef, Game, GameState } from "../../core/src/index.ts";
import { encounterState } from "../../sim/src/bot.ts";
import type { ActionKey, Clock, GameClient, GameShape, ObsOf, StateOf } from "../src/game.ts";
import type { Says, SaysVerb } from "../src/page.ts";
import { ATTR, SAYS, saysOnKeys } from "../src/page.ts";
import { Page } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import { Store } from "../src/app/store.ts";
import { boxFor } from "../src/layout/screens.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import type { RenderFault, SaysFault, SweepAt, SweepOpts, SweepOut, Unclaimed } from "./sweep-types.ts";

export type { KindSeen, RenderFault, SaysFault, SweepAt, SweepOpts, SweepOut, Unclaimed } from "./sweep-types.ts";

const SIZES: readonly (readonly [number, number])[] = [
  [1024, 768],
  [1440, 900],
];

/** A clock that never moves: a page drawn once, with nothing playing. */
const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The page a state opens on, at a window's size, as markup; `form`: as on a phone. */
export function renderState<G extends GameShape>(client: GameClient<G>, state: StateOf<G>, size: readonly [number, number], form?: "phone"): string {
  const store = new Store<G>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: size[0], h: size[1] }, form);
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** An attribute's value in an opening tag, unescaped, or null. */
const attrOf = (tag: string, name: string): string | null => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m === null ? null : unescape(m[1]!);
};

/** Every claim drawn in markup (page.ts `ATTR.says`), in order. A claim that does not read is returned as null with why. */
export function saysIn(markup: string): readonly (Says | { readonly bad: string })[] {
  const out: (Says | { readonly bad: string })[] = [];
  for (const m of markup.matchAll(/<[a-zA-Z][^>]*\sdata-says="[^"]*"[^>]*>/g)) {
    const tag = m[0];
    const what = attrOf(tag, ATTR.says)!;
    const of = attrOf(tag, ATTR.saysOf);
    const n = attrOf(tag, ATTR.saysN);
    const on = attrOf(tag, ATTR.saysOn);
    if (!(SAYS as readonly string[]).includes(what)) out.push({ bad: `"${what}" is no claim the page may make (${SAYS.join(", ")})` });
    else if (of === null || of === "") out.push({ bad: `a ${what} claim names nothing it is of` });
    else if (on === null || saysOnKeys(on).length === 0) out.push({ bad: `the ${what} claim of ${of} names no action` });
    else if (what !== "stays" && what !== "leaves" && (n === null || !Number.isFinite(Number(n)))) out.push({ bad: `the ${what} claim of ${of} has no number` });
    else out.push({ what: what as SaysVerb, of, n: n === null ? null : Number(n), on: saysOnKeys(on) });
  }
  return out;
}

/** A state after a step, as the facts read it. */
const countedBy = <G extends GameShape>(engine: GameClient<G>["engine"], state: StateOf<G>): ObsOf<G> => engine.counted?.(state) ?? engine.observe(state);

/**
 * What the engine's step did to what a claim names, and whether that is what the claim says: null when it holds, a
 * sentence when it does not, and `{ unread }` when the facts cannot say (no `where`, a field or a thing not held).
 */
export function heldTo<G extends GameShape>(client: GameClient<G>, claim: Says, before: ObsOf<G>, after: ObsOf<G>): string | null | { readonly unread: string } {
  if (claim.what === "stays" || claim.what === "leaves") {
    const where = client.facts.where;
    if (where === undefined) return { unread: "the client's facts give no `where`, so no claim of what stays or leaves can be read" };
    const was = where(before)[claim.of];
    if (was === undefined) return { unread: `${claim.of} is not placed by the facts' \`where\` before the action` };
    const is = where(after)[claim.of] ?? "gone";
    if (claim.what === "stays") return is === was ? null : `it was at ${was} and is at ${is} after the step`;
    return is !== was ? null : `it is still at ${was} after the step`;
  }
  const t0 = client.facts.truth(before)[claim.of];
  const t1 = client.facts.truth(after)[claim.of];
  if (t0 === undefined || t1 === undefined) return { unread: `the facts' \`truth\` gives no ${claim.of} ${t0 === undefined ? "before" : "after"} the action` };
  const moved = claim.what === "gains" ? t1 - t0 : t0 - t1;
  return moved === claim.n ? null : `${claim.of} went from ${t0} to ${t1}`;
}

const verbLine = (c: Says): string => (c.what === "stays" || c.what === "leaves" ? `${c.of} ${c.what}` : `it ${c.what} ${c.n} ${c.what === "gains" ? "to" : "of"} ${c.of}`);

/** The pack's places the sweep visits: one case for each picture its cases stand in, in the content's order. */
export function placesOf(game: Game, only?: readonly string[]): readonly CaseDef[] {
  const cases = Object.values(game.content.cases) as CaseDef[];
  if (only !== undefined) return cases.filter((c) => only.includes(c.id));
  const seen = new Set<string>();
  return cases.filter((c) => (seen.has(c.place.plate) ? false : (seen.add(c.place.plate), true)));
}

/** A fight at `place` whose every card is `kind`, so its first hand holds it, as the pack deals it. */
function fightWith(game: Game, place: CaseDef, kind: CardDef, upgraded: boolean): GameState | null {
  const deck = Array.from({ length: 10 }, () => ({ card: kind.id, upgraded }));
  try {
    const s = encounterState(game, { caseId: place.id, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
    return s.screen.screen === "encounter" ? s : null;
  } catch {
    return null; // a case the pack cannot open on its own (one a lead's flag opens): no page of it here
  }
}

/** The reward screen offering `kind`, over a run the pack deals. */
function offering(game: Game, base: GameState, kind: CardDef): GameState {
  return { ...base, screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: kind.id, tier: 0 }] }], later: [], followUps: [], bossClosed: false } };
}

/** The names of the cards drawn in markup (page.ts `ATTR.card`): a card's title, which may carry its tier's word; the joiners that hold a hyphen to its line (U+2060) are no part of it. */
const cardNames = (markup: string): string[] => [...markup.matchAll(new RegExp(`\\s${ATTR.card}="([^"]*)"`, "g"))].map((m) => unescape(m[1]!).replace(/\u2060/g, ""));

/** One card as a page draws it: its name, its zone, the glyph in its picture window and its rules text's words. */
type DrawnCard = { readonly name: string; readonly zone: string | null; readonly glyphs: readonly string[]; readonly text: string };

/** Where the element whose opening tag starts at `at` ends: past its matching close, counting tags of its own name. */
function extentOf(markup: string, at: number): number {
  const name = /^<([a-zA-Z][a-zA-Z0-9]*)/.exec(markup.slice(at))?.[1] ?? "div";
  const re = new RegExp(`<(/?)${name}(?=[\\s>/])[^>]*?(/?)>`, "g");
  re.lastIndex = at;
  let depth = 0;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    if (m[2] === "/") continue;
    depth += m[1] === "/" ? -1 : 1;
    if (depth === 0) return re.lastIndex;
  }
  return markup.length;
}

/** Every card drawn in markup (page.ts `ATTR.card`), each with its zone, its window's glyph and its rules text. */
export function drawnCards(markup: string): DrawnCard[] {
  const tags = [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${ATTR.card}="([^"]*)"[^>]*>`, "g"))];
  return tags.map((m) => {
    const part = markup.slice(m.index, extentOf(markup, m.index));
    const rules = part.indexOf('data-words="rules"');
    // A glyph in the words is read by its name, as `{name}`: a face of glyphs and numbers opens with them.
    const raw = rules < 0 ? "" : part.slice(part.indexOf(">", rules) + 1);
    const text = unescape(raw.replace(/<svg[^>]*\sdata-glyph="([^"]+)"[^>]*>.*?<\/svg>/g, " {$1} ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
    // The card's own glyph: the one in its picture window (ui/card/Card.tsx), not the glyphs its words are written in.
    const w = part.indexOf('class="card-window"');
    const start = w < 0 ? -1 : part.lastIndexOf("<", w);
    const window = start < 0 ? "" : part.slice(start, extentOf(part, start));
    return { name: unescape(m[1]!), zone: attrOf(m[0], ATTR.cardZone), glyphs: [...new Set([...window.matchAll(/\sdata-glyph="([^"]+)"/g)].map((g) => g[1]!))], text };
  });
}

/**
 * The page a scripted frame draws (game.ts `FrameSource`): its save loaded, its tags placed as the graphics loop places
 * them (hooks.ts `loadSave`, `place`), at a window's size, as markup.
 */
export function renderFrame<G extends GameShape>(client: GameClient<G>, frame: { readonly tags: readonly string[]; readonly save: unknown }, size: readonly [number, number]): string {
  const store = new Store<G>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(frame.save as StateOf<G>);
  store.settleNow();
  client.frames.place(frame.tags, (i) => store.send(i));
  store.settleNow();
  const b = boxFor({ w: size[0], h: size[1] });
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** A scripted frame's tags that draw a page the sweep does not hold: a moment, an introduction, a drawer, the title's pages. */
const OFF_PAGE = /^(moment|drawer|intro|intro-screen|page:newRun|names):?/;

/** A card's words as a player first reads them: their first sentence, each number as #. */
export const openingOf = (text: string): string => (/^.*?[.!?](?=\s|$)/.exec(text.trim())?.[0] ?? text.trim()).replace(/\d+/g, "#").replace(/\s+([.,!?;:])/g, "$1");

/** Zones that are not the board: where a card is held, peeked at or offered. */
const OFF_BOARD = new Set(["hand", "peek", "reward", "deck", "drag"]);

/**
 * Where a card is once the turn it was laid or played in has ended: the player's own first action that takes a card out
 * of the hand (the engine's `own`), then the first action that is not the player's own (the turn's end, whose replay is
 * the foes'), read by the facts' `where`; null when no such action is open or nothing places the card then.
 */
function fateOf<G extends GameShape>(client: GameClient<G>, s0: StateOf<G>, o0: ObsOf<G>, where: (o: ObsOf<G>) => Readonly<Record<string, string>>): string | null {
  const engine = client.engine;
  const w0 = where(o0);
  for (const l of engine.legal(o0)) {
    if (!engine.own(l.action)) continue;
    const r = engine.step(s0, l.key);
    if (!r.ok) continue;
    const o1 = engine.observe(r.state);
    const w1 = where(o1);
    const moved = Object.keys(w0).find((id) => w0[id] === "hand" && w1[id] !== "hand");
    if (moved === undefined) continue;
    const end = engine.legal(o1).find((x) => !engine.own(x.action));
    const r2 = end === undefined ? null : engine.step(r.state, end.key);
    // Unplaced then (shuffled back into the unseen pile with the next turn's draw) is not read: the deck's own churn.
    return r2 === null || !r2.ok ? null : (where(countedBy(engine, r2.state))[moved] ?? null);
  }
  return null;
}

/**
 * The game with an engine that observes and steps each state once: the sweep draws a page, reads its claims, follows a card
 * and lays it from the same states, and changes none of them. Each was observed for its page and again for each of these,
 * which was most of the sweep's time (2026-12-23).
 */
function remembering<G extends GameShape>(client: GameClient<G>): GameClient<G> {
  const { engine } = client, { counted } = engine;
  const pages = new WeakMap<object, ObsOf<G>>(), counts = new WeakMap<object, ObsOf<G>>(), steps = new WeakMap<object, Map<ActionKey, ReturnType<typeof engine.step>>>();
  const once = <K, V>(of: { get(k: K): V | undefined; set(k: K, v: V): unknown }, k: K, make: () => V): V => {
    const v = of.get(k) ?? make();
    of.set(k, v);
    return v;
  };
  return {
    ...client,
    engine: {
      ...engine,
      observe: (state) => once(pages, state as object, () => engine.observe(state)),
      // What a state's page was given has its counts too.
      ...(counted === undefined ? {} : { counted: (state: StateOf<G>) => pages.get(state as object) ?? once(counts, state as object, () => counted(state)) }),
      step: (state, key) => once(once(steps, state as object, () => new Map()), key, () => engine.step(state, key)),
    },
  };
}

/** The sweep. Pure: it draws and steps copies, and returns what it found. */
export function sweep<G extends GameShape>(of: GameClient<G>, game: Game, opts: SweepOpts = {}): SweepOut {
  const client = remembering(of);
  const engine = client.engine;
  const enter = engine.pack === undefined ? (p: unknown) => p as StateOf<G> : (engine.pack.enter ?? null);
  const whole = opts.whole === true;
  const reads = opts.drawOnly !== true;
  const sizes = opts.sizes ?? (whole ? SIZES : SIZES.slice(0, 1));
  const expand = opts.expand ?? 4;
  const every = placesOf(game, opts.places);
  const places = whole || opts.places !== undefined ? every : every.slice(0, 1);
  const kinds = (Object.values(game.content.cards) as CardDef[]).filter((k) => opts.kinds === undefined || opts.kinds.includes(k.id));
  const empty = { read: 0, held: 0, unread: 0, unreadWhy: [] };
  if (enter === null) return { blind: "the client's engine keeps a state of its own (engine.pack) and names no way in from the pack's (PackBridge.enter), so no page of it can be drawn from the pack", places: 0, kinds: 0, pages: 0, renders: [], claims: empty, says: [], unclaimed: [], seen: [] };
  // `kinds` given as none: the scripted frames' claims alone.
  if (places.length === 0 || (kinds.length === 0 && opts.kinds?.length !== 0)) return { blind: `the pack has ${places.length} places and ${kinds.length} card kinds`, places: places.length, kinds: kinds.length, pages: 0, renders: [], claims: empty, says: [], unclaimed: [], seen: [] };

  const renders: RenderFault[] = [];
  const says: SaysFault[] = [];
  const unreadWhy = new Set<string>();
  let pages = 0;
  let read = 0;
  let held = 0;
  let unread = 0;

  const draw = (state: StateOf<G>, at: Omit<SweepAt, "size">, name: string | null): string | null => {
    let first: string | null = null;
    for (const size of sizes) {
      const where = { ...at, size: `${size[0]}x${size[1]}` };
      pages++;
      let markup: string;
      try {
        markup = renderState(client, state, size);
      } catch (e) {
        renders.push({ ...where, fault: "threw", message: thrown(e) });
        continue;
      }
      if (markup.trim() === "") renders.push({ ...where, fault: "blank", message: "the page drew nothing" });
      else if (name !== null && !cardNames(markup).some((n) => n.includes(name))) renders.push({ ...where, fault: "card not drawn", message: `no card named ${name} is drawn (page.ts \`${ATTR.card}\`)` });
      first ??= markup;
    }
    return first;
  };

  /** `before`: what was observed of `state`, once for all that is asked of its page. */
  const claimsOn = (state: StateOf<G>, before: ObsOf<G>, markup: string, at: Omit<SweepAt, "size">): void => {
    const legal = new Set(engine.legal(before).map((l) => l.key as string));
    for (const c of saysIn(markup)) {
      if ("bad" in c) {
        says.push({ ...at, size: "-", claim: { what: "stays", of: "-", n: null, on: [] }, on: "-", message: c.bad });
        continue;
      }
      for (const key of c.on) {
        read++;
        if (!legal.has(key)) {
          unread++;
          unreadWhy.add(`a claim names ${key}, which is not a legal action where it is drawn`);
          continue;
        }
        const r = engine.step(state, key as ActionKey);
        if (!r.ok) {
          says.push({ ...at, size: "-", claim: c, on: key, message: `the page says ${verbLine(c)} on ${engine.name(before, key as ActionKey)}, and the engine refuses that action: ${r.reason}` });
          continue;
        }
        const paid = c.what === "costs" ? client.facts.paid?.(c.of, r.log) : undefined;
        const v = paid === undefined ? heldTo(client, c, before, countedBy(engine, r.state))
          : paid === c.n ? null : `the payment was ${paid} of ${c.of}`;
        if (v === null) held++;
        else if (typeof v === "object") {
          unread++;
          unreadWhy.add(v.unread);
        } else says.push({ ...at, size: "-", claim: c, on: key, message: `the page says ${verbLine(c)} on ${engine.name(before, key as ActionKey)}, and the engine's step did otherwise: ${v}` });
      }
    }
  };

  const seenKinds = new Map<string, { id: string; name: string; opening: string | null; words: string | null; board: Set<string>; fate: string | null }>();
  const where = client.facts.where;

  for (const [pi, place] of places.entries()) {
    for (const kind of kinds) {
      const k = seenKinds.get(kind.id) ?? { id: kind.id, name: kind.name, opening: null, words: null, board: new Set<string>(), fate: null };
      seenKinds.set(kind.id, k);
      for (const upgraded of kind.type === "junk" ? [false] : [false, true]) {
        const pack = fightWith(game, place, kind, upgraded);
        if (pack === null) continue;
        const label = `${kind.name}${upgraded ? "+" : ""}`;
        const s0 = enter(pack);
        const at0 = { place: place.id, kind: label, how: "in hand" as const, step: null };
        const m0 = draw(s0, at0, kind.name);
        const o0 = engine.observe(s0);
        if (reads && m0 !== null) claimsOn(s0, o0, m0, at0);
        if (m0 !== null && k.opening === null && !upgraded) {
          const words = drawnCards(m0).find((c) => c.name.includes(kind.name) && c.text !== "")?.text;
          if (words !== undefined) {
            k.opening = openingOf(words);
            k.words = words;
          }
        }
        if (reads && k.fate === null && pi === 0 && !upgraded && where !== undefined) k.fate = fateOf(client, s0, o0, where);
        // Laid or played: each action from the hand that shows nothing hidden (the engine's own `undoable`), a few.
        const seen = new Set<string>([JSON.stringify(o0)]);
        let taken = 0;
        for (const l of engine.legal(o0)) {
          if (taken >= expand) break;
          const r = engine.step(s0, l.key);
          if (!r.ok || !engine.undoable(r.action, r.log, s0)) continue;
          const o1 = engine.observe(r.state);
          const fp = JSON.stringify(o1);
          if (seen.has(fp)) continue;
          seen.add(fp);
          taken++;
          const at1 = { place: place.id, kind: label, how: "laid" as const, step: engine.name(o0, l.key) };
          const m1 = draw(r.state, at1, null);
          if (reads && m1 !== null) claimsOn(r.state, o1, m1, at1);
          if (m1 !== null) for (const c of drawnCards(m1)) if (c.name.includes(kind.name) && c.zone !== null && !OFF_BOARD.has(c.zone)) c.glyphs.forEach((g) => k.board.add(g));
        }
        if (!upgraded) draw(enter(offering(game, pack, kind)), { place: place.id, kind: label, how: "offered", step: null }, kind.name);
      }
    }
  }
  // The claims on each scripted frame's page, each held to its action's step from the frame's save; and each control the
  // page draws for one of the player's own actions whose step changes what the facts give, with no claim naming it.
  const unclaimed: Unclaimed[] = [];
  for (const f of reads ? client.frames.scripted() : []) {
    if (f.save === null || f.tags.some((t) => OFF_PAGE.test(t))) continue;
    const at = { place: "scripted frame", kind: f.id, how: "scripted" as const, step: null };
    let markup: string;
    try {
      markup = renderFrame(client, f, sizes[0]!);
    } catch (e) {
      // A frame whose page throws is the frames pass's to fail (gfx/run.ts); here its claims are not read, and said so.
      unreadWhy.add(`the page of scripted frame ${f.id} threw, so its claims were not read: ${thrown(e)}`);
      continue;
    }
    pages++;
    const state = f.save as StateOf<G>, before = engine.observe(state);
    claimsOn(state, before, markup, at);
    unclaimed.push(...unclaimedOn(client, f.id, state, markup, before));
  }
  const seen = [...seenKinds.values()].map((k) => ({ id: k.id, name: k.name, opening: k.opening, words: k.words, board: [...k.board].sort(), fate: k.fate }));
  return { blind: null, places: places.length, kinds: kinds.length, pages, renders, claims: { read, held, unread, unreadWhy: [...unreadWhy] }, says, unclaimed, seen };
}

/**
 * The controls a page draws for the player's own actions (its `data-action-key`s) whose step changes what the facts give
 * (a number of `truth`, the place of a thing `where` placed before), when no claim the page draws names that action
 * (ask A1-says-unclaimed: the second game's trader drew "Take it out of your deck for N gold." on every card of the
 * deck, Hard's Rubble among them, which the engine never removes, and declared no claim, so nothing held the page to it).
 */
export function unclaimedOn<G extends GameShape>(client: GameClient<G>, frame: string, state: StateOf<G>, markup: string, before: ObsOf<G> = client.engine.observe(state)): Unclaimed[] {
  const engine = client.engine;
  const claimed = new Set(saysIn(markup).flatMap((c) => ("bad" in c ? [] : c.on)));
  const keys = new Set([...markup.matchAll(new RegExp(`\\s${ATTR.actionKey}="([^"]*)"`, "g"))].map((m) => unescape(m[1]!)));
  const out: Unclaimed[] = [];
  for (const l of engine.legal(before)) {
    const key = l.key as string;
    if (!keys.has(key) || claimed.has(key) || !engine.own(l.action)) continue;
    const r = engine.step(state, l.key);
    if (!r.ok) continue;
    const after = countedBy(engine, r.state);
    const t0 = client.facts.truth(before);
    const t1 = client.facts.truth(after);
    const changes = Object.keys(t0).filter((k) => t1[k] !== undefined && t1[k] !== t0[k]).map((k) => `${k} ${t0[k]} to ${t1[k]}`);
    const where = client.facts.where;
    if (where !== undefined) {
      const w0 = where(before);
      const w1 = where(after);
      for (const id of Object.keys(w0)) if (w1[id] !== w0[id]) changes.push(`${id} from ${w0[id]} to ${w1[id] ?? "gone"}`);
    }
    if (changes.length > 0) out.push({ frame, key, name: engine.name(before, l.key), changes });
  }
  return out;
}

/** What a page threw, in one line: its message and the first frame of the game's own code that threw it. */
function thrown(e: unknown): string {
  if (!(e instanceof Error)) return String(e);
  const frame = (e.stack ?? "")
    .split("\n")
    .slice(1)
    .find((l) => /\/(games|client|scaffold)\//.test(l) && !l.includes("node_modules"));
  const at = frame === undefined ? "" : ` (${frame.trim().replace(/^at /, "at ").replace(/\(?(?:file:\/\/)?[^()]*\/yard\//, "(yard/")})`;
  return `${e.message.split("\n")[0]!}${at}`;
}

/** A fault's place, in one line: "<place>, <kind> in hand, after <step>, at <size>". */
export const atLine = (a: SweepAt): string => `${a.place}, ${a.kind} ${a.how}${a.step === null ? "" : ` (${a.step})`}${a.size === "-" ? "" : ` at ${a.size}`}`;
