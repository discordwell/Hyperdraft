// Start-up (SPEC §12 main.tsx): fonts, the skin's tokens, the art status, the
// store with its save, the test hooks under ?hooks=1, then the app.

import "@fontsource/league-gothic/400.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/courier-prime/400.css";
import { createRoot } from "react-dom/client";
import { noir } from "@yard/content-noir";
import { App } from "./shared/app/App.tsx";
import { StoreContext } from "./shared/app/context.tsx";
import { Store } from "./shared/app/store.ts";
import { initAssets } from "./shared/assets/resolve.ts";
import { installHooks } from "./shared/hooks/test-hooks.ts";
import { browserStore } from "./shared/session/save.ts";
import { installSkin } from "./shared/theme/css.ts";
import { trackInput } from "./shared/app/input.ts";
import { skin } from "./shared/theme/skin.ts";
import { BrowserClock } from "./shared/timeline/clock.ts";
import { installAudio } from "./audio/install.ts";

installSkin(skin);
trackInput();
const clock = new BrowserClock();
const params = new URLSearchParams(location.search);
// A frozen page (the graphics loop): time held from the start, so nothing moves until a test steps the clock, and
// every CSS transition and animation at its end (theme/css.ts); the stage holds its idles and rain at rest.
if (params.has("hooks") && params.has("frozen")) {
  clock.freeze();
  document.documentElement.dataset["frozen"] = "";
}
const store = new Store({
  game: noir,
  clock,
  storage: browserStore(),
  strict: import.meta.env.DEV,
  randomSeed: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
});

installAudio(store, { hooks: params.has("hooks") });

const ready = Promise.all([initAssets(noir.content), document.fonts.ready]).then(() => undefined);
if (params.has("hooks")) installHooks(store, clock, ready);

const root = document.getElementById("root");
if (root === null) throw new Error("no #root");
void ready.then(() =>
  createRoot(root).render(
    <StoreContext.Provider value={store}>
      <App />
    </StoreContext.Provider>,
  ),
);
