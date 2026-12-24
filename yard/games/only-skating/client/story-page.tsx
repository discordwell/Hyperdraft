// A picture of the story as a page: it fills the page down to the kerb, what is said in it lies over its foot on slips of
// paper, who says it on the slip's band of ink, and the way on is the page's tail as everywhere else (the owner's sheet,
// 2026-12-24, section 9; of the page before it he saw a second, faded way on below CONTINUE). The opening is drawn so and
// every picture on the way (over.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox, Intro, MotionLevel } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { SCENE_IN_MS, ScenePictures } from "../../../packages/shell/src/ui/Frame.tsx";
import { shade, useThing } from "./cost.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { COSTS } from "./skin/palette.ts";
import { u, unit, unitOf } from "./unit.ts";
import { OverTail, Tail, tailW } from "./way-on.tsx";

/** What is said, in px of the page as drawn (unit.ts): the page's edge, the room under the last and between two, who says it and the words. */
const SAID = { desk: { edge: 28, foot: 14, apart: 8, by: 30, words: 25, high: 50 }, phone: { edge: 10, foot: 6, apart: 4, by: 18, words: 15.5, high: 28 } } as const;
const CUT = "polygon(0 3%,.4% 0,99.6% 2%,100% 97%,99.4% 100%,.3% 98%)";
/** How each lies askew, in degrees. */
const LEAN = [-0.25, 0.2, -0.15] as const;

/** One picture of the story, the `n`th of those that play now. `region`: what its picture is called; `kerb`: the bare stone under it, where the page behind has none of hers to show; `children`: the page's way on. */
export function StoryPage(props: { readonly box: DesignBox; readonly picture: ScenePicture; readonly n: number; readonly level: MotionLevel; readonly region: string; readonly kerb: boolean; readonly children: ReactNode }) {
  const { box, picture } = props, phone = box.form === "phone", z = SAID[phone ? "phone" : "desk"], k = unitOf(box), paper = useThing("paper");
  const size = { w: box.size.w, h: box.size.h - kerbH(box) }, ms = SCENE_IN_MS[props.level], { iron, stone } = kerbOf(box);
  return (
    <div data-region="scene" style={{ position: "absolute", inset: 0, ...unit(k) }}>
      <div data-region={props.region} style={{ position: "absolute", left: 0, top: 0, width: size.w, height: size.h, background: COSTS.ink }}>
        <ScenePictures picture={picture.picture} over={picture.front} size={size} turn={{ n: props.n, ms }} />
      </div>
      {props.kerb && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: iron + stone }}><KerbStone iron={iron} stone={stone} /></div>}
      <div key={props.n} data-scene-lines="" style={{ position: "absolute", left: z.edge * k, bottom: kerbH(box) + z.foot * k, maxWidth: size.w - tailW(box) - 2 * z.edge * k, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: u(z.apart), ...(ms > 0 ? { animation: `yard-comes ${ms}ms ease-out both` } : {}) }}>
        {picture.lines.map((l, i) => (
          <span key={i} style={{ position: "relative", display: "block", rotate: `${LEAN[i % LEAN.length]}deg` }}>
            <span aria-hidden="true" style={{ position: "absolute", inset: `${u(3)} 0 ${u(-1)}`, background: shade(0.5), boxShadow: `0 ${u(5)} ${u(9)} ${shade(0.55)}` }} />
            <span style={{ position: "relative", display: "flex", background: `${paper}, ${COSTS.sheet}`, backgroundBlendMode: "multiply", color: COSTS.ink, clipPath: CUT }}>
              {l.by !== null && <span className="display" data-words="screen" data-intro-by="" style={{ flex: "none", display: "flex", alignItems: "center", padding: `0 ${u(z.by * 0.46)}`, background: COSTS.ink, color: COSTS.bone, fontSize: u(z.by), lineHeight: 1, letterSpacing: "0.02em" }}>{l.by}</span>}
              <span data-words="story" style={{ boxSizing: "border-box", minHeight: u(z.high), padding: `${u(z.words * 0.38)} ${u(z.words * 0.8)} ${u(z.words * 0.42)} ${u(z.words * 0.64)}`, fontSize: u(z.words), lineHeight: 1.25, fontWeight: 500, textWrap: "pretty" }}>{l.text}</span>
            </span>
          </span>
        ))}
      </div>
      {props.children}
    </div>
  );
}

/** Where they stand on the tail and how large each is, in px of the page as drawn. */
const DOTS = { desk: { x: 36, w: 172, y: 164, d: 10, gap: 8 }, phone: { x: 21, w: 88, y: 84, d: 6, gap: 5 } } as const;
/** Which picture of them it is, `of` them in all, under the word on the tail; nothing where it is the only one. */
export function StoryDots(props: { readonly n: number; readonly of: number }) {
  const z = DOTS[useForm()];
  if (props.of < 2) return null;
  return (
    <span aria-hidden="true" data-intro-dots="" style={{ position: "absolute", left: u(z.x), width: u(z.w), top: u(z.y), display: "flex", justifyContent: "center", gap: u(z.gap), pointerEvents: "none" }}>
      {Array.from({ length: props.of }, (_, i) => <span key={i} style={{ width: u(z.d), height: u(z.d), boxSizing: "border-box", borderRadius: "50%", border: `${u(1.5)} solid ${COSTS.bone}`, background: i === props.n ? COSTS.bone : "transparent" }} />)}
    </span>
  );
}

/** The opening, drawn so: what goes on from it is the shell's own button on the tail (sheet.ts), and what leaves the rest of it lies over that on strips of paper. */
export const drawIntro = (intro: Intro): NonNullable<Intro["draw"]> => ({ screen, box, level, skip, go }) => <Opening {...{ screen, box, level, skip, go }} n={intro.screens?.indexOf(screen) ?? 0} of={intro.screens?.length ?? 1} />;
function Opening(props: Omit<Parameters<NonNullable<Intro["draw"]>>[0], "dots"> & { readonly n: number; readonly of: number }) {
  const { box, screen } = props;
  const strip: CSSProperties = { ["--paper-of" as string]: useThing("paper"), pointerEvents: "auto" };
  return (
    <StoryPage box={box} picture={{ picture: screen.picture, lines: screen.lines.map(introLine) }} n={props.n} level={props.level} region="intro-picture" kerb>
      <Tail over={<StoryDots n={props.n} of={props.of} />}>{props.go}</Tail>
      <OverTail><span data-region="intro-leave" style={strip}>{props.skip}</span></OverTail>
    </StoryPage>
  );
}
