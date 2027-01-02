// When a page's script does not come. A page waited for it for good: a file that was not answered left it on the waiting
// page with nothing to press (2026-12-24, one load of nine on a test server). Now it is loaded anew once by itself, where
// the server answers, and if the script does not come then either, the page says so where it said it was loading, with a
// button that loads it again.
//
// A weak line is not a lost script: its longest file may take a minute. So a page on which no file has come for a while
// asks the server for a word first, and waits on while it answers.
//
// What he has pressed by then goes with it: whoever had pressed Regular and read the story stood on the title again
// (2026-12-29, a line on which one file failed twice).
//
// Read before the script (early.ts), with nothing else of the game here.

/** How long no file has come before the page asks whether the server still answers, and how long it waits for the answer. */
export const QUIET_MS = 10_000;
export const ANSWER_MS = 8000;
/** How often a page on which no file comes waits on because the server answers. */
export const WAITS = 8;
/** So many questions in a row have no answer before the script is lost, where some of it has come: a weak line's few connections, all of them busy, hold the question back too. Where none has, one is enough. */
export const SILENT = 3;
/** How long after a file that failed the page asks for the server. */
export const AGAIN_MS = 2000;
/** How long a page that has set out for another address is given to get there. */
export const GOES_MS = 15_000;

let left = -Infinity;
/**
 * The page sets out for another address now. Safari drops the files the page still waits for as it does, which is no lost
 * script, and a page that stops what hangs then stops its own way there. Regression (an iPhone in another app's browser,
 * 2027-01-02): Play sideways, pressed before the script had come, ended at "The game did not load".
 */
export const setsOut = (): void => void (left = Date.now());

/** Whether the server the page came from answers now. */
const answers = (): Promise<boolean> =>
  fetch(location.href, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(ANSWER_MS) }).then(
    (r) => r.ok,
    () => false,
  );

/** The words, in place of the line that moves: on the waiting page or at the title's foot. */
function say(page: ParentNode, anew: () => void): void {
  const line = page.querySelector("[data-loading]");
  if (line === null) return;
  const words = document.createElement("span");
  words.setAttribute("data-lost", "");
  words.style.cssText = "display:flex;align-items:center;gap:14px;padding:4px 6px 4px 20px;border-radius:28px;background:var(--ground,transparent);font-size:18px;font-weight:400;line-height:1.3;pointer-events:auto";
  const again = document.createElement("button");
  again.type = "button";
  again.textContent = "Try again";
  again.style.cssText = "min-height:44px;padding:0 18px;border:0;border-radius:22px;background:color-mix(in srgb,currentColor 18%,transparent);color:inherit;font:inherit;font-weight:700;letter-spacing:normal;text-transform:none;opacity:1;cursor:pointer";
  again.addEventListener("click", anew);
  words.append("The game did not load.", again);
  line.closest("[aria-label]")?.removeAttribute("aria-label");
  line.replaceWith(words);
}

/** Watches the page's script from its start until it has run. `leaves` comes before the page is loaded anew: what he has asked for is kept for the one that comes. */
export function watchScript(script: HTMLScriptElement, page: ParentNode, leaves: () => void): void {
  const anew = () => {
    leaves();
    location.reload();
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waits = 0;
  let silent = 0;
  let some = false;
  let over = false;
  const done = () => {
    over = true;
    clearTimeout(timer);
    files.disconnect();
  };
  // The title is drawn anew at another size, and the words with it.
  const put = () => say(page, anew);
  const tell = () => {
    put();
    addEventListener("resize", put);
  };
  const lost = async () => {
    if (over) return;
    if (Date.now() - left < GOES_MS) {
      clearTimeout(timer);
      timer = setTimeout(() => void lost(), GOES_MS);
      return;
    }
    done();
    // Loaded anew already, by itself or by the player: what still comes may come, under the words.
    if ((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload") return tell();
    // He may have gone on by himself, and the browser has not said so: only a page that is still here then stops what hangs, which holds the connections it would ask on.
    await new Promise((on) => setTimeout(on, AGAIN_MS));
    stop();
    if (await answers()) anew();
    else tell();
  };
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const there = await answers();
      if (over) return;
      if (there ? ++waits > WAITS : ++silent >= (some ? SILENT : 1)) void lost();
      else wait();
    }, QUIET_MS);
  };
  const files = new PerformanceObserver((seen) => {
    // Its own question is no file of the page.
    const came = (seen.getEntries() as PerformanceResourceTiming[]).filter((e) => e.initiatorType !== "fetch");
    if (came.length === 0 || over) return;
    some ||= came.some((e) => /\.js(\?|$)/.test(e.name));
    waits = silent = 0;
    wait();
  });
  addEventListener("beforeunload", setsOut);
  // An iPhone's browser says nothing before it goes.
  addEventListener("click", (e) => e.target instanceof Element && e.target.closest("a[href]") !== null && setsOut());
  script.addEventListener("load", () => {
    done();
    removeEventListener("resize", put);
  });
  script.addEventListener("error", () => void lost());
  files.observe({ type: "resource" });
  wait();
}
