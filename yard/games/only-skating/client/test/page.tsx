// A page of the game as a test has it: a store with a state on it, the box of a form, and what is drawn from the two.

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { onTestFinished, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import type { StoreDeps } from "../../../../packages/shell/src/app/store.ts";
import { SETTINGS_DRAWER, Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { INTRO_TAG, introScreenOf } from "../../../../packages/shell/src/page.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { once } from "../../../../packages/tmp/src/once.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

export type Form = "desk" | "phone";
/** The owner's window, and a phone on its side. */
export const SIZES: Readonly<Record<Form, readonly [w: number, h: number]>> = { desk: [1728, 934], phone: [844, 390] };
export const FORMS = Object.keys(SIZES) as readonly Form[];

export function boxAt(form: Form, [w, h]: readonly [w: number, h: number] = SIZES[form]): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}

/** A browser at a state, or where a page is opened with none; every move is over at once. */
export function storeAt(state: GameState | null, more: Partial<StoreDeps<Shape>> = {}): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer, ...more });
  store.setSettings({ speed: "instant" });
  if (state !== null) store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}
let made: readonly FrameRecord[] | undefined;
/** The pages the client scripts. They are runs played through every act, half a minute's work: one file makes them for a whole run of these tests. */
export const scripted = (): readonly FrameRecord[] => (made ??= once("only-skating-frames", () => client.frames.scripted()));
/** The state of one of them. */
export function frame(id: string): GameState {
  const f = scripted().find((x) => x.id === id);
  if (f === undefined) throw new Error(`no page ${id}`);
  return f.save as GameState;
}
/** The rules' own state of a page's run or of its session, which no page shows. */
export const stateOf = (of: object): GameState => ("session" in of ? stateOf(of.session as object) : (of as { readonly now: { readonly state: GameState } }).now.state);
/** Every move is over, and every picture that lies over the page is gone on from. */
export function goesOn(page: Store<Shape>): void {
  page.settleNow();
  const now = () => page.getSnapshot().model;
  for (let n = 0; n < 40; n++) {
    const over = client.views.over(now());
    if (over === null) return;
    page.send({ kind: "local", msg: over.name === "rested" ? { t: "restSeen" } : { t: "scene" } });
  }
}
/** What a browser keeps that has a run saved at this state. */
export function savedIn(state: GameState, more: object = {}): ReturnType<typeof memoryStore> {
  const store = memoryStore(), { engine } = client, variant = engine.variantOf(state);
  writeSlot(store, { v: 2, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(variant), variant, state, profile: engine.profiles.fresh, kept: null, rec: null, undo: null, ...more } as never);
  return store;
}
/** The page opened anew on what a browser keeps, and the run there gone on with. */
export function resumed(storage: KeyValueStore): Store<Shape> {
  const page = storeAt(null, { storage }), no = page.send({ kind: "continue" });
  if (no !== null) throw new Error(`the run cannot be gone on with: ${JSON.stringify(no)}`);
  page.settleNow();
  return page;
}
/** One of the pages the client scripts as its tags open it: with the drawer, the introduction or the picture that stands over it. */
export function opened({ tags, save }: Pick<FrameRecord, "tags" | "save">): Store<Shape> {
  const store = storeAt(save as GameState | null), of = (tag: string) => tags.find((t) => t.startsWith(`${tag}:`))?.slice(tag.length + 1), drawer = of("drawer");
  if (save === null) store.toTitle();
  if (of("page") === "newRun") store.openNewRun();
  if (drawer !== undefined) store.openDrawer(drawer);
  if (tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(tags));
  client.frames.place(tags, (i) => store.send(i));
  store.settleNow();
  return store;
}

export const within = (store: Store<Shape>, box: DesignBox, what: ReactNode = <Page box={box} />): ReactNode => (
  <StoreContext.Provider value={store as unknown as Store<GameShape>}>
    <BoxContext.Provider value={box}>{what}</BoxContext.Provider>
  </StoreContext.Provider>
);
export const markup = (store: Store<Shape>, box: DesignBox, what?: ReactNode): string => renderToStaticMarkup(within(store, box, what));
/** The page and whatever stands over it. */
export function whole(store: Store<Shape>, box: DesignBox): string {
  const { model, shell: { drawer, intro, introAt, screen } } = store.getSnapshot(), props = { box, model, send: () => {} };
  const Over = screen === "game" ? client.views.over(model)?.view : undefined, Open = drawer === null ? undefined : client.views.drawers[drawer];
  return markup(store, box, (
    <>
      <Page box={box} />
      {Over && <Over {...props} />}
      {screen === "game" && intro && client.words.intro && <IntroPanel intro={client.words.intro} at={introAt} box={box} level="off" frame={null} onGo={() => {}} onSkip={() => {}} />}
      {drawer === SETTINGS_DRAWER ? <Settings /> : Open && <Drawer title={drawer!} kind={drawer!}><Open {...props} /></Drawer>}
    </>
  ));
}
/** An element of written markup: its attributes, what it stands in, what stands in it, every word of it, and the words that stand in nothing smaller. */
export type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly up: El | null; readonly kids: El[]; text: string; own: string };
const VOID = new Set(["area", "br", "circle", "ellipse", "hr", "image", "img", "input", "line", "link", "path", "polygon", "polyline", "rect", "source", "stop", "use"]);
const plain = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
/** The elements of it in their order. */
export function elements(html: string): readonly El[] {
  const all: El[] = [];
  let at = null as El | null;
  for (const [, end, tag, attrs, closed, words] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (words !== undefined) {
      if (at !== null) at.own += `${plain(words)} `;
      for (let e: El | null = at; e !== null; e = e.up) e.text += plain(words);
    }
    // One that nothing stands in is written with an end of its own, or without one.
    else if (end === "/") at = VOID.has(tag!) ? at : (at?.up ?? null);
    else {
      const el: El = { tag: tag!, attrs: Object.fromEntries([...attrs!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, plain(a[2] ?? "")])), up: at, kids: [], text: "", own: "" };
      at?.kids.push(el);
      all.push(el);
      if (!VOID.has(tag!) && closed !== "/") at = el;
    }
  }
  return all;
}
/** An element and all it stands in, the innermost first. */
export function* upFrom(e: El): Generator<El> {
  for (let x: El | null = e; x !== null; x = x.up) yield x;
}

/** Something on a browser's page of its own, gone when the test is over. */
export async function stands(what: ReactNode): ReturnType<typeof mounted> {
  const on = await mounted(what);
  onTestFinished(on.away);
  return on;
}
/** The page as a browser keeps it, drawn anew as it changes. */
export async function live(store: Store<Shape>, form: Form, what?: ReactNode) {
  // Whoever listens on the page without naming its window listens on the one of this page.
  for (const does of ["addEventListener", "removeEventListener"] as const) vi.stubGlobal(does, (...of: Parameters<Window["addEventListener"]>) => window[does](...of));
  const on = await stands(within(store, boxAt(form), what));
  /** Tells whoever listens on the page's window. */
  const hears = (type: string, e: object) => on.tells(type, { type, defaultPrevented: false, preventDefault() {}, stopPropagation() {}, ...e });
  /** Draws this in its place, as on a page that has changed. */
  const draws = (next: ReactNode) => on.after(() => on.draw(within(store, boxAt(form), next)));
  return { ...on, hears, draws };
}
