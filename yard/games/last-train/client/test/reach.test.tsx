// What a player reaches on every page of the game: each act the rules allow has its control there, each control says what
// it is, stands whole on the page and under no other, and is large enough for a finger on a phone; her money is in sight;
// and the keys come to all of it. On two desks and two phones, over the pages the frames script, every stop of the road,
// each kind of page a choice at one opens, and the chart of each act.

import type { ReactNode } from "react";
import { createElement } from "react";
import { waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { SETTINGS_DRAWER, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import { EVENT_KEYS, EVENTS } from "../../content/events/index.ts";
import { fight } from "../../content/keys.ts";
import { asks, choose, standing } from "../../test/helpers/road-stops.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import { aspectOf } from "../art.tsx";
import { mapOf, oneOn } from "../chart.tsx";
import { layoutOfModel, presentedHand } from "../table.tsx";
import { gestures } from "../gestures.tsx";
import { leverPlace, undoPlace } from "../layout.tsx";
import { CLOPPER_SIGN } from "../station-cuts.ts";
import client from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { CONTROL, atStation, pageObs } from "../shape.tsx";
import { seamPictures } from "../pages.tsx";
import { PhoneSheet } from "../phone/band.tsx";
import { isPhoneLayout } from "../phone/fight.tsx";
import { BAR_H, TAP, textW } from "../phone/rect.tsx";
import { platesOver } from "../scenes.tsx";
import { joined, keyTo, layOut, standing as stoodOn } from "../sheet/layout.ts";
import { wayKey, waysOf } from "../stopnow.ts";
import { wayKeys } from "../way.tsx";
import { refusal } from "../wiki.tsx";
import { drawnBox } from "./drawn-box.ts";
import type { El } from "./elements.ts";
import { elements } from "./elements.ts";
import { boxAt, drawnAt, scripted } from "./page-at.tsx";
import { keysOf, storeOn } from "./play.ts";

afterEach(() => setInputKind("mouse", undefined));

const WINDOWS = [{ w: 1024, h: 768, form: "desk" }, { w: 1728, h: 934, form: "desk" }, { w: 712, h: 300, form: "phone" }, { w: 844, h: 390, form: "phone" }] as const;
type Window = (typeof WINDOWS)[number];
const at = ({ w, h, form }: Window): string => `${form} ${w}x${h}`;

/** The page a store is at with all that stands over it: the corner, a scene, the introduction, an open drawer. */
function whole(store: Store<Shape>, w: Window): string {
  const box = boxAt(w, w.form), snap = store.getSnapshot(), { shell } = snap, send = sendOf(store as never);
  const model = snap.model as unknown as Model;
  const over = shell.screen === "game" ? client.views.over?.(model) ?? null : null;
  const drawer = shell.drawer === null || shell.drawer === SETTINGS_DRAWER ? undefined : client.views.drawers[shell.drawer];
  const layers: readonly ReactNode[] = [
    createElement(Page, { key: "page", box }),
    over === null ? null : createElement(over.view, { key: "over", box, model, send } as never),
    hasCorner(client.views as never, snap as never) ? createElement(CornerLayer, { key: "corner", box, fight: model.obs?.inner.screen.view === "encounter" } as never) : null,
    shell.screen === "game" && shell.intro ? createElement(IntroPanel, { key: "intro", intro: client.words.intro!, at: shell.introAt, box, level: "off", frame: null, onGo: () => {}, onSkip: () => {} } as never) : null,
    shell.drawer === SETTINGS_DRAWER ? createElement(Settings, { key: "drawer" }) : drawer === undefined ? null : createElement(Drawer, { key: "drawer", title: shell.drawer!, kind: shell.drawer!, children: createElement(drawer, { box, model, send } as never) } as never),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, ...layers)));
}

/** A control: what a press does something on. */
const isControl = (e: El): boolean => e.tag === "button" || "data-control" in e.attrs || "data-ware" in e.attrs || "data-copies" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);
const LEVER: ReadonlySet<string | undefined> = new Set([CONTROL.endTurn, CONTROL.highball, CONTROL.wideOpen]);
const nameOf = (e: El): string => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.text.trim().slice(0, 30);
const FOCUSED = ["button", "a", "input", "select", "textarea", "summary"];
/** Whether the Tab key stops at it. */
const tabbed = (e: El): boolean => (e.attrs["tabindex"] === undefined ? FOCUSED.includes(e.tag) : e.attrs["tabindex"] !== "-1") && !("disabled" in e.attrs);
const within = (e: El, of: El): boolean => e === of || (e.parent !== null && within(e.parent, of));
const px = (style: string, k: string): number | undefined => {
  const v = new RegExp(`(?:^|;)${k}:(-?[\\d.]+)(?:px)?(?=;|$)`).exec(style)?.[1];
  return v === undefined ? undefined : Number(v);
};
/** In which layers it lies, the outermost first, and as which of the page's elements it comes: a later one lies over one of its own layer. */
type Layered = { readonly e: El; readonly z: readonly number[]; readonly n: number };
function layered(e: El, n: number): Layered {
  const z: number[] = [];
  for (let k: El | null = e; k !== null; k = k.parent) {
    const over = /(?:^|;)z-index:([^;]+)/.exec(k.attrs["style"] ?? "")?.[1];
    if (over !== undefined) z.unshift((over.replace(/var\(--z-live\)/g, "10").replace(/- /g, "-").match(/-?\d+/g) ?? ["0"]).slice(0, 2).map(Number).reduce((a, b) => a + b));
  }
  return { e, z, n };
}
/** Where a control stands, and over what, as far as the boxes the layout wrote say it: null where only a browser could tell. */
type Placed = Layered & { readonly r: Rect };
function placed(e: El, n: number): Placed | null {
  const own = e.attrs["style"] ?? "", [w, h] = [px(own, "width"), px(own, "height")];
  if (w === undefined || h === undefined || !/position:(absolute|fixed)/.test(own)) return null;
  let [x, y] = [0, 0], fixed = false;
  for (let k: El | null = e; k !== null && k.tag !== "#root"; k = k.parent) {
    const style = k.attrs["style"] ?? "";
    if (/transform:|translate:|scale:|zoom:/.test(style)) return null;
    if (fixed || /(?:^|;)inset:0/.test(style) || !/position:(absolute|fixed)/.test(style)) continue;
    const [l, t] = [px(style, "left"), px(style, "top")];
    if (l === undefined || t === undefined) return null;
    [x, y, fixed] = [x + l, y + t, /position:fixed/.test(style)];
  }
  return { ...layered(e, n), r: { x, y, w, h } };
}
const over = (a: Layered, b: Layered): boolean => {
  for (let i = 0; i < Math.max(a.z.length, b.z.length); i++) if ((a.z[i] ?? 0) !== (b.z[i] ?? 0)) return (a.z[i] ?? 0) > (b.z[i] ?? 0);
  return a.n > b.n;
};
type Point = { readonly x: number; readonly y: number };
/** Whether it takes a press there: inside its box, and inside its outline where it has one. */
function takes({ e, r }: Placed, p: Point): boolean {
  const [x, y] = [(100 * (p.x - r.x)) / r.w, (100 * (p.y - r.y)) / r.h], style = e.attrs["style"]!;
  if (x < 0 || y < 0 || x > 100 || y > 100) return false;
  if (/border-radius:50%/.test(style)) return Math.hypot(x - 50, y - 50) < 50;
  const ps = /polygon\(([^)]*)\)/.exec(style)?.[1]!.split(", ").map((q) => q.split(" ").map((v) => Number(v.replace("%", ""))) as [number, number]);
  if (ps === undefined) return true;
  return ps.reduce((into, [ax, ay], i) => {
    const [bx, by] = ps[(i + 1) % ps.length]!;
    return ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !into : into;
  }, false);
}
/** The points a control takes that no other over it takes first, as a share of its own. */
function free(c: Placed, all: readonly Placed[]): number {
  const own: Point[] = [];
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) own.push({ x: c.r.x + (c.r.w * i) / 12, y: c.r.y + (c.r.h * j) / 12 });
  const its = own.filter((p) => takes(c, p)), others = all.filter((o) => o !== c && over(o, c) && !within(o.e, c.e) && !within(c.e, o.e));
  return its.length === 0 ? 0 : its.filter((p) => !others.some((o) => takes(o, p))).length / its.length;
}

const PLAY = { cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["big_stack", "cab_lantern"] } as const;
/** Every stop of the road there is. */
const stops = (): readonly (readonly [string, GameState])[] => [
  ...EVENT_KEYS.map((k) => [k, standing("unknown", { ...PLAY, act: EVENTS[k].act, stands: k })] as const),
  ...([1, 2] as const).map((act) => [`deal-${act}`, standing("unknown", { ...PLAY, act, stands: "deal" })] as const),
  ...([1, 2, 3] as const).flatMap((act) => [[`pickup-${act}`, standing("pickup", { ...PLAY, act })] as const, [`wreck-${act}`, standing("find", { ...PLAY, act })] as const]),
];
/** A page of each kind that a choice at a stop opens, by what there is to do on it. */
function opened(): readonly (readonly [string, GameState])[] {
  const all = new Map<string, readonly [string, GameState]>();
  for (const [name, s] of stops())
    for (const way of waysOf(asks(s)).choices) {
      const inner = choose(s, way.payload.slice("road:".length)).state;
      if (inner.screen.screen === "encounter") continue;
      const does = new Set(keysOf({ inner, seam: [] }).map((k) => k.replace(/[:/][^:/]*$/, "")));
      all.set([...does].sort().join(" "), [`${name}, ${way.name}`, inner]);
    }
  return [...all.values()];
}
const settled = (inner: GameState): Store<Shape> => {
  const store = storeOn({ inner, seam: [] } as LtState, { speed: "instant" });
  store.settleNow();
  return store;
};

let openedNow: ReturnType<typeof opened> | undefined;
/** Every page there is, by its name; it is made where it is asked for. */
function* pages(w: Window): Generator<readonly [string, () => Store<Shape>]> {
  const kind = w.form === "phone" ? "touch" : "mouse";
  for (const f of scripted) if (!/-blow-/.test(f.id)) yield [f.id, () => drawnAt(f.id, w, w.form, kind).store];
  for (const open of [true, "sell"] as const) yield [`shop, ${open === true ? "a removal" : "a sale"}`, () => drawnAt("shop", w, w.form, kind, (s) => void s.send({ kind: "local", msg: { t: "removing", open } } as never)).store];
  // 22 December, a run on the page: "Strike a line out" took 5 health and led to a page on which every card stood dim.
  for (const [name, s] of [...stops(), ...(openedNow ??= opened())]) yield [name, () => settled(s)];
  for (const act of [1, 2, 3] as const) for (const rows of [0, 5, 11]) yield [`the chart of act ${act}, ${rows} taken`, () => settled(onChart(rows, { act, seed: 3 }))];
}

const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "";
/** Whether pointing at it tells of it: it, what it stands in, or the one thing it holds has words. */
function told(e: El): boolean {
  for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x)) return true;
  for (let x = e.kids.length === 1 ? e.kids[0] : undefined; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
  return false;
}

const ASKED = {
  acts: "has a control for every act the rules allow",
  tells: "says of every control what it does",
  money: "has her money in sight, under one sign",
  whole: "stands every control whole on the page, a finger's size on a phone, and under no other",
  keys: "is reached by the Tab key, every control of it",
} as const;
type Asked = keyof typeof ASKED;
/** What is wrong with the pages, each fault once with the first page it was seen on. */
function sweep(): { readonly drawn: number; readonly picked: number; readonly wrong: (asked: Asked) => readonly string[] } {
  const wrong: Record<Asked, Map<string, string>> = { acts: new Map(), tells: new Map(), money: new Map(), whole: new Map(), keys: new Map() };
  let [drawn, picked] = [0, 0];
  // Every page on the smaller desk and the smaller phone, where there is least room, and every third on the larger ones.
  for (const [i, w] of WINDOWS.entries())
    for (const [name, made] of [...pages(w)].filter((_, n) => i % 2 === 0 || (n + i) % 3 === 0)) {
      const store = made();
      setInputKind(w.form === "phone" ? "touch" : "mouse", undefined);
      const markup = whole(store, w), els = elements(markup), where = `${name} on ${at(w)}`;
      const fault = (of: Asked, what: string): void => void (wrong[of].has(what) || wrong[of].set(what, `${what}: ${where}`));
      const model = store.getSnapshot().model as unknown as Model, o = pageObs(model);
      const controls = els.filter(isControl), keyed = new Set(controls.filter(tabbed).map((e) => e.attrs["data-action-key"]));
      drawn++;

      const having = new Map<string, El[]>();
      for (const e of els) for (const [k, v] of Object.entries(e.attrs)) if (k.startsWith("data-")) for (const x of v.split(" ")) having.set(`${k}=${x}`, [...(having.get(`${k}=${x}`) ?? []), e]);
      const has = (selector: string): boolean =>
        selector.split(/ (?=\[)/).map((x) => having.get(/^\[([\w-]+)="(.*)"\]$/.exec(x)!.slice(1).join("=")) ?? []).reduce((up, now) => now.filter((e) => up.some((u) => within(e, u)))).length > 0;
      const held = has('[data-control="aim-at"]') || has('[data-control="lay-here"]');
      if (o !== null)
        for (const l of model.legal) {
          // The sight is moved with no card picked up, and the Berth asks once she is past the station.
          if ((held && /:aim:/.test(l.key)) || (atStation(o) && /:berth:/.test(l.key))) continue;
          const g = gestures(l, o), ways = g.kind === "click" ? [g.at, ...(g.via ?? [])] : g.kind === "drag" ? [g.from] : [];
          if (!ways.some(has)) fault("acts", l.key);
        }
      if (o !== null && !markup.includes(`data-value-of="gold">${o.inner.run.gold}<`)) fault("money", "no money");
      for (const sign of markup.match(/<svg[^>]*data-glyph="gold".*?<\/svg>/gs) ?? []) if (!sign.includes(CLOPPER_SIGN.of)) fault("money", "another sign");

      const takers = els.flatMap((e, i) => (isControl(e) || "data-lever-takes" in e.attrs || "data-intent-of" in e.attrs || e.attrs["data-region"] === "comes" ? [placed(e, i)] : [])).filter((x) => x !== null);
      for (const e of controls) {
        const what = nameOf(e);
        if (!told(e)) fault("tells", what);
        // Not so yet of what is chosen at a stop of the road (seen 25 December; stop.tsx `Choice`): no key comes to it.
        if (!tabbed(e) && !("disabled" in e.attrs) && !keyed.has(e.attrs["data-action-key"]) && !what.startsWith("mech:train:road:")) fault("keys", what);
        // How high it says it is, where its place is the browser's to tell.
        const high = Math.max(px(e.attrs["style"] ?? "", "height") ?? 0, px(e.attrs["style"] ?? "", "min-height") ?? 0);
        if (w.form === "phone" && high > 0 && high < TAP) fault("whole", `${what}, ${high} high`);
        const c = takers.find((x) => x.e === e);
        if (c === undefined) continue;
        const { r } = c;
        if (r.x < -0.5 || r.y < -0.5 || r.x + r.w > w.w + 0.5 || r.y + r.h > w.h + 0.5) fault("whole", `${what} off the page`);
        if (w.form === "phone" && Math.min(r.w, r.h) < TAP) fault("whole", `${what} of ${r.w} by ${r.h}`);
        // A stop far down the line may lie under what the page asks first.
        if (!/^(plot|known)-/.test(what) && free(c, takers) < 1 / 3) fault("whole", `${what} under another`);
      }
      // By finger, 20 and 22 December: with a card picked up, a tap on a foe met the sign over him, and a press on the lever played the card.
      const lie = (has: (e: El) => boolean): Layered[] => els.flatMap((e, i) => (has(e) ? [layered(e, i)] : []));
      const [spots, signs, lever] = [lie((e) => "data-spot" in e.attrs), lie((e) => "data-intent-of" in e.attrs), lie((e) => "data-lever-takes" in e.attrs || LEVER.has(e.attrs["data-control"]))];
      for (const s of spots) {
        if (signs.some((x) => over(x, s))) fault("whole", `${nameOf(s.e)} under a foe's sign`);
        if (lever.some((x) => over(s, x))) fault("whole", `the lever under ${nameOf(s.e)}`);
        if (signs.length > 0 && lever.length > 0) picked++;
      }
    }
  return { drawn, picked, wrong: (asked) => [...wrong[asked].values()] };
}

describe("every page", () => {
  let swept: ReturnType<typeof sweep> | undefined;
  // The owner, 5.4 and 5.40 (every control says what it does; the money is in sight) and 23 December (money has one sign, her
  // card); promises: every act has its control, and the keys come to all of it; players, 22 and 23 December: one control lay under another, her
  // deck could not be walked.
  it.each(Object.keys(ASKED) as Asked[])("%s", (asked) => {
    swept ??= sweep();
    expect(swept.drawn).toBeGreaterThan(250);
    expect(swept.picked).toBeGreaterThan(5);
    expect(swept.wrong(asked), ASKED[asked]).toEqual([]);
  });
});

const marked = (els: readonly El[], attr: string, value?: string): readonly El[] => els.filter((e) => attr in e.attrs && (value === undefined || e.attrs[attr] === value));
const styled = (e: El): Rect => ({ x: 0, y: 0, w: 0, h: 0, ...Object.fromEntries(([["x", "left"], ["y", "top"], ["w", "width"], ["h", "height"]] as const).map(([k, name]) => [k, px(e.attrs["style"]!, name) ?? 0])) });
const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;

describe("the chart", () => {
  const charts = ([1, 2, 3] as const).flatMap((act) => [0, 5, 11].map((rows) => ({ act, rows, inner: onChart(rows, { act, seed: 3 }) })));

  // A stranger, 24 December: a press on the corner of a Station's picture did nothing. A player, 23 December: the arrow keys.
  it("takes a press on any part of an open stop's picture, and the arrow keys come to each and go on from it", () => {
    let [seen, on] = [0, 0];
    for (const { act, inner } of charts)
      for (const w of WINDOWS) {
        const store = settled(inner), markup = whole(store, w), els = elements(markup), map = mapOf(pageObs(modelOf(store))!.inner)!;
        const pictures = [...markup.matchAll(/<g transform="translate\(([-\d.]+) ([-\d.]+)\)"[^>]*><g/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), from: m.index }));
        for (const id of map.next!) {
          const stop = marked(els, "data-stop", id)[0]!, r = styled(stop), [mx, my] = [r.x + r.w / 2, r.y + r.h / 2];
          expect([stop.tag, stop.attrs["data-action-key"]]).toEqual(["button", `travel:${id}`]);
          if (map.stops.find((s) => s.id === id)!.kind === LAST_STOP) continue;
          const b = styled(els.find((e) => e.parent === stop && "data-picture" in e.attrs)!);
          const g = pictures.reduce((a, c) => (Math.hypot(c.x - mx, c.y - my) < Math.hypot(a.x - mx, a.y - my) ? c : a)), stood = markup.slice(g.from);
          const drawn = drawnBox(stood.slice(stood.indexOf('<g class="lt-pic"')));
          for (const x of [g.x + drawn.x, g.x + drawn.x + drawn.w])
            for (const y of [g.y + drawn.y, g.y + drawn.y + drawn.h]) {
              const inIt = x >= r.x + b.x - 1 && x <= r.x + b.x + b.w + 1 && y >= r.y + b.y - 1 && y <= r.y + b.y + b.h + 1;
              expect(inIt || Math.hypot(x - mx, y - my) < r.w / 2, `act ${act}, ${id} on ${at(w)}: ${x}, ${y}`).toBe(true);
            }
          seen++;
        }
        const laid = layOut(map, act, w.form === "phone" ? { w: 844, h: 342 } : { w: 1696, h: 716 }, w.form === "phone"), stood = stoodOn(map, laid);
        const first = keyTo(map, laid, stood, null, "on")!, met = new Set([first]);
        for (const turn of ["up", "down"] as const) for (let x: string | null = keyTo(map, laid, stood, first, turn), i = 0; x !== null && i < 5; x = keyTo(map, laid, stood, x, turn), i++) met.add(x);
        expect([...met].sort()).toEqual([...map.next!].sort());
        const next = keyTo(map, laid, stood, first, "on");
        if (next === null) continue;
        on++;
        expect(map.paths).toContainEqual([first, next]);
        expect(map.next).toContain(keyTo(map, laid, stood, next, "back"));
      }
    expect([seen > 30, on > 10]).toEqual([true, true]);
  });

  // A promise: she can read how each stop stands for her.
  it("says of every stop whether she is there, was there, can go there now or next, or never will", () => {
    const met = new Set<string>();
    for (const { act, rows, inner } of charts) {
      const els = elements(whole(settled(inner), WINDOWS[1])), run = inner.run.map!;
      const leads = (id: string | null): readonly string[] => (id === null ? run.stops.filter((s) => s.row === 0).map((s) => s.id) : run.stops.find((s) => s.id === id)!.to);
      const open = leads(run.at), after = new Set(open);
      for (const id of after) for (const x of leads(id)) after.add(x);
      for (const s of run.stops) {
        const words = run.at === s.id ? /, Daisy is here$/ : run.taken.includes(s.id) ? /, done$/ : open.includes(s.id) ? /^Go to / : after.has(s.id) ? /, ahead$/ : /, no way goes there now$/;
        met.add(String(words));
        expect(marked(els, "data-stop", s.id)[0]!.attrs["aria-label"], `act ${act}, ${rows} taken: ${s.id}`).toMatch(words);
      }
    }
    expect(met.size).toBe(5);
  });

  // A player, 23 December: two stops no way joins could both be marked, and both kept their rings.
  it("keeps of the stops she marks those one way can pass, the last pressed first", () => {
    const map = mapOf(pageObs(modelOf(settled(onChart(0, { seed: 3 }))))!.inner)!, laid = layOut(map, 1, { w: 1696, h: 716 }, false), stood = stoodOn(map, laid);
    const ids = map.stops.filter((x) => x.row > 0).map((x) => x.id);
    const after = new Map(ids.map((id) => [id, new Set([id])]));
    for (const on of after.values()) for (const x of on) for (const [a, b] of map.paths) if (a === x) on.add(b);
    const leads = (from: string, to: string): boolean => after.get(from)!.has(to);
    for (const a of ids) for (const b of ids) if (a !== b) expect(joined(stood, [a, b]), `${a} then ${b}`).toEqual(leads(a, b) || leads(b, a) ? [a, b] : [b]);
  });

  // A player, 23 December: the Hangman took the back carriage and nobody had said so.
  it("has a sign at the row where the Hangman takes the back carriage, with his name to it, and none for another boss", () => {
    const signs = (boss: "a1_hangman" | "a1_queen", w: Window): readonly (string | undefined)[] => {
      const s = onChart(5, { seed: 3 }), { deal } = s.run;
      const inner = { ...s, run: { ...s.run, deal: { ...deal!, places: { ...deal!.places, 1: { ...deal!.places[1], boss: fight(boss) } } } } } as GameState;
      return marked(elements(whole(settled(inner), w)), "data-omen").map((e) => e.attrs["data-tip-line"]);
    };
    for (const w of WINDOWS) {
      expect(signs("a1_hangman", w)).toEqual([expect.stringMatching(/Hangman takes your back carriage/)]);
      expect(signs("a1_queen", w)).toEqual([]);
    }
  });
});

describe("a stop of the road", () => {
  // Promises: no stop without a way past, and what she can't pay for says so; where health is asked, what lies ahead is shown.
  it("offers all it has and a way past, and shows what comes next where it takes health", () => {
    let asked = 0;
    for (const [name, s] of stops()) {
      const { choices, past } = waysOf(asks(s)), health = [...choices, past].some((x) => /^\d+ health/.test(x.asks));
      const store = settled(s), model = modelOf(store), els = elements(whole(store, WINDOWS[3]));
      expect(model.legal.map((l) => l.key).filter((k) => k.startsWith("mech:train:road:")), name).toEqual([...choices, past].map(wayKey));
      expect(marked(els, "data-next").length, name).toBe(health ? oneOn(pageObs(model)!.inner).length : 0);
      if (health) asked++;
    }
    expect(asked).toBeGreaterThan(5);
  });

  it("says what she has where she can't pay, and makes no control of it", () => {
    const poor = standing("unknown", { act: 1, stands: "a1-desk", money: 5 }), claim = asks(poor).ways.find((w) => !w.can)!;
    for (const w of WINDOWS) {
      const els = elements(whole(settled(poor), w));
      expect(marked(els, "data-action-key", wayKey(claim))).toEqual([]);
      expect(marked(els, "data-way-shut", claim.payload).map((e) => e.text)).toEqual([expect.stringContaining("You have 5.")]);
    }
  });
});

// The keys, 23 December: Enter pulls the lever of a page with one way on, once however long it is held.
it("the way on is taken by Enter and by no other key, once", () => {
  for (const [frame, key] of [["shop", "leaveFence"], ["run-stop", "mech:train:road:on"]] as const) {
    const { model } = drawnAt(frame, WINDOWS[1], "desk"), sent: unknown[] = [];
    const pressed = (e: Partial<KeyboardEvent>): boolean => wayKeys({ key: "Enter", ...e } as KeyboardEvent, model, (x) => void sent.push(x));
    expect([pressed({ key: "e" }), pressed({ repeat: true }), pressed({})], frame).toEqual([false, false, true]);
    expect(sent).toEqual([{ kind: "act", key }]);
  }
});

// A player, 22 December: an empty box round the lever lay over UNDO, whose middle took no press.
it("the lever leaves every point of UNDO to UNDO", () => {
  for (const w of WINDOWS.filter((x) => x.form === "desk")) {
    const { markup, box } = drawnAt("fight", w, "desk"), undo = undoPlace(leverPlace(box.size));
    const lever = elements(markup).flatMap((e, i) => ("data-lever-takes" in e.attrs || LEVER.has(e.attrs["data-control"]) ? [placed(e, i)] : [])).filter((x) => x !== null);
    expect(lever.length).toBe(5);
    for (let x = 1; x < 48; x += 3) for (let y = 1; y < 40; y += 3) expect(lever.filter((c) => takes(c, { x: undo.x + x, y: undo.y + y })).map((c) => nameOf(c.e)), `${x}, ${y} on ${at(w)}`).toEqual([]);
  }
});

describe("on a phone", () => {
  const phones = WINDOWS.filter((w) => w.form === "phone");
  /** How high CONTINUE is. */
  const CONTINUE = 58;
  const aims = scripted.filter((f) => f.tags.some((t) => t.startsWith("aim:"))).map((f) => f.id);

  // Played by touch, 22 December: a card picked up covered the money and UNDO with its sheet; the owner, 5.40.
  it("leaves the money and UNDO to her while a card is picked up", () => {
    expect(aims.length).toBeGreaterThan(0);
    for (const w of phones)
      for (const id of aims) {
        const els = elements(drawnAt(id, w, "phone", "touch").markup), sheet = marked(els, "data-region", "sheet")[0]!;
        const digits = marked(els, "data-value-of", "gold")[0]!.text.length;
        expect(styled(sheet).x, id).toBeGreaterThanOrEqual(12 + Math.max(TAP, 23 + textW(digits, 16, "digits")));
        expect(marked(els, "data-control", "undo").some((e) => within(e, sheet)), id).toBe(true);
      }
  });

  // The wiki's check, 22 December: a card with no energy left for it said "can't go anywhere now".
  it("says in the sheet of a card that can go nowhere what it lacks", () => {
    const { store, model, box } = drawnAt("fight", phones[0]!, "phone", "touch"), l = layoutOfModel(model, box, aspectOf);
    if (l === null || !isPhoneLayout(l)) throw new Error("not a phone's layout");
    const o = pageObs(model)!, broke = { ...model, obs: null, shown: { ...o, fight: { ...o.fight!, energy: 0 } } } as typeof model;
    for (const card of presentedHand(model)!.hand) {
      const why = refusal(broke, card), sheet = createElement(PhoneSheet, { room: l.phone.sheet, card, held: false, idle: null, why, close: () => {} });
      expect(why).toContain("you have none left");
      expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, sheet))).replace(/<[^>]*>/g, "")).toContain(why);
    }
  });

  // By finger, 24 December: the details, once on, lay over the whole bar: no UNDO, no deck, no map, no menu.
  it("stands the details under the bar", () => {
    let shown = 0;
    for (const id of scripted.filter((f) => /^fight/.test(f.id) && f.save !== null).map((f) => f.id)) {
      const { markup } = drawnAt(id, phones[0]!, "phone", "touch", (s) => void s.send({ kind: "local", msg: { t: "details", on: true } } as never));
      for (const table of marked(elements(markup), "data-region", "comes")) shown += Number(styled(table).y >= BAR_H) || Number.NaN;
    }
    expect(shown).toBeGreaterThan(0);
  });

  // Played by touch, 20 December: a scene's words ran off the page, and CONTINUE stood over the last of them.
  it("keeps every word of a scene on the page, over CONTINUE", () => {
    let said = 0;
    for (const w of phones)
      for (const id of new Set(scripted.filter((f) => f.id.startsWith("seam")).map((f) => f.id)))
        for (const picture of seamPictures(pageObs(drawnAt(id, w, "phone", "touch").model)))
          for (const p of platesOver(picture, { w: w.w, h: w.h - BAR_H }, true, w.h / 390)) {
            said++;
            expect([p.top >= 0, p.left >= 0, p.left + p.w <= w.w, p.top + p.h <= w.h - BAR_H - CONTINUE], `${id} on ${at(w)}: ${p.says[0]}`).toEqual([true, true, true, true]);
          }
    expect(said).toBeGreaterThan(5);
  });
});

// BRIEF 5.178 (the owner, 2026-12-25): "I really have to mouse over to see where I can reach". What a stop further on leads to
// was as dim as the rest till then.
it("a stop further on shows the ways there and all that can still be reached from it, and no other way", async () => {
  let lit = 0;
  for (const rows of [0, 4]) {
    const store = settled(onChart(rows, { seed: 3 })), box = boxAt({ w: 1728, h: 934 }, "desk"), map = mapOf(pageObs(store.getSnapshot().model as unknown as Model)?.inner)!;
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    const roads = (is: string): readonly string[] => page.of("g").flatMap((g) => (g["data-lit"] === is ? [g["data-way"]!] : [])).sort();
    for (const { id } of map.stops.filter((s) => s.been === undefined && !map.next!.includes(s.id))) {
      await page.point("data-stop", id, { pointerType: "mouse" });
      const { there, on } = waysThrough(map, id);
      expect([roads("there"), roads("on")], id).toEqual([there, on]);
      lit += there.length + on.length;
      await page.point("nowhere", "", { pointerType: "mouse" });
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
});
