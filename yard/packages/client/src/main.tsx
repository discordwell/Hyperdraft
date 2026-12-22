// Start-up (SPEC §12 main.tsx): fonts, the skin's tokens, the art status, the
// store with its save, the test hooks under ?hooks=1, then the app.

import "@fontsource/league-gothic/400.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/courier-prime/400.css";
import "./shared/theme/hand/hand.css";
import { createRoot } from "react-dom/client";
import { noir } from "@yard/content-noir";
import { knownVariant } from "@yard/core";
import { App } from "./shared/app/App.tsx";
import { StoreContext } from "./shared/app/context.tsx";
import { installFetchAhead } from "./shared/app/fetch-ahead.ts";
import { Store } from "./shared/app/store.ts";
import { initAssets } from "./shared/assets/resolve.ts";
import { installHooks } from "./shared/hooks/test-hooks.ts";
import { browserStore, readSettings } from "./shared/session/save.ts";
import { RunLogBox, browserTransport } from "./shared/session/runlog.ts";
import { trackWikiLinks } from "./shared/app/looks.ts";
import { installSkin } from "./shared/theme/css.ts";
import { trackInput } from "./shared/app/input.ts";
import { installTouchPage } from "./shared/theme/touch.ts";
import { keepRun } from "./shared/session/lifecycle.ts";
import { skin } from "./shared/theme/skin.ts";
import { BrowserClock } from "./shared/timeline/clock.ts";
import { installAudio } from "./audio/install.ts";
import { loadFaces } from "./shared/ui/fonts.ts";

installSkin(skin);
trackInput();
// Inside the game a pinch zooms nothing (the YARD kit's touch rules, DESIGN 1.1 rule 5; theme/touch.ts).
installTouchPage();
const clock = new BrowserClock();
const params = new URLSearchParams(location.search);
// A frozen page (the graphics loop): time held from the start, so nothing moves until a test steps the clock, and
// every CSS transition and animation at its end (theme/css.ts); the stage holds its idles and rain at rest.
if (params.has("hooks") && params.has("frozen")) {
  clock.freeze();
  document.documentElement.dataset["frozen"] = "";
}
const storage = browserStore();
// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): where a run's record goes is a build setting,
// `VITE_YARD_RUNLOG` (default `runlog` beside the page; empty or "off" sends nowhere, and the browser still keeps its
// history). A page under test hooks records nothing, unless the address also says `record` (the site's browser check:
// docs/yard/site/DESIGN.md 7.3).
const runlogUrl = ((): string | null => {
  const v = import.meta.env["VITE_YARD_RUNLOG"] as string | undefined;
  const at = v === undefined ? "runlog" : v;
  return at === "" || at === "off" ? null : new URL(at, document.baseURI).toString();
})();
const runlog = params.has("hooks") && !params.has("record")
  ? null
  : new RunLogBox({
      storage,
      url: runlogUrl,
      transport: browserTransport,
      commit: (import.meta.env["VITE_YARD_COMMIT"] as string | null | undefined) ?? null,
      now: () => Date.now(),
      randomId: () => crypto.randomUUID(),
      enabled: readSettings(storage).record,
    });
// The variant the page plays (BUILD.md V1; the named tunings, BRIEF 5.11): `?variant=NAME` in the address, else
// the build's `VITE_YARD_TUNING`, else none named (a save loads under its own, and the new-run screen offers each). A
// name the game does not have is ignored. A new run under another variant moves the address with it.
const variant = knownVariant(noir, params.get("variant")) ?? knownVariant(noir, import.meta.env["VITE_YARD_TUNING"] as string | undefined);
const store = new Store({
  game: noir,
  variant,
  onVariant: (name) => {
    const url = new URL(location.href);
    url.searchParams.set("variant", name);
    history.replaceState(history.state, "", url);
  },
  clock,
  storage,
  strict: import.meta.env.DEV,
  randomSeed: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
  runlog,
  uncounted: params.has("hooks"),
});
trackWikiLinks(document);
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

installAudio(store, { hooks: params.has("hooks") });

// Every face loaded before the first layout (fonts.ts loadFaces): a layout measured on a fallback face moved chips.
const ready = Promise.all([initAssets(noir.content), loadFaces(document.fonts)]).then(() => undefined);
if (params.has("hooks")) installHooks(store, clock, ready);

const root = document.getElementById("root");
if (root === null) throw new Error("no #root");
void ready.then(() => {
  createRoot(root).render(
    <StoreContext.Provider value={store}>
      <App />
    </StoreContext.Provider>,
  );
  installFetchAhead(store);
});
