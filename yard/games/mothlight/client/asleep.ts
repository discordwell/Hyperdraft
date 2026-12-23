// A night at a cove: the dark draws in around the lantern, which goes last. It is over the page rested on (and that page
// is left under it) or, for the warm bed, over the page until morning.

/** The cove's lantern in its picture, and that picture's size: road/skin/pictures/stands.ts draws it there. */
const LAMP = { x: 806, y: 430, w: 1728, h: 898 };
/** How far the light reaches: over all of a page, around the lantern alone, and no more. */
const FAR = "2600px", NEAR = "190px", OUT = "0px";

/** Where the lantern is on `page`, in its own px: the picture covers it from the left, and is cut above and below alike. */
function lampOn(page: HTMLElement): string {
  const w = page.offsetWidth, h = page.offsetHeight, picture = page.querySelector<HTMLElement>(".road-picture");
  if (picture === null || w === 0) return "50% 50%";
  const a = page.getBoundingClientRect(), r = picture.getBoundingClientRect(), k = a.width / w, k2 = Math.max(r.width / LAMP.w, r.height / LAMP.h);
  return `${(r.left - a.left + LAMP.x * k2) / k}px ${(r.top - a.top + r.height / 2 + (LAMP.y - LAMP.h / 2) * k2) / (h === 0 ? 1 : k)}px`;
}

/** The dark comes over `page` in `ms`, and, `till` it is morning, goes again in as long. */
export function nightOver(page: HTMLElement, ms: number, till: "left" | "morning"): Animation {
  const dark = document.createElement("div");
  dark.className = "asleep";
  dark.setAttribute("aria-hidden", "true");
  dark.style.setProperty("--lamp", lampOn(page));
  page.append(dark);
  const falls = [{ "--open": FAR, easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" }, { "--open": NEAR, offset: 0.62, easing: "ease-in" }, { "--open": OUT }];
  const way = till === "left" ? dark.animate(falls, { duration: ms, fill: "both" })
    : dark.animate([{ ...falls[0], offset: 0 }, { ...falls[1], offset: 0.33 }, { "--open": OUT, offset: 0.52, easing: "ease-out" }, { "--open": NEAR, offset: 0.66, easing: "ease-in" }, { "--open": FAR, offset: 1 }], { duration: ms * 2, fill: "both" });
  if (till === "morning") void way.finished.then(() => dark.remove(), () => dark.remove());
  return way;
}
