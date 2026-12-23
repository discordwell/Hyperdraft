// A night at a cove: Pip is in the bed, and the dark draws in around him and his lantern, which goes last. It is over the
// page rested on (and that page is left under it) or, for the warm bed, over the page until morning.

/** Between Pip's face and his lantern as he sleeps in the cove's picture, that picture's size, and where he sits in it by day: road/skin/pictures/stands.ts draws them there. */
const LAMP = { x: 304, y: 508, w: 1728, h: 898 }, DAY = { x: 806, y: 545 };
/** How far the light reaches: over all of a page, around the lantern alone, and no more. */
const DARKEST = 0.52, FAR = "2600px", NEAR = "190px", OUT = "0px";

/** Lays the dark over the picture of `page`, which on a phone goes out past the page to the window's edges: the picture covers its place from the left, and is cut above and below alike. Gives what moves the light to where Pip sits by day. */
function layOver(dark: HTMLElement, page: HTMLElement): () => void {
  const w = page.offsetWidth, picture = page.querySelector<HTMLElement>(".road-picture");
  if (picture === null || w === 0) { dark.style.setProperty("--lamp", "50% 50%"); return () => {}; }
  const a = page.getBoundingClientRect(), r = picture.getBoundingClientRect(), k = a.width / w, k2 = Math.max(r.width / LAMP.w, r.height / LAMP.h);
  const px = (n: number): string => `${n / k}px`;
  const at = (p: { readonly x: number; readonly y: number }): string => `${px(p.x * k2)} ${px(r.height / 2 + (p.y - LAMP.h / 2) * k2)}`;
  Object.assign(dark.style, { inset: "auto", left: px(r.left - a.left), top: px(r.top - a.top), width: px(r.width), height: px(r.height) });
  dark.style.setProperty("--lamp", at(LAMP));
  return () => dark.style.setProperty("--lamp", at(DAY));
}

/** The dark comes over `page` in `ms`, and, `till` it is morning, goes again in as long. */
export function nightOver(page: HTMLElement, ms: number, till: "left" | "morning"): Animation {
  const dark = document.createElement("div");
  dark.className = "asleep";
  dark.setAttribute("aria-hidden", "true");
  const wakes = layOver(dark, page);
  page.append(dark);
  page.dataset["asleep"] = "";
  const falls = [{ "--open": FAR, easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" }, { "--open": NEAR, offset: 0.62, easing: "ease-in" }, { "--open": OUT }];
  const way = till === "left" ? dark.animate(falls, { duration: ms, fill: "both" })
    : dark.animate([{ ...falls[0], offset: 0 }, { ...falls[1], offset: 0.33 }, { "--open": OUT, offset: DARKEST, easing: "ease-out" }, { "--open": NEAR, offset: 0.66, easing: "ease-in" }, { "--open": FAR, offset: 1 }], { duration: ms * 2, fill: "both" });
  // He is up before it is light, while nothing can be seen.
  if (till === "morning") void dark.animate([], { duration: ms * 2 * DARKEST }).finished.then(() => { delete page.dataset["asleep"]; wakes(); }, () => { delete page.dataset["asleep"]; });
  if (till === "morning") void way.finished.then(() => dark.remove(), () => dark.remove());
  return way;
}
