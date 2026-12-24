// The page a card opens to pick others from (as asked, 2026-12-24): The Big Reveal's draw pile, Lost Episodes' used up
// cards and Free Samples' three, drawn on the desk and on a phone, with what the hand, the preview and the ear make of it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { answersOn } from "../../../../packages/shell/node/choices.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { act, cageIn, edit } from "../../test/helpers/cage-fixture.ts";
import type { Entry } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { audio } from "../audio.ts";
import { cues } from "../beats.tsx";
import { listAsked } from "../card-now.ts";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import { RunCorner } from "../run-corner.tsx";
import type { Model, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

type S = Shape["state"];
const { engine } = client;
const FORMS = ["desk", "phone"] as const;
const obsOf = (s: S) => engine.observe(s);
const listOf = (s: S) => listAsked(obsOf(s))!;

function storeOf(s: S): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
const modelOf = (s: S): Model => storeOf(s).getSnapshot().model;

/** The page of a state, or the signs at its top right, which the shell lays over it (`corner`). */
function drawn(s: S, form: (typeof FORMS)[number], corner = false): string {
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error(`no box for a ${form}`);
  const store = storeOf(s), of = corner ? createElement(RunCorner, { box: b.box, model: store.getSnapshot().model, send: () => {} }) : createElement(Page, { box: b.box });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, of)).replaceAll("&#x27;", "'").replace(/<!-- -->/g, "");
}
const words = (html: string): string => html.replace(/<svg.*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
/** What the page shows: its cards in their order, each to pick or only to read; the Hype beside what it asks; what TAKE IT costs; and the second key. */
function page(html: string) {
  const at = html.indexOf('data-region="pick-page"');
  if (at < 0) return null;
  const own = html.slice(at);
  return {
    cards: [...own.matchAll(/data-control="(?:pick-out|read-out):\d+"[^>]*aria-label="((?:Pick|Read) [^."]*)|aria-label="((?:Pick|Read) [^."]*)[^>]*data-control="(?:pick-out|read-out):\d+"/g)].map((m) => m[1] ?? m[2]),
    title: words(/<h2.*?<\/h2>/.exec(own)![0]),
    take: words(/<button[^>]*data-control="take-out".*?<\/button>/.exec(own)![0]),
    leaves: words(/<button[^>]*data-action-key="doneChoosing".*?<\/button>/.exec(own)![0]),
  };
}

/** The card first in his hand, `hype` saved up, `pile` to draw from and `used` lying used up. */
function holds(k: KindKey, tier: 0 | 1, opts: { readonly hype?: number; readonly pile?: readonly Entry[]; readonly used?: readonly Entry[]; readonly row?: readonly string[] } = {}): FoeFight {
  const used = opts.used ?? [];
  const f = foeFight(opts.row ?? ["monitor", "eyes"], [[k, tier], "put_up_bars", ...used], { pile: opts.pile ?? ["hello", "surprise", "duck", ["duck", 1], "duck"] });
  return { ...f, s: edit(f.s, (es, c) => {
    c.hype = opts.hype ?? 0;
    const p = es.enc.piles, gone = new Set<number>(f.hand.slice(2));
    p.hand = p.hand.filter((h) => !gone.has(h.uid));
    p.exhausted.push(...f.hand.slice(2));
  }) };
}
const opens = (f: FoeFight): S => act(f.s, `play:${f.hand[0]}`, f.game).state as S;
const answers = (s: S, key: string): S => act(s, key, game).state as S;
const takes = (s: S, name: string): S => answers(s, `chooseCard:${listOf(s).cards.find((x) => x.card.name === name)!.card.uid}`);

describe.each(FORMS)("the page to pick from, on a %s", (form) => {
  it("The Big Reveal's: the pile by name, equal cards once, the Hype beside what it asks, and its price on TAKE IT", () => {
    const s = opens(holds("big_reveal", 0, { hype: 7, pile: ["surprise", "duck", "big_reveal", ["duck", 1], "hello", "duck"] }));
    expect(page(drawn(s, form))).toEqual({ title: "Pick a card 7", cards: ["Pick Duck", "Pick Duck+", "Pick Hello, Everybody!", "Pick Surprise!", "Read The Big Reveal"], take: "Take it 3", leaves: "Go back" });
    // One taken: its Hype is gone, it is off the list, and the second key says DONE.
    const next = takes(s, "Surprise!");
    expect(page(drawn(next, form))).toEqual({ title: "Pick a card 4", cards: ["Pick Duck", "Pick Duck+", "Pick Hello, Everybody!", "Read The Big Reveal"], take: "Take it 3", leaves: "Done" });
    expect(page(drawn(answers(next, "doneChoosing"), form))).toBeNull();
    expect(page(drawn(takes(next, "Duck"), form))).toBeNull();
  });

  it("the other two's: no Hype and no price", () => {
    const back = opens(holds("bury_tape", 1, { used: ["selfie", "encore", "bury_tape"] }));
    expect(page(drawn(back, form))).toMatchObject({ title: "Pick a card", cards: ["Pick Encore", "Read Lost Episodes", "Pick Selfie"], take: "Take it", leaves: "Go back" });
    expect(page(drawn(takes(back, "Selfie"), form))).toMatchObject({ cards: ["Pick Encore", "Read Lost Episodes"], leaves: "Done" });
    const three = page(drawn(opens(holds("free_samples", 0)), form))!;
    expect([three.title, three.cards.length, three.take, three.leaves]).toEqual(["Pick a card", 3, "Take it", "Go back"]);
  });

  it("the fight under it stands as it was, out of reach, and asks for no card of the hand", () => {
    const f = holds("big_reveal", 0, { hype: 3 }), html = drawn(opens(f), form);
    const under = html.slice(0, html.indexOf('data-region="pick-page"'));
    expect(under).toMatch(/<div inert="" style="display:contents">/);
    expect(under).not.toContain('data-region="choice"');
    expect(drawn(f.s, form)).not.toMatch(/<div inert="" style="display:contents">/);
  });

  // UNDO takes back a card he took: with the fight's own out of reach the page has the one the pages between fights have.
  it("one UNDO, beside the corner's signs, which stay live", () => {
    const f = holds("big_reveal", 0, { hype: 7 }), has = (html: string): number => html.split('data-control="undo"').length - 1;
    expect([f.s, opens(f), takes(opens(f), "Duck")].map((s) => [has(drawn(s, form)), has(drawn(s, form, true))])).toEqual([[1, 0], [0, 1], [0, 1]]);
  });
});

describe("every answer the page has", () => {
  it.each([["big_reveal", { hype: 9 }], ["bury_tape", { used: ["selfie", "encore", "duck"] }], ["free_samples", {}]] as const)("%s's is on the page, in the text game and among the test players' answers, before a card is taken and after", (k, opts) => {
    const first = opens(holds(k, 1, opts)), then = takes(first, listOf(first).cards.find((x) => x.why === null)!.card.name);
    for (const s of [first, ...(listAsked(obsOf(then)) === null ? [] : [then])]) {
      const f = answersOn(client, game, s, "fromList", k);
      for (const read of [f.page, f.text, f.sim]) expect(read.ok, read.why).toBe("answers");
    }
  });

  it("two equal cards have one place, and a hand goes there for either", () => {
    const s = opens(holds("big_reveal", 0, { hype: 7 })), o = obsOf(s);
    const ducks = listOf(s).cards.filter((x) => x.card.name === "Duck" && x.card.tier === 0).map((x) => x.card.uid);
    const goes = ducks.map((uid) => gestures(engine.legal(o).find((l) => l.key === `chooseCard:${uid}`)!, o));
    expect(ducks).toHaveLength(2);
    expect(goes[1]).toEqual(goes[0]);
  });

  it("names a card to take, and the way out, by the page's words", () => {
    const s = opens(holds("big_reveal", 0, { hype: 7 })), next = takes(s, "Surprise!");
    const names = (x: S) => [...new Set(engine.legal(obsOf(x)).map((l) => engine.name(obsOf(x), l.key)))];
    expect(names(s)).toEqual(["Take Duck", "Take Duck+", "Take Hello, Everybody!", "Take Surprise!", "Go back"]);
    expect(names(next).at(-1)).toBe("Done");
  });
});

describe("a card that opens the page, while it is held", () => {
  // SCP-966 is missed by every other card: what a card does as it is done shows, whichever he takes.
  it.each([["big_reveal", 0, { hype: 7 }], ["bury_tape", 0, { used: ["selfie"] }], ["free_samples", 1, {}]] as const)("%s shows what is so once it is done with one card, and his Hype as it is", (k, tier, opts) => {
    const f = holds(k, tier, { ...opts, row: ["shoes", "monitor"] }), pv = turnOf(f.game, f.s)!.previews[`play:${f.hand[0]}`]!;
    const s = opens(f), one = takes(s, listOf(s).cards.find((x) => x.why === null)!.card.name);
    const done = listAsked(obsOf(one)) === null ? one : answers(one, "doneChoosing"), cage = turnOf(f.game, done)!.cage;
    expect([pv.opens, pv.back, pv.hype, pv.bars, pv.push]).toEqual([true, undefined, cageIn(f.s).hype, cage.bars, cage.push]);
    expect(Object.entries(pv.things).map(([uid, t]) => [Number(uid), t.fright, t.panic, t.inCage])).toEqual(cage.things.map((t) => [t.uid, t.fright, t.panic, t.inCage]));
  });

  it("says that it stays in the hand, for it does until a card is taken", () => {
    const f = holds("big_reveal", 0, { hype: 7 });
    for (const form of FORMS) {
      const tag = [...drawn(f.s, form).matchAll(/<[^>]*data-says-of="card:(\d+)"[^>]*>/g)].find((m) => Number(m[1]) === Number(f.hand[0]))![0];
      expect(tag, form).toContain('data-says="stays"');
    }
  });
});

describe("what is told of it", () => {
  const laid = (s: S, key: string) => {
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const before = obsOf(s), after = obsOf(r.state);
    return layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues.flatMap((c) => c.beats);
  };

  it("he does nothing as it opens, or as he goes back, and his act for it comes with the first card taken", () => {
    for (const [k, opts] of [["big_reveal", { hype: 7 }], ["free_samples", {}]] as const) {
      const f = holds(k, 0, opts), s = opens(f), poses = (key: string, from: S) => laid(from, key).filter((b) => b.beat === "pose").length;
      expect([poses(`play:${f.hand[0]}`, f.s as S), poses("doneChoosing", s), poses(engine.legal(obsOf(s))[0]!.key, s)], k).toEqual([0, 0, 1]);
    }
  });

  // Regression (2026-12-24): every card that came back from those used up flew out of the Cardboard Box.
  it("a card taken back flies from the pile of those used up", () => {
    const s = opens(holds("bury_tape", 0, { used: ["selfie"] })), key = engine.legal(obsOf(s))[0]!.key, uid = Number(key.split(":")[1]);
    expect(laid(s, key).filter((b) => b.beat === "card" && Number(b.uid) === uid)).toMatchObject([{ from: "exhausted", to: "hand" }]);
  });

  it("is heard as its cards are laid out, and as the card goes back to its place", () => {
    const f = holds("big_reveal", 0, { hype: 7 }), s = opens(f), heard = (a: S, b: S) => audio.model!(modelOf(a), modelOf(b));
    expect(heard(f.s as S, s)).toMatchObject({ sound: "card.draw" });
    expect(heard(s, answers(s, "doneChoosing"))).toMatchObject({ sound: "card.back" });
    expect(heard(s, takes(s, "Duck"))).toBeNull();
  });
});
