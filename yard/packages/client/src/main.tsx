// The page's first script: the skin, the title, and nothing of the game, so a slow line shows the title at once. The game
// (game.tsx) comes behind it and takes its place; what was pressed meanwhile is done then.

import "./shared/ui/faces/faces.css";
import "./shared/theme/hand/hand.css";
import { createRoot } from "react-dom/client";
import { nextRun } from "../../shell/src/app/newest.ts";
import { namespaceOf } from "../../shell/src/game.ts";
import { browserStore } from "../../shell/src/session/save.ts";
import { shareHere } from "../../shell/src/ui/press-fill.ts";
import type { Part } from "../../shell/src/ui/press-fill.ts";
import { Door, keptLoudness, keptSettings, storedFacts } from "./run/Door.tsx";
import { doorGone, doorPressed, doorWaits } from "./run/door-press.ts";
import { fills } from "./run/fills.ts";
import type { Fills } from "./run/fills.ts";
import type { Press } from "./run/TitlePage.tsx";
import TITLE_STILL from "./run/title-still.webp";
import { trackInput } from "./shared/app/input.ts";
import { watchFaces, watchPictures } from "./shared/assets/retry.ts";
import { SAVE_KEY } from "./shared/session/keys.ts";
import { installSkin, setSpotAct } from "./shared/theme/css.ts";
import { skin } from "./shared/theme/skin.ts";
import { setText, textSizeOf } from "./shared/theme/text.ts";
import { installTouchPage } from "./shared/theme/touch.ts";

installSkin(skin);
setSpotAct(1);
trackInput();
watchPictures(document);
watchFaces(document);
// Inside the game a pinch zooms nothing (the YARD kit's touch rules, DESIGN 1.1 rule 5; theme/touch.ts).
installTouchPage();

const element = document.getElementById("root");
if (element === null) throw new Error("no #root");
const root = createRoot(element);

/** The browser's storage, or null where it keeps nothing. */
function browserStorage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

setText(textSizeOf(keptSettings(browserStorage()).text));

/** The save as the browser keeps it, or null where the browser keeps nothing. */
function saved(): string | null {
  try {
    return browserStorage()?.getItem(SAVE_KEY) ?? null;
  } catch {
    return null;
  }
}

/**
 * Whether the page before this one left its run for this one to begin, on a newer build (shared/app/newest.ts), or its address
 * names a boss's door (run/boss-doors.ts): the title is no page of it, so the page waits as it came until the game is here
 * and begins it.
 */
const left = nextRun(browserStore(namespaceOf("noir"), true), namespaceOf("noir"), Date.now()) !== null || new URLSearchParams(location.search).has("start");
let pressed: Press | null = null;
let game = false;
/** The game's scripts, each with what it weighs, and when they were asked for. */
const parts = new Map([...document.querySelectorAll<HTMLMetaElement>("meta[name=game]")].map((it): [string, Part] => [it.content, { kb: Number(it.dataset["kb"] ?? 0), at: null }]));
let asked: number | null = null;
/** What they are thought to take before the first of them is here: a poor line, 130 KB a second. */
const TAKES_MS = [...parts.values()].reduce((sum, { kb }) => sum + kb, 0) / 0.13;
/** The choice he pressed fills from left to right as the game comes, as on every title of ours (the shell's press-fill.ts). */
let filling: Fills | null = null;
const press = (what: Press): void => {
  pressed = what;
  filling ??= fills(() => (asked === null ? 0 : shareHere([...parts.values()], asked, performance.now(), TAKES_MS)));
  doorPressed(keptLoudness(browserStorage()));
};
// The title is set in one face, which the page asks for beside this script (vite.config.ts).
void document.fonts.load('400 20px "League Gothic"', "Aa0").catch(() => []).then(() => {
  if (!game && !left) root.render(<Door facts={storedFacts(browserStorage(), new URLSearchParams(location.search))} storage={browserStorage()} press={press} />);
});

/** Fetches the files the page's head names so into the browser's own copies before anything asks for them, all at once; done when they are there, or lost, or at once in a browser that would never say. */
const fetched = (attrs: { readonly rel: string; readonly as?: string }, name: string): Promise<unknown> =>
  Promise.all([...document.querySelectorAll<HTMLMetaElement>(`meta[name=${name}]`)].map(({ content: href }) => {
    const link = document.createElement("link");
    if (!link.relList.supports(attrs.rel)) return;
    const part = parts.get(href);
    const here = (done: () => void) => () => {
      if (part !== undefined) part.at = performance.now();
      done();
    };
    return new Promise<void>((done) => document.head.append(Object.assign(link, { ...attrs, href, onload: here(done), onerror: here(done) })));
  }));
/** A title that took so long stands a while, and is pressed before the game is here, ms. */
const SLOWLY = 1500;
/** The title's picture, here or lost. */
const pictured = (): Promise<void> => new Promise((done) => { Object.assign(new Image(), { onload: () => done(), onerror: () => done(), src: TITLE_STILL }); });
/**
 * The game's scripts, and the place a first run opens on behind it: the browser takes half a second to set them up, and
 * the line would stand idle for it. A build says where they are (vite.config.ts `comesNext`). The title's picture has the
 * line before them: beside a dozen scripts it came when the last of them did.
 */
const ahead = async (): Promise<void> => {
  if (!left) await pictured();
  asked = performance.now();
  if (!left && asked > SLOWLY) void doorWaits();
  await fetched({ rel: "modulepreload" }, "game");
  // The tutorial's place; whoever has pressed a run by now sees its opening's first picture instead.
  if (saved() === null) void fetched({ rel: "preload", as: "image" }, pressed === "regular" || pressed === "hard" ? "panel" : "place");
};

/** How long before a game that did not come is asked for again (ms). */
const AGAIN_MS = 2000;
const come = async (): Promise<void> => {
  await ahead();
  for (;;) {
    const it = await import("./game.tsx").catch(() => null);
    if (it !== null) return it.start(root, import.meta.url, () => { game = true; doorGone(); return pressed === null || filling === null ? null : { what: pressed, filling }; });
    await new Promise((r) => setTimeout(r, AGAIN_MS));
  }
};
const coming = come();
// A test asks the page for its hooks as soon as it has loaded: they answer once the game is here (hooks/test-hooks.ts).
if (new URLSearchParams(location.search).has("hooks")) {
  type Hooks = Record<string, (...args: unknown[]) => unknown>;
  const w = window as unknown as { __yard: Hooks };
  w.__yard ??= new Proxy({} as Hooks, { get: (_, name) => (name === "then" ? undefined : (...args: unknown[]) => coming.then(() => w.__yard[name as string]!(...args))) });
}
