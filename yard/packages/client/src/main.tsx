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
import { skin } from "./shared/theme/skin-a.ts";
import { BrowserClock } from "./shared/timeline/clock.ts";
import { AudioEngine } from "./audio/engine.ts";

installSkin(skin);
const clock = new BrowserClock();
const store = new Store({
  game: noir,
  clock,
  storage: browserStore(),
  strict: import.meta.env.DEV,
  randomSeed: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
});

const audio = new AudioEngine(store.getSnapshot().settings.volumes);
store.timeline.subscribe((d) => audio.onCue(d));
window.addEventListener("pointerdown", () => audio.unlock(), { once: true });

const ready = Promise.all([initAssets(noir.content), document.fonts.ready]).then(() => undefined);
if (new URLSearchParams(location.search).has("hooks")) installHooks(store, clock, ready);

const root = document.getElementById("root");
if (root === null) throw new Error("no #root");
void ready.then(() =>
  createRoot(root).render(
    <StoreContext.Provider value={store}>
      <App />
    </StoreContext.Provider>,
  ),
);
