// T7 r5 fixer (2026-12-20): what the round's verifier found a client test let break unseen, and the phone and look
// faults this round's fixer mended, each held here so it fails without its fix. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fixer-r5.test.tsx

import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CardFace, GameState, Op } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { FORMS, boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight as fightKey, foe } from "../../content/keys.ts";
import type { LineState } from "../../mechanics/types.ts";
import { BLESSINGS, LINE } from "../../mechanics/types.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { Fight, playsOf } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight, phoneLayoutFor, skateAt, tapPick } from "../phone/fight.tsx";
import { saidOn } from "../spot-sign.tsx";
import { intentRoom, perchOf, phoneLayoutOf, phonePerchOf } from "../phone/table.ts";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWN_SHARE, FORMS_LAID, KINDS, mechOf, pageObs } from "../shape.tsx";
import { handUid, lay } from "./pack.tsx";

function phoneBox(w: number, h: number): DesignBox {
  const b = boxOf({ w, h }, FORMS_LAID);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
}
const desk = (() => {
  const b = boxFor({ w: 1024, h: 768 });
  if (!b.ok) throw new Error("no desk box");
  return b.box;
})();

function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}

/** A fight drawn by one view (the desk's or the phone's) on `box`, as markup. */
function fightMarkup(state: GameState, view: ComponentType<ViewProps<Shape>>, box: DesignBox, up: number | null = null): { readonly html: string; readonly store: Store<Shape> } {
  const store = storeOf(state);
  if (up !== null) store.send({ kind: "local", msg: { t: "aim", card: up } });
  const m = store.getSnapshot().model;
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(view, { box, model: m, send: () => undefined }))));
  return { html, store };
}

const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string; readonly at: number }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]!, at: m.index }));
/** The text inside the element whose opening tag starts at `at`, to its own closing tag (its kind nested inside it counted). */
function textAt(markup: string, at: number, tag: string): string {
  const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, "g");
  re.lastIndex = at;
  let depth = 0;
  let end = markup.length;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) {
      end = m.index;
      break;
    }
  }
  return markup.slice(at, end).replace(/<[^>]*>/g, "").replace(/&#x27;/g, "'").trim();
}

const frames = client.frames.scripted().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(intro|names|drawer)/.test(t)));
const frame = (id: string) => {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
  return f.save as GameState;
};
const lineOf = (state: GameState) => {
  const mech = mechOf(pageObs(storeOf(state).getSnapshot().model));
  if (mech === null) throw new Error("no line");
  return mech.line;
};

// ---- the verifier's finding 7: removing the counter passed every client test (LN615) -----------------------------------

describe("the counter of the next debt (LN615)", () => {
  it("draws what each debt asks on a desk and on a phone", () => {
    const s = frame("line-counter");
    const line = lineOf(s);
    expect(line.counter, "the frame's line counts toward a debt").not.toBeNull();
    const d = fightMarkup(s, Fight, desk).html;
    const owed = mechOf(pageObs(storeOf(s).getSnapshot().model))!.debt.owed;
    const feats = owed.flatMap((o) => (o.ways.some((w) => w.pays) ? o.ways.filter((w) => w.pays) : o.ways)).map((w) => w.feat).sort();
    expect(feats.length).toBeGreaterThan(0);
    const p = fightMarkup(s, PhoneFight, phoneBox(844, 390)).html;
    for (const [html, where] of [[d, "desk"], [p, "phone"]] as const) expect(tagsWith(html, "data-ask").map((t) => t.value).sort(), where).toEqual(feats);
  });
});

// ---- the verifier's finding 8: Grip drawn as 0 passed every client test (LN600) ----------------------------------------

describe("Grip beside the bar (LN600)", () => {
  it("draws the Grip she holds, on a desk and on a phone, on every scripted fight that holds some", () => {
    const held = frames.filter((f) => lineOf(f.save as GameState).grip > 0);
    expect(held.length, "a scripted fight where she holds Grip").toBeGreaterThan(0);
    for (const f of held) {
      const s = f.save as GameState;
      const grip = lineOf(s).grip;
      for (const [view, box, where] of [[Fight, desk, "desk"], [PhoneFight, phoneBox(844, 390), "phone"]] as const) {
        const html = fightMarkup(s, view as ComponentType<ViewProps<Shape>>, box).html;
        const shown = tagsWith(html, "data-value-of").filter((t) => t.value === "grip");
        expect(shown.length, `${f.id} on a ${where}`).toBeGreaterThan(0);
        for (const t of shown) expect(textAt(html, t.at, "span"), `${f.id} on a ${where}`).toBe(String(grip));
      }
    }
  });
});

// ---- the verifier's finding 9: the phone's taps had no test (LN503) -------------------------------------------------------

describe("a finger's tap on a hand card (LN503)", () => {
  // The owner, 2026-12-12 (BRIEF 5.99): a tap never spends a card.
  it("picks up a card with one play and no foe, and the stage then carries that play's key", () => {
    const s = lay(fightOf(game, fightKey("a1-first-boots"), STARTER), ["ollie", "ollie", "brace", "brace", "boneless"], []);
    const uid = handUid(s, "ollie");
    const plays = playsOf(client.engine.legal(client.engine.observe(s)), uid);
    expect(plays.map((p) => p.target)).toEqual([null]);
    expect(tapPick(plays, null, uid)).toEqual({ t: "aim", card: uid });
    const idle = fightMarkup(s, PhoneFight, phoneBox(844, 390)).html;
    expect(idle).not.toContain(` data-control="${CONTROL.playHere}"`);
    expect(idle).not.toContain(` data-action-key="${plays[0]!.key}"`);
    const held = fightMarkup(s, PhoneFight, phoneBox(844, 390), uid).html;
    const stage = [...held.matchAll(/<button[^>]*>/g)].map((t) => t[0]).find((t) => t.includes(` data-control="${CONTROL.playHere}"`))!;
    expect(stage).toContain(` data-action-key="${plays[0]!.key}"`);
    expect(stage).not.toContain(" disabled");
  });

  describe("on a copy of the pack where Carve takes a foe", () => {
    const AIMED: CardKey = "carve";
    const chosen: Op = { op: "damage", amount: 1, times: 1, target: { sel: "chosen" } } as Op;
    let undo: (() => void) | null = null;
    beforeAll(() => {
      const def = game.content.cards[cardId(AIMED)] as unknown as { base: CardFace; upgraded: CardFace };
      const was = { base: def.base, upgraded: def.upgraded };
      def.base = { ...was.base, effect: [...was.base.effect, chosen] };
      def.upgraded = { ...was.upgraded, effect: [...was.upgraded.effect, chosen] };
      undo = () => Object.assign(def, was);
    });
    afterAll(() => undo?.());

    it("picks up a card with a foe to pick, and a second tap puts it back; its control is the aim's", () => {
      const s = lay(fightOf(game, fightKey("a1-first-boots"), [...STARTER, AIMED]), [AIMED, "ollie", "ollie", "brace", "boneless"], []);
      const uid = handUid(s, AIMED);
      const plays = playsOf(client.engine.legal(client.engine.observe(s)), uid);
      expect(plays.length).toBeGreaterThan(1);
      expect(tapPick(plays, null, uid)).toEqual({ t: "aim", card: uid });
      expect(tapPick(plays, uid, uid)).toEqual({ t: "drop" });
      const { html, store } = fightMarkup(s, PhoneFight, phoneBox(844, 390));
      const card = [...html.matchAll(/<[a-zA-Z][^>]*>/g)].find((t) => t[0].includes(` data-card-uid="${uid}"`) && t[0].includes(' data-card-zone="hand"'))!;
      const before = html.slice(0, card.index);
      const control = before.slice(before.lastIndexOf("<button")).match(/^<button[^>]*>/)![0];
      expect(control).toContain(' data-control="aim"');
      expect(control).not.toContain(" disabled");
      // The message the tap sends picks it up in the store: every foe it can go to then takes a tap.
      store.send({ kind: "local", msg: tapPick(plays, null, uid)! });
      expect(store.getSnapshot().model.aim).toBe(uid);
    });
  });
});

// ---- the verifier's finding 1: the phone's own faults -------------------------------------------------------------------


describe("the fight on a phone", () => {
  it("keeps the whole of what a foe is about to do on the page, over his head", () => {
    for (const [w, h] of PHONE_GRID) {
      const box = phoneBox(w, h);
      for (const foes of [[{ uid: 1, enemy: "velvet" }, { uid: 2, enemy: "rails_bailiff" }, { uid: 3, enemy: "rails_bailiff" }, { uid: 4, enemy: "bailiff_flip" }], [{ uid: 1, enemy: "pay_wagon" }, { uid: 2, enemy: "bailiff_spin" }]]) {
        const l = phoneLayoutOf(box, foes, foes[0]!.enemy === "velvet" ? "last-park" : "holy-ground");
        for (const f of l.foes) expect(f.intent.y - intentRoom(l.u, foes.length), `e${f.uid} at ${w}x${h}`).toBeGreaterThanOrEqual(l.stage.y);
      }
    }
  });

  it("stands a tall lead on the floor where its perch and its intent's tap-high row would leave Scuff under a fourteenth of the box", () => {
    // The phone box's narrowest: the Receiver's perch would draw Scuff under her least, so he stands on the floor.
    expect(perchOf(phoneBox(FORMS.phone.narrow.w, FORMS.phone.narrow.h), [{ uid: 1, enemy: "receiver" }], "last-park")).not.toBeNull();
    expect(phonePerchOf(phoneBox(FORMS.phone.narrow.w, FORMS.phone.narrow.h), [{ uid: 1, enemy: "receiver" }], "last-park")).toBeNull();
    for (const [w, h] of PHONE_GRID) {
      const l = phoneLayoutOf(phoneBox(w, h), [{ uid: 1, enemy: "receiver" }], "last-park");
      expect(l.hero.height * DRAWN_SHARE, `Scuff beside the Receiver at ${w}x${h}`).toBeGreaterThanOrEqual(h / 14);
      for (const f of l.foes) expect(f.intent.y - intentRoom(l.u, 1), `the Receiver's intent at ${w}x${h}`).toBeGreaterThanOrEqual(l.stage.y);
    }
  });

  it("stands Skate with her inside the window, beside Scuff and clear of the foes' part, on every phone size", () => {
    for (const [w, h] of PHONE_GRID) {
      const l = phoneLayoutOf(phoneBox(w, h), [{ uid: 1, enemy: "velvet" }, { uid: 2, enemy: "rails_bailiff" }, { uid: 3, enemy: "rails_bailiff" }, { uid: 4, enemy: "bailiff_flip" }], "last-park");
      const at = skateAt(l);
      // "Skate with her" with its glyph is about 205 px wide (measured in the build at 844 by 390).
      expect(at.x + 205, `${w}x${h}`).toBeLessThanOrEqual(Math.min(...l.foes.map((f) => f.plate.x)));
      expect(at.y, `${w}x${h}`).toBeGreaterThanOrEqual(0);
      expect(at.y + PHONE.tap, `${w}x${h}`).toBeLessThanOrEqual(l.line.y);
    }
  });

  it("opens the line's own words on a hold at its control's middle: the control is the line with its total, with no anchor inside it", () => {
    const s = frame("line-counter");
    const html = fightMarkup(s, PhoneFight, phoneBox(844, 390)).html;
    const line = tagsWith(html, "data-control").filter((t) => t.value === "line");
    expect(line).toHaveLength(1);
    expect(line[0]!.tag).toContain('data-tip="Your line');
    // Inside the control: its tricks and its total, and no other anchor of words a hold at its middle would open instead.
    const inner = html.slice(line[0]!.at + line[0]!.tag.length, html.indexOf("</span>", html.indexOf("data-line-total=", line[0]!.at)));
    expect(inner).toContain("data-line-total=");
    expect(inner).not.toContain("data-tip=");
  });
});

// ---- the verifier's finding 10: the composed boss screen showed 999 of 999 health ----------------------------------------

describe("the scripted frames", () => {
  it("draw every page with a run's own health, never the tough health a walk is fought with", () => {
    for (const f of client.frames.scripted()) {
      const run = (f.save as { readonly run?: { readonly hp: number; readonly maxHp: number } } | null)?.run;
      if (run === undefined) continue;
      expect(run.maxHp, f.id).toBeLessThan(999);
      expect(run.hp, f.id).toBeLessThanOrEqual(run.maxHp);
    }
  });
});

// The layout a scripted Last Park fight stands on a phone, for the rings over its plates (finding 1).
describe("a landing's ring on a phone", () => {
  it("stands over its plate, the Ultimate's word on the ring's top edge, never over the plate", () => {
    const s = frame("last");
    const html = fightMarkup(s, PhoneFight, phoneBox(844, 390)).html;
    const rings = tagsWith(html, "data-land");
    expect(rings.length).toBeGreaterThan(0);
    for (const r of rings) {
      // A ring's words hang over its top edge, as on a desk, and never under it. (In its own flow the word pushed what the
      // landing costs out under the plate: a stranger on a phone, 2026-12-23.)
      const inner = html.slice(r.at, html.indexOf("</button>", r.at));
      expect(inner).not.toMatch(/data-words="line"[^>]*position:absolute;(?!bottom:calc\(100%)/);
    }
    // Skate with her stands beside Scuff, where the layout puts it, never past the window's edge beside Velvet's ring.
    const l = phoneLayoutFor(storeOf(s).getSnapshot().model, phoneBox(844, 390))!;
    const skate = tagsWith(html, "data-skate");
    expect(skate).toHaveLength(1);
    expect(skate[0]!.tag).toContain(`left:${skateAt(l).x}px`);
    expect(skate[0]!.tag).toContain(`top:${skateAt(l).y}px`);
  });

  // Regression (2026-12-24): while the place's rule was open on its sign, a third of Skate with her lay under that.
  it("leaves Skate with her free under the place's rule while that is open", () => {
    const blessings = BLESSINGS.map((id, i) => ({ id, god: KINDS[i % KINDS.length]!, act: 1 + (i >> 1), debt: i + 1 }));
    const s = edit(game, fightOf(game, fightKey("a4-park"), STARTER, { seed: 7, act: 4, debt: (r) => ({ ...r, blessings, owed: [], letGo: blessings.map((b) => b.debt), nextId: 9 }) }), (es) => {
      es.enc.enemies.find((e) => e.enemy === foe("velvet"))!.hp = 1;
      (es.enc.mech![LINE] as LineState).doubled = true;
    });
    const box = phoneBox(844, 390), html = fightMarkup(s, PhoneFight, box).html, { model } = storeOf(s).getSnapshot(), skate = tagsWith(html, "data-skate");
    expect(skate).toHaveLength(1);
    const rule = saidOn(mechOf(pageObs(model))!.line.spot.trick!, box, phoneLayoutFor(model, box)!);
    expect(Number(/top:(\d+)px/.exec(skate[0]!.tag)![1])).toBeGreaterThanOrEqual(Math.floor(rule.foot));
  });
});
