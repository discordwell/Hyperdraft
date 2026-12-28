// Where a run ends (briefs/frame.md, 2026-12-23: "Her own come down the way to where she fell and stay by her: they are what
// the deck was"). Lost: she lies at the end of the way she took, who beat her hangs beside her, and the whole gang of her
// deck comes down that way, one after another, and stays round her (`Fell`, drawn on the slope by slope.tsx). Won: they come
// home to her in the same way (ended.tsx). Nothing waits for any of it, and with no motion all are there at once. A press on
// her or on any of them opens THE GANG (gang.tsx).

import type { CSSProperties, ReactNode } from "react";
import type { Point, Rect, Size } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { FoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { asItIs } from "./cards.tsx";
import { DRAWERS } from "./drawers.ts";
import { HOVER } from "./hover.ts";
import { called } from "./meant.ts";
import type { PgObs } from "./shape.tsx";
import { ART, THING } from "./shape.tsx";

/** Who a run was lost to (`PgObs.beatBy`), and its name. */
export type Beater = { readonly foe: string; readonly name: string };
/** One of her followers. */
export type Own = { readonly card: string; readonly tier: number; readonly name: string };

/** Her gang as a run ended with it: every follower of her deck, each as often as she had it. */
export const gangOfHers = (o: Pick<PgObs, "run">): readonly Own[] => o.run.deck.flatMap((c) => (cardOf(game, c.card)?.kind === "follower" ? [{ card: c.card as string, tier: c.tier, name: called(c) }] : []));

type Form = "desk" | "phone";
/** How large one of hers is drawn and the room it keeps, how large she is, and how large who beat her is and how far off it hangs. */
const SIZE = {
  desk: { one: { w: 72, h: 54 }, room: { w: 72, h: 56 }, her: 216, beater: 250, off: 330 },
  phone: { one: { w: 44, h: 34 }, room: { w: 45, h: 36 }, her: 126, beater: 132, off: 186 },
} as const;
/** The nearest of them to her, from her middle. */
const NEAR = { desk: { x: 100, y: 74 }, phone: { x: 60, y: 46 } } as const;
/** How long one swims: so much, and so much more for each leg of the way, to `most`; and when the last sets out after the first. */
const SWIM = { least: 800, leg: 120, most: 2200 } as const;
const LAST_AFTER = 1500;
const APART = 160;

const inside = (r: Rect, p: Point): boolean => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

/** Places for `n` round `at`, the nearest first and more of them under her than over her, as seeds lie in a head and not in rings; only such as are `free`. */
export function placesRound(n: number, at: Point, form: Form, free: (p: Point) => boolean): readonly Point[] {
  const { room } = SIZE[form], near = NEAR[form];
  const out: Point[] = [];
  for (let i = 1; out.length < n && i < 400; i++) {
    const r = Math.sqrt(i / Math.PI), t = i * 2.39996 + 0.9;
    const x = r * room.w * Math.cos(t), y = r * room.h * Math.sin(t) + near.y * 0.2;
    const p = { x: Math.round(at.x + x), y: Math.round(at.y + y) };
    if ((x / near.x) ** 2 + (y / near.y) ** 2 > 1 && free(p)) out.push(p);
  }
  return out;
}

const DRESS = `
@keyframes hers-join { from, 62% { translate: var(--dx) var(--dy); } }
@keyframes hers-hang { from { translate: -2px 3px; rotate: -2deg; } to { translate: 3px -4px; rotate: 2deg; } }
@keyframes hers-sway { from { translate: 0 2px; rotate: -1.6deg; } to { translate: 0 -3px; rotate: 1.8deg; } }
@keyframes hers-loom { from { opacity: 0; scale: .7; translate: 60px 0; } }
@keyframes hers-float { from { translate: 5px 3px; rotate: -1.4deg; } to { translate: -7px -4px; rotate: 1.4deg; } }
[data-gang-of-hers="alive"] [data-by="way"] { animation: hers-way var(--swim) var(--late) linear backwards; }
[data-gang-of-hers="alive"] [data-by="join"] { animation: hers-join var(--swim) var(--late) cubic-bezier(.3,0,.3,1) backwards; }
[data-gang-of-hers="alive"] [data-by="turn"] { animation: hers-turn var(--swim) var(--late) step-end backwards; }
[data-gang-of-hers="alive"] [data-by="hang"] { animation: hers-hang 3400ms var(--beat) ease-in-out infinite alternate; }
[data-gang-of-hers] [data-by="join"], [data-region="ending"] [data-control="gang"] > * { transition: scale 160ms; }
:is([data-gang-of-hers]${HOVER}, [data-control="gang"]:is(${HOVER}, :focus-visible) ~ [data-gang-of-hers]) [data-by="join"], [data-region="ending"] [data-control="gang"]:is(${HOVER}, :focus-visible) > * { scale: 1.12; }
[data-region="ending"] [data-control="gang"]:hover:not(:focus-visible) { outline: none; }
[data-fell="alive"] [data-by="sway"] { animation: hers-sway 5200ms ease-in-out infinite alternate; }
[data-fell="alive"] [data-region="beat-by"] { animation: hers-loom 700ms var(--comes) cubic-bezier(.16,.8,.3,1) backwards; }
[data-fell="alive"] [data-region="beat-by"] > * { animation: hers-float 4200ms ease-in-out infinite alternate; }
`;

/** The way down `road` as moves of what stands at its end, slower and slower; and which side one swims to on each leg, right 1. */
function swum(road: readonly Point[]): string {
  const end = road.at(-1)!;
  const legs = road.slice(1).map((p, i) => Math.hypot(p.x - road[i]!.x, p.y - road[i]!.y));
  const long = legs.reduce((a, b) => a + b, 0) || 1;
  let gone = 0;
  const when = road.map((_, i) => {
    gone += i === 0 ? 0 : legs[i - 1]!;
    return Math.round(1000 * (1 - (1 - Math.min(1, gone / long)) ** 0.66)) / 10;
  });
  let side = 1;
  const way = road.map((p, i) => `${when[i]}% { translate: ${p.x - end.x}px ${p.y - end.y}px; }`);
  const turn = road.slice(0, -1).map((p, i) => {
    const dx = road[i + 1]!.x - p.x;
    if (Math.abs(dx) > 12) side = Math.sign(dx);
    return `${when[i]}% { scale: ${side} 1; }`;
  });
  return `@keyframes hers-way { ${way.join(" ")} }\n@keyframes hers-turn { ${turn.join(" ")} }`;
}

function One(props: Own & { readonly at: Point; readonly end: Point; readonly face: 1 | -1; readonly one: Size; readonly i: number; readonly late: number; readonly swim: number }) {
  const { at, end, i } = props;
  const k = 0.88 + ((i * 53) % 25) / 100;
  const w = Math.round(props.one.w * k), h = Math.round(props.one.h * k);
  const tip = useTip({ title: props.name, line: "" }, { page: THING.card(props.card), acts: true, focusable: false });
  const vars = { "--late": `${props.late}ms`, "--swim": `${props.swim}ms`, "--dx": `${end.x - at.x}px`, "--dy": `${end.y - at.y}px`, "--beat": `${-610 * i}ms` } as CSSProperties;
  return (
    <span {...asItIs(props)} style={{ position: "absolute", left: at.x - w / 2, top: at.y - h / 2, width: w, height: h, ...vars }}>
      <span data-by="way" {...tip} role="img" aria-label={props.name} style={{ display: "block" }}>
        <span data-by="join" style={{ display: "block" }}>
          <span data-by="turn" style={{ display: "block", scale: `${props.face} 1` }}>
            <span data-by="hang" style={{ position: "relative", display: "block", width: w, height: h }}>
              <Art artKey={ART.crew(props.card)} w={w} h={h} fit="contain" />
              {/* One practised has its + here too (the owner, 2026-12-24: mechanics/fall/say.ts `withPlus`). It is on its body and moves with it: over the box of a long fish it lay on the one behind (a stranger, 2026-12-28). */}
              {props.name.endsWith("+") && <span aria-hidden="true" className="display" style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -72%", fontSize: Math.max(16, Math.round(h * 0.28)), lineHeight: 1, color: "var(--game-glow)", textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink), 0 0 3px var(--ink)" }}>+</span>}
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}

/** She herself, who opens THE GANG for the keys and a screen reader too; it stands before `Gang`, which stirs as she is pointed at. */
export function Her(props: { readonly at: Rect; readonly onOpen: () => void; readonly children?: ReactNode }) {
  const { x, y, w, h } = props.at;
  const tip = useTip({ title: DRAWERS.gang, line: "Who went down with you, and how often each was cast." });
  return (
    <button type="button" {...tip} data-control="gang" aria-label={DRAWERS.gang} onClick={props.onOpen} style={{ position: "absolute", left: x, top: y, width: w, height: h, padding: 0, border: 0, borderRadius: "50%", background: "none", boxShadow: "none" }}>
      {props.children}
    </button>
  );
}

/** Her gang, come down `road` to its end one after another from `from` ms on, each to its place in `places`, turned to `her`. `legs`: how many stops long it is, where it winds between them. */
export function Gang(props: { readonly gang: readonly Own[]; readonly road: readonly Point[]; readonly legs?: number; readonly places: readonly Point[]; readonly her: Point; readonly one: Size; readonly from: number; readonly still: boolean; readonly onOpen: () => void }) {
  const { road, places, her } = props;
  const end = road.at(-1);
  if (end === undefined) return null;
  const swim = Math.min(SWIM.most, SWIM.least + SWIM.leg * (props.legs ?? road.length - 1));
  const apart = Math.min(APART, LAST_AFTER / Math.max(1, places.length));
  return (
    <div data-gang-of-hers={props.still ? "still" : "alive"} role="group" aria-label="Your followers" onClick={props.onOpen} style={{ cursor: "pointer" }}>
      <style>{DRESS + (props.still ? "" : swum(road))}</style>
      {places.map((at, i) => {
        const own = props.gang[i]!;
        return <One key={i} {...own} at={at} end={end} face={at.x > her.x ? -1 : 1} one={props.one} i={i} late={Math.round(props.from + i * apart)} swim={swim} />;
      })}
    </div>
  );
}

function BeatBy(props: Beater & { readonly size: number; readonly at: Point; readonly right: boolean }) {
  const tip = useTip({ title: props.name, line: "It beat you." }, { page: THING.foe(props.foe) });
  // Its picture looks to the left: on her left it is turned round to her.
  return (
    <div {...tip} role="img" aria-label={`${props.name} beat you`} data-region="beat-by" style={{ position: "absolute", left: props.at.x, top: props.at.y, width: 0, height: 0, display: "grid", placeContent: "center" }}>
      <div>
        <div style={props.right ? {} : { scale: "-1 1" }}>
          <FoePicture foe={props.foe} px={props.size} />
        </div>
      </div>
    </div>
  );
}

/** How high up the slope she lies at the most: all of her is seen, at the first stop too. */
export const lowEnough = (form: Form): number => SIZE[form].her * 0.36;

/**
 * She at the end of `road`, who beat her beside her, and her gang, which comes as that road `winds`. `view`: what is seen of the page, in the px of `road`;
 * `keep`: the places on it, from its upper left corner, that are something else's. The road lights from `from` for `lights` ms.
 */
export function Fell(props: { readonly by: Beater | null; readonly gang: readonly Own[]; readonly road: readonly Point[]; readonly winds: readonly Point[]; readonly act: number; readonly view: Rect; readonly keep: readonly Rect[]; readonly form: Form; readonly from: number; readonly lights: number; readonly still: boolean; readonly onOpen: () => void }) {
  const { by, road, view, form } = props;
  const her = props.winds.at(-1);
  if (her === undefined || road.length === 0) return null;
  const { beater, off, one, her: wide } = SIZE[form];
  const was = road.at(-2);
  // It hangs where the way did not come from, if there is room; else on the other side.
  const roomy = (right: boolean): boolean => (right ? view.x + view.w - her.x : her.x - view.x) >= off + beater * 0.45;
  const away = was === undefined || Math.abs(was.x - her.x) < 12 ? her.x < view.x + view.w / 2 : was.x < her.x;
  const right = roomy(away) ? away : !away;
  // Where it has to hang on the side the way came from, it hangs over the way.
  const over = right === away ? 0.16 : 0.66;
  const hangs = { x: her.x + (right ? off : -off), y: Math.max(view.y + beater / 2 + 8, Math.min(view.y + view.h - beater * 0.8, her.y - beater * over)) };
  const its: Rect = { x: hangs.x - beater * 0.5, y: hangs.y - beater * 0.36, w: beater, h: beater * 0.72 };
  const taken = [...(by === null ? [] : [its]), ...props.keep.map((r) => ({ ...r, x: view.x + r.x, y: view.y + r.y }))];
  const free = (p: Point): boolean =>
    p.x > view.x + one.w * 0.6 && p.x < view.x + view.w - one.w * 0.6 && p.y > view.y + one.h * 0.6 && p.y < view.y + view.h - one.h * 0.6 && !taken.some((r) => inside({ x: r.x - one.w / 2, y: r.y - one.h / 2, w: r.w + one.w, h: r.h + one.h }, p));
  const first = road[0]!;
  return (
    <div data-fell={props.still ? "" : "alive"} style={{ position: "absolute", left: 0, top: 0, zIndex: 3, ["--comes" as string]: `${props.from + props.lights - 60}ms` }}>
      <Her at={{ x: her.x - wide / 2, y: her.y - wide / 2, w: wide, h: wide }} onOpen={props.onOpen}>
        <div data-by="sway">
          <Art artKey={ART.fell(props.act)} w={wide} h={wide} fit="contain" />
        </div>
      </Her>
      {by !== null && <BeatBy {...by} size={beater} at={hangs} right={right} />}
      <Gang gang={props.gang} road={[{ x: first.x - 60, y: Math.min(first.y - 120, view.y - 60) }, ...props.winds]} legs={road.length} places={placesRound(props.gang.length, her, form, free)} her={her} one={one} from={props.from + 240} still={props.still} onOpen={props.onOpen} />
    </div>
  );
}
