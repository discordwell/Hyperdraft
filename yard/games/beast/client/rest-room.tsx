// The Rest room (2026-12-23): a warm bay for each thing it offers, let into the wall of the floor's corridor under the
// room's sign: the bunk he sleeps in, and the table where cards are made better. A bay is the whole button that takes it;
// its tag says what comes of it. As he lies down what it heals goes up to his health in the bar, and the lights go out.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Alive, dims, mote, type Patch } from "./alive.tsx";
import { StripEnd } from "./black-bar.tsx";
import { RESTED_CHIP, healedWords } from "./fight.tsx";
import { sign, worn } from "./low-security.tsx";
import { TAP, lineH, wrap } from "./phone/rect.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import type { Brush, Pen } from "./skin/brush.ts";
import { DEEP_CELLS } from "./skin/brush.ts";
import { Painted } from "./skin/painted.tsx";
import { trophies } from "./skin/site.tsx";
import type { ROOM_THINGS } from "./skin/trophies.ts";
import { ease, swell } from "./skin/foe-pose.ts";
import { healthIn, useStop } from "./stop-moves.ts";
import { STOPS } from "./stops.ts";
import type { Offer } from "./views.tsx";
import { REST_HEAL, offerWords } from "./views.tsx";
import { GLASS, MAIN_FACE } from "./keys.ts";

const { deep, steel } = DEEP_CELLS;

type Plan = { /** The measure everything thin is drawn in: 1 on a desk's full wall. */ readonly u: number; readonly post: number; readonly box: number; readonly foot: number; readonly sign: Rect; /** Where the bays begin, from the top. */ readonly top: number; readonly bays: readonly Rect[] };

function plan(w: number, h: number, n: number): Plan {
  const small = h < 380;
  const u = small ? 0.5 : Math.max(0.6, Math.min(1, h / 800));
  const post = Math.round(small ? 7 : 16 * u), between = Math.round(small ? 6 : 44 * u);
  const signH = Math.round(small ? 25 : 74 * u), box = Math.round(small ? 9 : 34 * u), foot = Math.round(small ? 7 : 34 * u);
  const top = signH + Math.round(small ? 2 : 10 * u) + box;
  const high = h - top - foot;
  const each = Math.floor(Math.min((w - (n - 1) * between - 2 * n * post) / n, high * (small ? 1.6 : 1.05)));
  const wide = n * (each + 2 * post) + (n - 1) * between;
  const left = Math.max(0, (w - wide) / 2);
  const signW = Math.round(signH * 4);
  return { u, post, box, foot, sign: { x: Math.round((w - signW) / 2), y: 0, w: signW, h: signH }, top, bays: Array.from({ length: n }, (_, i) => ({ x: Math.round(left + i * (each + 2 * post + between) + post), y: top, w: each, h: high })) };
}

/** The bays' places in a room `w` by `h`, from its top left corner. */
export const restBays = (w: number, h: number, n: number): readonly Rect[] => plan(w, h, n).bays;

/** The tag at a bay's foot: the room round its words, its line's type and its bar's height. */
const TAG = { desk: { pad: 10, line: 18, bar: 46 }, phone: { pad: 4, line: 12, bar: TAP } } as const;
type Form = keyof typeof TAG;
const tagH = (form: Form): number => TAG[form].bar + lineH(TAG[form].line) + 3 * TAG[form].pad;
/** A bay's bar's type: the largest its words stand in on one line, beside their mark. */
const barPx = (words: string, w: number, form: Form): number => (form === "desk" ? [22, 20, 18, 16, 15] : [16, 15, 14, 13]).find((px) => { const at = wrap(words, px, w - 2 * TAG[form].pad - 24 - 1.6 * px, "display"); return at.fits && at.lines === 1; }) ?? 12;

/** What stands in each bay (skin/trophies.ts `ROOM_THINGS`), and its light. */
const THINGS: Readonly<Record<Offer["what"], { readonly thing: keyof typeof ROOM_THINGS | null; readonly lamp: string }>> = {
  rest: { thing: "room/bunk", lamp: "#ffb35c" },
  study: { thing: "room/table", lamp: "#ffd890" },
  fence: { thing: null, lamp: "#ffd890" },
};
/** Where the mug stands on the table (skin/trophies.ts `room/table`), in shares of its picture's side. */
const MUG = { x: 0.13, up: 0.52 } as const;

/** What lives in a bay `w` by `h`, over its thing, whose picture's side is `side`: its lamp, each in its own time, the dust under it, and what he drinks still hot. */
function aliveIn(of: Offer["what"], w: number, h: number, side: number): readonly Patch[] {
  const seed = of === "rest" ? 41 : 58, { lamp } = THINGS[of], u = w / 640;
  const patches: Patch[] = [
    dims("room", { inset: 0, background: "radial-gradient(75% 80% at 50% 12%, #02060cb0, #02060c70)" }, seed, of === "rest", 0.6),
    dims("lamp", { left: w * 0.24, top: 0, width: w * 0.52, height: h * 0.36, background: "radial-gradient(closest-side at 50% 30%, #0b1c29f0, #0b1c2900)" }, seed, of === "rest", 0.8),
  ];
  for (let i = 0; i < 6; i++) patches.push(mote(`mote ${i}`, seed + i, w * (0.3 + 0.07 * i), h * (0.3 + 0.12 * (i % 3)), h * 0.18, Math.max(2, 5 * u), `${lamp}b0`));
  if (of !== "study") return patches;
  const mug = { x: (w - side) / 2 + side * MUG.x, y: h * (1 - STANDS) - side * MUG.up };
  for (let i = 0; i < 3; i++) {
    const wide = side * 0.05;
    patches.push({
      key: `steam ${i}`,
      style: { left: mug.x - wide / 2, top: mug.y - wide, width: wide, height: wide * 1.5, background: "radial-gradient(closest-side, #e8f6ff90, #e8f6ff00)" },
      at: (t) => { const at = (t / 3.6 + i / 3) % 1; return { seen: Math.sin(Math.PI * at) * 0.6, x: side * 0.014 * Math.sin(at * 6 + i * 2 + t * 0.4), y: -side * 0.13 * at }; },
    });
  }
  return patches;
}

/** How much of a bay's width its thing takes, and how far over the tag it stands. */
const WIDE = 0.86, STANDS = 0.07;

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, whiteSpace: "normal", color: "inherit", display: "flex", flexDirection: "column", alignItems: "stretch" };

function Thing(props: { readonly of: Offer["what"]; readonly side: number }) {
  const { of, side } = props;
  const still = useStill(trophies, THINGS[of].thing);
  if (still === "waiting") return null;
  if (still === "none") return <span style={{ color: PALETTE.paper, marginBottom: side * 0.2 }}><Glyph name={offerWords(of, 0).glyph} size={side * 0.5} /></span>;
  return <img alt="" draggable={false} src={still.url} style={{ display: "block", width: side, height: side }} />;
}

/**
 * How many cards Ruth makes better: the mark such a card has on her page, and the number. As asked, 2026-12-23: on a page
 * stands an icon and its number, and its sentence is behind the pointer; "Pick three cards of your deck, one at a time." stood here.
 */
const Betters = (props: { readonly n: number; readonly size: number }) => <><StripEnd h={props.size} /><span data-betters={props.n}>{props.n}</span></>;

function Bay(props: { readonly offer: Offer; readonly at: Rect; readonly heal: number; readonly study: number; readonly line: ReactNode; readonly form: Form; readonly up: boolean }) {
  const { offer, at, form, up } = props;
  const w = offerWords(offer.what, props.heal, props.study);
  const tip = useTip(w.tip);
  const tag = TAG[form];
  const px = barPx(w.n === null ? w.label : `${w.label} +${w.n}`, at.w, form);
  const over = at.h - tagH(form), side = Math.floor(Math.min(at.w * WIDE, over * (1 - 2 * STANDS)));
  // The bunk's bar is no button till the bunk is taken up: then it is the one that sleeps.
  const goods = offer.what === "rest";
  const bar: CSSProperties = { height: tag.bar, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: px * 0.5, fontSize: px, whiteSpace: "nowrap" };
  const does = (
    <>
      <Glyph name={w.glyph} size={Math.round(px * 1.3)} />
      <span className="display">{w.label}</span>
      {w.n !== null && (
        <span className="display">
          +<span data-value-of={REST_HEAL}>{w.n}</span>
        </span>
      )}
    </>
  );
  return (
    <>
      <ActionButton goods={goods} actionKey={offer.k} tip={tip} control={`choose-${offer.what}`} {...(goods ? { label: `${w.label} +${w.n}` } : {})} style={{ ...BARE, position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, ...(up ? { outline: `3px solid ${PALETTE.pink}` } : {}) }}>
        <span aria-hidden="true" style={{ height: over, flex: "none", boxSizing: "border-box", paddingBottom: over * STANDS, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", position: "relative" }}>
          <span data-stands={offer.what} style={{ display: "flex", transformOrigin: "50% 100%" }}>
            <Thing of={offer.what} side={side} />
          </span>
          <Alive patches={aliveIn(offer.what, at.w, over, side)} />
        </span>
        <span style={{ flex: "none", height: tagH(form), boxSizing: "border-box", padding: tag.pad, display: "flex", flexDirection: "column", gap: tag.pad, background: GLASS, color: PALETTE.paper }}>
          <span style={{ height: lineH(tag.line), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: tag.line, lineHeight: `${lineH(tag.line)}px`, whiteSpace: "nowrap" }}>{props.line}</span>
          <span style={{ ...bar, ...(goods ? { border: "var(--stroke) solid currentColor" } : MAIN_FACE), ...(up ? { visibility: "hidden" } : {}) }}>{!up && does}</span>
        </span>
      </ActionButton>
      {goods && up && (
        <ActionButton pays actionKey={offer.k} tip={tip} control="sleep" style={{ ...bar, ...MAIN_FACE, position: "absolute", left: at.x + tag.pad, top: at.y + at.h - tag.pad - tag.bar, width: at.w - 2 * tag.pad, minHeight: 0, minWidth: 0, padding: 0 }}>
          {does}
        </ActionButton>
      )}
    </>
  );
}

/** The room `w` by `h`; `radius`: its window's, which the dark fills; `sleeps`: what the sleep now told heals him, null off one. */
export function RestRoom(props: { readonly things: readonly Offer[]; readonly sleeps: number | null; readonly hp: number; readonly most: number; readonly heal: number; readonly study: number; readonly w: number; readonly h: number; readonly form: Form; readonly radius?: number; /** The newest observation. */ readonly now: unknown }) {
  const { things, w, h, form, sleeps } = props;
  // A press on the bunk takes it up, and SLEEP alone sleeps, for that ends the stop (2026-12-23; 2026-12-24). Ruth's page has a way back.
  const taken = useTaken(props.now);
  const store = useStore();
  const dark = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  useStop(dark, sleeps === null ? null : "sleeps", (el, hands) => {
    const { lies, lands, darkens, dark: falls } = STOPS.sleeps, heals = chip.current;
    const bunk = document.querySelector<HTMLElement>('[data-region="choice"] [data-stands="rest"]'), health = healthIn();
    for (const x of [el, bunk, health, heals]) if (x !== null) hands.takes(x);
    const from = bunk === null ? null : hands.at(bunk), stands = heals === null ? null : hands.at(heals), by = health === null ? from : hands.at(health);
    const out = heals === null ? lies : darkens;
    return (t) => {
      // The bunk gives under him, and comes up again.
      if (bunk !== null) bunk.style.transform = `scale(${1 + 0.03 * Math.sin(Math.PI * ease(t, 0, 2 * lies))}, ${1 - 0.09 * Math.sin(Math.PI * ease(t, 0, 2 * lies))})`;
      el.style.opacity = String(0.94 * ease(t, out, out + falls));
      if (health !== null && heals !== null) health.style.transform = `scale(${1 + 0.14 * swell(t, lands, lands + 60, lands + 200)})`;
      if (heals === null || from === null || stands === null || by === null) return;
      const u = ease(t, lies, lands), to = { x: Math.max(by.x, stands.w / 2 + 8), y: Math.max(by.y + by.h / 2, 0) + stands.h / 2 + 8 };
      heals.style.visibility = t >= lies ? "visible" : "hidden";
      heals.style.transform = `translate(${from.x + (to.x - from.x) * u - stands.x}px, ${from.y + (to.y - from.y) * u - stands.y}px) scale(${0.7 + 0.3 * u})`;
    };
  });
  const p = plan(w, h, things.length);
  const size = TAG[form].line;
  return (
    <>
      <div data-region="choice" role="group" aria-label="Rest" style={{ position: "relative", flex: "none", width: w, height: h }}>
        <Painted w={w} h={h} of={`rest ${form} ${things.map((t) => t.what).join()}`} draw={(b, pen) => wall(b, pen, p, h, things.map((t) => THINGS[t.what].lamp), tagH(form))} />
        {things.map((t, i) => (
          <span key={t.what} {...(t.what === "rest" ? taken.on(t.what) : {})} style={{ display: "contents" }}>
            <Bay offer={t} up={taken.up === t.what} at={p.bays[i]!} heal={props.heal} study={props.study} form={form} line={t.what === "rest" ? <><Glyph name="health" size={size} /><span>{props.hp} → {props.hp + props.heal}/{props.most}</span></> : t.what === "study" ? <Betters n={props.study} size={size} /> : offerWords(t.what, 0).tip.line} />
          </span>
        ))}
      </div>
      {/* The dark, over the whole room: while he sleeps a press anywhere on it goes on. */}
      <div ref={dark} data-dark="" aria-hidden="true" onClick={() => store.skip()} style={{ position: "absolute", inset: 0, borderRadius: props.radius ?? 0, background: "#01040a", opacity: 0, pointerEvents: sleeps === null ? "none" : "auto" }} />
      {sleeps !== null && sleeps > 0 && (
        <span ref={chip} data-heals={String(sleeps)} role="img" aria-label={healedWords("rest").chip(sleeps)} className="display" style={{ ...RESTED_CHIP, position: "absolute", left: 0, top: 0, gap: 6, fontSize: form === "phone" ? 20 : 30, lineHeight: 1.2, whiteSpace: "nowrap", visibility: "hidden", pointerEvents: "none" }}>
          <Glyph name="health" size={form === "phone" ? 20 : 30} />
          <span>+{sleeps}</span>
        </span>
      )}
    </>
  );
}

// ---- the paint ----------------------------------------------------------------------------------------------------------------

function wall(b: Brush, pen: Pen, p: Plan, h: number, lamps: readonly string[], tag: number): void {
  for (const [i, r] of p.bays.entries()) bay(b, pen, p, r, h - p.foot * 0.55, lamps[i]!, tag);
  sign(b, p.sign, p.top - p.box, "REST");
}

/** One bay: its steel front as the lockers' is, and inside it a small room with a floor, lit warm. */
function bay(b: Brush, pen: Pen, p: Plan, r: Rect, floor: number, lamp: string, tag: number): void {
  const { u, post, box } = p;
  const x = r.x - post, y = r.y - box, w = r.w + 2 * post;
  b.rect(x - 2 * u, y - 2 * u, w + 4 * u, floor - y + 2 * u, "#030b15");
  const inside = new Path2D();
  inside.rect(r.x, r.y, r.w, r.h);
  const over = r.h - tag, side = Math.min(r.w * 0.1, 64 * u), ground = r.y + over * 0.74, foot = r.y + over;
  const back: Rect = { x: r.x + side, y: r.y + side * 0.5, w: r.w - 2 * side, h: ground - r.y - side * 0.5 };
  b.within(inside, () => {
    // The back wall in plates, the two sides going in, and the floor.
    b.rect(r.x, r.y, r.w, r.h, "#0a1b2a");
    b.rect(back.x, back.y, back.w, back.h, b.shade(back.y, ground, "#22485c", "#2b5468", "#1a3a4d"));
    for (let k = 1; k < 4; k++) {
      const at = back.x + (back.w * k) / 4;
      b.rect(at, back.y, 2 * u, back.h, "#0a1c2a");
      b.rect(at + 2 * u, back.y, 1.4 * u, back.h, "#8fc7d824");
    }
    b.rect(back.x, back.y + back.h * 0.62, back.w, 2 * u, "#0a1c2a");
    b.rect(back.x, back.y + back.h * 0.62 + 2 * u, back.w, 1.4 * u, "#8fc7d824");
    b.shape(b.across(r.x, back.x, "#06121d", "#1a3b4e"), [r.x, r.y], [back.x, back.y], [back.x, ground], [r.x, foot]);
    b.shape(b.across(back.x + back.w, r.x + r.w, "#1a3b4e", "#06121d"), [r.x + r.w, r.y], [back.x + back.w, back.y], [back.x + back.w, ground], [r.x + r.w, foot]);
    b.shape("#0b1f2d", [r.x, r.y], [back.x, back.y], [back.x + back.w, back.y], [r.x + r.w, r.y]);
    b.shape(b.shade(ground, foot, "#1c3c4c", "#2c5564"), [back.x, ground], [back.x + back.w, ground], [r.x + r.w, foot], [r.x, foot]);
    b.rect(back.x, ground - 7 * u, back.w, 7 * u, "#0d2433");
    // The lamp over it, and what it lights: the wall behind, the floor before.
    const middle = r.x + r.w / 2;
    b.glow(middle, back.y + back.h * 0.34, r.w * 0.56, over * 0.62, `${lamp}78`);
    b.glow(middle, foot - over * 0.1, r.w * 0.5, over * 0.2, `${lamp}4a`);
    b.stroke(deep, 4 * u, [middle, r.y], [middle, r.y + 20 * u]);
    b.shape("#0b1c29", [middle - 9 * u, r.y + 18 * u], [middle + 9 * u, r.y + 18 * u], [middle + 38 * u, r.y + 42 * u], [middle - 38 * u, r.y + 42 * u]);
    b.shape("#3a6d83", [middle - 9 * u, r.y + 18 * u], [middle - 2 * u, r.y + 18 * u], [middle - 14 * u, r.y + 40 * u], [middle - 35 * u, r.y + 40 * u]);
    b.oval(middle, r.y + 42 * u, 36 * u, 5 * u, "#fff3cf");
    b.glow(middle, r.y + 44 * u, 120 * u, 60 * u, `${lamp}cc`);
    // What stands here throws its shadow on the floor.
    pen.save();
    pen.translate(middle, foot - over * STANDS * 1.25);
    pen.scale(r.w * 0.44, over * 0.085);
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#02060ce6"); g.addColorStop(0.7, "#02060c9c"); g.addColorStop(1, "#02060c00");
    pen.fillStyle = g; pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  });
  for (const px of [x, r.x + r.w]) {
    b.rect(px, y, post, floor - y, b.across(px, px + post, "#0b1f2e", "#4b8299", steel, "#081622"));
    b.rect(px + post * 0.24, y, 1.5 * u, floor - y, "#c6f4ff44");
  }
  b.rect(x, r.y + r.h, w, floor - r.y - r.h, b.shade(r.y + r.h, floor, "#3a6d83", "#123044", "#050f1a"));
  b.rect(x, r.y + r.h, w, 2 * u, "#bdeeff55");
  b.rect(x, y, w, box, b.shade(y, y + box, "#5b93a9", steel, "#0e2a3b", "#050f1a"));
  b.rect(x, y, w, 2 * u, "#d4f8ff66");
  b.rect(r.x, r.y - 4 * u, r.w, 4 * u, "#02070e");
  for (const px of [x + post, x + w - post]) b.oval(px, y + box * 0.42, 3 * u, 3 * u, "#a9d3e0");
  worn(b, { x, y: r.y + r.h, w, h: floor - r.y - r.h }, u, x);
  worn(b, { x, y, w, h: box }, u, x + 7);
}
