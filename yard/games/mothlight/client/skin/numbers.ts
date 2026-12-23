// The numbers of a fight, over whom they happen to: how much health a blow takes, what a shield takes of it, what
// Bleeding takes, what one that burns down loses by itself, what comes back. A number is as large as what it says, is
// there within a tenth of a second of the blow, and stands until it is read; the next one stands beside it, never on
// it. They keep the page's own time, so the last blow of a turn is read as long as the first.

import { glyphs } from "../glyphs.tsx";

export type Kind = "hit" | "held" | "bleeds" | "burns" | "heal" | "guard";
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const LOOKS: Readonly<Record<Kind, { readonly ink: string; readonly glyph: string | null; readonly sign: string; /** Beside the size of a blow's. */ readonly size: number }>> = {
  hit: { ink: "#fff6dc", glyph: null, sign: "−", size: 1 },
  held: { ink: "#a9d4ff", glyph: "guard", sign: "−", size: 0.8 },
  bleeds: { ink: "#9df07c", glyph: "bleeding", sign: "−", size: 0.9 },
  burns: { ink: "#ffbe6a", glyph: "foe-burns", sign: "−", size: 0.9 },
  heal: { ink: "#7cf0c2", glyph: "health", sign: "+", size: 0.8 },
  guard: { ink: "#a9d4ff", glyph: "guard", sign: "+", size: 0.8 },
};
/** The ink round a number, and round one that is Pip's own loss. */
const EDGE = "#04101e", WOUND = "#a11428";
/** How far down a figure its numbers stand: on a foe's body, under what it means to do, and what Bleeding takes at its feet, by its plate, for it leaves its place to strike right after; over Pip's head, for whoever strikes stands before the rest. */
export const DOWN = { foe: 0.4, bleeds: 0.84, pip: 0.02 } as const;

/** How long it slams in, stands and goes, in ms. */
export const STANDS = { in: 100, all: 1100, goes: 180 } as const;

/** How large a number is drawn on a screen of the desk's size: 36 px for a 5, 90 for a 36. */
export const sizeOf = (n: number): number => Math.min(104, Math.max(30, 36 + ((n - 5) * (90 - 36)) / (36 - 5)));

const meet = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Where a number `w` by `h` stands over a figure, `down` it: there, or beside the numbers that stand there already, inside the stage. */
export function placeFor(over: Box, down: number, w: number, h: number, stand: readonly Box[], stage: { readonly w: number; readonly h: number }): Box {
  const put = (across: number, row: number): Box => ({
    x: Math.min(stage.w - w - 4, Math.max(4, over.x + over.w / 2 - w / 2 + across * (w + 6))),
    y: Math.min(stage.h - h - 4, Math.max(4, over.y + over.h * down - h / 2 + row * (h + 2))), w, h,
  });
  const ways = [0, -1, 1, -2].flatMap((row) => [0, 1, -1, 2, -2].map((across) => put(across, row)));
  // Beside is measured in its own width, and one that stands there may be wider: a little further each time.
  const near = [1.25, 1.5, 1.75].flatMap((k) => [put(k, 0), put(-k, 0)]);
  return [ways[0]!, ways[1]!, ways[2]!, ...near, ...ways.slice(3)].find((b) => !stand.some((s) => meet(b, s))) ?? ways[0]!;
}

export type Numbers = ReturnType<typeof makeNumbers>;

/** Draws them into `host`, a box over the stage. `now`: the page's clock. */
export function makeNumbers(host: HTMLElement, now: () => number) {
  let live: { readonly box: Box; readonly until: number; readonly el: HTMLElement }[] = [];
  return {
    /** `k`: the screen beside the desk's; `pace`: the speed asked for; `after`: how much later it lands. */
    say(kind: Kind, n: number, own: boolean, over: Box, stage: { readonly w: number; readonly h: number }, k: number, pace: number, after = 0) {
      if (n <= 0) return;
      const look = LOOKS[kind], size = sizeOf(n) * look.size * k, says = `${look.sign}${n}`, drop = look.glyph === null ? 0 : size * 0.86;
      const t = now();
      live = live.filter((x) => x.until > t);
      const box = placeFor(over, own ? DOWN.pip : kind === "bleeds" ? DOWN.bleeds : DOWN.foe, size * 0.6 * says.length + drop, size, live.map((x) => x.box), stage);
      // At a faster speed it stands less long, and still long enough to be read.
      const all = STANDS.all * Math.max(0.6, pace), el = document.createElement("div");
      el.dataset["says"] = kind;
      Object.assign(el.style, {
        position: "absolute", left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap",
        fontSize: `${size}px`, lineHeight: "1", fontWeight: "700", letterSpacing: "0.02em", color: look.ink, webkitTextStroke: `${size * 0.2}px ${kind === "hit" && own ? WOUND : EDGE}`, paintOrder: "stroke fill", willChange: "transform",
      });
      el.className = "display";
      if (look.glyph !== null) el.innerHTML = `<svg viewBox="0 0 24 24" width="${drop}" height="${drop}" style="overflow:visible;stroke:${EDGE};stroke-width:3.4;paint-order:stroke;flex:none">${glyphs[look.glyph]!.svg}</svg>`;
      el.append(says);
      host.append(el);
      const it = { box, until: t + after + all, el };
      live.push(it);
      const slam = STANDS.in / all;
      const going = el.animate([
        { transform: "scale(1.9)", opacity: 0.3, easing: "cubic-bezier(.5,0,.9,.4)" },
        { opacity: 1, offset: slam * 0.4 },
        { transform: "scale(0.9)", opacity: 1, offset: slam },
        { transform: "scale(1)", opacity: 1, offset: slam * 1.8 },
        { transform: "scale(1)", opacity: 1, offset: 1 - STANDS.goes / all, easing: "ease-in" },
        { transform: `translateY(${-size * 0.35}px)`, opacity: 0 },
      ], { duration: all, delay: after, fill: "both" });
      const done = () => { el.remove(); live = live.filter((x) => x !== it); };
      going.onfinish = done;
      going.oncancel = done;
    },
    clear() { for (const x of live) x.el.remove(); live = []; },
  };
}
