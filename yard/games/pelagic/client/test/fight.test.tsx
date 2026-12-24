// The fight page against the engine: every number of the fall the page draws is the module's own (`FallView`);
// every legal action of a turn has its control drawn where its gesture (gestures.tsx) finds it; the hand's plays, the spend
// step, the piles and the prompts; and no control of the fight takes a right click or a hold (LN2064a). The water between
// them, its places and its numbers, is water.test.tsx's and after.test.tsx's. The states are a dev seed's first fight,
// read from the pack, never fixed content. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/fight.test.tsx

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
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
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { STARTER } from "../../content/keys.ts";
import { terms } from "../../content/terms.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { foeMark } from "../../mechanics/fall/floor.ts";
import { join as joins } from "../../mechanics/fall/verbs/join.ts";
import { fallOf } from "../../mechanics/state.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { Water } from "../../test/helpers/water.ts";
import { WIKI_PAGES, hiddenFoe } from "./wiki-pages.ts";
import { headOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { restOf } from "../board/stand.ts";
import { Fight } from "../fight.tsx";
import { phonePeek, playsIn } from "../hand.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { InkCard, Model, PgObs, Shape } from "../shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE, mechOf, readKey } from "../shape.tsx";
import { foeIntent, foesInOrder, isHunter, layoutFor } from "../table.tsx";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { inkKey } from "../play.ts";
import { afterInks, handOf, overLimit } from "./held.ts";
import type { EnemyView } from "../../../../packages/core/src/index.ts";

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

/** The fight with `card` in place of its first hand card (same uid), and mana of every colour to pay for it. */
function holding(s: State, card: string): { readonly s: State; readonly uid: number } {
  const inner = structuredClone(s.inner) as unknown as {
    run: { deck: Record<string, { uid: number; card: string; tier: number }> };
    screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } };
  };
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  const at = inner.run.deck[String(uid)];
  if (at === undefined) throw new Error("a hand card the deck does not hold");
  at.card = card;
  at.tier = 0;
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { s: { ...s, inner: inner as unknown as State["inner"] }, uid };
}

/** The fight with its followers no longer new and food in the fall: an Eat is an order a follower may take. */
function fed(joined: State): State {
  const inner = structuredClone(joined.inner) as unknown as { screen: { enc: { mech: { fall: { fall: number; followers: { isNew: boolean }[] } } } } };
  const fall = inner.screen.enc.mech.fall;
  fall.fall = 3;
  for (const f of fall.followers) f.isNew = false;
  return { ...joined, inner: inner as unknown as State["inner"] };
}

/** The isopods' fight with Bosun ready to strike, one Isopod tapped and with 2 damage on it, the other untapped and whole. */
function shellsFight(): State {
  const inner = fightOf(game, fightId("a3-first-shells") as string, STARTER.map(idOf), { hp: 60 });
  return engine.pack!.enter!(
    edit(game, inner, (es) => {
      const f = fallOf(es)!;
      joins(es, f, { key: idOf("grouper"), power: 2, toughness: 3 }, { cause: { by: "rule", key: "test" } }).isNew = false;
      const [first] = es.enc.enemies.filter((e) => !isHunter(e));
      first!.hp -= 2;
      foeMark(f, first!.uid).tapped = true;
    }),
  );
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

/** Every number the page marks with `data-value-of`, by its field. */
function values(html: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const x of html.matchAll(/data-value-of="([^"]+)"[^>]*>([^<]*)</g)) out.set(x[1]!, x[2]!);
  return out;
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The opening tags carrying an attribute of a selector `[name="value"]`. */
function tagsAt(html: string, selector: string): string[] {
  const m = /^\[([a-z-]+)="(.*)"\]$/.exec(selector);
  if (m === null) throw new Error(`a selector this test does not read: ${selector}`);
  const attr = `${m[1]}="${esc(m[2]!)}"`;
  return [...html.matchAll(/<[a-z]+\s[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` ${attr}`));
}

const FORMS: readonly { readonly form: "desk" | "phone"; readonly sizes: readonly (readonly [number, number])[] }[] = [
  { form: "desk", sizes: SIZE_GRID },
  { form: "phone", sizes: PHONE_GRID },
];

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

  it("draws every number of the fall as the module holds it", () => {
    for (const { name, s } of states)
      for (const box of [boxOf(1440, 900, "desk"), boxOf(932, 430, "phone")]) {
        const { html, obs } = drawn(s, box);
        const at = `${name} at ${box.form}`;
        const mech = mechOf(obs);
        if (mech === null) throw new Error(`${at}: no fall`);
        const { fall } = mech;
        const v = values(html);
        expect(v.get(VALUE.fall), at).toBe(String(fall.fall));
        expect(v.get(VALUE.manaNow), at).toBe(String(fall.manaNow));
        // On a phone the limit is said where it is near.
        const near = box.form === "desk" || (obs.screen.view === "encounter" && obs.screen.hand.length >= fall.handLimit - 1);
        expect(v.get(VALUE.handLimit), at).toBe(near ? String(fall.handLimit) : undefined);
        for (const c of ["glow", "drift", "heat"] as const) expect(v.get(VALUE.mana(c)), at).toBe(fall.mana[c] > 0 ? String(fall.mana[c]) : undefined);
        for (const f of fall.followers) {
          expect(v.get(VALUE.power(f.id)), `${at}: ${f.name}`).toBe(String(f.plate.power));
          expect(v.get(VALUE.toughness(f.id)), `${at}: ${f.name}`).toBe(String(f.plate.toughness));
        }
        expect(html.match(/data-plate-of="f[0-9]+"/g)?.length ?? 0, at).toBe(fall.followers.length);
      }
  });

  it("draws every creature as its power and toughness, Maren and the hunter as a life total, and nothing else as 2/3 (the owner, 2026-12-21)", () => {
    // Regression: an Isopod's plate read "5/5", its health over its most health, in the form a follower's body has.
    const isopods = shellsFight();
    for (const box of [boxOf(1728, 934, "desk"), boxOf(932, 430, "phone")]) {
      const { html, obs } = drawn(isopods, box);
      const { fall } = mechOf(obs)!;
      const water = html.slice(html.indexOf('data-region="water"'), html.indexOf('data-zone="hand"'));
      const plates = new Map([...water.matchAll(/data-plate-of="([^"]+)"[\s\S]*?(?=data-plate-of=|$)/g)].map((x) => [x[1]!, x[0]]));
      expect(new Set(fall.kin.map((k) => k.name)), box.form).toEqual(new Set(["Isopod"]));
      for (const k of fall.kin) expect(plates.get(FIG.foe(k.uid)), `${box.form} ${k.name}`).toContain(`data-body="${k.plate.power}/${k.plate.toughness}"`);
      for (const k of fall.kin) expect(k.plate.power).not.toBe(k.plate.toughness);
      const hunter = (obs.screen as { readonly enemies: readonly EnemyView[] }).enemies.find(isHunter)!;
      for (const [who, hp] of [[FIG.hero, obs.run.hp], [FIG.foe(hunter.uid as number), hunter.hp]] as const) {
        expect(plates.get(who), who).not.toContain("data-body=");
        expect(values(html).get(`${who}.hp`), who).toBe(String(hp));
      }
    }
  });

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

  // T7 r2's three lookers: a term's page was its bare id ("the-fall"), which the wiki does not know, and a foe's and a
  // hand card's stood on a box round the anchor, which no explanation reads; so no fight thing but a card had a way to
  // its page (LN2094).
  it("names a page the wiki holds on every thing with a meaning, on the anchor of its explanation (LN2064a, LN2094)", () => {
    let named = 0;
    for (const { name, s } of [...states, ...spendStates])
      for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) {
        const { html } = drawn(s, box, true);
        for (const tag of [...html.matchAll(/<[a-z0-9]+\s[^>]*data-thing="[^"]*"[^>]*>/g)].map((x) => x[0])) {
          const page = /data-thing="([^"]+)"/.exec(tag)![1]!;
          named++;
          // An anchor of words, or the shell's card, which is the thing its explanation reads (Tip.tsx `cardFaceOf`), or the
          // frame round a fish and its anchor, by which the open wiki has it as it is (cards.tsx `asItIs`).
          expect(tag, `${name} at ${box.form}: ${page} stands on no anchor of words`).toMatch(/ data-tip="| data-card="| data-card-uid="\d+" data-card-zone="floor"/);
          expect(WIKI_PAGES.has(page) || hiddenFoe(page), `${name} at ${box.form}: ${page}`).toBe(true);
        }
        // Outside the spend step, each of the fight's own things has its page.
        if (!spendStates.some((x) => x.s === s)) for (const id of ["t:the-fall", box.form === "phone" ? "t:source" : "t:mana", ...(box.form === "phone" ? [] : ["t:hand-limit"]), "t:spent-pile", "t:round"]) expect(html, `${name} at ${box.form}`).toContain(`data-thing="${id}"`);
      }
    expect(named).toBeGreaterThan(0);
  });

  it("opens the spend step from END TURN with the hand past its limit, each card a mark to spend, BACK and DONE", () => {
    expect(engine.observe(over).turn?.end.key).toBe(KEY.spendOpen);
    const obs = engine.observe(spending);
    expect(obs.turn?.spend?.open).toBe(true);
    const { html } = drawn(spending, boxOf(1440, 900, "desk"));
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    for (const h of hand) expect(html, h.name).toContain(`data-action-key="${KEY.spend(h.uid as number)}"`);
    expect(html).toContain(`data-action-key="${KEY.spendBack}"`);
    // Its words on the band of END TURN's shell (L61).
    expect(html).toMatch(/data-control="end-turn"[^>]*>(?:(?!<\/button>)[\s\S])*data-words="end-turn"[^>]*>DONE</);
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

  it("gives no control a right click or a hold (LN2064a: those show a card's upgrades, the shell's own)", () => {
    // Every file of the client and of the skin, where cards are offered (stops.tsx, shop.tsx) and the stage is drawn: the
    // verifier's break ctx-on-offered put a right click on an offered card, in a file this test did not read.
    const dirs = [join(import.meta.dirname, ".."), join(import.meta.dirname, "..", "..", "skin")];
    const files = dirs.flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f)).map((f) => join(d, f)));
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      expect(/onContextMenu|contextmenu/i.test(src.replace(/\/\/.*$/gm, "")), file).toBe(false);
    }
  });

});

describe("the hand's presses and the piles (the slice's fixer, 2026-12-20)", () => {
  it("shows every card that is up where it can go: what it is for, or the water (LN2061c, LN503)", () => {
    // Regression (the verifier's break aim-pick-dead and LN503): the aim test sent the pick-up itself, and a press on a
    // card with no foe did nothing at all. What each card names is aim.test.tsx's.
    const start = firstFight();
    const obs = engine.observe(start);
    let water = 0;
    for (const c of obs.screen.view === "encounter" ? obs.screen.hand.filter((x) => x.playable) : []) {
      const uid = c.uid as number;
      const store = storeOf(start);
      store.send({ kind: "local", msg: { t: "hand", card: uid } });
      const m = store.getSnapshot().model;
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: boxOf(1440, 900, "desk") })));
      expect(html, `${c.name}: it is up, and has somewhere to go`).toMatch(/data-spot="[^"]+"[\s\S]*data-selected="true"/);
      if (html.includes('data-spot="stage"')) water++;
    }
    expect(water, "a card the open water plays").toBeGreaterThan(0);
  });

  it("marks every foe with what it is, and each pile with its own mark (LN2064a, LN617, LN2088)", () => {
    const start = firstFight();
    const { html, m } = drawn(start, boxOf(1440, 900, "desk"));
    const enc = m.obs !== null && m.obs.screen.view === "encounter" ? m.obs.screen : null;
    expect(enc).not.toBeNull();
    for (const e of foesInOrder(enc!.enemies)) expect(html, e.name).toContain(`data-thing="${THING.foe(e.enemy as string)}"`);
    const markIn = (zone: string): string | null => {
      const at = html.indexOf(`data-zone="${zone}"`);
      if (at < 0) return null;
      return /data-pile-mark="([a-z]+)"/.exec(html.slice(at, at + 1200))?.[1] ?? null;
    };
    expect(markIn(ZONE.draw)).toBe("unseen");
    expect(markIn(ZONE.discard)).toBe("spent");
  });

  it("says a follower's mark and each pile's count once, as a person says them, in both forms (the cold read)", () => {
    // Regression: a follower's mark's tip began with its name, which its chip says first ("New. New: it joined this
    // turn"), and a pile said its title and then its number ("Still to draw 7").
    const { joined } = withFollower(firstFight());
    for (const { form, sizes } of FORMS) {
      const [w, h] = sizes[0]!;
      const { html } = drawn(joined, boxOf(w, h, form));
      expect(html, form).not.toMatch(/New\. New|Rested\. Rested|New: New/);
      expect(html, form).toMatch(/It joined this turn, so it can only guard\./);
      expect(html, form).toMatch(/aria-label="\d+ cards? still to draw[",]/);
      expect(html, form).toMatch(/aria-label="(?:[^"]*, )?\d+ cards? in the spent pile[",]/);
    }
  });

  it("says the cards laid this fight are on the floor, never out of the fight (LN2003)", () => {
    // Regression (looker-rules, looker-first-timer): the pile of the followers standing and the sources laid was named
    // "Out of the fight", which a Magic player reads as exile.
    const { joined } = withFollower(firstFight());
    for (const { form, sizes } of FORMS) {
      const { html } = drawn(joined, boxOf(sizes[0]![0], sizes[0]![1], form));
      expect(html, form).toMatch(/aria-label="(?:[^"]*, )?\d+ cards? on the floor"/);
      expect(html.toLowerCase(), form).not.toContain("out of the fight");
    }
  });

  it("draws END TURN as the whorled shell with its words on a band, and the mana as a cup with its number (L61)", () => {
    const start = firstFight();
    const { html, m } = drawn(start, boxOf(1440, 900, "desk"));
    const end = tagsAt(html, `[data-control="${CONTROL.endTurn}"]`)[0];
    expect(end).toBeDefined();
    const after = html.slice(html.indexOf(end!));
    expect(after.slice(0, after.indexOf("</button>"))).toMatch(/<svg[^>]*viewBox="-58 -58 116 116"[\s\S]*data-words="end-turn"[^>]*>END TURN</);
    const fall = mechOf(m.obs!)!.fall;
    const cup = html.slice(html.indexOf('data-region="mana"'));
    expect(cup).toContain(`data-value-of="${VALUE.manaNow}">${fall.manaNow}<`);
  });
});

describe("the slice's p1 fixes: what the lookers met (2026-12-20)", () => {
  type R = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const overlap = (a: R, b: R): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** A tag's inline style as numbers in px, by property (renderToStaticMarkup writes `left:12px;top:40px`). */
  type Px = { readonly left?: number; readonly top?: number; readonly bottom?: number; readonly width?: number; readonly height?: number; readonly "min-width"?: number; readonly "min-height"?: number };
  const px = (tag: string): Px => {
    const style = /style="([^"]*)"/.exec(tag)?.[1] ?? "";
    return Object.fromEntries(style.split(";").flatMap((d) => {
      const [k, v] = d.split(":");
      const n = v === undefined ? NaN : Number.parseFloat(v);
      return k === undefined || Number.isNaN(n) ? [] : [[k.trim(), n]];
    }));
  };

  it("draws the undo clear of the piles' column and off the water, at every size of both forms (L140)", () => {
    // Regression (looker-screen, looker-first-timer): on a desk the undo stood at the band's foot under the piles'
    // column, and once a card was out of the fight a press on its middle hit the hand limit's box. It stood at the
    // stage's top left after that, where the owner never found it (2026-12-21): by the hand and END TURN now
    // (test/undo.test.tsx holds it there).
    const start = firstFight();
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const { html, m } = drawn(start, box);
        const l = layoutFor(m, box)!;
        const u = px(tagsAt(html, '[data-control="undo"]')[0]!);
        const undo: R = { x: u.left!, y: u.top!, w: u.width!, h: u.height! };
        const at = `${form} ${w}x${h}`;
        expect(overlap(undo, l.stage), at).toBe(false);
        const pilesTag = tagsAt(html, '[data-region="piles"]')[0];
        if (form === "desk") {
          const p = px(pilesTag!);
          expect(overlap(undo, { x: p.left!, y: p.top!, w: p.width!, h: p.height! }), at).toBe(false);
        }
      }
  });

  it("stands the spend step's prompt and its BACK over the hand's top edge, clear of one another, at every size of both forms (L100)", () => {
    // Regression (looker-screen): the prompt stood under Maren's plate ("SP", "RDS"). The hand draws it over everything.
    const spending = stepped(overLimit(engine, firstFight()), KEY.spendOpen);
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const { html, m } = drawn(spending, box);
        const l = layoutFor(m, box)!;
        const asked = px(tagsAt(html, '[data-region="choice"]')[0]!);
        const back = px(tagsAt(html, `[data-action-key="${KEY.spendBack}"]`)[0]!);
        const at = `${form} ${w}x${h}`;
        expect(html, at).toMatch(/data-region="choice"[^>]*><span[^>]*>SPEND \d+ CARDS?</);
        expect(asked.top! + asked.height!, at).toBeLessThanOrEqual(l.hand.y);
        // Nor on the food in the fall, whose number it hid.
        const u = measureOf(l.stage, form === "phone");
        expect(asked.left!, at).toBeGreaterThan(l.stage.x + u.food.x * u.k + 24);
        expect(back.top! + back["min-height"]!, at).toBeLessThanOrEqual(l.hand.y);
        // Over it on a phone, where a kin's number stands beside it.
        if (form === "phone") expect(back.top! + back["min-height"]!, at).toBeLessThanOrEqual(asked.top!);
        else expect(back.left!, at).toBeGreaterThanOrEqual(asked.left! + asked.width!);
        expect(back.left! + back["min-width"]!, at).toBeLessThan(l.hand.x + l.hand.w);
      }
  });

  it("says each mark over a foe in its term's own words, and a kin's Wait with a follower's wait mark, never the guard shield (LN2087, LN2088)", () => {
    // Regression (looker-rules): Through said "It passes every guard" and Beckon "your biggest follower", against the
    // terms.
    const kin = Object.keys(game.content.enemies).find((id) => !isHunter({ enemy: id } as unknown as EnemyView))!;
    const foe = {
      uid: 9, enemy: kin, intentHidden: false,
      intent: { name: "Squid", text: "", hesitate: false, parts: [{ part: "hit", perHit: 3, hits: 2, flags: ["through", "beckon", "gape"] }, { part: "mech", ev: "wait", n: 0, text: "stays back" }] },
    } as unknown as EnemyView;
    const chips = foeIntent(foe)!.chips;
    const short = (id: string) => terms.terms.find((x) => x.id === id)!.short;
    for (const [glyph, term] of [["through", "through"], ["beckon", "beckon"], ["gape", "gape"]] as const) expect(chips.find((c) => c.glyph === glyph)?.tip, glyph).toBe(short(term));
    expect(chips.find((c) => c.tip === short("wait-intent"))?.glyph).toBe("wait");
    expect(chips.some((c) => c.glyph === "guard")).toBe(false);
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

describe("the empty places over her cup (a stranger laid nothing and did not know why, 2026-12-23)", () => {
  const laysOne = (s: State): ActionKey | undefined => engine.legal(engine.observe(s)).find((l) => (l.key as string).startsWith("play:"))?.key;
  it("are as many as the engine still lets her lay, on every turn, and a source that finds none says why", () => {
    const most: number[][] = [];
    for (const keepsakes of [[], ["cairn"]]) {
      let s: State = { inner: new Water({ hunt: "a1-shark", first: "dealt", keepsakes }).state, draft: NO_DRAFT, spending: false };
      const each: number[] = [];
      for (let turn = 1; turn <= 4; turn++) {
        // Nothing but sources in her hand, more than any turn takes: each play is one laid, until the engine takes no more.
        const row = [handOf(s, ["source-glow", "source-drift", "source-heat", "source-glow", "source-drift"].map(idOf))];
        for (let key = laysOne(row[0]!); key !== undefined; key = laysOne(row.at(-1)!)) row.push(stepped(row.at(-1)!, key));
        const n = row.length - 1;
        each.push(n);
        for (const [laid, now] of row.entries())
          for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) {
            const at = `turn ${turn}, ${laid} laid, ${box.form}, ${keepsakes.join()}`;
            const { html } = drawn(now, box, true);
            expect([...html.matchAll(/data-source-room=/g)].length, at).toBe(n - laid);
            const cards = html.split('data-hand-card="').slice(1);
            expect(cards.length, at).toBe(5 - laid);
            for (const c of cards) expect(c.includes("You have laid this turn&#x27;s."), at).toBe(laid === n);
          }
        // Every other turn ends with none laid.
        const from = turn % 2 === 0 ? s : row.at(-1)!;
        s = stepped(from, engine.observe(from).turn!.end.key);
      }
      most.push(each);
    }
    expect(most).toEqual([[2, 1, 1, 1], [3, 2, 2, 2]]);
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

  it("lets no press or drag beside the cards select the page's text", () => {
    // Regression: a drag from the band turned nearly every number and word on the page blue.
    expect(drawn(start, boxOf(1440, 900, "desk")).html).toMatch(/data-region="fight" style="[^"]*user-select:none/);
  });

  it("stands a phone's picked card clear of every foe it can go to, and takes the press on it", () => {
    // Regression: the card lay over a squid, and a tap on its picture struck the squid behind it.
    const { s, uid } = holding(start, "nip");
    for (const [w, h] of PHONE_GRID) {
      const box = boxOf(w, h, "phone");
      const store = storeOf(s);
      store.send({ kind: "local", msg: { t: "hand", card: uid } });
      const m = store.getSnapshot().model;
      const l = layoutFor(m, box)!;
      const u = measureOf(l.stage, true);
      const rest = restOf(boardOf(m)!, u, new Map());
      const { w: pw } = phonePeek(l);
      for (const [id, p] of rest.figures) if (id.startsWith("e")) expect((p.x - p.w / 2) * u.k, `${id} at ${w}x${h}`).toBeGreaterThan(52 + pw);
      const html = drawnWith(store, box);
      expect(/data-peek=""[^>]*style="[^"]*/.exec(html)?.[0]).toMatch(/left:52px[\s\S]*pointer-events:auto/);
    }
  });

  it("says what Maren takes for ink, and that she takes none once she has inked", () => {
    const desk = boxOf(1440, 900, "desk");
    const ink = (st: State): string => /<div[^>]*data-region="ink"[^>]*>/.exec(drawn(st, desk).html)?.[0] ?? "";
    expect(ink(afterInks(start, 0))).toContain("Maren takes 1 card");
    expect(ink(afterInks(start, 1))).toContain("Maren takes 2 cards");
    const done = structuredClone(afterInks(start, 1).inner) as unknown as { screen: { enc: { mech: { fall: { ledger: { turn: { inked: number } } } } } } };
    done.screen.enc.mech.fall.ledger.turn.inked = 1;
    expect(ink({ ...start, inner: done as unknown as State["inner"] })).toContain("she has inked this turn");
  });

  it("says how many cards an ink takes and the next one will, before a card is given and while it waits", () => {
    // Regression (a stranger's play, 2026-12-23): one card given and Heat pressed, "nothing happened": it wanted two, and nothing said that it still waited.
    const count = (html: string): string | null => /data-ink-count="([^"]*)"/.exec(html)?.[1] ?? null;
    const region = (html: string): string => /<div[^>]*data-region="ink"[^>]*>/.exec(html)?.[0] ?? "";
    // Regression (a newcomer, 2026-12-24: "one card, then two, then three: I took it for growing power"): what the next ink takes was seen only once this one was made.
    const next = (html: string): string | null => /data-ink-next="([^"]*)"/.exec(html)?.[1] ?? null;
    for (const box of [boxOf(1728, 934, "desk"), boxOf(844, 390, "phone")]) {
      const first = drawn(afterInks(start, 0), box).html;
      expect([count(first), next(first)]).toEqual(["0/1", "2"]);
      const s = afterInks(start, 1);
      const second = drawn(s, box).html;
      expect([count(second), next(second)]).toEqual(["0/2", "3"]);
      const store = storeOf(s);
      store.send({ kind: "local", msg: { t: "arms", arms: [{ card: mechOf(engine.observe(s))!.fall.hand[0]!.card }] } });
      const html = drawnWith(store, box);
      expect(count(html)).toBe("1/2");
      expect(region(html)).toMatch(/data-ink="waits"[^>]*role="button"[^>]*Ink: 1 of 2 cards/);
    }
  });

  it("shows on each card in her arms what that one gives, and asks only one that has no colour", () => {
    const s: State = { ...start, inner: new Water({ hunt: "a1-shark", hand: ["krill", "nip", "moray"], fight: { inks: 1 } }).state };
    const hand = mechOf(engine.observe(s))!.fall.hand;
    const [krill, nip] = ["Krill", "Nip"].map((name) => hand.find((c) => c.name === name)!.card);
    const shown = (arms: readonly InkCard[]): readonly (readonly string[])[] => {
      const store = storeOf(s);
      store.send({ kind: "local", msg: { t: "arms", arms } });
      const html = drawnWith(store, boxOf(1728, 934, "desk"));
      return [/data-gives="([^"]*)"/g, /data-control="(pearl:[^"]*)"/g].map((what) => [...html.matchAll(what)].map((m) => m[1]!));
    };
    expect(shown([{ card: krill! }])).toEqual([[`${krill}:glow`], []]);
    expect(shown([{ card: nip! }])).toEqual([[], ["glow", "drift", "heat"].map((c) => `pearl:${c}:${nip}`)]);
    expect(shown([{ card: nip!, colour: "heat" }])).toEqual([[`${nip}:heat`], []]);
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
