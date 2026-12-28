// Between two hunts: the title, each stop's page, her deck's page, and the map and the deck that open over any page. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/stops.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { beginOn } from "../../../../packages/shell/src/app/starts.ts";
import { SETTINGS_DRAWER, Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { clicksOf, introScreenOf } from "../../../../packages/shell/src/page.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tagsWith } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { FALL } from "../../mechanics/types.ts";
import { storyArt } from "../../skin/story/index.ts";
import { fresh, id, offered, shopping } from "../../test/helpers/run.ts";
import { Water } from "../../test/helpers/water.ts";
import { wentAfter } from "../brought.ts";
import { faceOf, upgradesOf } from "../cards.tsx";
import { WentNote } from "../deck.tsx";
import { GANG_DRAWER } from "../drawers.ts";
import { engine } from "../engine.tsx";
import { Front } from "../front.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import { route } from "../route.ts";
import type { Msg, PgObs, Shape } from "../shape.tsx";
import { ART, KEY, VALUE, moveKey } from "../shape.tsx";
import { CLEAN_OUT } from "../shop.tsx";
import { Stays, kindsAsked } from "../stays.tsx";
import { othersOf, unknownNow } from "../stops.tsx";
import { BOTH, DESK, PHONE, busy, drawn, go, keysOf, overLimit, stateOf, storeOf } from "./page.ts";
import { EACH_PAGE, come, stood } from "./stood.ts";
import { wonAt } from "./won.ts";

type Shown = Store<Shape>;
const at = (inner: GameState): Shown => storeOf(stateOf(inner));
const obsOf = (store: Shown): PgObs => store.obs()!;
const legal = (store: Shown): string[] => store.getSnapshot().legal.map((l) => l.key as string);
const act = (store: Shown, key: string): void => (expect(store.press(key as ActionKey), key).toBeNull(), store.settleNow());
const page = (store: Shown, box: DesignBox = DESK): string => drawn(store, box, Page as never).replaceAll("&quot;", '"').replaceAll("&gt;", ">");
const keysOn = (html: string): Set<string> => new Set([...html.matchAll(/ data-action-key="([^"]*)"/g)].map((m) => m[1]!));
/** The markup of the button that sends `key`. */
const buttonOf = (html: string, key: string): string => html.split("<button").find((x) => x.includes(`data-action-key="${key}"`))?.split("</button>")[0] ?? "";
const homeOf = (o: PgObs): number[] => o.deck!.cards.filter((c) => c.home).map((c) => c.uid);

/** An Unknown of each act and, of what their ways ask for next, each page that asks for a card. */
const UNKNOWNS = ([1, 2, 3] as const).map((act) => stateOf(stood(act, STOP.unknown)));
const ASKING = UNKNOWNS.flatMap((s) => unknownNow(engine.observe(s))!.ways.map((w) => go(s, w.key as string))).filter((s) => (unknownNow(engine.observe(s))?.cards.length ?? 0) > 0);

describe("each stop's page", () => {
  const { "a hunt": _hunt, ...STOPS } = EACH_PAGE;
  const den = go(stateOf(come(STOP.rest)), "offDuty:study");
  const PAGES = [...Object.entries(STOPS).map(([name, state]) => [name, stateOf(state())] as const), ["a hard hunter's keepsakes", stateOf(wonAt("a1-long"))] as const, ["a den's practice", den] as const, ...[...UNKNOWNS, ...ASKING].map((s, i) => [`an unknown (${i})`, s] as const)];

  it("has a control for every legal action, an Unknown that asks for a card too, and what it says one costs or gives is what the step takes and gives", () => {
    let claims = 0;
    expect(ASKING.length).toBeGreaterThan(0);
    for (const [name, s] of PAGES) for (const box of BOTH) {
      const store = storeOf(s), html = page(store, box), on = keysOn(html), o = obsOf(store);
      // Of three alike one stands for all to be practised (2026-12-23); the cleaners' practice is behind its button (below).
      const kind = (k: string): string => { const c = o.run.deck.find((x) => `upgrade:${x.uid}` === k); return c === undefined ? k : `${c.card}.${c.tier}`; };
      const kinds = new Set([...on].map(kind));
      expect(legal(store).filter((k) => !kinds.has(kind(k)) && !(name === "the cleaners" && /^(setting|mech:fall:practice):/.test(k))), `${name} on a ${box.form}`).toEqual([]);
      for (const c of saysIn(html)) {
        if ("bad" in c) throw new Error(c.bad);
        const of = (x: PgObs): number => (c.of === VALUE.gold ? x.run.gold : x.run.hp);
        for (const key of c.on) expect((of(engine.observe(go(s, key))) - of(o)) * (c.what === "gains" ? 1 : -1), `${name}: ${c.what} ${c.of} on ${key}`).toBe((claims++, c.n));
      }
    }
    expect(claims).toBeGreaterThan(5);
  });

  // BRIEF 5.104, 2026-12-22.
  it("lets a boss's keepsake be left, as any other", () => {
    expect(keysOn(page(at(EACH_PAGE["a boss's keepsakes"]())))).toContain("leaveRelic");
  });

  // Regression (2026-12-23): the practice page stood for its whole turn with the slope's ways in its foot.
  it("offers nothing of the page after it while it still stands", () => {
    const { model } = storeOf(go(den, keysOf(den).find((k) => k.startsWith("upgrade:"))!)).getSnapshot();
    expect(othersOf(model, new Set()).length).toBeGreaterThan(0);
    expect(othersOf({ ...model, shown: engine.observe(den) }, new Set())).toEqual([]);
  });

  // Regression (a stranger's run, 2026-12-23): two cards of three asked for Heat, nothing said whether a source could ever be had, and all three were passed.
  it("shows how many sources come with a card of a colour she has none of, which then do", () => {
    const s = stateOf(offered(fresh(game), ["vent-shrimp", "krill"])), heat = (x: typeof s) => Object.values(x.inner.run.deck).filter((c) => c.card === id("source-heat")).length;
    for (const box of BOTH) for (const card of ["vent-shrimp", "krill"]) {
      const key = `takeCard:${id(card)}`, came = heat(go(s, key));
      expect([card, came > 0, /data-comes-with="([^"]+)"/.exec(buttonOf(page(storeOf(s), box), key))?.[1]]).toEqual([card, card === "vent-shrimp", came === 0 ? undefined : `heat:${came}`]);
    }
  });

  it("says on each way of an Unknown what it costs and gives, and she pays and has that", () => {
    let read = 0;
    for (const s of UNKNOWNS) {
      const o = engine.observe(s), html = page(storeOf(s), PHONE), { hp, maxHp, gold } = o.run;
      for (const { key, name, sign } of unknownNow(o)!.ways) {
        if (sign === null) continue;
        const says = (cell: string) => buttonOf(html, key as string).match(new RegExp(`data-way="${cell}".*?(?=data-way=|$)`, "s"))?.[0] ?? "";
        for (const [cell, side, what] of [["price", "−", sign.pays], ["gives", "+", sign.gives]] as const) if ("n" in what) expect([name, says(cell).includes(`>${side}${what.n}<`), read++ >= 0]).toEqual([name, true, true]);
        const by = (what: string) => ("n" in sign.gives && sign.gives.what === what ? sign.gives.n : 0) - ("n" in sign.pays && sign.pays.what === what ? sign.pays.n : 0), { run } = go(s, key as string).inner;
        expect([run.hp, run.gold], name).toEqual([Math.min(maxHp, hp + by("health")), gold + by("catch")]);
      }
    }
    expect(read).toBeGreaterThan(0);
  });
});

// LN2089: the practice opens and closes again and costs nothing till a card is pressed.
describe("the cleaners' practice", () => {
  const holds = (store: Shown) => { const o = obsOf(store); return [o.run.gold, o.run.deck, o.screen]; };

  it("is one press away as the rest of the shop is from it, every action within two presses; that press, BACK and Escape cost nothing", () => {
    for (const open of [false, true]) {
      const store = at(come(STOP.shop)), was = holds(store);
      if (open) store.send(CLEAN_OUT.open);
      const over = at(come(STOP.shop));
      if (!open) over.send(CLEAN_OUT.open);
      const [here, there] = [store, over].map((x) => { const html = page(x); return (sel: string) => html.includes(` ${sel.slice(1, -1)}`); }) as [(sel: string) => boolean, (sel: string) => boolean];
      for (const l of store.getSnapshot().legal) {
        const g = gestures(l, obsOf(store));
        if (g.kind !== "click") throw new Error(`${l.key} is no click`);
        const clicks = clicksOf(g, here);
        expect([here(clicks[0]!), clicks.length <= 2], `${l.key}, ${open ? "open" : "shut"}`).toEqual([true, true]);
        if (clicks.length === 2 && !l.key.startsWith("setting:")) expect(there(clicks[1]!), `${l.key}, ${open ? "open" : "shut"}`).toBe(true);
      }
      expect(holds(store)).toEqual(was);
    }
    for (const leave of [(store: Shown) => store.send(CLEAN_OUT.back), (store: Shown) => store.cancel()]) {
      const store = at(come(STOP.shop)), was = holds(store), rest = page(store);
      store.send(CLEAN_OUT.open);
      expect(page(store)).not.toBe(rest);
      leave(store);
      expect([holds(store), page(store) === rest]).toEqual([was, true]);
    }
  });
});

// The critic, 2026-12-23: the game picked who stays home.
describe("who stays home for a card taken", () => {
  const by = (store: Shown, box = DESK, more: object = {}): string => [Stays, WentNote].map((View) => drawn(store, box, View as never, { m: { ...store.getSnapshot().model, ...more } })).join("");
  const taken = (): Shown => { const store = at(offered(fresh(game), ["lanternfish"])); act(store, `takeCard:${id("lanternfish")}`); return store; };

  it("is nobody till she says so: each who may is shown and none is marked, the one she presses goes and no other, and one press takes it back", () => {
    const store = taken(), asked = kindsAsked(obsOf(store)), keyOf = (i: number) => moveKey(asked[i]!.card.uid as number, "home");
    expect([homeOf(obsOf(store)), asked.length > 1]).toEqual([[], true]);
    for (const box of BOTH) for (const i of asked.keys()) expect(buttonOf(by(store, box), keyOf(i)), box.form).toMatch(/^(?!.*(aria-(pressed|selected|checked|current)|data-(marked|selected|picked|lit)|disabled|autofocus)).+/s);
    act(store, keyOf(1));
    const gone = asked[1]!.card.uid as number;
    expect([homeOf(obsOf(store)), kindsAsked(obsOf(store)), by(store).includes('data-control="put-back"')]).toEqual([[gone], [], true]);
    act(store, moveKey(gone, "down"));
    expect([homeOf(obsOf(store)), kindsAsked(obsOf(store))]).toEqual([[], asked]);
  });

  it("is asked at the cleaners too, once for each card bought", () => {
    const store = at(shopping(game, fresh(game), 900));
    for (let i = 0; i < 2; i++) act(store, legal(store).find((k) => k.startsWith("buyCard:"))!);
    for (let i = 0; i < 2; i++) act(store, moveKey(kindsAsked(obsOf(store))[0]!.card.uid as number, "home"));
    expect([kindsAsked(obsOf(store)), homeOf(obsOf(store)).length]).toEqual([[], 2]);
  });

  // Regression (a player, 2026-12-24): while the prize of Act 2's boss still stood, the note of the step into Act 3 read "Act 2 needs 12 cards".
  it("and who came back by themselves is told with the act that asked for them, also while the page before still stands", () => {
    const store = taken(), o = obsOf(store), [one] = o.deck!.cards;
    const before = { ...o, deck: { ...o.deck!, asks: [], cards: o.deck!.cards.map((c) => (c === one ? { ...c, home: true } : c)) } } as PgObs;
    const after = { ...before, run: { ...o.run, act: 2 }, deck: { ...before.deck!, cards: o.deck!.cards, least: 12 } } as PgObs;
    const local = { ...store.getSnapshot().model.local, went: wentAfter(null, { action: { t: "nextAct" } as never, before, after }) };
    for (const shown of [before, after]) expect(by(store, DESK, { obs: after, shown, local })).toContain("in Act 2");
  });
});

// Regression (2026-12-27): after two of the four bosses of Act 1, Act 2 began on a picture of Broadbill, whom those runs had never met.
it("begins Act 2 on a picture of whichever boss this run has beaten", () => {
  const bosses = FIGHTS.filter((f) => f.act === 1 && f.tier === "boss").map((f) => f.key);
  expect(new Set(bosses.map((won) => storyArt(ART.act(2, won).slice("panel/".length)))).size).toBe(bosses.length);
});

// Regression (a stranger, 2026-12-27): Carmine was beaten beside a whole whale, on the next page were bones and eggs, and what became of him nobody saw.
it("a run just won shows what Carmine's fight left before her garden, and one opened again its garden at once", () => {
  const w = new Water({ hunt: "boss-3", floor: Array<string>(5).fill("rockfish^9"), health: 1 });
  w.state.run.act = 3;
  w.s.risen = true;
  const store = at(w.state), choices = () => obsOf(store).turn!.choices;
  for (const id of Object.keys(choices()).map(Number)) {
    const strike = choices()[id]!.find((c) => c.order.kind === "s")?.key;
    if (strike != null && legal(store).includes(strike)) act(store, strike);
  }
  act(store, obsOf(store).turn!.end.key);
  expect(obsOf(store).screen).toMatchObject({ view: "over", result: "won" });
  const shows = (of: Shown) => { const html = page(of); return [html.includes('data-control="scene-continue"'), html.includes('data-control="to-title"')]; };
  const left = shows(store);
  store.send({ kind: "local", msg: { t: "scene", of: null } });
  expect([left, shows(store), shows(at({ ...w.state, screen: { screen: "over", result: "won" } }))]).toEqual([[true, false], [false, true], [false, true]]);
});

describe("her deck", () => {
  it("has every card of hers in its row with the key that moves it, moves one and back, and lets go of none below the least", () => {
    const store = at(offered(fresh(game), ["lanternfish"], ["glass-shrimp"]));
    act(store, `takeCard:${id("lanternfish")}`);
    act(store, moveKey(obsOf(store).deck!.asks[0]!.uid, "home"));
    const o = obsOf(store), [home] = homeOf(o), out = o.deck!.cards.find((c) => !c.home && c.stands === "counts")!.uid;
    for (const box of BOTH) {
      const html = drawn(store, box, client.views.drawers[GANG_DRAWER] as never), row = (which: string) => [...html.split(/(?=<div data-row=")/).find((x) => x.startsWith(`<div data-row="${which}"`))!.matchAll(/data-deck-card="(\d+)"/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
      expect([row("home"), row("down")], box.form).toEqual([homeOf(o), o.deck!.cards.filter((c) => c.stands !== "follows" && !c.home).map((c) => c.uid)]);
      for (const x of o.gang!.settings) expect(html).toContain(`data-action-key="${x.key}"`);
    }
    expect(store.press(moveKey(out, "home"))).not.toBeNull();
    act(store, moveKey(home!, "down"));
    act(store, moveKey(out, "home"));
    expect(homeOf(obsOf(store))).toEqual([out]);
  });

  /** A hunt a Greenland Shark of hers ends by its strike, on the page of what it brings. */
  const won = (change: (w: Water) => void = () => undefined) => {
    const w = new Water({ hunt: "a1-shark", floor: ["greenland-shark"], health: 3 }), shark = w.follower("greenland-shark");
    change(w);
    const store = at(w.state);
    const strike = obsOf(store).turn!.choices[shark.id]!.find((c) => c.order.kind === "s");
    if (strike?.key != null && legal(store).includes(strike.key)) act(store, strike.key);
    act(store, obsOf(store).turn!.end.key);
    expect(obsOf(store).screen.view).toBe("reward");
    return { store, shark, went: store.getSnapshot().model.local.went };
  };

  // Regression (the player of 2026-12-22): a hunt Greenland Shark won said nothing of what it grew, and among the deck's top
  // cards it read 3/5 where in the hand it was 5/7.
  it("says of a card that grew for the run how big it is, as the hunt is won, in the deck and among the deck's top cards", () => {
    const { store, shark, went } = won(), card = obsOf(store).run.deck.find((c) => (c.uid as number) === shark.card)!;
    expect(went).toMatchObject({ back: [], grew: [shark.card] });
    const { body } = faceOf(card, shark.card!).head!;
    expect(body).toMatchObject({ powerIs: "more", toughnessIs: "more" });
    // Regression (by finger, 2026-12-27): beside the card, what it becomes by practice read 3/5, and it kept its 5/7.
    expect(upgradesOf(faceOf(card, shark.card!))!.map((up) => up.head!.body)).toEqual([body]);
    const sizes = (["hand", "deck"] as const).map((where) => {
      const w = new Water({ hunt: "a1-shark", hand: where === "hand" ? ["feather-star", "greenland-shark"] : ["feather-star"], deck: where === "deck" ? ["greenland-shark", "krill", "krill"] : ["krill", "krill", "krill"] });
      const uid = Number(Object.entries(w.state.run.deck).find(([, c]) => c.card === id("greenland-shark"))![0]);
      Object.assign(w.state.run.mech![FALL] as object, { grown: { [uid]: 2 } });
      if (where === "deck") w.cast("feather-star");
      const { screen } = engine.observe(stateOf(w));
      if (screen.view !== "encounter") throw new Error("no hunt");
      const seen = where === "hand" ? screen.hand.find((c) => (c.uid as number) === uid)! : screen.pending?.choice === "scryPlace" ? screen.pending.revealed.find((c) => (c.uid as number) === uid)! : null;
      const { power, toughness } = faceOf(seen!, uid).head!.body!;
      return [power, toughness];
    });
    expect(sizes[1]).toEqual(sizes[0]);
  });

  // Regression (a stranger, 2026-12-24): three little fish hung on her line after a hunt of Act 3, "nothing told me what or why".
  it("is told who comes along for the last fight as the hunt is won that brings them, and not again after the next", () => {
    const come_ = (kit: readonly string[]) => won((w) => { Object.assign(w.state.run.mech![FALL] as object, { kit }); Object.assign(w.state.run, { act: 3 }); }).went?.come ?? [];
    expect([come_([]).length, come_(["kit-first"])]).toEqual([1, []]);
  });
});

// The owner, 2026-12-24 (BRIEF 5.138): the map and the deck open on every page and give it back as it was.
describe("the corner of a run's page", () => {
  afterEach(() => vi.unstubAllGlobals());
  const corner = (store: Shown, box = DESK) => drawn(store, box, CornerLayer as never, { fight: false, panel: null, inert: false });
  const drawer = (store: Shown): string | null => store.getSnapshot().shell.drawer;
  /** A key on the page as it stands: what it finds of the corner is what the shell draws there now. */
  const press = (store: Shown, key: string, box = DESK): void => {
    vi.stubGlobal("document", {
      documentElement: { dataset: {} },
      querySelector: (what: string) => {
        const name = /data-control="(\w+)"/.exec(what)?.[1], sign = name === undefined ? undefined : tagsWith(corner(store, box), { "data-control": name })[0];
        return sign === undefined ? null : { closest: () => null, click: () => void (sign.includes("aria-expanded") && store.send({ kind: "drawer", open: name === "deck" ? "gang" : name! })) };
      },
    });
    routeKey(store, { key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined } as KeyPress);
    vi.unstubAllGlobals();
  };

  it("opens the map by M and her cards by D over every page, and gives the page back as it was, a card in the hand too", () => {
    for (const [what, state] of Object.entries(EACH_PAGE)) for (const box of BOTH) {
      const store = at(state()), play = legal(store).find((k) => k.startsWith("play:"));
      expect(route(store.getSnapshot().model).view, what).not.toBe("run");
      if (play !== undefined) store.send({ kind: "local", msg: { t: "hand", card: Number(play.split(/[:>]/)[1]) } });
      const { local, obs } = store.getSnapshot().model, stands = page(store, box);
      for (const [key, name] of [["m", "map"], ["d", "gang"]] as const) {
        press(store, key, box);
        expect([drawer(store), drawn(store, box, DrawerLayer as never, { name }).length > 100], `${key} over ${what}`).toEqual([name, true]);
        press(store, key, box);
        expect(drawer(store), `${key} again over ${what}`).toBeNull();
      }
      expect([store.getSnapshot().model.local, store.getSnapshot().model.obs === obs, page(store, box) === stands], what).toEqual([local, true, true]);
    }
  });

  it("goes from the one to the other by their keys, Escape shuts either, and M opens nothing on the map itself", () => {
    const store = at(come(STOP.treasure)), map = at(stood(1, STOP.fight));
    expect(["d", "m", "d", "Escape", "m", "Escape"].map((k) => (press(store, k), drawer(store)))).toEqual(["gang", "map", "gang", null, "map", null]);
    press(map, "m");
    expect(drawer(map)).toBeNull();
  });
});

// The owner, 2026-12-24 (BRIEF 5.147), for every game: "every game should have a "Regular" and a "Hard" difficulty options, as
// well as a tutorial that you can click on".
describe("the title", () => {
  /** A browser and what it keeps, opened on the title as often as asked. */
  const browser = () => {
    const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    return () => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer }) as unknown as Store<GameShape>;
  };
  /** The controls on the title in order, and which is lit. */
  const title = (store: Store<GameShape>) => {
    const all = drawn(store as unknown as Shown, DESK, Front as never, { phone: false, size: { w: 1665, h: 900 } }).match(/<button[^>]*>/g) ?? [], name = (b: string) => /data-control="([^"]*)"/.exec(b)![1]!;
    return [all.map(name), all.filter((b) => b.includes("data-lit")).map(name)];
  };
  const STARTS = ["new-regular", "new-hard", "lesson", "sound", "settings", "rules"];

  it("has the three starts, the tutorial lit for one who never played, and a run once it was left; each start begins its run at once", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const store = browser()();
      expect(title(store)).toEqual([STARTS, ["lesson"]]);
      beginOn(store, difficulty);
      expect([store.getSnapshot().shell.screen, store.lastDifficulty, store.inTutorial()]).toEqual(["game", difficulty, null]);
    }
    const store = browser()();
    store.openTutorial();
    store.lesson()!.buttons.find((b) => b.is === "skip")!.go();
    expect([store.getSnapshot().shell.screen, title(store)[1]]).toEqual(["title", ["new-regular"]]);
  });

  it("has CONTINUE first over a run that waits, and lit alone", () => {
    const open = browser();
    beginOn(open(), "hard");
    expect(title(open())).toEqual([["continue", ...STARTS], ["continue"]]);
  });
});

// The owner, BRIEF 5.4: "Then you can hover over and it gives a slight tooltip".
describe("every control this client draws", () => {
  type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[] };
  const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);
  /** The elements of the markup React renders, each with its parent and children. */
  const elements = (markup: string): El[] => {
    const out: El[] = [];
    let into: El = { tag: "#root", attrs: {}, parent: null, kids: [] };
    for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
      const tag = m[2]!.toLowerCase();
      // React closes an svg leaf (`<path ...></path>`), which opened nothing: its close pops nothing.
      if (m[1] === "/") { if (!VOID.has(tag)) into = into.parent ?? into; continue; }
      const el: El = { tag, attrs: Object.fromEntries([...m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, a[2] ?? ""])), parent: into, kids: [] };
      into.kids.push(el);
      out.push(el);
      if (!VOID.has(tag) && m[4] !== "/") into = el;
    }
    return out;
  };
  const isControl = (e: El): boolean => ["button", "input", "select", "textarea", "summary"].includes(e.tag) || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button";
  const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "";
  /** Whether a hover on it opens words: it or an element round it carries some, or the one element that fills it. */
  const anchorsTip = (e: El): boolean => {
    for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x) || "data-learner" in x.attrs) return true;
    for (let x: El | undefined = e.kids.length === 1 ? e.kids[0] : undefined; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
    return false;
  };
  /** The page the store is on, with what stands over it: the introduction, a panel, an open drawer. */
  const whole = (store: Shown, box: DesignBox): string => {
    const { shell: s, model } = store.getSnapshot(), send = sendOf(store as unknown as Store<GameShape>);
    const over = s.screen === "game" ? client.views.over(model) : null, D = s.drawer === null || s.drawer === SETTINGS_DRAWER ? undefined : client.views.drawers[s.drawer];
    const layers: ReactNode[] = [
      createElement(Page, { key: "page", box }),
      over === null ? null : createElement(over.view, { key: "over", box, model, send }),
      s.screen === "game" && s.intro && client.words.intro !== undefined ? createElement(IntroPanel, { key: "intro", intro: client.words.intro, at: s.introAt, box, level: "off", frame: null, onGo: () => {}, onSkip: () => {} }) : null,
      s.drawer === SETTINGS_DRAWER ? createElement(client.views.settings!, { key: "drawer", box, model, send }) : D === undefined ? null : createElement(Drawer, { key: "drawer", title: s.drawer!, kind: s.drawer!, children: createElement(D, { box, model, send }) }),
    ];
    return drawn(store, box, (() => layers) as never);
  };

  it("anchors a tooltip with words: every page a run has, every drawer over one, a hunt with a card or a fish up, and the title", () => {
    const hunt = busy("cannonball"), lost = new Water({ hunt: "a1-shark" }), over = overLimit(hunt);
    lost.state.run.hp = 1;
    const up = (store: Shown, msg: Msg): Shown => (store.send({ kind: "local", msg }), store);
    const pages: Readonly<Record<string, () => Shown>> = {
      ...Object.fromEntries(Object.entries(EACH_PAGE).map(([what, state]) => [what, () => at(state())])),
      "the map": () => at(stood(1, STOP.fight)),
      "a den's practice": () => storeOf(go(stateOf(come(STOP.rest)), "offDuty:study")),
      "the cleaners' practice": () => { const store = at(come(STOP.shop)); store.send(CLEAN_OUT.open); return store; },
      "an unknown that asks": () => storeOf(ASKING[0]!),
      "a hunt with a card up": () => up(storeOf(hunt), { t: "hand", card: Number(keysOf(hunt).find((k) => k.startsWith("play:"))!.split(":")[1]) }),
      "a hunt with a fish up": () => up(storeOf(hunt), { t: "pick", follower: Number(Object.keys(engine.observe(hunt).turn!.choices)[0]) }),
      "cards to spend": () => storeOf(go(over, KEY.spendOpen)),
      "a run lost": () => { const s = stateOf(lost); return storeOf(go(s, engine.observe(s).turn!.end.key)); },
      ...Object.fromEntries([...Object.keys(client.views.drawers), SETTINGS_DRAWER].map((name) => [`the ${name} drawer`, () => { const store = at(come(STOP.treasure)); store.openDrawer(name); return store; }])),
      "the title": () => { const store = at(come(STOP.treasure)); store.toTitle(); return store; },
      "a new run": () => { const store = at(come(STOP.treasure)); store.toTitle(); store.openNewRun(); return store; },
      "the introduction": () => { const store = at(stood(1, STOP.fight)); store.openIntro(introScreenOf([])); return store; },
    };
    const bare: string[] = [];
    for (const [what, open] of Object.entries(pages)) {
      const store = open();
      store.settleNow();
      const controls = elements(whole(store, DESK)).filter(isControl);
      expect(controls.length, what).toBeGreaterThan(0);
      for (const e of controls) if (!anchorsTip(e)) bare.push(`${what}: ${e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"]}`);
    }
    expect(bare).toEqual([]);
  });
});
