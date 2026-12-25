// The pages between fights as she meets them: what she has stands in one place on all of them, what is given for nothing
// is chosen by one press and taken by the next or by the tail, and a click never spends what she cannot get back.

import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { deedWide } from "../cost.tsx";
import client from "../index.tsx";
import { NEW_DIARY } from "../diary.ts";
import { STANDS, kerbLay } from "../kerb-bar.tsx";
import { route } from "../laid.tsx";
import { SceneOver } from "../over.tsx";
import { PHONE_PAGES } from "../phone/pages.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { underCorner } from "../margins.ts";
import { unitOf } from "../unit.ts";
import { DESK_PAGES } from "../views.tsx";
import { tailH, tailW } from "../way-on.tsx";

type Form = "desk" | "phone";
const boxOf = (form: Form, w: number, h: number) => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
};
const BOX = { desk: boxOf("desk", 1728, 934), phone: boxOf("phone", 844, 390) } as const;
const frame = (id: string): GameState => client.frames.scripted().find((f) => f.id === id)!.save as GameState;

/** The page a saved state stands on, as an element, and the store behind it; `over`, what stands over that page; `as`, that state with something else in it. */
function stands(id: string, form: Form, over?: ComponentType<ViewProps<Shape>>, as: (s: GameState) => GameState = (s) => s) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(as(frame(id)) as Shape["state"]);
  store.settleNow();
  const model = store.getSnapshot().model, to = route(model), view = (to.view === "service" ? to.service : to.view) as keyof typeof DESK_PAGES, box = BOX[form];
  const Page = over ?? ((form === "phone" ? PHONE_PAGES : DESK_PAGES)[view] as ComponentType<ViewProps<Shape>>);
  const at = createElement(Page, { box, model, send: (msg) => store.send(msg) });
  return { store, node: createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, at)) };
}

describe("what she has, on the kerb", () => {
  const PAGES = ["reward", "reward-part", "rest", "shop", "run", "fix"];
  for (const form of ["desk", "phone"] as const)
    it(`stands in the same place on every page between fights, and the tail with it (${form})`, () => {
      const where = (id: string) => {
        const html = renderToStaticMarkup(stands(id, form).node);
        const style = (mark: string): string => new RegExp(`${mark}[^>]* style="([^"]*)"`).exec(html)?.[1] ?? `no ${mark} on ${id}`;
        const px = (of: string, ...names: string[]) => names.map((n) => new RegExp(`(?:^|;)${n}:([^;]*)`).exec(of)?.[1]);
        return { health: px(style('data-region="health"'), "left", "bottom"), kerb: px(style('data-region="kerb"'), "top", "height"), tail: px(style('data-region="tail"'), "right", "bottom", "width", "height") };
      };
      const first = where(PAGES[0]!);
      expect(first.health[0]).toMatch(/^\d/);
      // The map has no way on but its stops.
      for (const id of PAGES) expect(where(id), id).toEqual(id === "run" ? { ...first, tail: [undefined, undefined, undefined, undefined] } : first);
    });

  // Regression (Act 3's reward pages at 1440 by 900 and 1024 by 768, 2026-12-24): with two or three blessings of each god the marks are wider, and the first parts lay on the last of them.
  it.each([[1024, 768], [1440, 900], [1728, 934]])("has her parts clear of the gods' marks before them, however many each has, at %d by %d", (w, h) => {
    const box = boxOf("desk", w, h), k = unitOf(box);
    for (const [gods, each, owed, parts] of [[3, 2, 0, 10], [3, 3, 1, 10], [4, 2, 1, 14], [1, 1, 0, 1]] as const) {
      const places = (["spin", "grind", "hands", "flip"] as const).slice(0, gods).flatMap((god) => Array.from({ length: each }, (_, i) => ({ blessing: { id: `${god}${i}`, name: god, god }, dark: false })));
      const lay = kerbLay(box, { places, owed: Array.from({ length: owed }, () => ({ god: "spin", asks: "" })) } as unknown as SkateObs["gods"], parts);
      const marks = lay.few ? deedWide(28, gods, each > 1 ? 1 : 0) : gods * deedWide(42 * k, 1, each > 1 ? 1 : 0) + 8 * (gods - 1), debts = owed === 0 ? 0 : deedWide(42 * k, 1, 1) + STANDS.desk.parts.clear * k;
      expect(lay.from, `${gods} gods, ${each} each, ${owed} owed`).toBeGreaterThan(STANDS.desk.gods * k + debts + marks);
      expect(lay.from + Math.min(lay.wide, 44 * k), `${gods} gods, ${each} each, ${owed} owed`).toBeLessThanOrEqual(lay.end);
    }
  });
});

describe("what is given for nothing", () => {
  const GIVEN = [["a card a fight pays", "reward", "takeCard"], ["the first part", "stash", "takeRelic"], ["a boss's part", "reward-part", "takeRelic"]] as const;
  for (const form of ["desk", "phone"] as const)
    for (const [what, id, act] of GIVEN)
      it(`${what} is chosen by the first press, and taken by the tail (${form})`, async () => {
        const heard = new Map<string, (e: object) => void>();
        vi.stubGlobal("addEventListener", (kind: string, on: (e: object) => void) => void heard.set(kind, on));
        vi.stubGlobal("removeEventListener", () => undefined);
        const { store, node } = stands(id, form), on = await mounted(node);
        const run = () => store.getSnapshot().model.obs!.run, hers = (): string[] => (act === "takeCard" ? run().deck.map((c) => c.card as string) : run().relics.map((r) => (typeof r === "string" ? r : (r as { readonly relic: string }).relic))), had = hers();
        const keys = store.getSnapshot().model.legal.filter((l) => l.action.t === act).map((l) => l.key as string);
        const up = () => on.of("span").filter((x) => x["data-raised"] !== undefined).map((x) => x["data-raises"]);
        const press = async (key: string) => {
          await on.point("data-control", on.of("button").find((x) => x["data-control"]?.includes(key))!["data-control"]!);
          await on.click();
        };
        expect(on.says()).not.toContain("Take it");
        await press(keys[0]!);
        expect([up(), hers().length]).toEqual([[keys[0]], had.length]);
        expect(on.says()).toContain("Take it");
        // Another one is another choice, and Escape is none.
        if (keys[1] !== undefined) {
          await press(keys[1]);
          expect([up(), hers().length]).toEqual([[keys[1]], had.length]);
        }
        await on.after(() => heard.get("keydown")!({ key: "Escape", defaultPrevented: false, preventDefault() {} }));
        expect([up(), hers().length]).toEqual([[], had.length]);
        expect(on.says()).not.toContain("Take it");
        const last = keys.at(-1)!;
        await press(last);
        await on.point("data-control", "take-it");
        await on.click();
        expect(hers().length).toBe(had.length + 1);
        expect(last).toContain(hers().find((c) => !had.includes(c)) ?? "a new one");
      });
});

describe("a boss's cards on a phone", () => {
  it("hang clear of the tail, and what is said of the boss takes no room from them", () => {
    // Regression (2026-12-24, 844 by 390): the tail lay over the last card's words; and a line about the boss over them pushed them out under the page's foot.
    const beaten = (s: GameState): GameState => ({ ...s, diary: { ...NEW_DIARY, won: 60, beaten: { enemy: "prizefighter", name: "the Prizefighter" } } }) as GameState;
    const html = renderToStaticMarkup(stands("reward", "phone", undefined, beaten).node), page = html.indexOf('data-region="reward"');
    expect(html.indexOf("Prizefighter is down")).toBeGreaterThan(-1);
    expect(html.indexOf("Prizefighter is down")).toBeLessThan(page);
    const right = Number(/data-region="reward"[^>]* style="[^"]*padding:\S+ (\S+?)px/.exec(html)![1]), box = BOX.phone, tail = { over: box.size.h - tailH(box), w: tailW(box) };
    const cards = [...html.slice(page).matchAll(/display:flow-root;width:([\d.]+)px;height:([\d.]+)px/g)].map((m) => ({ w: Number(m[1]), h: Number(m[2]) }));
    expect(cards.length).toBe(3);
    // They end over the tail, or before it.
    const foot = underCorner(box.size.w, true) + Math.max(...cards.map((c) => c.h));
    expect(foot <= tail.over || right >= tail.w, `the cards' foot at ${foot}, the tail from ${tail.over}`).toBe(true);
    expect(cards.reduce((n, c) => n + c.w, 0)).toBeLessThan(box.size.w - right);
  });
});

describe("the pump room before the last fight", () => {
  for (const form of ["desk", "phone"] as const)
    it(`has the way in on the page's tail (${form})`, () => {
      const html = renderToStaticMarkup(stands("run-act-4", form).node);
      expect(html.slice(html.indexOf('data-region="tail"'))).toContain('data-control="rest-boss"');
      expect(html.match(/data-control="rest-boss"/g)).toHaveLength(1);
    });

  // Regression (somebody new to it, 2026-12-24): after Lord Alabaster DROP IN stood on a strip over a large WALK ON, and that
  // one more boss waits there was said nowhere.
  for (const form of ["desk", "phone"] as const)
    it(`shows who waits there beside it, and while the gods offer their way past lies over it and says what it is (${form})`, () => {
      const offers = (s: GameState): GameState => { const at = structuredClone(s) as unknown as { run: { mech: { debt: { offer: { ended: boolean } } } } }; at.run.mech.debt.offer.ended = false; return at as unknown as GameState; };
      for (const as of [undefined, offers]) {
        const html = renderToStaticMarkup(stands("run-act-4", form, undefined, as).node), from = (mark: string): string => html.slice(html.indexOf(mark));
        const [who, tail] = [from('data-region="waits-there"'), from('data-region="tail"')];
        expect(/data-waits=""[^>]*>([^<]*)</.exec(who)?.[1]).toBe("Velvet");
        expect(who).toContain('data-stands="foe/villain"');
        expect(/data-tail-word=""[^>]*>([^<]*)</.exec(tail)?.[1]).toBe("Drop in");
        expect(/data-tip-line="([^"]*)"/.exec(tail)?.[1]).toBe("Velvet waits there: one more boss, and the last. Win, and the run is won.");
        expect(html.includes('data-control="walk-on"')).toBe(as !== undefined);
        if (as !== undefined) expect(/data-control="walk-on".*?data-does=""[^>]*>([^<]*)</s.exec(from('data-region="over-tail"'))?.[1]).toBe("Take none");
      }
    });
});

describe("a picture of the story", () => {
  // The owner's look, 2026-12-24: under CONTINUE the page behind it showed a second way on, faded.
  for (const form of ["desk", "phone"] as const)
    it(`has what is said in it whole, and one way on, the page's tail (${form})`, async () => {
      const { store, node } = stands("scene-a1-home", form, SceneOver), said = store.getSnapshot().model.obs!.run.map!.scenes![0]!.panels[0]!.lines.map((l) => l.says);
      const html = renderToStaticMarkup(node);
      expect(html.slice(html.indexOf('data-region="tail"'))).toContain('data-control="scene-continue"');
      const on = await mounted(node), at = store.getSnapshot().model.scene;
      for (const line of said) expect(on.says()).toContain(line);
      // UNDO is no way on: it stays in reach on the kerb.
      expect(on.of("button").filter((x) => x["data-control"] !== "undo")).toHaveLength(1);
      await on.point("data-control", "scene-continue");
      await on.click();
      expect(store.getSnapshot().model.scene).toBe(at + 1);
    });
});
