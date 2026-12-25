// The station (client/station.tsx): what can be taken at one is there, each a control with what it gives before it is
// pressed; everything stands on the page at every size; her card is on the reader once; and what she has is on it.

import { describe, expect, it } from "vitest";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { standing } from "../../test/helpers/road-stops.ts";
import client from "../index.tsx";
import { bent } from "../by-hand.ts";
import { READER, SHED, SHELTER, TOWER } from "../station-cuts.ts";
import { NEAR_CSS } from "../near-css.ts";
import type { Model, Shape } from "../shape.tsx";
import type { PageKind } from "../../../../packages/shell/src/game.ts";
import { stageScene } from "../scene.tsx";
import { FIG, atStation, pageObs } from "../shape.tsx";
import { leverAt, stationLay, shopLay } from "../near.ts";
import { PHONES, attr, boxAt, drawnAt, redraw, tagsWith } from "./page-at.tsx";
import { route } from "../pages.tsx";
import { hand } from "../touch.ts";
import { TAGGED_HEARD } from "../going.ts";
import { TAP, meets } from "../phone/rect.tsx";

const DESKS = [{ w: 1728, h: 934 }, { w: 1440, h: 800 }, { w: 1024, h: 768 }, { w: 2560, h: 1300 }] as const;
/** The page she comes to at a station, with this of her run. */
const at = (size: { readonly w: number; readonly h: number }, form: "desk" | "phone", run: (r: GameState["run"]) => Partial<GameState["run"]> = () => ({ hp: 49 }), motion: "lively" | "reduced" = "lively") => {
  const s = standing("water", { hp: 49 });
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", motion });
  store.loadFixture({ inner: { ...s, run: { ...s.run, ...run(s.run) } }, seam: [] });
  store.settleNow();
  return redraw(store, size, form);
};

describe("a station", () => {
  it("has a page of its own, with the drink and what it heals and the engine shed, each its control", () => {
    for (const [size, form] of [[DESKS[0], "desk"], [PHONES[0]!, "phone"]] as const) {
      const { markup, model } = at(size, form);
      expect(route(model)).toEqual({ view: "service", service: "station" });
      expect(model.legal.length).toBeGreaterThan(0);
      for (const l of model.legal) expect(markup, l.key).toContain(`data-action-key="${l.key}"`);
      const screen = pageObs(model)!.inner.screen;
      const drink = model.legal.find((l) => l.key.startsWith("offDuty:rest"))!;
      expect(markup).toContain('data-region="stop-choice"');
      expect(markup).toContain(`data-says="gains" data-says-of="${valueField.hp(FIG.hero)}" data-says-n="${screen.view === "board" ? screen.restHeals : -1}" data-says-on="${encodeURIComponent(drink.key)}"`);
    }
  });

  // Regression (a player's run, 2026-12-23): with Company Time aboard a station offered the engine shed alone, and at full
  // health its drink said "+0"; neither said why.
  it("says why it heals nothing: the fitting that forbids it, or her health full", () => {
    const page = (run: Parameters<typeof at>[2]) => at(DESKS[0], "desk", run).markup;
    const full = page((r) => ({ hp: r.maxHp }));
    expect(full).toContain(", health full");
    expect(full).not.toContain("data-no-rest");
    const dry = page((r) => ({ hp: 30, relics: [...r.relics, "company_time" as never] }));
    expect(dry).toContain("Company Time: no healing.");
    expect(dry).not.toContain("health full");
    expect(page(() => ({ hp: 30 }))).not.toMatch(/data-no-rest|health full/);
  });

  // Regression (a player's look, 2026-12-23): resting on one choice opened its own words again, over the other.
  it("says on resting on one of the two what its face does not, clear of the other", () => {
    const { markup } = at(DESKS[0], "desk");
    for (const [what, said] of [["rest", "Take on water"], ["study", "Make a card better"]] as const) {
      const [choice] = tagsWith(markup, { "data-choice": what });
      expect(attr(choice!, "data-tip-clear")).toBe("");
      expect(attr(choice!, "data-tip-line")).not.toContain(said);
    }
  });

  it("keeps all that stands on it on the page and apart, at every size", () => {
    for (const [sizes, form] of [[DESKS, "desk"], [PHONES, "phone"]] as const)
      for (const size of sizes) {
        const L = stationLay(boxAt(size, form));
        const where = `${size.w} by ${size.h}`;
        const row = [L.at.tower, L.at.shelter, L.at.reader, L.at.shed];
        row.forEach((r, i) => {
          expect(r.x, `${where}: ${i}`).toBeGreaterThanOrEqual(i === 0 ? 0 : row[i - 1]!.x + row[i - 1]!.w);
          expect(r.y, `${where}: ${i}`).toBeGreaterThanOrEqual(L.top);
        });
        expect(row.at(-1)!.x + row.at(-1)!.w, where).toBeLessThanOrEqual(size.w);
        for (const { r, plate } of [L.ways.rest, L.ways.study]) {
          expect(r.x + r.w, where).toBeLessThanOrEqual(size.w);
          expect(r.y + plate.y + plate.h, where).toBeLessThanOrEqual(size.h);
          expect(r.y + plate.y, where).toBeGreaterThan(L.deck);
          expect(plate.h, where).toBeGreaterThanOrEqual(form === "phone" ? TAP : 40);
        }
      }
  });

  // Regression (a film, 2026-12-23): the copy of the page that goes had lost what its drawings name to use themselves, and
  // the station stood flat and dark as it went (going.ts `copyOf` keeps the names in a drawing's `defs`).
  it("keeps every name its drawings use among their defs", () => {
    const { markup } = at(DESKS[0], "desk");
    const kept = new Set([...markup.matchAll(/<defs>.*?<\/defs>/gs)].flatMap((d) => [...d[0].matchAll(/ id="([^"]+)"/g)].map((x) => x[1])));
    const used = [...markup.matchAll(/url\(#([^)]+)\)/g)].map((x) => x[1]);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((x) => !kept.has(x))).toEqual([]);
  });

  it("beeps as her card is on the reader, whatever was pressed for it", () => {
    let clock = 1000;
    const hers = hand(() => clock, () => false);
    expect(hers.touch("press", { kind: "control", id: "offDuty:rest" })?.sound).toBe("hand.water");
    expect(hers.touch("back", { kind: "control", id: TAGGED_HEARD })?.sound).toBe("hand.tags");
    clock += 5000;
    expect(hers.touch("press", { kind: "control", id: "offDuty:study" })?.sound).toBe("hand.latch");
  });
});

describe("a station she goes on from", () => {
  // Regression (a film, 2026-12-23): on a phone the land was gone at the press, and the station went off over a bare wall.
  it("keeps its land on a phone until the chart is over it, and on the desk gives it up to her strip", () => {
    for (const [size, form] of [[PHONES[0]!, "phone"], [DESKS[0], "desk"]] as const) {
      const s = standing("water", { hp: 49 });
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture({ inner: s, seam: [] });
      store.settleNow();
      const land = () => stageScene(store.getSnapshot().model as unknown as Model, boxAt(size, form), route(redraw(store, size, form).model).view as PageKind);
      const stood = land();
      expect(stood?.scenery).toMatchObject({ stands: 1, built: 1 });
      const drink = redraw(store, size, form).model.legal.find((l) => l.key.startsWith("offDuty:rest"))!;
      store.send({ kind: "act", key: drink.key });
      store.settleNow();
      expect(route(redraw(store, size, form).model).view).toBe("rest");
      if (form === "phone") expect(land()).toEqual(stood);
      else expect(land()?.scenery).not.toHaveProperty("stands");
      store.send({ kind: "local", msg: { t: "goes" } });
      expect(land()?.scenery ?? {}).not.toHaveProperty("stands");
    }
  });
});

describe("her card", () => {
  it("has what she has on it in the shop, clear of the ways to thin the deck and of the fittings, or is not there", () => {
    for (const size of DESKS) {
      const { markup, model } = drawnAt("shop", size, "desk");
      const o = pageObs(model)!.inner;
      if (o.screen.view !== "fence") throw new Error("no shop");
      expect(atStation(pageObs(model)!)).toBe(false);
      const L = shopLay(boxAt(size, "desk"), o.screen.cards.length, o.screen.relics);
      expect(markup.includes("data-clopper"), `${size.w}`).toBe(L.purse !== null);
      if (L.purse === null) continue;
      expect(L.purse.x).toBeGreaterThan(L.sell.x + L.sell.w);
      for (const r of [...L.fittings.map((f) => f.r), leverAt(boxAt(size, "desk")).r]) expect(meets(L.purse, r)).toBe(false);
      // Its foot is under the page's, and its balance (clopper.tsx, a quarter of its width) stands on the page.
      expect(L.purse.y + 0.24 * L.purse.h + 0.25 * L.purse.w).toBeLessThan(boxAt(size, "desk").size.h);
    }
  });
});

// Regression (a stranger's look, 2026-12-24): nothing on the platform moved while she stood at it, not the drop at the
// spout; and in the engine shed her stack was cold, though she had smoked on the platform a moment before.
describe("a station and its shed while she stands there", () => {
  it("live: the drop falls, the lamp burns, she smokes; and with the motion off all of it is there and still", () => {
    for (const [size, form] of [[DESKS[0], "desk"], [PHONES[0]!, "phone"]] as const) {
      const [live, still] = (["lively", "reduced"] as const).map((motion) => at(size, form, undefined, motion).markup) as [string, string];
      expect([live.includes('data-drip="moves"'), live.includes("data-wet="), live.includes("data-burns=")]).toEqual([true, true, true]);
      expect([still.includes('data-drip="hangs"'), still.includes("data-wet="), still.includes("data-burns=")]).toEqual([true, false, false]);
      const [works, rests] = (["lively", "reduced"] as const).map((motion) => tagsWith(drawnAt("shed", size, form, "mouse", (store) => store.setSettings({ motion })).markup, { "data-idles": null })) as [string[], string[]];
      expect([works, rests].map((tags) => tags.map((t) => attr(t, "data-idles")))).toEqual([["moves"], ["still"]]);
    }
    // Each has its rule, and what moves for ever is only where a thing is, how large and how plain: nothing is laid out or painted for it.
    for (const on of ['[data-idles="moves"]', '[data-drip="moves"]', '[data-wet="moves"]', "[data-burns]"]) expect(NEAR_CSS).toMatch(new RegExp(`${on.replace(/[[\]"]/g, "\\$&")}[^{]*\\{ animation: (lt-[a-z]+) [^}]*infinite`));
    for (const [, name] of NEAR_CSS.matchAll(/animation: (lt-(?:idles|drips|wets|burns))/g)) {
      const body = NEAR_CSS.slice(NEAR_CSS.indexOf(`@keyframes ${name}`)).split("\n")[0]!;
      for (const [, what] of body.matchAll(/([a-z-]+): /g)) expect(["transform", "opacity", "translate", "scale", "animation-timing-function"], `${name}: ${what}`).toContain(what);
    }
  });
});

describe("its lines, bent as a hand draws them", () => {
  const ends = (d: string): readonly number[] => d.match(/-?\d*\.?\d+/g)!.map(Number).slice(-2);

  it("meet where they met as they were written", () => {
    // One field over the whole drawing: a post that ends on a beam ends on it still.
    expect(ends(bent("M10 0V200", 2.4))).toEqual(ends(bent("M300 200H10", 2.4)));
    expect(bent("M0 0l9 0l3 4", 2)).toBe(bent("M0 0H9L12 4", 2));
  });

  it("stay near where they were written, in every drawing", () => {
    for (const cut of [SHELTER, READER, TOWER, SHED]) {
      expect(cut.hand).toBeGreaterThan(0);
      for (const [, d] of cut.of.matchAll(/<path d="([^"]+)"/g)) {
        const [was, is] = [d!, bent(d!, cut.hand!)].map((x) => x.match(/-?\d*\.?\d+|[A-Za-z]/g)!);
        expect(is, d).not.toContain("NaN");
        const first = [1, 2].map((i) => Math.abs(Number(was![i]) - Number(is![i])));
        expect(Math.max(...first), d).toBeLessThanOrEqual(cut.hand! * 1.7);
      }
    }
  });
});
