// The cage's parts (cage.tsx) drawn from real fights of beast's pack, each turn read through the client's own
// `turnOf`: the plate on the cage, the line under each thing, the ends of the turn, the counts a card brings and the
// dares. Every number they draw is the view's or the turn's, by its field; a short cage reads short; the held door
// stands only while the pack offers it; the pick mark only on the thing the held card takes; every chip and control
// anchors a tooltip in a person's words, each count's in the module's own sentence; no ink is red or orange; and what
// an end says it shuts in or lets out is what its step does. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cage.test.tsx

import type { ReactElement } from "react";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../../packages/core/src/index.ts";
import { observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { asWho } from "../who.ts";
import type { GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId, trophyId } from "../../content/keys.ts";
import { foeFight, plain, viewOf } from "../../test/helpers/foe-fight.ts";
import { pieceCaseId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { CAGE_COUNT_IDS } from "../../mechanics/cage/counts.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { PresenceContext } from "../../../../packages/shell/src/ui/presence.ts";
import { T, terms } from "../../wiki/terms.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { CLASS_NAME, CageCounts, CagePlate, COUNT_SAYS, DareChips, END_TURN_WORDS, Ends, ThingLine, burstClause, endClaims, endLine, heldOffLine, judgedSoFar, pushOfLine, statusesShown, thingPick } from "../cage.tsx";
import { toldAfter } from "../slice.tsx";
import { betOf, cardNumbers } from "../table.tsx";
import { glyphs } from "../glyphs.tsx";
import type { CageTurn, DareView, Shape } from "../shape.tsx";
import { CONTROL, HERO, VALUE, WHERE, thingFigure } from "../shape.tsx";
import { lineChips } from "../phone/marks.tsx";
import { gloss } from "../skin.tsx";
import { turnOf } from "../turn.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";

// ---- fights of the pack -------------------------------------------------------------------------------------------------

type Deck = readonly (readonly [KindKey, number])[];

const deckOf = (d: Deck) => d.flatMap(([k, n]) => Array.from({ length: n }, () => ({ card: kindId(k), upgraded: false })));

/** A fight of the moths' room (three D-Class that ask nothing of their own) with this deck, on a run seed, his trophies held. */
function fight(d: Deck, runSeed = 1, caseKey: Parameters<typeof fightId>[0] = "moths", relics: readonly TrophyKey[] = []): GameState {
  return plain(encounterState(asItWas(game), { caseId: fightId(caseKey), difficulty: "regular", soured: false, deck: deckOf(d), relics: relics.map(trophyId), flags: [], hp: game.content.economy.maxHp }, runSeed));
}

/** The first run seed whose first hand holds at least these cards. */
function fightWithHand(d: Deck, want: Partial<Record<KindKey, number>>): GameState {
  for (let s = 1; s < 500; s++) {
    const state = fight(d, s);
    const o = observe(game, state);
    if (o.screen.view !== "encounter") continue;
    const hand = o.screen.hand.map((h) => h.card as string);
    if (Object.entries(want).every(([k, n]) => hand.filter((c) => c === (kindId(k as KindKey) as string)).length >= n!)) return state;
  }
  throw new Error(`no seed deals ${JSON.stringify(want)}`);
}

/** Plays the first card of this kind in hand, aimed at `target` (a thing's uid) where it is aimed. */
function play(state: GameState, k: KindKey, target: number | null = null): GameState {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  const uid = o.screen.hand.find((h) => (h.card as string) === (kindId(k) as string))?.uid;
  const l = o.legal.find((x) => x.action.t === "play" && x.action.card === uid && (target === null || x.action.target === target));
  if (l === undefined) throw new Error(`no play of ${k}${target === null ? "" : ` at ${target}`}`);
  return stepped(state, l.action);
}

function stepped(state: GameState, a: Action): GameState {
  const r = step(game, state, a);
  if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
  return r.state;
}

const turn = (state: GameState): CageTurn => {
  const t = turnOf(game, state);
  if (t === null) throw new Error("no turn waits on the player");
  return t;
};

const enemies = (state: GameState) => {
  const o = observe(game, state);
  return o.screen.view === "encounter" ? o.screen.enemies : [];
};

const cageOf = (state: GameState): CageState => (state.screen.screen === "encounter" ? (state.screen.enc.mech?.[CAGE] as unknown as CageState) : (null as never));

const SURPRISES: Deck = [["surprise", 10]];

/** A moth frightened past its nerve into the cage, the bars at none: the cage short, both ends offered. */
function shortCage(relics: readonly TrophyKey[] = []): GameState {
  const s0 = fight(SURPRISES, 1, "moths", relics);
  const moth = enemies(s0)[0]!.uid;
  return play(play(s0, "surprise", moth), "surprise", moth);
}

// ---- drawing --------------------------------------------------------------------------------------------------------------

function store(labels = false) {
  const s = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  s.setSettings({ speed: "instant", labels });
  return s;
}

const render = (el: ReactElement, labels = false): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store(labels) as unknown as Store<GameShape> }, el));

const BOX = { x: 0, y: 0, w: 220, h: 60 };
const ENDS_BOX = { x: 0, y: 0, w: 236, h: 170 };
const send: Send<Shape> = () => undefined;

/** Every part of the cage a fight page draws for this state, with `card` held (its content id) where given. */
function parts(state: GameState, opts: { readonly card?: string | null; readonly labels?: boolean; readonly owed?: readonly number[] } = {}): { readonly markup: string; readonly t: CageTurn } {
  const t = turn(state);
  const es = enemies(state);
  const card = opts.card ?? null;
  const el = createElement(
    Fragment,
    null,
    createElement(CagePlate, { cage: t.cage, box: BOX, preview: null }),
    ...t.cage.things.map((x) => createElement(ThingLine, { key: x.uid, thing: x, enemy: es.find((e) => e.uid === x.uid) ?? null, box: BOX, preview: null, pick: thingPick(t.cage, card, x.uid) })),
    createElement(Ends, { ends: t.ends, free: 0, box: ENDS_BOX, send, disabled: false }),
    createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: null }),
    createElement(DareChips, { dare: t.dare, things: [], owed: opts.owed ?? [], box: BOX }),
  );
  return { markup: render(el, opts.labels), t };
}

// ---- reading the markup ---------------------------------------------------------------------------------------------------

type Attrs = Readonly<Record<string, string>>;
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const unescape = (s: string): string => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Every element's attributes, and every run of text with the attributes of the elements it stands in, innermost last. */
function walk(markup: string): { readonly elements: readonly Attrs[]; readonly texts: readonly { readonly text: string; readonly path: readonly Attrs[] }[] } {
  const elements: Attrs[] = [];
  const texts: { text: string; path: Attrs[] }[] = [];
  const stack: { name: string; attrs: Attrs }[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      texts.push({ text: unescape(m[5]), path: stack.map((s) => s.attrs) });
      continue;
    }
    const name = m[2]!;
    if (m[1] === "/") {
      const i = stack.map((s) => s.name).lastIndexOf(name);
      if (i >= 0) stack.length = i;
      continue;
    }
    const attrs: Attrs = Object.fromEntries([...m[3]!.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, unescape(a[2] ?? "")]));
    elements.push(attrs);
    if (m[4] !== "/" && !VOID.has(name.toLowerCase())) stack.push({ name, attrs });
  }
  return { elements, texts };
}

/** The numbers drawn in text: each with the field of the innermost element that names one, or what else holds it. */
function numbersIn(markup: string): { readonly n: number; readonly field: string | null; readonly path: readonly Attrs[] }[] {
  return walk(markup).texts.flatMap((t) => {
    const m = t.text.match(/\d+/);
    if (m === null) return [];
    const field = [...t.path].reverse().find((a) => a["data-value-of"] !== undefined)?.["data-value-of"] ?? null;
    return [{ n: Number(m[0]), field, path: t.path }];
  });
}

/** What the turn holds for each field the parts may draw, as the facts' `truth` gives it. */
function truthOf(t: CageTurn): Readonly<Record<string, number>> {
  const out: Record<string, number> = { [VALUE.bars]: t.cage.bars, [VALUE.push]: t.cage.push, [VALUE.short]: t.cage.door.short, [VALUE.chalk]: t.chalk };
  if (t.cage.hype !== null) out[VALUE.hype] = t.cage.hype;
  if (t.cage.noise !== null) out[VALUE.noise] = t.cage.noise;
  for (const x of t.cage.things) {
    const f = thingFigure(x.uid);
    Object.assign(out, { [VALUE.fright(f)]: x.fright, [VALUE.nerve(f)]: x.nerve, [VALUE.thingPush(f)]: x.push, [VALUE.out(f)]: x.out });
  }
  for (const o of t.ends) Object.assign(out, { [VALUE.costs(o.payload)]: o.costs, [VALUE.lets(o.payload)]: o.out.length, [VALUE.stays(o.payload)]: o.barsLeft });
  t.dare.open.forEach((d, i) => Object.assign(out, { [VALUE.dareBet(i)]: d.bet, [VALUE.dareForfeit(i)]: d.forfeit, [VALUE.darePays(i)]: d.pays }));
  return out;
}

/** The parts drawn from each fight the tests read. */
function scenes(): readonly { readonly name: string; readonly state: GameState; readonly card?: string }[] {
  const first = fight([["surprise", 4], ["put_up_bars", 3], ["duck", 2], ["hello", 1]]);
  const short = shortCage();
  const burst = stepped(short, { t: "endTurn", payload: "press" } as Action);
  // Worth the Hype reads Hype: since T5 r5 the cage shows Hype only in a deck that holds a card which reads it (words.ts
  // `hypeShown`), and Hype Man alone makes it.
  const show = fightWithHand([["hype_man", 3], ["air_horn", 3], ["last_to_leave", 2], ["unboxing", 2]], { hype_man: 1, last_to_leave: 1 });
  const shown = play(play(show, "hype_man"), "last_to_leave");
  const picks = fightWithHand([["surprise", 5], ["last_one", 5]], { surprise: 1, last_one: 1 });
  const picked = play(picks, "surprise", enemies(picks)[1]!.uid);
  const marked0 = fightWithHand([["selfie", 5], ["creepy_mask", 5]], { selfie: 1, creepy_mask: 1 });
  const [m1, m2] = enemies(marked0);
  const marked = play(play(marked0, "selfie", m1!.uid), "creepy_mask", m2!.uid);
  return [
    { name: "the first turn", state: first },
    { name: "a short cage", state: short },
    { name: "after a burst", state: burst },
    { name: "Hype, this turn's Loud and a dare", state: shown },
    { name: "Last One In held", state: picked, card: kindId("last_one") as string },
    { name: "Starstruck and Jumpy", state: marked },
  ];
}

// ---- the tests ---------------------------------------------------------------------------------------------------------------

describe("the cage's parts on a fight", () => {
  const all = scenes();

  it("draw every number under the field it shows, each the view's or the turn's", () => {
    for (const s of all) {
      const { markup, t } = parts(s.state, s.card === undefined ? {} : { card: s.card });
      const truth = truthOf(t);
      const numbers = numbersIn(markup);
      expect(numbers.length, s.name).toBeGreaterThan(0);
      for (const x of numbers) {
        // A preview's number, a status's count (screen.truth reads it by `data-status`), a mark's (`data-mark`) and a forfeit are not
        // fields of the turn's truth.
        const aside = x.path.some((a) => a["data-preview"] !== undefined || a["data-mark"] !== undefined || a["data-forfeit"] !== undefined || (a["data-status"] !== undefined && a["data-status"] !== "cornered"));
        if (aside) continue;
        expect(x.field, `${s.name}: the number ${x.n} names no field`).not.toBeNull();
        expect(truth[x.field!], `${s.name}: the field ${x.field} is not the turn's`).toBeDefined();
        expect(x.n, `${s.name}: ${x.field}`).toBe(truth[x.field!]);
      }
    }
  });

  it("mark a short cage short, in the hazard ink, and nothing short while the bars hold", () => {
    const short = parts(shortCage());
    expect(short.t.cage.door.short).toBeGreaterThan(0);
    expect(short.markup).toMatch(new RegExp(`data-short="${short.t.cage.door.short}"`));
    expect(short.markup).toMatch(new RegExp(`data-tone="warn"[^>]*><svg[^>]*data-glyph="short"`));
    expect(numbersIn(short.markup).find((x) => x.field === VALUE.short)?.n).toBe(short.t.cage.door.short);
    const first = parts(fight(SURPRISES));
    expect(first.t.cage.door.short).toBe(0);
    expect(first.markup).not.toMatch(/data-short=|data-glyph="short"/);
  });

  it("draw the held door only while the pack offers it, each end named by its offer", () => {
    const first = parts(fight(SURPRISES));
    expect(first.t.ends.map((o) => o.payload)).toEqual(["press"]);
    expect(first.markup.match(/data-control="[^"]*"/g)).toEqual([`data-control="${CONTROL.endTurn}"`]);
    const short = parts(shortCage());
    expect(short.t.ends.map((o) => o.payload)).toEqual(["press", "hold"]);
    const controls = walk(short.markup).elements.filter((a) => a["data-control"] !== undefined);
    expect(controls.map((a) => a["data-control"])).toEqual([CONTROL.endTurn, CONTROL.holdDoor]);
    for (const [i, o] of short.t.ends.entries()) expect(controls[i]!["data-tip"]).toBe(o.name);
    expect(short.t.ends[1]!.name).toMatch(/hold the door \(take \d+\)/);
    // The next-video disc keeps its plain words beside its drawing (LN24; the shell's dress spec reads exactly these).
    expect(short.markup).toContain(`>${END_TURN_WORDS}<`);
  });

  // Regression (T7 r10 p1, looker-screen 5, 2026-12-15): the two ends' rows stood side by side as one line of numbers.
  // Since 2026-12-24 a row has no frame, for it is only read, and stands under a key with one.
  it("draw each end's row under its own key, the hold's numbers apart from the press's", () => {
    const short = parts(shortCage());
    const rows = walk(short.markup).elements.filter((a) => a["data-end-under"] !== undefined);
    expect(rows.map((a) => a["data-end-under"])).toEqual(["press", "hold"]);
    for (const r of rows) expect(r["style"], `${r["data-end-under"]}'s row`).not.toMatch(/border/);
    // Regression (the first player, shot 0102, 2026-12-22): END TURN's row ran out of its column, and its "2 get out" stood
    // under HOLD DOOR. A long row breaks in two inside its own column.
    for (const r of rows) expect(r["style"], `${r["data-end-under"]}'s row`).toMatch(/flex-wrap:wrap.*max-width:100%/);
    // The held door's price stands in the hold's row, the burst in the press's.
    const holdRow = short.markup.split('data-end-under="hold"')[1]!.split("data-end-under")[0]!;
    expect(holdRow).toContain('data-costs="hold"');
    expect(holdRow).not.toContain('data-door-does="burst"');
  });

  // 2026-12-24: only the door's own price is looked at for whether HOLD DOOR is offered, so it must say what the whole of it takes.
  it("a held door whose price and the blows after it end the run says so under HOLD DOOR, as END TURN does", () => {
    const at = (hp: number): { readonly hold: CageTurn["ends"][number]; readonly row: string; readonly over: boolean } => {
      const s = structuredClone(shortCage());
      s.run.hp = hp;
      const { t, markup } = parts(s);
      const hold = t.ends.find((o) => o.payload === "hold")!;
      const r = step(game, s, { t: "endTurn", payload: "hold" });
      return { hold, row: markup.split('data-end-under="hold"')[1]!, over: r.ok && r.state.screen.screen === "over" };
    };
    const { takes, costs } = at(shortCage().run.hp).hold;
    expect(costs, "the blows come on top of the price").toBeGreaterThan(takes);
    const dies = at(costs), lives = at(costs + 1);
    expect([dies.hold.endsRun, dies.row.includes('data-ends-run="hold"'), dies.over]).toEqual([true, true, true]);
    expect([lives.hold.endsRun, lives.row.includes('data-ends-run="hold"'), lives.over]).toEqual([false, false, false]);
    expect(dies.row).toContain(`>${costs}<`);
  });

  it("draw the pick mark on the thing the held card takes, and on no other thing or card", () => {
    const s = all.find((x) => x.name === "Last One In held")!;
    const t = turn(s.state);
    const picked = t.cage.picks.runNow;
    expect(picked).not.toBeNull();
    const marks = (card: string | null) => [...parts(s.state, { card }).markup.matchAll(/data-pick-of="([^"]*)"/g)].map((m) => m[1]);
    expect(marks(s.card!)).toEqual([thingFigure(picked!)]);
    expect(marks(kindId("surprise") as string)).toEqual([]);
    expect(marks(null)).toEqual([]);
    // With no loose thing at half its nerve, Last One In takes none, and no thing is marked.
    const none = fightWithHand([["surprise", 5], ["last_one", 5]], { last_one: 1 });
    expect(turn(none).cage.picks.runNow).toBeNull();
    expect([...parts(none, { card: s.card! }).markup.matchAll(/data-pick-of=/g)]).toEqual([]);
  });

  // 2026-12-22, the cards round's Part 2b.
  it("mark the thing There, There takes while it is held, and say a halved push and a stop under their thing", () => {
    const s = fightWithHand([["surprise", 5], ["there_there", 5]], { surprise: 2, there_there: 2 });
    const moth = enemies(s)[0]!.uid;
    const caged = play(play(s, "surprise", moth), "surprise", moth);
    const card = kindId("there_there") as string;
    expect([...parts(caged, { card }).markup.matchAll(/data-pick-of="([^"]*)"/g)].map((m) => m[1])).toEqual([thingFigure(moth)]);
    expect(parts(s, { card }).markup).not.toContain("data-pick-of=");
    const calmed = play(caged, "there_there");
    expect(parts(calmed).markup).not.toContain('data-mark="halved"');
    const { markup, t } = parts(play(calmed, "there_there"));
    const x = t.cage.things.find((y) => y.uid === moth)!;
    expect(x.push).toBe(2);
    expect(pushOfLine(x)).toMatch(/^He pushes on the bars with 2\. He pushes half as hard this turn\./);
    expect(walk(markup).texts.find((y) => y.path.some((a) => a["data-mark"] === "halved") && y.text === "½")).toBeDefined();

    const cut = fightWithHand([["surprise", 5], ["cut_to_black", 5]], { surprise: 2, cut_to_black: 1 });
    const edge = enemies(cut)[0]!.uid;
    const stopped = parts(play(play(play(cut, "cut_to_black"), "surprise", edge), "surprise", edge));
    expect(stopped.t.cage.things.find((y) => y.uid === edge)).toMatchObject({ inCage: false, fright: 7, panic: 0 });
    expect(walk(stopped.markup).elements.find((a) => a["data-mark"] === "stopped")).toMatchObject({ "data-mark-of": thingFigure(edge), "data-tip": "One short" });
  });

  // 2026-12-22: Don't Flinch bets on no number of heads, so its chip and its card show none.
  it("draw a dare on a clean break with no head count, and never call it one that cannot be won", () => {
    const s = play(fightWithHand([["surprise", 5], ["dont_flinch", 5]], { dont_flinch: 1 }), "dont_flinch");
    const { markup, t } = parts(s);
    expect(t.dare.open[0]).toMatchObject({ now: "open", pays: 10, forfeit: 7, clean: true });
    expect(markup).not.toContain(`data-value-of="${VALUE.dareBet(0)}"`);
    const chip = walk(markup).elements.find((a) => a["data-dare"] === "0")!;
    expect(chip["data-tip"]).toBe("Dare: the next door shuts on a calm cage");
    expect(chip["data-tip-line"]).toMatch(/^If it does, you get 10 prize money\. If it doesn't, you lose 7 health/);
    for (const tier of [0, 1]) expect([betOf(null, { card: kindId("dont_flinch"), tier }), cardNumbers(null, { card: kindId("dont_flinch"), tier })[0]]).toEqual([null, { glyph: "dare", n: null }]);
  });

  it("draw a status and a mark of the cage as chips under their thing, each with its hover (T4-cage-marks)", () => {
    const s = all.find((x) => x.name === "Starstruck and Jumpy")!;
    const { markup, t } = parts(s.state);
    const [m1, m2] = t.cage.things;
    expect(m2!.marks.map((m) => m.id)).toContain("spooked");
    const els = walk(markup).elements;
    const star = els.find((a) => a["data-status"] === "starstruck");
    expect(star?.["data-status-of"]).toBe(thingFigure(m1!.uid));
    expect(star?.["data-tip-line"]).toMatch(/softer/);
    const spooked = els.find((a) => a["data-mark"] === "spooked");
    expect(spooked?.["data-mark-of"]).toBe(thingFigure(m2!.uid));
    expect(spooked?.["data-tip-line"]).toBe(asWho("D-Class", m2!.marks.find((m) => m.id === "spooked")!.tip));
  });

  // Regression (screen.truth, T7 r10, 2026-12-14): the Counting Man's count chip said its id ("grit") where the facts
  // name it by its glyph ("counted"), and the facts gave Cornered's stacks where the chip shows the times out, so the
  // facts and the line disagreed on every frame of his room and every frame after a burst. Held here to the facts.
  it("draw every status a thing holds under it, with the count its facts give (screen.truth on the line)", () => {
    // The Counting Man after his first blow: his count stands on him.
    const counting = stepped(fight([["put_up_bars", 5], ["duck", 5]], 1, "boss"), { t: "endTurn", payload: "press" } as Action);
    let counted = 0;
    for (const s of [...all, { name: "the Counting Man counted", state: counting }]) {
      const { markup } = parts(s.state);
      const chips = walk(markup).texts;
      const els = walk(markup).elements;
      const figures = client.facts.figures!(engine.observe(s.state));
      for (const e of enemies(s.state)) {
        const f = thingFigure(e.uid);
        const held = figures.find((x) => x.figure === f)?.statuses ?? {};
        if (held["counted"] !== undefined) counted++;
        for (const [id, n] of Object.entries(held)) {
          expect(els.some((a) => a["data-status-of"] === f && a["data-status"] === id), `${s.name}: ${id} ${n} of ${f} is not drawn`).toBe(true);
          const shown = chips.filter((x) => x.path.some((a) => a["data-status-of"] === f && a["data-status"] === id) && /\d/.test(x.text)).map((x) => Number(x.text.match(/\d+/)![0]));
          if (shown.length > 0) expect(shown[0], `${s.name}: ${id} of ${f}`).toBe(n);
        }
      }
    }
    expect(counted, "a frame with the Counting Man's count").toBeGreaterThan(0);
  });

  it("draw Cornered under a thing that got out, with the times it got out, as the status the state holds", () => {
    const s = all.find((x) => x.name === "after a burst")!;
    const { markup, t } = parts(s.state);
    const out = t.cage.things.filter((x) => x.out > 0);
    expect(out.length).toBeGreaterThan(0);
    for (const x of out) {
      const f = thingFigure(x.uid);
      expect(markup).toMatch(new RegExp(`data-status-of="${f}" data-status="cornered"`));
      expect(numbersIn(markup).find((n) => n.field === VALUE.out(f))?.n).toBe(x.out);
    }
  });

  it("anchor a tooltip on every chip, count and control, in words a person says and none of the Site's trade words", () => {
    for (const labels of [false, true])
      for (const s of all) {
        const { markup } = parts(s.state, { labels, ...(s.card === undefined ? {} : { card: s.card }) });
        const els = walk(markup).elements;
        const anchored = (a: Attrs) => a["data-tip"] !== undefined && a["data-tip"] !== "" && a["data-tip-line"] !== undefined && a["data-tip-line"] !== "";
        // Every element that shows a number, a status, a mark or a control is, or stands in, a tooltip's anchor.
        const texts = walk(markup).texts;
        for (const x of texts) if (/\d/.test(x.text) && !x.path.some((a) => a["data-preview"] !== undefined)) expect(x.path.some(anchored), `${s.name}: "${x.text}" stands in no tooltip`).toBe(true);
        for (const a of els) if (a["data-control"] !== undefined || a["data-status"] !== undefined || a["data-mark"] !== undefined || a["data-pick"] !== undefined) expect(anchored(a), JSON.stringify(a)).toBe(true);
        const words = els.flatMap((a) => [a["data-tip"] ?? "", a["data-tip-line"] ?? "", a["aria-label"] ?? ""]).join(" ") + texts.map((x) => x.text).join(" ");
        // The voice page's trade words stay out of the game's own words (WORDS.md rule 9; docs/yard/beast/words/VOICE.md).
        // A thing's class is a sign of its own on its chip, named there and nowhere else.
        expect(words.replace(/\bits class, (?:Keter|Euclid)\b/g, ""), s.name).not.toMatch(/\b(containment|keter|euclid|thaumiel|lockdown)\b/i);
        // A count's sentence is said to the player, never in the module's first person.
        expect(words, s.name).not.toMatch(/\b(my|I|me)\b/);
      }
  });

  it("say each count's hover in the module's own sentence (LN172, LN174)", () => {
    for (const id of CAGE_COUNT_IDS) {
      expect(COUNT_SAYS[id], id).toBeTruthy();
      expect(COUNT_SAYS[id], id).not.toMatch(/\b(my|I|me)\b/);
    }
    const { markup, t } = parts(shortCage());
    const lines = walk(markup).elements.map((a) => a["data-tip-line"] ?? "");
    expect(lines.some((l) => l.includes(COUNT_SAYS["bars"]!))).toBe(true);
    expect(t.cage.things.some((x) => x.panic > 0)).toBe(true);
  });

  it("put no red or orange ink on any part", () => {
    const vars = skinVars(gloss);
    const inks = new Set<string>();
    for (const s of all) {
      const { markup } = parts(s.state, s.card === undefined ? {} : { card: s.card });
      for (const m of markup.matchAll(/#[0-9a-fA-F]{6}\b/g)) inks.add(m[0].toUpperCase());
      for (const m of markup.matchAll(/var\((--[a-z0-9-]+)/g)) {
        const v = vars[m[1]!];
        expect(v, `the skin defines no ${m[1]}`).toBeDefined();
        if (/^#[0-9a-fA-F]{6}$/.test(v!)) inks.add(v!.toUpperCase());
      }
    }
    expect(inks.size).toBeGreaterThan(3);
    for (const ink of inks) expect(redOrOrange(ink), ink).toBe(false);
  });

  it("claim that each thing an end shuts in or lets out leaves the cage, and its step bears it out", () => {
    const short = shortCage();
    const t = turn(short);
    for (const o of t.ends) {
      const claims = endClaims(o);
      expect(claims.length, o.payload).toBe(t.cage.things.filter((x) => x.inCage).length);
      const after = cageOf(stepped(short, { t: "endTurn", payload: o.payload } as Action));
      for (const uid of [...o.caught, ...o.out]) {
        expect(claims, `${o.payload}: ${uid}`).toContainEqual({ what: "leaves", of: WHERE.thing(uid), n: null, on: [o.key] });
        expect(after.inCage.includes(uid), `${o.payload}: thing ${uid} is still in the cage`).toBe(false);
      }
      const { markup } = parts(short);
      for (const c of claims) expect(markup).toContain(`data-says-of="${c.of}"`);
    }
  });
});

describe("a card held over the nerve bar", () => {
  function preview(t: CageTurn, uid: number, key: string) {
    const thing = t.cage.things.find((x) => x.uid === uid)!;
    const after = t.previews[key]!.things[String(uid)]!;
    const markup = render(<ThingLine thing={thing} enemy={null} box={BOX} preview={after} pick={null} />);
    const numbers = numbersIn(markup);
    const read = (field: string) => numbers.find((n) => n.field === field)?.n;
    const fig = thingFigure(uid);
    const mark = walk(markup).elements.find((a) => a["data-preview"] !== undefined && a["role"] === "img")!;
    expect(read(VALUE.frightAfter(fig))).toBe(thing.fright === after.fright ? undefined : after.fright);
    expect(mark["data-tip-line"]).toBeTruthy();
    expect(mark["aria-label"]).toContain(mark["data-tip"]!);
    expect(mark["aria-label"]).toContain(mark["data-tip-line"]!);
    return { markup, fig, read, mark, after };
  }

  it("marks only the exact break between a point short and a point past", () => {
    const s = fight([["hello", 10]]);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    // One Hello, Everybody! on three neighbouring Fright totals.
    s.screen.enc.enemies.forEach((e, i) => { e.hp = 5 - i; });
    const t = turn(s);
    const key = Object.keys(t.previews)[0]!;
    for (const [i, x] of t.cage.things.entries()) {
      const { markup, fig, read, mark, after } = preview(t, x.uid, key);
      expect(after.fright - x.nerve).toBe(i - 1);
      expect(markup.includes('data-gate="lit"'), "the gate is lit at the exact break alone").toBe(i === 1);
      const push = numbersIn(markup).filter((n) => n.path.some((a) => a["data-glyph"] === "push" || String(a["aria-label"] ?? "").startsWith("Push: "))).map((n) => n.n);
      expect(push, "what goes past it stands on its push").toEqual(i === 2 ? [x.push, x.push + 1] : [x.push]);
      expect(mark["data-runs-in"]).toBe(i > 0 ? fig : undefined);
      if (i === 0) expect(mark["data-tip-line"]).toContain("1 more Fright");
      if (i === 1) {
        expect(mark["data-tip"]).toMatch(/exact/i);
        expect(mark["data-tip-line"]).toContain("with no extra push");
      }
      if (i === 2) expect(mark["data-tip"]).toContain("1 more push");
    }
  });

  it("shows what a Loud card adds in the cage on the push alone, by the push's own sign", () => {
    const s = shortCage();
    const t = turn(s);
    const x = t.cage.things.find((x) => x.inCage)!;
    const key = Object.keys(t.previews)[0]!;
    const { markup, fig, read, mark, after } = preview(t, x.uid, key);
    const played = play(s, "surprise", t.cage.things.find((c) => !c.inCage)!.uid);
    const panic = turn(played).cage.things.find((c) => c.uid === x.uid)!.panic;
    expect(panic).toBeGreaterThan(x.panic);
    expect(after.panic).toBe(panic);
    expect(read(VALUE.thingPush(fig))).toBe(x.push);
    expect(numbersIn(markup).map((n) => n.n)).toContain(after.push);
    expect(markup).not.toMatch(/data-runs-in|data-gate="lit"/);
    expect(mark["data-tip"]).toContain(`${panic - x.panic} more push`);
    expect(mark["data-tip-line"]).toContain(`${panic} harder: ${after.push} on the bars`);
  });

  it("lets a short cage's push and shortfall wrap inside its plate when both grow", () => {
    const t = turn(shortCage());
    const pv = Object.values(t.previews)[0]!;
    const markup = render(<CagePlate cage={t.cage} preview={pv} box={{ ...BOX, w: 173, h: 34 }} />);
    const plate = walk(markup).elements.find((a) => a["data-region"] === "cage")!;
    expect(plate["style"]).toContain("flex-wrap:wrap");
    expect(plate["style"]).toContain("min-height:34px");
    expect(numbersIn(markup).filter((n) => n.path.some((a) => "data-preview" in a)).map((n) => n.n)).toEqual([pv.push, pv.door.short]);
  });

  it("draws what a calm leaves of a thing's push, to nothing extra too, on the push alone when its Fright stays put", () => {
    const t = turn(shortCage());
    const x = t.cage.things.find((x) => x.inCage)!;
    for (const kept of [0, 2]) {
      const push = x.push - x.panic + kept;
      const markup = render(<ThingLine thing={x} enemy={null} box={BOX} preview={{ fright: x.fright, push, inCage: x.inCage, panic: kept }} pick={null} />);
      const fig = thingFigure(x.uid);
      expect(numbersIn(markup).filter((n) => n.path.some((a) => String(a["aria-label"] ?? "").startsWith("Push: "))).map((n) => n.n)).toEqual([x.push, push]);
      expect(numbersIn(markup).some((n) => n.field === VALUE.frightAfter(fig)), "its Fright stands as it was").toBe(false);
      expect(markup).toMatch(new RegExp(`data-panic-run="${fig}"[^>]*><span style="[^"]*width:${100 * kept / x.panic}%`));
    }
  });
});

// Regressions (the verifier, T7 r10, 2026-12-15): with each of these drawn wrong or not at all, every test of the client
// and the gate passed. screen.truth holds every number the page draws to the facts, and nothing asked that a count the
// turn holds is drawn, nor that a line says what the engine does.
describe("what the cage's parts must show (each held here, as nothing else held it)", () => {
  const all = scenes();
  const drawnOf = (markup: string) => new Map(numbersIn(markup).filter((x) => x.field !== null && !x.path.some((a) => a["data-preview"] !== undefined)).map((x) => [x.field!, x.n]));

  it("says a thing's Fright by one pair of numbers, with the cage's gate at its end until it is in there", () => {
    const start = fight(SURPRISES);
    const uid = enemies(start)[0]!.uid;
    const fig = thingFigure(uid);
    const part = play(start, "surprise", uid);
    const inside = play(part, "surprise", uid);
    for (const s of [start, part, inside]) {
      const x = turn(s).cage.things.find((x) => x.uid === uid)!;
      const enemy = enemies(s).find((e) => e.uid === uid)!;
      const markup = render(<ThingLine thing={x} enemy={enemy} box={BOX} preview={null} pick={null} />);
      const pill = numbersIn(markup).filter((n) => n.path.some((a) => a["data-pill"] === fig));
      expect(pill.map((n) => n.n)).toEqual([x.fright, x.nerve]);
      const anchor = walk(markup).elements.find((a) => a["data-gate"] !== undefined)!;
      expect(anchor !== undefined).toBe(s !== inside);
      if (s === inside) continue;
      expect(anchor["data-tip"]).toContain(`${enemy.hp} more Fright`);
      expect(anchor["data-tip-line"]).toMatch(/\b(?:it|he) breaks and runs into your cage/);
      expect(anchor["aria-label"]).toContain(anchor["data-tip"]!);
    }
  });

  it("draw every count the turn holds: a thing's panic past its nerve, as its run past the strip, Cornered, Hype and this turn's Loud", () => {
    const seen = { panic: 0, out: 0, hype: 0, noise: 0 };
    for (const s of all) {
      const { markup, t } = parts(s.state, s.card === undefined ? {} : { card: s.card });
      const drawn = drawnOf(markup);
      if (t.cage.hype !== null) (seen.hype++, expect(drawn.get(VALUE.hype), `${s.name}: Hype`).toBe(t.cage.hype));
      if (t.cage.noise !== null) (seen.noise++, expect(drawn.get(VALUE.noise), `${s.name}: this turn's Loud`).toBe(t.cage.noise));
      for (const x of t.cage.things) {
        const f = thingFigure(x.uid);
        if (x.panic > 0) {
          seen.panic++;
          expect(markup, `${s.name}: the run past ${f}'s bar`).toContain(`data-panic-run="${f}"`);
        } else expect(markup, `${s.name}: no run past ${f}'s bar`).not.toContain(`data-panic-run="${f}"`);
        if (x.out > 0) (seen.out++, expect(drawn.get(VALUE.out(f)), `${s.name}: Cornered on ${f}`).toBe(x.out));
      }
    }
    expect(Object.values(seen).every((n) => n > 0), JSON.stringify(seen)).toBe(true);
  });

  it("draw the Stick of Chalk's waiting Fright by his plate while it waits, and nothing while none does (T5-chalk-shown)", () => {
    const cage = turn(fight(SURPRISES)).cage;
    const chalk = (n: number) => render(createElement(CageCounts, { cage, chalk: n, box: BOX, preview: null }));
    expect(drawnOf(chalk(3)).get(VALUE.chalk)).toBe(3);
    expect(chalk(3)).toContain('data-glyph="chalk"');
    expect(drawnOf(chalk(0)).has(VALUE.chalk)).toBe(false);
  });

  it("mark the thing a held card takes to its nerve as running into the cage, and no other thing", () => {
    const s0 = fight(SURPRISES);
    const [moth, other] = enemies(s0).map((e) => e.uid);
    // One Surprise! on the moth: a second one on it takes it to its nerve; one on the other moth does not.
    const s = play(s0, "surprise", moth!);
    const t = turn(s);
    const keyAt = (target: number) => observe(game, s).legal.find((l) => l.action.t === "play" && l.action.target === target)!.key as string;
    const line = (uid: number, key: string) => {
      const x = t.cage.things.find((c) => c.uid === uid)!;
      const pv = t.previews[key]!.things[String(uid)]!;
      return render(createElement(ThingLine, { thing: x, enemy: enemies(s).find((e) => e.uid === uid) ?? null, box: BOX, preview: pv, pick: null }));
    };
    expect(t.previews[keyAt(moth!)]!.runsIn).toEqual([moth]);
    expect(line(moth!, keyAt(moth!))).toContain(`data-runs-in="${thingFigure(moth!)}"`);
    expect(t.previews[keyAt(other!)]!.runsIn).toEqual([]);
    expect(line(other!, keyAt(other!))).not.toContain("data-runs-in=");
  });

  // Regression (a first-time player, 2026-12-22): the Creepy Doll puts Creeped Out 2 on everything as a fight begins, and
  // nothing on the page showed it, so a card that says 5 landed 7 for no reason he could find.
  it("draw every mark a card puts on a thing with its count, on the desk and on the phone, and what a held card adds", () => {
    const s = structuredClone(fight([["under_bed", 5], ["duck", 5]], 1, "moths", ["creepy_doll"])) as GameState;
    const [him, bare] = enemies(s).map((e) => e.uid as number) as [number, number];
    const c = cageOf(s);
    c.spooked.push(him, him);
    famOf(c, "marks").jittery[`${him}`] = 3;
    famOf(c, "show").cam[`${him}`] = 1;
    famOf(c, "crowd").guests[`${him}`] = 1;
    const t = turn(s);
    const drawn = (uid: number, preview: Parameters<typeof lineChips>[4] = null) => {
      const thing = t.cage.things.find((x) => x.uid === uid)!;
      const enemy = enemies(s).find((e) => (e.uid as number) === uid) ?? null;
      const desk = walk(render(createElement(ThingLine, { thing, enemy, box: BOX, preview, pick: null })));
      const at = (a: Attrs) => `${a["data-mark"]} ${desk.texts.filter((x) => x.path.includes(a)).map((x) => x.text).join("")}`;
      return { desk: desk.elements.filter((a) => a["data-mark"] !== undefined).map(at), pages: Object.fromEntries(desk.elements.flatMap((a) => (a["data-mark"] === undefined ? [] : [[a["data-mark"], a["data-thing"]]]))), phone: lineChips(thing, enemy, client.words.block, null, preview).filter((x) => x.key.startsWith("mark-")).map((x) => `${x.attrs["data-mark"]} ${x.n}`) };
    };
    const all = ["creeped 2", "jittery 3", "onCamera 1", "spooked 2"];
    // What counts as 2 is on it or not, so its sign has no number.
    expect(drawn(him).desk.toSorted()).toEqual([...all, "guest "].toSorted());
    expect(drawn(him).phone.toSorted()).toEqual([...all, "guest null"].toSorted());
    // A title says what the sign does ("Takes 3 more Fright ..."), and a click opens the sign's page, not the first word's.
    // The fifth sign has no room of its own here: it stands in the list behind "+1".
    expect(drawn(him).pages).toEqual({ creeped: "t:chills", guest: "t:counts-as-2", jittery: "t:more-fright", spooked: "t:spooked" });
    expect(drawn(bare).desk).toEqual(["creeped 2"]);
    // Under the Bed held over the bare moth: the first card's gift lands with it, and four more stay for the turns to come.
    const key = observe(game, s).legal.find((l) => l.action.t === "play" && l.action.target === bare && c !== null && s.run.deck[l.action.card]!.card === kindId("under_bed"))!.key as string;
    expect(t.previews[key]!.things[`${bare}`]!.marks).toEqual({ creeped: 6 });
    expect(drawn(bare, t.previews[key]!.things[`${bare}`]!).desk.join()).toMatch(/^creeped 2.*6/);
  });

  it("say what a burst leaves of a thing's nerve as the burst leaves it", () => {
    const short = shortCage();
    const burst = stepped(short, { t: "endTurn", payload: "press" } as Action);
    const out = turn(burst).cage.things.find((x) => x.out > 0)!;
    const share = out.fright / out.nerve;
    const said = share === 0.5 ? "half" : share === 0.25 ? "a quarter" : `${Math.round(share * 100)}% of`;
    // The word says it, and an end only that it bursts and who gets out (2026-12-23).
    expect(terms.terms.find((x) => x.id === T.burst)!.page.join(" ")).toContain(`out at ${said} the Fright it breaks at`);
    expect(burstClause(1)).toBe("the cage bursts, and it gets out");
    // One that gets out with less each time (the Doorman, 2026-12-22), alone and beside another.
    expect(burstClause(1, "a quarter short of breaking")).toBe("the cage bursts, and it gets out a quarter short of breaking");
    expect(burstClause(2, "The Doorman a quarter short of breaking")).toBe("the cage bursts, and both get out, The Doorman a quarter short of breaking");
    const press = turn(short).ends.find((o) => o.payload === "press")!;
    expect(press.does).toBe("burst");
    expect(endLine(press)).toMatch(/^The cage bursts, and (?:it gets|both get|all \w+ get) out\. /);
  });

  // Regression (A4 r3, the integrator, 2026-12-21; LN704, LN717, LN719): a burst said "every bar is gone", and the moth's
  // hit went at him whole. Now what gets out breaks the bars first, a bar a point, and the end's offer says how many
  // break, how many stay up and what reaches him before the press, as the press plays it.
  it("say before the press the bars a burst's thing breaks, the bars left and what reaches him, as the press plays it", () => {
    const s0 = fightWithHand([["surprise", 5], ["put_up_bars", 5]], { surprise: 2, put_up_bars: 1 });
    const moth = enemies(s0)[0]!.uid;
    const s = play(play(play(s0, "surprise", moth), "surprise", moth), "put_up_bars");
    const t = turn(s);
    const press = t.ends.find((o) => o.payload === "press")!;
    expect(press.does).toBe("burst");
    expect(cageOf(s).bars).toBe(6);
    // Its Shove, Cornered, 6: the 6 bars take all of it.
    expect(press.hits.bars).toBe(6);
    expect(press.barsLeft).toBe(0);
    const line = endLine(press);
    expect(line).not.toContain("every bar is gone");
    expect(line).toContain("the bars take 6");
    expect(render(createElement(Ends, { ends: t.ends, free: 0, box: ENDS_BOX, send, disabled: false }))).toContain('data-door-breaks="6"');
    const hp = s.run.hp;
    const after = stepped(s, { t: "endTurn", payload: "press" } as Action);
    expect(cageOf(after).bars).toBe(press.barsLeft);
    expect(hp - after.run.hp).toBe(press.hits.afterBlock);
  });

  // Regression (the first player, shot 0085, 2026-12-22): six bars put up with nothing in the cage stood again on his next
  // turn, and nothing had told him. A move that cuts the bars takes its own first, and the number counts it.
  it("say the bars that stay for the next turn while nothing is in the cage, less those a move cuts", () => {
    const told: number[] = [];
    let cuts = 0;
    for (const [room, seed] of [["guards", 1], ["guards", 2], ["guards", 3], ["a2_rot", 1], ["a2_rot", 2], ["a2_rot", 3]] as const) {
      let s = encounterState(asItWas(game), { caseId: pieceCaseId({ key: room }), difficulty: "regular", soured: false, deck: deckOf([["put_up_bars", 10]]), relics: [], flags: [], hp: game.content.economy.maxHp }, seed);
      for (let n = 0; n < 5 && s.screen.screen === "encounter"; n++) {
        const o = observe(game, s);
        if (o.legal.some((x) => x.action.t === "play")) s = play(s, "put_up_bars");
        const t = turn(s);
        const press = t.ends.find((x) => x.payload === "press");
        if (press === undefined || press.does !== "none" || press.hits.unknown) break;
        const stood = cageOf(s).bars;
        const markup = render(createElement(Ends, { ends: t.ends, free: 0, box: ENDS_BOX, send, disabled: false }));
        s = stepped(s, { t: "endTurn", payload: "press" } as Action);
        if (s.screen.screen !== "encounter") break;
        const stay = cageOf(s).bars;
        expect(press.barsLeft).toBe(stay);
        // The bars that stay are in END TURN's words, and a count stands under it only of the ones the end breaks.
        if (stay > 0) expect(markup.replaceAll("&#x27;", "'")).toContain("Nothing is in your cage, so its bars stay up.");
        expect(/data-door-breaks="(\d+)"/.exec(markup)?.[1]).toBe(press.hits.bars === 0 ? undefined : String(press.hits.bars));
        if (stay < stood) cuts += 1;
        told.push(stay);
      }
    }
    expect(told.filter((n) => n > 0).length).toBeGreaterThan(5);
    expect(cuts).toBeGreaterThan(0);
  });

  it("count the hits that reach him past his Block, as the press lands them", () => {
    const s0 = fightWithHand([["duck", 5], ["surprise", 5]], { duck: 1 });
    const s = play(s0, "duck");
    const block = observe(game, s).screen.view === "encounter" ? (observe(game, s).screen as { readonly block: number }).block : 0;
    expect(block).toBeGreaterThan(0);
    const press = turn(s).ends.find((o) => o.payload === "press")!;
    expect(press.hits.total).toBeGreaterThan(block);
    expect(press.hits.afterBlock).toBe(press.hits.total - block);
    const after = stepped(s, { t: "endTurn", payload: "press" } as Action);
    const hp = (st: GameState) => st.run.hp;
    expect(hp(s) - hp(after)).toBe(press.hits.afterBlock);
    expect(drawnOf(parts(s).markup).get(VALUE.costs("press"))).toBe(press.hits.afterBlock);
  });

  // 2026-12-10, beast LN24 and L61: the end-turn control keeps its plain words, and so does the held door; the shell's
  // dress spec holds "END TURN" word for word on its fixture only, so these are held here word for word.
  it("keep the ends' plain words, END TURN and HOLD DOOR, word for word", () => {
    const { markup } = parts(shortCage());
    expect(markup).toContain(">END TURN<");
    expect(markup).toContain(">HOLD DOOR<");
  });
});

// Regression (T7 r10 p1, looker-rules 7, 2026-12-15): a dare met by the door that ended the fight paid on the reward page
// with no word on any page that it was won: the replay told the dare's judgement, and the chip stayed open.
describe("a dare judged as the replay plays", () => {
  const cue = (ev: string) => ({ cue: { t: "event", event: { e: "mech", by: DARE, ev, n: 15 } } }) as unknown as Parameters<typeof toldAfter>[1];
  it("is told in order, and the chips draw each open dare met or lost as it is judged", () => {
    const told = toldAfter(toldAfter(null, cue("won")), cue("lost"));
    expect(told?.dares?.map((d) => d.now)).toEqual(["won", "lost"]);
    const open = [{ bet: 3, forfeit: 7, pays: 15, now: "open" }, { bet: 2, forfeit: 5, pays: 9, now: "open" }, { bet: 4, forfeit: 9, pays: 30, now: "open" }] as unknown as DareView["open"];
    expect(judgedSoFar(open, told!.dares!).map((d) => d.now)).toEqual(["won", "lost", "open"]);
    const markup = render(createElement(DareChips, { dare: { open, due: [], mat: null }, things: [], owed: [], box: BOX, told: [{ now: "won", n: 15 }] }));
    expect(markup).toContain('data-dare-now="won"');
    expect(markup).toContain('data-dare-now="open"');
  });

  // Regression (the coordinator's walk of One to One, 2026-12-23): a dare lost as its room clears is told `owed`, and
  // `last` in the run's last fight. Both were heard, and their chips stood open until the page was gone.
  it("are struck as they are heard lost, by the end of the fight too", () => {
    const open = [{ bet: 3, forfeit: 7, pays: 15, now: "open" }, { bet: 2, forfeit: 9, pays: 9, now: "open" }] as unknown as DareView["open"];
    const struck = (told: ReturnType<typeof toldAfter>): number => render(createElement(DareChips, { dare: { open, due: [], mat: null }, things: [], owed: [], box: BOX, told: told?.dares ?? [] })).split("data-struck=").length - 1;
    for (const ev of ["owed", "last"]) {
      const first = toldAfter(null, cue(ev));
      expect([struck(null), struck(first), struck(toldAfter(first, cue(ev)))]).toEqual([0, 1, 2]);
    }
  });

  // A dare a door of his own judged in the turn is told again as the turn ends, before those the last door judges.
  it("each take their own judgement, one judged earlier in the turn among them", () => {
    const open = [{ bet: 1, forfeit: 5, pays: 5, now: "won" }, { bet: 3, forfeit: 7, pays: 15, now: "open" }] as unknown as DareView["open"];
    const told = toldAfter(toldAfter(null, cue("won")), cue("lost"));
    expect(judgedSoFar(open, told!.dares!).map((d) => d.now)).toEqual(["won", "lost"]);
  });
});

/** Whether an ink reads as red or orange: a hue from crimson round to amber, strong enough to be seen as one. */
function redOrOrange(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return false;
  const d = max - min;
  const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const hue = max === r ? (60 * ((g - b) / d) + 360) % 360 : max === g ? 60 * ((b - r) / d) + 120 : 60 * ((r - g) / d) + 240;
  return sat > 0.35 && l > 0.15 && l < 0.92 && (hue >= 340 || hue < 45);
}


// Regression (T7 r11, left open; G2 r1, 2026-12-17): a hold that would cost the last of his health is not offered (the
// door's `holdOff`, T5 r7 F5), and HOLD DOOR was gone with nothing on the page saying why. The next-video disc's tooltip says.
describe("a hold not offered", () => {
  it("is said in the next-video disc's tooltip, and only while it is not offered", () => {
    const price = turn(shortCage()).cage.door.hold!;
    expect(price).toBeGreaterThan(0);
    const s0 = plain(encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck: deckOf(SURPRISES), relics: [], flags: [], hp: price }, 1));
    const moth = enemies(s0)[0]!.uid;
    const s = play(play(s0, "surprise", moth), "surprise", moth);
    const t = turn(s);
    expect(t.cage.door.hold).toBeNull();
    expect(t.cage.door.holdOff).toBe(price);
    expect(t.ends.map((e) => e.payload)).toEqual(["press"]);
    const draw = (state: GameState, ends: CageTurn["ends"]): string => {
      const st = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      st.setSettings({ speed: "instant" });
      st.loadFixture(state as Shape["state"]);
      st.settleNow();
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: st as unknown as Store<GameShape> }, createElement(Ends, { ends, free: 0, box: ENDS_BOX, send, disabled: false })));
    };
    const said = heldOffLine(t.cage.door)!.replace(/'/g, "&#x27;");
    expect(said).toContain(`it would cost ${price} health, the last of yours.`);
    expect(draw(s, t.ends)).toContain(said);
    // Offered, HOLD DOOR stands beside the disc and the disc says nothing of it.
    const offered = shortCage();
    const markup = draw(offered, turn(offered).ends);
    expect(markup).toContain(`data-control="${CONTROL.holdDoor}"`);
    expect(markup).not.toContain("You can&#x27;t hold the door");
  });

  // Regression (a fresh player, 2026-12-22): HOLD DOOR was offered at 18 health over a SCP-3008-2 that steps over so low a
  // wall, and a door that shut on nobody said "The door shuts on zero: one cell, out of the fight".
  it("is said where the held door would keep nobody in, and a door that shuts on nobody says so", () => {
    const row = [{ key: "fence_walker", in: true }, "monitor"] as const;
    const short = turn(foeFight(row, [], { bars: 8 }).s);
    expect(short.ends.map((e) => [e.payload, e.does])).toEqual([["press", "burst"]]);
    expect(heldOffLine(short.cage.door)).toBe("You can't hold the door: nobody would stay in.");
    const low = turn(foeFight(row, [], { bars: 11 }).s);
    const press = low.ends[0]!;
    expect([low.ends.length, press.does, press.caught]).toEqual([1, "shut", []]);
    const line = endLine(press);
    expect(line).toMatch(/^The door shuts on nobody\. Everything in the cage gets out again\. /);
    expect(render(createElement(Ends, { ends: low.ends, free: 0, box: ENDS_BOX, send, disabled: false }))).toContain("The door shuts on nobody");
    expect(heldOffLine(low.cage.door)).toBeNull();
  });
});

describe("a thing's push chip", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): the chip's picture was the thing's class, and nothing on the fight
  // page named it.
  it("names behind its hover the class its mark shows", () => {
    for (const cls of ["safe", "euclid", "keter"] as const) {
      const line = pushOfLine({ uid: 1, name: "x", cls, nerve: 8, fright: 0, panic: 0, push: 3, inCage: false, out: 0, marks: [], family: [] });
      expect(line, cls).toContain(`Its class is ${CLASS_NAME[cls]}.`);
    }
  });

  // Regression (a first-time player, 2026-12-22): under Found Footage a caged Forget-Me-Not said "9. That is 7 of its own and 2 for
  // its panic", and its page that it pushes 5: the trophy's 2 had no name. Each part of any thing's push is said by what
  // gives it.
  it("says each part of the push by what gives it", () => {
    const bare = viewOf(foeFight(["lab_rat"], ["knitted"])).things[0]!;
    expect(pushOfLine(bare), "with no trophy").not.toContain("of its own");
    const f = foeFight(["lab_rat"], ["knitted"], { trophies: ["found_footage", "seekers_lamp"] });
    const [rat] = f.things;
    const x = viewOf({ ...f, s: play(f.s, "knitted", rat) }).things[0]!;
    const own = x.push - x.pushed!.reduce((a, p) => a + p.n, 0);
    expect(own, "its page's number").toBe(bare.push);
    expect(pushOfLine(x)).toMatch(new RegExp(`with ${x.push}: ${own} of (?:its|his) own, \\d+ from .+ and \\d+ from .+\\.`));
    expect(pushOfLine(x)).toContain("from Found Footage");
    const g = foeFight(["rats"], ["duck"]);
    const swarm = viewOf({ ...g, s: play(g.s, "duck") }).things[0]!;
    expect(pushOfLine(swarm)).toMatch(/: \d+ of its own and 2 by its own rule\./);
  });
});

describe("the counts with no figure of their own", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): at a fight's start the cage's plate, the Hype chip and END
  // TURN's "✸12" stood on the page for about 600 ms before he and the things walked in.
  it("wait for him to stand in his place, as a plate waits for its figure", () => {
    const state = shortCage();
    const t = turn(state);
    const el = (present: ReadonlySet<string>) =>
      createElement(
        PresenceContext.Provider,
        { value: present as never },
        createElement(CagePlate, { cage: t.cage, box: BOX, preview: null }),
        createElement(Ends, { ends: t.ends, free: 0, box: ENDS_BOX, send, disabled: false }),
        createElement(CageCounts, { cage: { ...t.cage, hype: t.cage.hype ?? 1 }, chalk: 0, box: BOX, preview: null }),
      );
    const before = render(el(new Set()));
    const after = render(el(new Set([HERO])));
    for (const region of ['data-region="cage"', 'data-region="cage-counts"', "data-end-under="]) {
      const tagOf = (m: string) => new RegExp(`<[^>]*${region}[^>]*>`).exec(m)?.[0] ?? "";
      expect(tagOf(before), region).toContain("visibility:hidden");
      expect(tagOf(after), region).not.toContain("visibility:hidden");
    }
  });
});
