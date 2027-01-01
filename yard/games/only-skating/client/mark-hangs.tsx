// What a god has hung over a fight that is his (mechanics/line/marks.ts), seen over the stage: the Carver's axe on its chain before
// her face, the Scab's flies over them all, the Kick's whip coiled between her and them, and the Catch's long hand over the first place of her
// line, with the trick in it that it has taken. It hangs lower and stirs while a ride now would bring it down, and when it comes down it
// does so on the frame its number stands at her. Pictures, never controls: the sign says the rule (mark-sign.tsx).

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { MarkView } from "../mechanics/types.ts";
import { useThing } from "./cost.tsx";
import type { FightLayout, MarkDone } from "./shape.tsx";
import { markGlyph } from "./shape.tsx";

/** So long from its start until the axe is in her, and the whip; and until what it did is over, ms at Normal. */
export const MARK_COMES = { spin: 420, flip: 300, after: 620 } as const;
/** A picture of it, or its sign in ink until that is painted. */
function Seen(props: { readonly of: MarkView["god"]; readonly name: string; readonly w: number; readonly h: number; readonly flip?: boolean }) {
  const store = useStore(), ground = useThing(props.name), there = store.game.art.picture(`thing/${props.name}`) !== null;
  return there ? <span style={{ display: "block", width: props.w, height: props.h, background: `${ground} 50% 50% / contain no-repeat`, filter: "drop-shadow(0 2px 2px rgba(0,0,0,.6))" }} /> : <Glyph name={markGlyph(props.of)} style={{ width: Math.min(props.w, props.h), height: Math.min(props.w, props.h), color: "#0b0c10", filter: "drop-shadow(0 0 1px #cfc8b4) drop-shadow(0 0 1px #cfc8b4)" }} />;
}

type At = { readonly mark: MarkView; readonly l: Pick<FightLayout, "hero" | "foes" | "stage" | "u" | "line" | "kerb">; /** What it has just done in the step that plays, and when. */ readonly hung: MarkDone | null };
const over = (x: number, y: number): CSSProperties => ({ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none" });
/** Plays once for each new time it does something. */
function useDoes(hung: MarkDone | null, does: MarkDone["does"], frames: () => Keyframe[], ms: number) {
  const el = useRef<HTMLSpanElement>(null), clock = useStore().clock, still = levelOf(useSnap().shell.settings.motion) === "off";
  const id = hung?.does === does ? `${hung.replay}:${hung.at}` : null;
  useEffect(() => {
    if (id === null || still || clock.frozen()) return;
    const run = el.current?.animate(frames(), { duration: ms, easing: "linear", fill: "none" });
    return () => run?.cancel();
  }, [id]);
  return el;
}

/** How large it hangs: as she is high, and where she is small by the stage. */
const largeOf = (l: At["l"]): number => Math.max(l.hero.height, l.stage.h * 0.4);
function Axe({ mark, l, hung }: At) {
  const large = largeOf(l), w = large * 0.56, h = large * 1.05, her = l.hero.feet.y - l.hero.height, before = 0.52, x = l.hero.feet.x + l.hero.height * before + w / 2;
  // Its edge, close before her face and clear of the signs at her side: low while it is due, and drawn up again once somebody has fallen.
  const edge = her + l.hero.height * (mark.fell === true ? -0.4 : mark.due ? 0.14 : 0.02), falls = l.hero.feet.y - l.hero.height * 0.45 - edge, aside = x - l.hero.feet.x - l.hero.height * 0.04;
  const el = useDoes(hung, "strikes", () => [{ transform: "none" }, { transform: `translate(0, ${-0.12 * large}px) rotate(3deg)`, offset: 0.24, easing: "cubic-bezier(.6,0,1,1)" }, { transform: `translate(${-aside}px, ${falls}px) rotate(-7deg)`, offset: MARK_COMES.spin / (MARK_COMES.spin + MARK_COMES.after) }, { transform: `translate(${-aside}px, ${falls}px) rotate(-5deg)`, offset: 0.62 }, { transform: "none" }], MARK_COMES.spin + MARK_COMES.after);
  return (
    <span data-hangs-over="spin" style={{ ...over(x, edge), transition: "top 420ms cubic-bezier(.3,.7,.3,1)" }}>
      <span ref={el} style={{ position: "absolute", left: -w / 2, bottom: 0 }}>
        <span style={{ display: "block", transformOrigin: "50% -60%", animation: `only-skating-sways ${mark.due ? 2.6 : 4.2}s ease-in-out infinite alternate`, ["--sway" as string]: mark.due ? "2.6deg" : "1deg" }}>
          {/* Its chain goes on up out of the stage. */}
          <span style={{ position: "absolute", left: "50%", bottom: "96%", width: Math.max(2, large * 0.022), height: 400, marginLeft: -large * 0.011, background: "repeating-linear-gradient(#0b0c10 0 5px, #3a3d45 5px 7px)" }} />
          <Seen of="spin" name="mark_axe" w={w} h={h} />
        </span>
      </span>
    </span>
  );
}

function Whip({ mark, l, hung }: At) {
  const first = Math.min(...l.foes.map((f) => f.feet.x - f.height * 0.3)), x = (l.hero.feet.x + l.hero.height * 0.4 + first) / 2, size = Math.min(largeOf(l) * 1.25, (first - l.hero.feet.x) * 0.62), y = l.stage.y + l.stage.h * 0.1;
  const ms = MARK_COMES.flip + MARK_COMES.after, hit = MARK_COMES.flip / ms, coil = useDoes(hung, "strikes", () => [{ opacity: 1, transform: "none" }, { opacity: 1, transform: "rotate(14deg) scale(1.08)", offset: hit * 0.8 }, { opacity: 0, offset: hit * 0.82 }, { opacity: 0, offset: 0.7 }, { opacity: 1, transform: "none" }], ms);
  const crack = useDoes(hung, "strikes", () => [{ opacity: 0 }, { opacity: 0, transform: "scaleX(.3)", offset: hit * 0.8 }, { opacity: 1, transform: "scaleX(.9)", offset: hit * 0.84 }, { opacity: 1, transform: "none", offset: hit }, { opacity: 1, offset: 0.62 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], ms);
  // Cracked, it goes from where its handle hangs down to her body.
  const handle = { x: x + size * 0.42, y: y + size * 0.2 }, to = { x: l.hero.feet.x + l.hero.height * 0.08, y: l.hero.feet.y - l.hero.height * 0.6 }, reach = Math.hypot(handle.x - to.x, to.y - handle.y), falls = (Math.atan2(to.y - handle.y, handle.x - to.x) * 180) / Math.PI;
  return (
    <span data-hangs-over="flip" style={over(x, y)}>
      <span ref={coil} style={{ position: "absolute", left: -size / 2, top: 0, transformOrigin: "60% 20%" }}><span style={{ display: "block", transformOrigin: "60% 20%", animation: `only-skating-sways ${mark.due ? 1.1 : 3.8}s ease-in-out infinite alternate`, ["--sway" as string]: mark.due ? "4deg" : "2deg" }}><Seen of="flip" name="mark_whip" w={size} h={size} /></span></span>
      <span style={{ position: "absolute", left: handle.x - x, top: handle.y - y, rotate: `${-falls}deg` }}>
        <span ref={crack} style={{ position: "absolute", right: 0, top: -reach * 0.07, opacity: 0, transformOrigin: "100% 50%" }}><Seen of="flip" name="mark_whip_out" w={reach} h={reach * 0.14} /></span>
      </span>
    </span>
  );
}

/** How many there are, five to a row of their picture, and where each goes about: across and down in shares of the swarm, how fast, and how large. */
const FLIES = Array.from({ length: 15 }, (_, i) => ({ x: ((i * 61) % 100) / 100 - 0.5, y: ((i * 37) % 100) / 100 - 0.5, s: 2.1 + ((i * 29) % 17) / 10, k: 0.7 + ((i * 13) % 7) / 14, turn: i % 2 === 0 ? 1 : -1 }));
function Flies({ l, hung }: At) {
  const sheet = useThing("mark_flies"), there = useStore().game.art.picture("thing/mark_flies") !== null, on = hung?.does === "raises" ? l.foes.find((f) => f.uid === hung.n) : undefined;
  const from = Math.min(...l.foes.map((f) => f.feet.x)), to = Math.max(...l.foes.map((f) => f.feet.x)), x = on?.feet.x ?? (from + to) / 2, y = on === undefined ? l.stage.y + l.stage.h * 0.3 : on.feet.y - on.height * 0.3;
  const w = on === undefined ? Math.max(160 * l.u, (to - from) * 0.9) : on.height * 0.7, h = on === undefined ? 70 * l.u : on.height * 0.5, size = Math.max(l.hero.height, l.stage.h * 0.34) * 0.21;
  return (
    <span data-hangs-over="grind" style={{ ...over(x, y), transition: "left 380ms ease-in-out, top 380ms ease-in-out" }}>
      {FLIES.map((f, i) => (
        <span key={i} style={{ position: "absolute", left: f.x * w - size / 2, top: f.y * h - size / 2, transition: "left 420ms ease-in-out, top 420ms ease-in-out", animation: `only-skating-flies ${f.s}s linear ${-i * 0.37}s infinite ${f.turn > 0 ? "normal" : "reverse"}`, ["--flies" as string]: `${size * 0.9}px` }}>
          {there ? <span style={{ display: "block", width: size * f.k, height: size * f.k, background: `${sheet} ${(i % 5) * 25}% ${Math.floor(i / 5) * 50}% / 500% 300% no-repeat`, filter: "brightness(.8) drop-shadow(0 1px 1px rgba(0,0,0,.7))" }} /> : <span style={{ display: "block", width: size * 0.3 * f.k, height: size * 0.22 * f.k, borderRadius: "50%", background: "#0b0c10", boxShadow: "0 0 0 1px rgba(207,200,180,.5)" }} />}
        </span>
      ))}
    </span>
  );
}

/** Where the middle of his hand is on each of its two pictures, in shares of it, and how wide that is by its height; and how steeply the arm comes down. */
const HAND = { open: { x: 0.22, y: 0.85, wide: 1.125 }, shut: { x: 0.125, y: 0.87, wide: 0.926 }, steep: 24 } as const;
/** It comes down out of the dark over the stage, its palm by the first place of her line; shut on the trick once it has one. */
function LongHand({ mark, l, hung }: At) {
  const painted = useStore().game.art.picture("thing/mark_hand") !== null, has = mark.has != null && hung?.does !== "gives" && hung?.does !== "keeps", z = has ? HAND.shut : HAND.open, h = l.stage.h * 0.8, w = h * z.wide;
  const el = useDoes(hung, "takes", () => [{ transform: "translate(0, -30px)" }, { transform: "translate(0, 8px)", offset: 0.5 }, { transform: "none" }], 320);
  return (
    <span data-hangs-over="hands" style={{ ...over(l.line.x + (has ? 128 : 118) * l.u, l.line.y + l.line.h * (has ? 0.3 : 0.02)), transition: "top 240ms ease-out" }}>
      <span ref={el} style={{ position: "absolute", left: 0, top: 0 }}>
        {painted ? (
          <span style={{ position: "absolute", left: -z.x * w, top: -z.y * h, width: w, height: h, transformOrigin: `${z.x * 100}% ${z.y * 100}%`, rotate: `${-HAND.steep}deg`, maskImage: "linear-gradient(38deg, #000 52%, transparent 88%)" }}>
            <span style={{ display: "block", transformOrigin: "90% 0", animation: "only-skating-sways 5s ease-in-out infinite alternate", ["--sway" as string]: "0.5deg" }}><Seen of="hands" name={has ? "mark_hand_shut" : "mark_hand"} w={w} h={h} /></span>
          </span>
        ) : <span style={{ position: "absolute", left: -10 * l.u, bottom: -40 * l.u }}><Seen of="hands" name="" w={74 * l.u} h={74 * l.u} /></span>}
      </span>
    </span>
  );
}

const FRAMES = "@keyframes only-skating-sways { from { transform: rotate(calc(var(--sway) * -1)) } to { transform: rotate(var(--sway)) } } @keyframes only-skating-flies { 0% { transform: translate(0,0) rotate(0) } 22% { transform: translate(var(--flies), calc(var(--flies) * -.6)) rotate(40deg) } 47% { transform: translate(calc(var(--flies) * .3), calc(var(--flies) * .7)) rotate(-30deg) } 71% { transform: translate(calc(var(--flies) * -.9), calc(var(--flies) * -.2)) rotate(20deg) } 100% { transform: translate(0,0) rotate(0) } }";

export function MarkHangs(props: At) {
  const still = levelOf(useSnap().shell.settings.motion) === "off" || useStore().clock.frozen(), { god } = props.mark;
  const It = god === "spin" ? Axe : god === "flip" ? Whip : god === "grind" ? Flies : LongHand;
  return (
    <div aria-hidden="true" data-region="mark-hangs" {...(still ? { "data-still": "" } : {})} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <style>{still ? "[data-region=\"mark-hangs\"] * { animation: none !important; transition: none !important }" : FRAMES}</style>
      <It {...props} />
    </div>
  );
}
