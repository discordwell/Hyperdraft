// What a run of a game shows, played and drawn in Node: every page between the fights and each fight as it stands at a
// turn's start, through the shell's own store and Page as the browser has them, handed to the caller as text. Loaded beside
// the game's client (load.ts `loadClientWith`), so both draw with one React. `pnpm yard met` reads it (harness/met/).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ManualClock, fakeReplayer } from "../test/fixture/replayer.ts";
import { Page } from "../src/app/App.tsx";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { setInputKind } from "../src/app/input.ts";
import { SETTINGS_DRAWER, Store, sendOf } from "../src/app/store.ts";
import type { ActionKey, DesignBox, GameClient, GameShape } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import type { Drawer, DrawnRun, Run, See } from "./drawn-types.ts";
import { BETWEEN } from "./drawn-types.ts";
import { CREDITS_DRAWER } from "../src/ui/Credits.tsx";
import { setGameTerms, setThingPages } from "../src/wiki/pages.ts";

type Game = GameClient<GameShape>;
type State = GameShape["state"];

const DESK = { w: 1440, h: 900, form: "desk", by: "mouse" } as const;
/** No scene has more pictures than this. */
const SCENE = 24;
const PHONE = { w: 750, h: 340, form: "phone", by: "touch" } as const;

/** What a page may ask the browser for as it is drawn, put in only once it does: a module that finds a window as it loads takes this for a browser. */
const BROWSER = new Set(["document", "window", "navigator", "location", "screen", "localStorage", "matchMedia", "getComputedStyle", "innerWidth", "innerHeight", "devicePixelRatio", "Image", "Audio", "requestAnimationFrame", "ResizeObserver", "visualViewport"]);

/** Something that answers every call and every name with itself, for a page that asks for the browser as it is drawn. */
function nothing(): unknown {
  const f = (): unknown => it;
  const it: unknown = new Proxy(f, {
    get: (_, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? () => [][Symbol.iterator]() : k === "length" ? 0 : it),
    set: () => true,
    apply: () => it,
    construct: () => it as object,
  });
  return it;
}

/** Every string in it. */
const strings = (x: unknown, out: string[] = [], depth = 0): string[] => {
  if (typeof x === "string") out.push(x);
  else if (typeof x === "object" && x !== null && depth < 12) for (const v of Object.values(x)) strings(v, out, depth + 1);
  return out;
};

/**
 * Every string of an observation that is not where it stood, by its names, in the run's first: core hands each page whole
 * tables of a game's words (`words`, `run.flagMeanings`), whichever of them the page shows. A list that has changed is taken whole.
 */
const news = (x: unknown, first: unknown): string[] => {
  if (typeof x === "string") return x === first ? [] : [x];
  if (Array.isArray(x)) return JSON.stringify(x) === JSON.stringify(first) ? [] : strings(x);
  if (typeof x !== "object" || x === null) return [];
  return Object.entries(x).flatMap(([k, v]) => news(v, typeof first === "object" && first !== null ? (first as Readonly<Record<string, unknown>>)[k] : undefined));
};

/** What the page itself keeps, which the store shows nobody. */
type Kept = { local: GameShape["local"]; emit(): void };
/** Puts back what a page kept, and has the store hand it out from now on. */
const restore = (store: Store<GameShape>, local: GameShape["local"]): void => {
  const kept = store as unknown as Kept;
  kept.local = local;
  kept.emit();
};

export class Drawing implements Drawer {
  readonly game: Game;
  readonly failed = new Map<string, string>();
  private readonly phoned = new Set<string>();
  private profile: GameShape["profile"];

  constructor(game: Game) {
    this.game = game;
    this.profile = game.engine.profiles.fresh;
    setGameTerms(game.words.terms, game.words.title);
    setThingPages(game.wiki?.thingPage);
  }

  /** `kept`: hears of each state the run comes to, which the session shows nobody. */
  private opened(kept: (s: State) => void = () => undefined): Store<GameShape> {
    const { engine } = this.game;
    const heard: typeof engine = {
      ...engine,
      newRun: (setup) => {
        const s = engine.newRun(setup, this.profile);
        kept(s);
        return s;
      },
      step(s, key) {
        const r = engine.step(s, key);
        if (r.ok) kept(r.state);
        return r;
      },
    };
    const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game: { ...this.game, engine: heard }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    return store;
  }

  /**
   * What stands over the page and is gone on from, a scene's pictures one after another: each is drawn, and its button
   * pressed where the press is the page's own affair (its local state), never one that takes an action of the game. Once
   * nothing stands over it the page is drawn again: it may hold back what it says until then.
   */
  private through(store: Store<GameShape>, box: DesignBox): string[] {
    const buttons = (globalThis as { __yardButtons?: Record<string, unknown>[] }).__yardButtons;
    const over = (): ReturnType<Game["views"]["over"]> => (store.getSnapshot().shell.screen === "game" ? (this.game.views.over?.(store.getSnapshot().model) ?? null) : null);
    if (buttons === undefined) return [];
    buttons.length = 0;
    if (over() === null) return [];
    const texts: string[] = [];
    const { local } = store as unknown as Kept;
    const own = { send: store.send, press: store.press };
    Object.assign(store, { send: (input: Parameters<typeof store.send>[0]) => (input.kind === "local" ? own.send.call(store, input) : "not here"), press: () => "not here" });
    try {
      for (let stands = over(); stands !== null && texts.length < SCENE; ) {
        buttons.length = 0;
        const { model } = store.getSnapshot();
        texts.push(this.render(store, box, createElement(stands.view, { box, model, send: sendOf(store) })));
        const { name } = stands;
        for (const b of [...buttons]) {
          if (b["disabled"] !== true && b["data-action-key"] === undefined) (b["onClick"] as (e: unknown) => void)(nothing());
          if (over()?.name !== name) break;
        }
        stands = over();
        if (stands?.name === name) break;
        if (stands === null) texts.push(this.markup(store, box));
      }
    } finally {
      Object.assign(store, own);
      restore(store, local);
    }
    return texts.slice(1);
  }

  private render(store: Store<GameShape>, box: DesignBox, ...layers: Parameters<typeof renderToStaticMarkup>[0][]): string {
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(BoxContext.Provider, { value: box }, ...layers)));
  }

  private markup(store: Store<GameShape>, box: DesignBox): string {
    const { model, shell } = store.getSnapshot();
    const send = sendOf(store);
    const over = shell.screen === "game" ? (this.game.views.over?.(model) ?? null) : null;
    const drawer = shell.drawer === null || shell.drawer === SETTINGS_DRAWER || shell.drawer === CREDITS_DRAWER ? undefined : this.game.views.drawers[shell.drawer];
    // An open drawer alone: the page under it is the run's to tell of.
    const layers =
      drawer !== undefined
        ? [createElement(drawer, { key: "drawer", box, model, send })]
        : [createElement(Page, { key: "page", box }), over === null ? null : createElement(over.view, { key: "over", box, model, send })];
    return this.render(store, box, ...layers);
  }

  /** Draws the page now, on a desk, and on a phone too the first time a kind of page comes: one page, whatever it is drawn on. */
  private draw(store: Store<GameShape>, kind: string, see: See): boolean {
    const texts: string[] = [];
    for (const { w, h, form, by } of this.phoned.has(kind) ? [DESK] : [DESK, PHONE]) {
      const fit = boxOf({ w, h }, this.game.forms ?? ["desk"], undefined, this.game.fillsWindow === true);
      if (!fit.ok || (fit.box.form ?? "desk") !== form) continue;
      setInputKind(by, undefined);
      for (let tries = 0; ; tries++) {
        try {
          texts.push(this.markup(store, fit.box), ...this.through(store, fit.box));
        } catch (e) {
          const why = e instanceof Error ? e.message.split("\n")[0]! : String(e);
          const missing = /^(\w+) is not defined$/.exec(why)?.[1];
          if (missing !== undefined && BROWSER.has(missing) && tries < BROWSER.size) {
            (globalThis as Record<string, unknown>)[missing] = missing === "innerWidth" ? w : missing === "innerHeight" ? h : missing === "devicePixelRatio" ? 1 : nothing();
            continue;
          }
          this.failed.set(`${kind}, ${form}`, why);
        }
        break;
      }
    }
    this.phoned.add(kind);
    if (texts.length > 0) see(texts.join(BETWEEN), kind);
    return texts.length > 0;
  }

  private kindOf(store: Store<GameShape>): string {
    const { model, shell } = store.getSnapshot();
    if (shell.screen !== "game") return shell.screen;
    const at = this.game.views.route(model, shell);
    return at.view === "service" ? at.service : at.view;
  }

  standing(see: See): void {
    const store = this.opened();
    store.toTitle();
    this.draw(store, "title", see);
    store.openNewRun();
    this.draw(store, "newRun", see);
    see(strings(this.game.words.intro).join(BETWEEN), "introduction");
    see(strings([this.game.words.hook, this.game.words.drawers, this.game.words.hard, this.game.words.regular]).join(BETWEEN), "title");
    store.newRun("regular", { seed: 1, intro: false });
    store.settleNow();
    for (const name of Object.keys(this.game.views.drawers)) {
      store.openDrawer(name);
      this.draw(store, `drawer ${name}`, see);
    }
  }

  run(o: Run, hears: See): DrawnRun {
    let aside = false;
    const see: See = (text, where) => hears(text, aside ? "aside" : where);
    const { engine } = this.game;
    if (o.fresh) this.profile = engine.profiles.fresh;
    let state: State = null;
    const store = this.opened((s) => (state = s));
    store.newRun(o.difficulty, { seed: o.seed, intro: false });
    store.settleNow();
    this.profile = engine.profiles.started(this.profile, state);
    let actions = 0;
    let pages = 0;
    let fights = 0;
    let fighting = false;
    const firstObs: unknown = store.getSnapshot().obs;
    const show = (): void => {
      const kind = this.kindOf(store);
      const fight = kind === "fight";
      if (fight && !fighting) fights++;
      fighting = fight;
      if (fight) {
        // What its canvas shows is not in the markup: what the rules tell the page of it is.
        const { obs, legal } = store.getSnapshot();
        see([...news(obs, firstObs), ...(obs === null ? [] : legal.slice(0, 80).map((l) => engine.name(obs, l.key)))].join(BETWEEN), "fight, told");
      } else see(strings(store.getSnapshot().obs).join(BETWEEN), "the state");
      if (this.draw(store, kind, see)) pages++;
    };
    /** The page at a state it was not stepped to, with what the page itself keeps (its local state is the store's own). */
    const open = (s: State): void => {
      const { local } = store as unknown as Kept;
      store.loadFixture(s);
      restore(store, local);
      state = s;
    };
    const press = (key: string): "won" | "lost" | null => {
      const fight = fighting;
      const why = store.press(key);
      if (why !== null) throw new Error(`${key} is refused: ${why}`);
      store.settleNow();
      const step = store.lastStep();
      if (step === null) return null;
      see([...step.lines, ...strings(step.shown), ...(fight ? strings((store as unknown as Kept).local) : [])].join(BETWEEN), "the log");
      // A fight stands still while a turn is played, but for its cards: it is drawn as each turn begins.
      if (!fight || endsTurn(step.action) || this.kindOf(store) !== "fight") show();
      return step.ended;
    };
    show();
    let turned = true;
    for (;;) {
      const alone = o.alone?.fight(state) === true && !o.alone.shown(state) ? o.alone : null;
      if (alone !== null) state = alone.arm(state) ?? state;
      else if (o.alone?.fight(state) === true && turned) open(o.alone.arm(state) ?? state);
      turned = false;
      const keys = o.next(state);
      if (keys.length === 0) return { end: "cut", actions, pages, fights };
      for (const key of keys) {
        actions++;
        if (alone !== null) {
          const r = engine.step(state, key as ActionKey);
          if (!r.ok) throw new Error(`${key} is refused: ${r.reason}`);
          if (alone.fight(r.state)) {
            state = r.state;
            if (!alone.turns(state)) continue;
            aside = alone.aside;
            see(strings(r.log).join(BETWEEN), "the log");
            if (endsTurn(r.action)) {
              open(state);
              show();
            }
            aside = false;
            continue;
          }
          open(state);
        }
        const inFight = fighting;
        const ended = press(key);
        turned = !inFight || endsTurn(store.lastStep()?.action);
        if (ended === null) continue;
        this.profile = engine.profiles.afterRun(this.profile, state, ended);
        return { end: ended, actions, pages, fights };
      }
      if (actions >= o.cap || performance.now() > o.until) return { end: "cut", actions, pages, fights };
    }
  }
}

/** Whether an action ends a turn: core's `endTurn`, by itself or inside a game's own (`inner`), or the act of a fight with rules of its own (`FightAct.kind`). */
const endsTurn = (action: unknown): boolean => {
  const a = action as { readonly t?: unknown; readonly action?: unknown; readonly fight?: { readonly kind?: unknown } | null } | null | undefined;
  return a != null && (a.t === "endTurn" || a.fight?.kind === "end" || endsTurn(a.action));
};
