// Which of the game's pictures have come to this page, and which the page waits for now. The owner's line brings 60 to
// 90 KB a second, and in one game the first scene and hand stood empty for 14 seconds (2026-12-22). So a frame draws its
// picture's stand-in until the picture is here (`useComing`, the stage's figures and its backdrop), a figure's other
// poses are asked for once nothing on the page is waited for (`quiet`), and what the player meets next is fetched only
// while the page waits for nothing (ahead.ts).

/** The addresses that have landed on this page. */
const landed = new Set<string>();

/** The pictures the page asks for outside its own markup (the stage's, a page that loads its picture first), and how many ask for each. */
const asked = new Map<string, number>();

/** Whether markup is being made of a page none of whose pictures has come (`asIfNoneCame`). */
let noneCame = false;

/** Whether a picture draws without a wait: it landed here before, or it is held in its address, as a drawing is. Always, where nothing loads (markup made outside a browser). */
export const hasCome = (url: string): boolean => url.startsWith("data:") || url.startsWith("blob:") || (typeof Image === "undefined" ? !noneCame : landed.has(url));

/** Draws markup as a page does before any of its pictures has come: the title that stands before the script (app/early.ts). */
export function asIfNoneCame<T>(draw: () => T): T {
  noneCame = true;
  try {
    return draw();
  } finally {
    noneCame = false;
  }
}

/** Says a picture has landed. */
export function hasLanded(url: string): void {
  landed.add(url);
}

/** The page asks for a picture that is no `<img>` of its markup: waited for until the call this returns is made. */
export function askFor(url: string): () => void {
  if (hasCome(url)) return () => {};
  asked.set(url, (asked.get(url) ?? 0) + 1);
  let open = true;
  return () => {
    if (!open) return;
    open = false;
    const left = (asked.get(url) ?? 1) - 1;
    if (left > 0) asked.set(url, left);
    else asked.delete(url);
  };
}

/** The images a page drew whose pictures were still on their way when it did. */
const drawn = new Set<HTMLImageElement>();

/** Says an image was drawn before its picture came (art/use-coming.ts). */
export function drawnEarly(img: HTMLImageElement): void {
  for (const i of drawn) if (i.complete) drawn.delete(i);
  drawn.add(img);
}

/** Stops the pictures of pages that are gone, which the browser goes on fetching: what the player waits for has the line. */
export function letGo(): void {
  for (const i of drawn) {
    if (i.isConnected) continue;
    if (!i.complete) i.removeAttribute("src");
    drawn.delete(i);
  }
}

/** The pictures the page waits for now: those asked for above, and every image of its markup still on its way. */
export function awaited(): readonly string[] {
  const images = typeof document === "undefined" ? [] : Array.from(document.images).filter((i) => !i.complete && i.src !== "");
  return [...asked.keys(), ...images.map((i) => i.src)];
}

/** How often a wait for a quiet page looks, and how often in a row it must find nothing on its way. */
export const LOOK_MS = 100;
export const QUIET_LOOKS = 2;

/** Resolves once the page has waited for no picture for `QUIET_LOOKS` looks in a row. */
export function quiet(waits: () => readonly string[] = awaited): Promise<void> {
  return new Promise((resolve) => {
    let calm = 0;
    const look = () => {
      calm = waits().length === 0 ? calm + 1 : 0;
      if (calm >= QUIET_LOOKS) resolve();
      else setTimeout(look, LOOK_MS);
    };
    look();
  });
}

/** Forgets what has landed and what is asked for, for tests. */
export function forgetComing(): void {
  landed.clear();
  asked.clear();
}
