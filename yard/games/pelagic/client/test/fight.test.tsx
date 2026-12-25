import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { firstControl } from "../../../../packages/shell/src/page.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { headOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { playsIn } from "../hand.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Model, PgObs, Shape } from "../shape.tsx";
import { CONTROL, FIG, KEY, mechOf, readKey } from "../shape.tsx";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { inkKey } from "../play.ts";
import { overLimit } from "./held.ts";

type State = Shape["state"];

/** A dev seed (the brief: dev seeds for work). */
const DEV_SEED = 7;

function stepped(s: State, key: string): State {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`the engine refused ${key}: ${r.reason}`);
  return r.state;
}

/** The dev seed's first fight: the first stop of the map whose travel opens an encounter. */
export function firstFight(): State {
  const s = engine.newRun({ seed: DEV_SEED, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
  for (const l of engine.legal(engine.observe(s))) {
    if (!(l.key as string).startsWith("travel:")) continue;
    const t = stepped(s, l.key);
    if (engine.observe(t).screen.view === "encounter") return t;
  }
  throw new Error("no stop of the first row opens a fight");
}

/** A legal play of a hand card of a kind, or null. */
function playOf(s: State, kind: "follower" | "source"): string | null {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") return null;
  const hand = o.screen.hand;
  return (
    engine.legal(o).find((l) => {
      const a = l.action as { readonly t: string; readonly action?: { readonly t: string; readonly card?: number } };
      if (a.t !== "pack" || a.action?.t !== "play") return false;
      const h = hand.find((x) => (x.uid as number) === a.action!.card);
      return h !== undefined && headOf(h.card, h.tier)?.kind === kind;
    })?.key ?? null
  );
}

/** The first fight once a follower has joined: a source laid each turn and the turn ended until a follower can be played. */
function withFollower(first: State): { readonly joined: State } {
  let s = first;
  for (let turn = 0; turn < 6 && playOf(s, "follower") === null; turn++) {
    const source = playOf(s, "source");
    if (source !== null) s = stepped(s, source);
    if (playOf(s, "follower") !== null) break;
    const end = engine.observe(s).turn?.end.key;
    if (end === undefined) throw new Error("the fight left no turn to end");
    s = stepped(s, end);
  }
  const play = playOf(s, "follower");
  if (play === null) throw new Error("no follower could be played in the first fight's first turns");
  let joined = stepped(s, play);
  // A join that asks a choice (a scry) is answered with its first answer.
  for (let i = 0; i < 4 && engine.observe(joined).turn === null; i++) {
    const first = engine.legal(engine.observe(joined))[0];
    if (first === undefined) break;
    joined = stepped(joined, first.key);
  }
  return { joined };
}

/** The fight with its followers no longer new and food in the fall: an Eat is an order a follower may take. */
function fed(joined: State): State {
  const inner = structuredClone(joined.inner) as unknown as { screen: { enc: { mech: { fall: { fall: number; followers: { isNew: boolean }[] } } } } };
  const fall = inner.screen.enc.mech.fall;
  fall.fall = 3;
  for (const f of fall.followers) f.isNew = false;
  return { ...joined, inner: inner as unknown as State["inner"] };
}

function storeOf(s: State): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

function boxOf(w: number, h: number, form: "desk" | "phone"): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
}

/** The fight page's markup for a state, at a box, and the model it was drawn from. */
export function drawn(s: State, box: DesignBox, inBox = false): { readonly html: string; readonly m: Model; readonly obs: PgObs } {
  const store = storeOf(s);
  const m = store.getSnapshot().model;
  // `inBox`: drawn in its box, as the shell draws it, so a part that asks its form (`useForm`) is told it.
  const page = createElement(Fight, { model: m, send: () => null, box });
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, inBox ? createElement(BoxContext.Provider, { value: box }, page) : page));
  return { html, m, obs: engine.observe(s) };
}

/** The page of a store as it stands, drawn in its box. */
function drawnWith(store: Store<Shape>, box: DesignBox): string {
  const page = createElement(Fight, { model: store.getSnapshot().model, send: () => null, box });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, page)));
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The opening tags carrying an attribute of a selector `[name="value"]`. */
function tagsAt(html: string, selector: string): string[] {
  const m = /^\[([a-z-]+)="(.*)"\]$/.exec(selector);
  if (m === null) throw new Error(`a selector this test does not read: ${selector}`);
  const attr = `${m[1]}="${esc(m[2]!)}"`;
  return [...html.matchAll(/<[a-z]+\s[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` ${attr}`));
}

describe("the fight page", () => {
  const start = firstFight();
  const { joined } = withFollower(start);
  const states: readonly { readonly name: string; readonly s: State }[] = [
    { name: "the fight's start", s: start },
    { name: "a follower joined", s: joined },
    { name: "food in the fall", s: fed(joined) },
  ];
  const over = overLimit(engine, start);
  const spending = stepped(over, KEY.spendOpen);
  const spendStates = [{ name: "the hand past its limit", s: over }, { name: "the spend step", s: spending }];

  it("draws a control for every legal action of the turn, where its gesture finds it", () => {
    for (const { name, s } of [...states, ...spendStates])
      for (const box of [boxOf(1440, 900, "desk"), boxOf(932, 430, "phone")]) {
        const { html, obs } = drawn(s, box);
        for (const l of engine.legal(obs)) {
          const g = gestures(l, obs);
          const at = `${name} at ${box.form}: ${l.key}`;
          if (g.kind === "key") continue;
          if (g.kind === "drag") {
            expect(tagsAt(html, g.from).length, `${at} is dragged from ${g.from}`).toBeGreaterThan(0);
            expect(tagsAt(html, g.to).length, `${at} is dropped on ${g.to}`).toBeGreaterThan(0);
            continue;
          }
          if (g.kind === "steps") {
            // The places of the rest are on the page once the first is made (played.browser.ts makes them all).
            const first = firstControl(g, () => true)!;
            expect(tagsAt(html, first).length, `${at} begins at ${first}`).toBeGreaterThan(0);
            continue;
          }
          const tags = tagsAt(html, g.at);
          expect(tags.length, `${at} is pressed at ${g.at}`).toBeGreaterThan(0);
          expect(tags.some((x) => x.includes(`data-action-key="${esc(l.key as string)}"`)), `${at}: the control at ${g.at} sends it`).toBe(true);
        }
      }
  });

  it("lets a tap and the keys reach a hand card no play takes: its control is marked aria-disabled, never disabled", () => {
    // The fall with no mana: a card that costs any is played by no key. A disabled button takes no tap, so a finger's
    // first touch never showed its face (the shell's hand.spec, the slice's integrator, 2026-12-20).
    // While Maren takes ink such a card can be lifted for her, and is no dead control; once she has inked it is.
    const inner = structuredClone(start.inner) as unknown as { screen: { enc: { mech: { fall: { mana: Record<string, number>; ledger: { turn: { inked: number } } } } } } };
    inner.screen.enc.mech.fall.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
    const inks = drawn({ ...start, inner: structuredClone(inner) as unknown as State["inner"] }, boxOf(1440, 900, "desk"));
    expect(tagsAt(inks.html, '[data-fan="hand"]').filter((t) => t.includes('aria-disabled="true"'))).toEqual([]);
    expect(inks.html).toContain("It can still go to Maren");
    inner.screen.enc.mech.fall.ledger.turn.inked = 1;
    const broke = { ...start, inner: inner as unknown as State["inner"] };
    const { html, m, obs } = drawn(broke, boxOf(1440, 900, "desk"));
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const none = hand.filter((h) => playsIn(m.legal, h.uid as number).length === 0);
    expect(none.length, "a hand card no play takes").toBeGreaterThan(0);
    const cards = tagsAt(html, '[data-fan="hand"]');
    for (const h of none) {
      const tag = cards.find((t) => t.includes(`aria-label="${esc(h.name)}"`));
      expect(tag, h.name).toBeDefined();
      expect(tag, h.name).not.toMatch(/\sdisabled=/);
      expect(tag, h.name).toContain('aria-disabled="true"');
    }
  });

});

describe("a trick that takes a source of hers", () => {
  it("is told on the page to its end, every moment of it drawn", () => {
    // Regression (2026-12-23): the places were counted from the state the play was made in and the tokens from what was told,
    // so the page fell as the token left.
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.loadFixture({ inner: new Water({ hunt: "a1-shark", hand: ["quake"], sources: ["source-glow", "source-heat"] }).state, draft: NO_DRAFT, spending: false });
    store.settleNow();
    const [card] = mechOf(store.getSnapshot().model.obs)!.fall.hand;
    const key = engine.legal(store.getSnapshot().model.obs!).find((l) => (l.key as string).startsWith(`play:${card!.card}>s`))?.key;
    expect(key, "a play of the trick on a source").toBeDefined();
    expect(store.press(key!)).toBeNull();
    const box = boxOf(1440, 900, "desk");
    for (let ms = 0; ms < 6000; ms += 50) {
      clock.advance(50);
      expect(() => drawnWith(store, box), `${ms} ms in`).not.toThrow();
    }
  });
});

describe("what the page says of a card it will not play, and of the page's own words (Pelagic's screen, 2026-12-22)", () => {
  const start = firstFight();
  const spending = stepped(overLimit(engine, start), KEY.spendOpen);
  it("shades every hand card no play takes, and no other", () => {
    // Regression: a card with no mana for it looked like one that could be played, and refused in silence.
    let shaded = 0;
    for (const s of [start, spending]) {
      const { html, m, obs } = drawn(s, boxOf(1440, 900, "desk"));
      const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
      const slots = html.split('data-hand-card="').slice(1);
      for (const h of hand) {
        const at = slots.find((x) => x.startsWith(`${h.uid}"`))!;
        const idle = obs.turn?.spend?.open !== true && playsIn(m.legal, h.uid as number).length === 0;
        expect(at.includes("data-shade"), h.name).toBe(idle);
        if (idle) shaded++;
      }
    }
    expect(shaded).toBeGreaterThan(0);
  });
});

// The lead, 2026-12-24, of a stranger ("The ink picks which strike Glow halves. It took the 14, which one guard stops anyway"): "She aims the light."
describe("a Dazzle on the hunter", () => {
  const desk = boxOf(1728, 934, "desk");
  const go = (s: State, key: ActionKey): State => {
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    return r.state;
  };
  /** Her third turn against one that strikes three times, a Glow ink made: a Dazzle is on it. */
  const lit = ((): State => {
    const w = new Water({ hunt: "boss-1b", floor: ["grouper^3", "rockfish"], hand: ["nip", "krill", "jet-away"], food: 6 });
    w.end();
    const s: State = { inner: w.state, draft: NO_DRAFT, spending: false };
    return go(s, inkKey([{ card: mechOf(engine.observe(s))!.fall.hand.find((c) => c.name === "Nip")!.card, colour: "glow" }]));
  })();
  const turnOf = (s: State) => engine.observe(s).turn!;
  const strikes = (s: State) => turnOf(s).outcome!.strikes.filter((x) => typeof x.ref === "string");
  const keys = (s: State): readonly string[] => engine.legal(engine.observe(s)).map((l) => l.key);

  // Regression (a stranger, 2026-12-24, on the Fire Body): she guarded the halved strike with one that lives through the half, and the half jumped to another.
  it("lies where it saves her the most, stays there as a guard comes, and stays where she has put it", () => {
    const whole = strikes(lit);
    expect(whole.length).toBeGreaterThan(2);
    const [first] = whole.map((x) => x.ref);
    expect(turnOf(lit).lights.lit).toEqual([first]);
    const guard = mechOf(engine.observe(lit))!.fall.followers[0]!.id;
    const before = { kind: "g", guards: first! } as const;
    expect(ahead(turnOf(lit), { t: "fish", follower: guard, order: before })!.outcome!.strikes.filter((x) => x.lit).map((x) => x.ref), "as it is held there").toEqual([first]);
    const guarded = go(lit, KEY.order(guard, before));
    expect(turnOf(guarded).lights.lit).toEqual([first]);
    // Put on the third, it lies there whatever she orders then; and an order of hers says nothing of it.
    const third = whole[2]!.ref;
    const put = go(guarded, KEY.light([third]));
    expect(turnOf(put).lights.lit).toEqual([third]);
    expect(turnOf(go(put, KEY.order(guard, { kind: "w" }))).lights.lit).toEqual([third]);
    expect(engine.name(engine.observe(guarded), KEY.light([third]))).toMatch(/^Halve the hunter's third strike$/);
  });

  it("is moved to each of its other strikes, and what the page shows then is what the hunt does", () => {
    const { may } = turnOf(lit).lights;
    expect(keys(lit).filter((k) => readKey(k)?.t === "light")).toEqual(may.map((x) => KEY.light([x])));
    for (const ref of may) {
      const held = ahead(turnOf(lit), { t: "key", key: KEY.light([ref]) })!;
      const put = go(lit, KEY.light([ref]));
      const said = turnOf(put).outcome!;
      expect(held.outcome!.after.hp).toBe(said.after.hp);
      expect(strikes(put).filter((x) => x.lit).map((x) => x.ref)).toEqual([ref]);
      const [was, now] = [lit, put].map((s) => strikes(s).find((x) => x.ref === ref)!.amount);
      expect(now).toBeLessThan(was!);
      const end = go(put, turnOf(put).end.key);
      expect(mechOf(engine.observe(end)) === null ? 0 : end.inner.run.hp).toBe(said.after.hp);
      // The next turn's strikes are others.
      expect(end.draft?.light).toBeUndefined();
    }
  });

  // Regression (a stranger's run, 2026-12-24): the light lay on "a strike Jet Away had already made miss".
  it("neither lies on a strike that misses nor may be moved to it, and leaves it if she had put it there", () => {
    const [first, ...others] = strikes(lit).map((x) => x.ref);
    const jet = mechOf(engine.observe(lit))!.fall.hand.find((c) => c.name === "Jet Away")!.card;
    for (const s of [lit, go(go(lit, KEY.light([others[0]!])), KEY.light([first!]))]) {
      const missed = go(s, keys(s).find((k) => k.startsWith(`play:${jet}`)) as ActionKey);
      expect(strikes(missed).find((x) => x.ref === first)!.amount).toBe(0);
      const { lit: on, may } = turnOf(missed).lights;
      expect(on).toHaveLength(1);
      expect([...on, ...may].sort()).toEqual([...others].sort());
    }
  });

  it("is moved nowhere while the hunter dies as the turn ends: no strike of it comes, and none has a number to press", () => {
    const inner = structuredClone(lit.inner) as unknown as { screen: { enc: { enemies: { hp: number }[] } } };
    inner.screen.enc.enemies[0]!.hp = 1;
    const dying: State = { ...lit, inner: inner as unknown as State["inner"] };
    const fish = mechOf(engine.observe(dying))!.fall.followers;
    const all = fish.reduce((s, f) => go(s, turnOf(s).choices[f.id]!.find((w) => w.order.kind === "s" && w.key !== null)!.key!), dying);
    expect(strikes(all).some((x) => x.comes)).toBe(false);
    expect(turnOf(all).lights.may).toEqual([]);
    expect(turnOf(dying).lights.may).not.toEqual([]);
  });

  it("is seen on that strike's number and nowhere else, there to be picked up, and each other strike takes a press", () => {
    for (const box of [desk, boxOf(844, 390, "phone")]) {
      const html = drawnWith(storeOf(lit), box);
      const { lit: on, may } = turnOf(lit).lights;
      expect([...html.matchAll(/data-lit=""/g)]).toHaveLength(1);
      expect(html).toContain(`data-control="${CONTROL.light(on[0]!)}"`);
      const hunter = mechOf(engine.observe(lit))!.fall.hunter!.uid;
      expect([...html.matchAll(/data-status-of="([^"]*)" data-status="dazzled"/g)].map((x) => x[1])).not.toContain(FIG.foe(hunter));
      for (const x of may) expect(html).toContain(`data-action-key="${KEY.light([x])}"`);
    }
  });
});
