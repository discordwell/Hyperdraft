// The page under `pnpm yard play --live` (bin/live.ts adds this script; no build holds it). A saved file reloads the
// page, and a reload opens on the title. So a run that was open is opened again: its save, when the content is still
// the content it was started with (session/save.ts refuses it otherwise), else a new run, which the page says.

const OPEN = "yard-live-open";
const press = (name: string): boolean => {
  const b = document.querySelector<HTMLElement>(`[data-control="${name}"]`);
  b?.click();
  return b !== null;
};

/** A line over the page until it is pressed. */
function say(text: string): void {
  document.getElementById("yard-live")?.remove();
  const p = document.createElement("button");
  p.id = "yard-live";
  p.textContent = `${text} (Press to close.)`;
  p.style.cssText = "position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:99999;max-width:80vw;padding:8px 14px;border:0;border-radius:6px;background:CanvasText;color:Canvas;font:15px/1.4 system-ui,sans-serif;text-align:left;text-transform:none;letter-spacing:normal;cursor:pointer";
  p.onclick = () => p.remove();
  document.body.append(p);
}

/** Before the page goes: whether a run is open on it. */
function leave(): void {
  if (!["title", "newRun", "ending"].includes(document.body.dataset["pageKind"] ?? "title")) sessionStorage.setItem(OPEN, "1");
}
import.meta.hot?.on("vite:beforeFullReload", leave);
import.meta.hot?.on("vite:ws:disconnect", leave);

// A type error in the files, as they stand (bin/live.ts): the page runs all the same, and `yard playable` will not pass it.
let wrong = "";
import.meta.hot?.on("yard:types", (now: string) => {
  if (now !== "") say(now);
  else if (wrong !== "" && document.getElementById("yard-live")?.textContent?.startsWith(wrong)) document.getElementById("yard-live")?.remove();
  wrong = now;
});

// A pack that throws as it loads leaves the page on its name: the reason belongs on the page, not only in the console.
addEventListener("error", (e) => {
  if (document.querySelector("[data-waiting]") !== null) say(`The page did not start: ${e.message}`);
});

if (sessionStorage.getItem(OPEN) !== null) {
  const seen = new MutationObserver(() => {
    if (press("continue")) done();
    else if (press("new-run")) return;
    else if (press("start")) {
      done();
      say("Saved. The cards or the numbers are no longer the ones your run was started with, so it cannot go on: this is a new run.");
    }
  });
  const done = () => {
    seen.disconnect();
    sessionStorage.removeItem(OPEN);
  };
  seen.observe(document.body, { childList: true, subtree: true, attributes: true });
}
