// The game itself, once the title is up (main.tsx): the art status, the store with its save, sound, the test hooks under
// ?hooks=1, then the app in the title's place.

import type { Root } from "react-dom/client";
import { noir } from "@yard/content-noir";
import { knownVariant } from "@yard/core";
import { App } from "./shared/app/App.tsx";
import { StoreContext } from "./shared/app/context.tsx";
import { installFetchAhead } from "./shared/app/fetch-ahead.ts";
import { browserHold, holdPages } from "./shared/app/hold.ts";
import { needsOf, nameOf } from "./shared/app/page-needs.ts";
import { onFirstBeat } from "./shared/app/first-beat.ts";
import { beginLeft, harrowNewest, looksAhead } from "./shared/app/newest.ts";
import { PICTURES, WIKI } from "./shared/app/parts.ts";
import { holding } from "./shared/app/spare.ts";
import { Store } from "./shared/app/store.ts";
import { ahead } from "./shared/assets/ahead.ts";
import { initAssets } from "./shared/assets/resolve.ts";
import { recordsRuns, runlogAt } from "./shared/session/records.ts";
import { browserStore, readSettings } from "./shared/session/save.ts";
import { RunLogBox, browserTransport } from "./shared/session/runlog.ts";
import { tellOfManifest } from "../../shell/src/app/home-screen.ts";
import { followAddress } from "../../shell/src/wiki/address.ts";
import { followActs } from "./shared/wiki/reached.ts";
import { wiki } from "./shared/wiki/store.ts";
import { keepRun } from "./shared/session/lifecycle.ts";
import { BrowserClock } from "./shared/timeline/clock.ts";
import { installAudio } from "./audio/install.ts";
import { fills } from "./run/fills.ts";
import type { Fills } from "./run/fills.ts";
import type { Press } from "./run/TitlePage.tsx";
import { pressTitle } from "./run/Title.tsx";
import { BUILD_COMMIT } from "./run/variant.ts";

/** Puts the game in the title's place, and does what was `pressed` on the title before it came, whose button is `filling`. `script`: the page's first script, which says which build it is. */
export async function start(root: Root, script: string, pressed: () => { readonly what: Press; readonly filling: Fills } | null): Promise<void> {
  const clock = new BrowserClock();
  const params = new URLSearchParams(location.search);
  // A frozen page (the graphics loop): time held from the start, so nothing moves until a test steps the clock, and
  // every CSS transition and animation at its end (theme/css.ts); the stage holds its idles and rain at rest.
  if (params.has("hooks") && params.has("frozen")) {
    clock.freeze();
    document.documentElement.dataset["frozen"] = "";
  }
  const storage = browserStore();
  // Recording what players do (the owner, 2026-12-06, BRIEF 5.13): where a run's record goes is a build setting; sent
  // nowhere, he may still keep a run in his browser (session/records.ts `runlogAt`, `recordsRuns`).
  const runlogUrl = runlogAt();
  const runlog = !recordsRuns(params)
    ? null
    : new RunLogBox({
        storage,
        url: runlogUrl === null ? null : new URL(runlogUrl, document.baseURI).toString(),
        transport: browserTransport,
        commit: BUILD_COMMIT,
        now: () => Date.now(),
        randomId: () => crypto.randomUUID(),
        enabled: readSettings(storage).record,
      });
  // The variant the page plays (BUILD.md V1; the named tunings, BRIEF 5.11): `?variant=NAME` in the address, else
  // the build's `VITE_YARD_TUNING`, else none named (a save loads under its own). A name the game
  // does not have is ignored. A new run under another variant moves the address with it.
  const variant = knownVariant(noir, params.get("variant")) ?? knownVariant(noir, import.meta.env["VITE_YARD_TUNING"] as string | undefined);
  // A page under test hooks is the build it was opened on.
  const newest = params.has("hooks") ? null : harrowNewest(() => store, { script, commit: BUILD_COMMIT }, wiki.isOpen);
  /** The button pressed before the game came, until a run it began has it. */
  let filling: Fills | null = null;
  const fillsOn = (): Fills => {
    const it = filling ?? fills(() => 1);
    filling = null;
    return it;
  };
  const store: Store = new Store({
    game: noir,
    variant,
    onVariant: (name) => {
      const url = new URL(location.href);
      url.searchParams.set("variant", name);
      history.replaceState(history.state, "", url);
    },
    onStart: (name) => {
      const url = new URL(location.href);
      if (name === null) url.searchParams.delete("start");
      else url.searchParams.set("start", name);
      history.replaceState(history.state, "", url);
    },
    clock,
    storage,
    strict: import.meta.env.DEV,
    randomSeed: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
    runlog,
    uncounted: params.has("hooks"),
    wikiOpen: wiki.isOpen,
    ...(newest === null ? {} : { newest: onFirstBeat(newest.begin, () => store.getSnapshot().profile, fillsOn) }),
  });
  followActs(store, storage);
  followAddress((place) => wiki.open(place));
  // The run through the page's life (session/lifecycle.ts): a tab brought back follows a newer save, a discarded tab comes
  // back into its run, and a phone's first run asks the browser to keep the site's storage.
  const life = keepRun(store, {
    win: window,
    doc: document,
    storage,
    persist: typeof navigator !== "undefined" && navigator.storage !== undefined && typeof navigator.storage.persist === "function" ? navigator.storage : null,
    coarse: globalThis.matchMedia?.("(pointer: coarse)").matches === true,
  });
  if (runlog !== null) {
    // Hidden (a tab switched, the page closed): what is settled goes now, by beacon. Online again: the queue goes. A page
    // the slot moved on from while it was away writes nothing over the newer save (lifecycle.ts `stale`).
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && !life.stale()) store.pageHidden();
    });
    addEventListener("pagehide", () => {
      if (!life.stale()) store.pageHidden();
    });
    addEventListener("online", () => void runlog.flush());
    void runlog.flush();
  }

  const sound = installAudio(store, { hooks: params.has("hooks") });

  // `?hooks=stage`: the stage says what it shows, and the page loads what a player's does (gfx/line.ts). Under the other
  // hooks any moment of any run may be shown first, so all the page can know is here before it.
  const hooked = params.has("hooks") && params.get("hooks") !== "stage";
  const ready = initAssets(noir.content).then(async () => {
    if (hooked) await Promise.all([PICTURES.load(), WIKI.load()]);
  });
  if (hooked) (await import("./shared/hooks/test-hooks.ts")).installHooks(store, clock, ready);
  await ready;
  const early = pressed();
  filling = early?.filling ?? null;
  // `?start=NAME`: the page opens at a boss's door, and on the title for a name that is none of theirs.
  const start = params.get("start");
  const opened = beginLeft(store) || (start !== null && (await import("./run/boss-doors.ts")).openAt(store, start));
  if (!hooked) store.drawn = holdPages(store, nameOf, (s) => needsOf(store, s), browserHold(() => clock.stand(), fillsOn));
  if (!opened && early !== null) pressTitle(store, early.what);
  // The wiki is asked for once the page stands, and takes it then.
  if (early?.what !== "wiki") {
    filling?.ends();
    filling = null;
  }
  // The speaker was pressed on the title while the game was read (run/Door.tsx).
  const heard = readSettings(storage).sound;
  if (heard !== store.getSnapshot().settings.sound) store.setSettings({ sound: heard });
  root.render(
    <StoreContext.Provider value={store}>
      <App />
    </StoreContext.Provider>,
  );
  // The page stands, and nothing on it moves yet.
  holding(sound.wait());
  installFetchAhead(store);
  void ahead.settled().then(() => tellOfManifest());
  if (newest !== null) looksAhead(store, newest, window, document);
}
