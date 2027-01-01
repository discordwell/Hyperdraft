// A picture of the story as a page: it fills the page down to the kerb, what is said in it lies over its foot on slips of
// paper, who says it on the slip's band of ink, and the way on is the page's tail as everywhere else (the owner's sheet,
// 2026-12-24, section 9; of the page before it he saw a second, faded way on below CONTINUE). The opening is drawn so and
// every picture on the way (over.tsx). A phone's window is low, and what tells of a picture would lie under those words or
// below the page: there the picture stands whole at the left, and the same slips beside it, over the tail (`besideOf`). A
// picture painted less wide than the story's (`Shown.wide`) stands whole on a desk too, in the middle of the page.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { filesOf } from "../../../packages/shell/src/art/resolve.ts";
import type { DesignBox, Intro, MotionLevel, Rect } from "../../../packages/shell/src/game.ts";
import { introLine, introScreens } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { SCENE_IN_MS, ScenePictures } from "../../../packages/shell/src/ui/Frame.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { shade, useThing } from "./cost.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { underCorner } from "./margins.ts";
import { storyFrom } from "./newcomer.ts";
import { paceVars } from "./pace.ts";
import { COSTS } from "./skin/palette.ts";
import { useStrips } from "./under.ts";
import { letters, u, unit, unitOf } from "./unit.ts";
import { OnPaper, OnTail, OverTail, Tail, tailH, tailW, wideOf } from "./way-on.tsx";

/** What is said, in px of the page as drawn (unit.ts): the page's edge, the room under the last and between two, who says it and the words; beside a picture the rest is `BESIDE`. */
const SAID = { desk: { edge: 28, foot: 14, apart: 8, by: 30, words: 25, high: 50 }, phone: { apart: 5 } } as const;
const CUT = "polygon(0 3%,.4% 0,99.6% 2%,100% 97%,99.4% 100%,.3% 98%)";
/** How each lies askew, in degrees. */
const LEAN = [-0.25, 0.2, -0.15] as const;

/** Every picture of the story is painted so wide for its height, but where it says so. */
const WIDE = 16 / 9;
/** `whole`: it lies over the whole window, the kerb too, and nothing is said beside it (ending-pages.tsx). */
type Shown = ScenePicture & { readonly wide?: number; readonly whole?: true };
/** Beside a picture, in px of a phone's page as drawn: the least room its words have across, what they keep from its edge and the page's, a slip's sides, the room over and under its rows, a name's band with its sides and the room after it; and how large the words are, smaller only where the picture would have to be. A letter's width is of its size, with the space between two words. */
const BESIDE = { least: 176, edge: 9, sides: 16, over: 11, name: 14, words: [15.5, 14.5, 13.5], row: 1.25, letter: 0.44, strip: 44 } as const;
type Line = ScenePicture["lines"][number];
/** How many rows a line has in `wide` px, its name on the first of them. */
function rowsIn(line: Line, wide: number, px: number, k: number): number {
  let rows = 1, at = line.by === null ? 0 : wideOf(line.by) * px * NAME + BESIDE.name * k;
  for (const word of line.text.split(" ")) {
    const w = (word.length + 1) * BESIDE.letter * px;
    if (at > 0 && at + w > wide) (rows++, (at = 0));
    at += w;
  }
  return rows;
}
/** How large a name on its band is, of the words it stands before. */
const NAME = 1.12;

/** Where a low window's page has a picture and what is said in it, in design px, and how large the words are: the picture whole, as large as the page over its kerb and the words beside it leave it; the words between the signs at the corner and the way on. */
export type Beside = { readonly picture: Rect; readonly said: Rect; readonly px: number };
/** `signs`: the corner's four stand on this page; `strips`: what leaves the story lies over its tail; `as`: a size of words as the player has it (TEXT in Settings). */
export function besideOf(box: Pick<DesignBox, "form" | "size">, lines: readonly Line[], over: { readonly signs: boolean; readonly strips: boolean }, as: (px: number) => number = (px) => px, wide: number = WIDE): Beside {
  const k = unitOf(box), W = box.size.w, H = box.size.h - kerbH(box), edge = BESIDE.edge * k, most = Math.min(H * wide, W - BESIDE.least * k);
  const top = over.signs ? underCorner(W, true) + 2 : edge, foot = box.size.h - tailH(box) - (over.strips ? BESIDE.strip + 4 * k : 0) - 4 * k;
  const at = (w: number, px: number): Beside => ({ picture: { x: 0, y: Math.round((H - w / wide) / 2), w: Math.round(w), h: Math.round(w / wide) }, said: { x: Math.round(w + edge), y: top, w: Math.round(W - w - 2 * edge), h: Math.round(foot - top) }, px });
  const holds = (p: Beside): boolean => lines.reduce((h, l, i) => h + (i > 0 ? SAID.phone.apart * k : 0) + BESIDE.over * k + rowsIn(l, p.said.w - BESIDE.sides * k, p.px, k) * p.px * BESIDE.row, 0) <= p.said.h;
  // As large as the player has them, and as they were drawn only where a picture of two fifths leaves them no room.
  for (const words of [BESIDE.words.map(as), BESIDE.words]) for (let w = most; w > W * 0.4; w -= 8 * k) for (const px of words) { const p = at(w, px * k); if (holds(p)) return p; }
  return at(W * 0.4, BESIDE.words[2] * k);
}

type StoryProps = { readonly box: DesignBox; readonly picture: Shown; readonly n: number; readonly level: MotionLevel; readonly region: string; readonly kerb: boolean; readonly strips?: true; readonly children: ReactNode };
/** The page round a picture that stands whole on it is the same place, soft and dark. */
const Round = ({ picture, w, h }: { readonly picture: string | null; readonly w: number; readonly h: number }) => (
  <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, overflow: "hidden", background: COSTS.ink }}>
    {picture !== null && <div style={{ position: "absolute", inset: -30, filter: "blur(16px) brightness(.42)" }}><Art artKey={picture} w={w} h={h} fit="fill" /></div>}
  </div>
);
/** One picture of the story, the `n`th of those that play now. `region`: what its picture is called; `kerb`: the bare stone under it, where the page behind has none of hers to show, and the signs at its corner none to lie over; `strips`: what leaves the story lies over its tail; `children`: the page's way on. */
export function StoryPage(props: StoryProps) {
  return props.box.form === "phone" ? <StoryBeside {...props} /> : <StoryOver {...props} />;
}

/**
 * How long this picture takes to come in, in ms: the one the page comes with is there whole from its first frame, for the turn
 * brings it (turns.ts), and only those after it cross with the one before. `first`: it is that one.
 */
function useComes(n: number, level: MotionLevel): { readonly ms: number; readonly first: boolean } {
  const [opens] = useState(n), first = n === opens;
  return { ms: first ? 0 : SCENE_IN_MS[level], first };
}

function StoryBeside(props: StoryProps) {
  const { box, picture } = props, k = unitOf(box), { ms, first } = useComes(props.n, props.level), { iron, stone } = kerbOf(box), H = box.size.h - (picture.whole === true ? 0 : kerbH(box)), as = useTextPx();
  const at = picture.whole === true ? { picture: { x: 0, y: 0, w: box.size.w, h: H }, said: { x: 0, y: 0, w: 0, h: 0 }, px: 0 } : besideOf(box, picture.lines, { signs: props.strips !== true, strips: props.strips === true }, as, picture.wide), rect = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });
  return (
    <div data-region="scene" style={{ position: "absolute", inset: 0, ...unit(k) }}>
      <Round picture={picture.picture} w={box.size.w} h={H} />
      <div data-region={props.region} style={{ ...rect(at.picture), background: COSTS.ink, boxShadow: `0 0 ${14 * k}px ${shade(0.75)}` }}>
        <ScenePictures picture={picture.picture} over={picture.front} size={at.picture} turn={{ n: props.n, ms }} />
      </div>
      {props.kerb && picture.whole !== true && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: iron + stone }}><KerbStone iron={iron} stone={stone} /></div>}
      <div key={props.n} data-scene-lines="" style={{ ...rect(at.said), display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: u(SAID.phone.apart) }}>
        {picture.lines.map((l, i) => (
          <Paper key={i} n={i} first={first}>
            <span style={{ padding: `${u(5)} ${u(8)} ${u(6)}`, fontSize: at.px, lineHeight: BESIDE.row, fontWeight: 500, textWrap: "pretty" }}>
              {l.by !== null && <span className="display" data-words="screen" data-intro-by="" style={{ display: "inline-block", margin: `0 ${u(5)} 0 ${u(-1)}`, padding: `0 ${u(4)}`, background: COSTS.ink, color: COSTS.bone, fontSize: `${NAME}em`, lineHeight: 1.04, fontWeight: 400, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{l.by}</span>}
              <span data-words="story">{l.text}</span>
            </span>
          </Paper>
        ))}
      </div>
      {props.children}
    </div>
  );
}

/** The slip a line is on, the `n`th of its page: they slide in from the left one after the other, those of the picture its page comes with (`first`) once that is uncovered. */
function Paper(props: { readonly n: number; readonly first: boolean; readonly children: ReactNode }) {
  const paper = useThing("paper");
  return (
    <span style={{ position: "relative", display: "block", rotate: `${LEAN[props.n % LEAN.length]}deg`, animation: "skate-slips var(--flip) var(--ride-ease) both", animationDelay: `calc(var(--away) * ${props.n} + var(--way) * ${props.first ? 1 : 0})` }}>
      <span aria-hidden="true" style={{ position: "absolute", inset: `${u(3)} 0 ${u(-1)}`, background: shade(0.5), boxShadow: `0 ${u(5)} ${u(9)} ${shade(0.55)}` }} />
      <span style={{ position: "relative", display: "flex", background: `${paper}, ${COSTS.sheet}`, backgroundBlendMode: "multiply", color: COSTS.ink, clipPath: CUT }}>{props.children}</span>
    </span>
  );
}

function StoryOver(props: StoryProps) {
  const { box, picture } = props, z = SAID.desk, k = unitOf(box);
  const H = box.size.h - (picture.whole === true ? 0 : kerbH(box)), size = { w: picture.wide === undefined ? box.size.w : Math.min(box.size.w, Math.round(H * picture.wide)), h: H }, { ms, first } = useComes(props.n, props.level), { iron, stone } = kerbOf(box);
  return (
    <div data-region="scene" style={{ position: "absolute", inset: 0, ...unit(k) }}>
      {size.w < box.size.w && <Round picture={picture.picture} w={box.size.w} h={H} />}
      <div data-region={props.region} style={{ position: "absolute", left: (box.size.w - size.w) / 2, top: 0, width: size.w, height: size.h, background: COSTS.ink, ...(size.w < box.size.w ? { boxShadow: `0 0 ${40 * k}px ${shade(0.75)}` } : {}) }}>
        <ScenePictures picture={picture.picture} over={picture.front} size={size} turn={{ n: props.n, ms }} />
      </div>
      {props.kerb && picture.whole !== true && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: iron + stone }}><KerbStone iron={iron} stone={stone} /></div>}
      <div key={props.n} data-scene-lines="" style={{ position: "absolute", left: z.edge * k, bottom: kerbH(box) + z.foot * k, maxWidth: box.size.w - tailW(box) - 2 * z.edge * k, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: u(z.apart) }}>
        {picture.lines.map((l, i) => (
          <Paper key={i} n={i} first={first}>
            {l.by !== null && <span className="display" data-words="screen" data-intro-by="" style={{ flex: "none", display: "flex", alignItems: "center", padding: `0 ${u(z.by * 0.46)}`, background: COSTS.ink, color: COSTS.bone, fontSize: letters(z.by), lineHeight: 1, letterSpacing: "0.02em" }}>{l.by}</span>}
            <span data-words="story" style={{ boxSizing: "border-box", minHeight: u(z.high), padding: `${u(z.words * 0.38)} ${u(z.words * 0.8)} ${u(z.words * 0.42)} ${u(z.words * 0.64)}`, fontSize: letters(z.words), lineHeight: 1.25, fontWeight: 500, textWrap: "pretty" }}>{l.text}</span>
          </Paper>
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
  const { box, screen } = props, store = useStore(), { settings } = useSnap().shell;
  storyFrom(store);
  // With their words they are broader than the tail, and end where it does.
  const strip: CSSProperties = { ["--paper-of" as string]: useThing("paper"), pointerEvents: "auto", alignSelf: "flex-end", marginRight: (box.form === "phone" ? 8 : 12) * unitOf(box) };
  // The page's root has its times from a hook (pace.ts), which nothing runs in the page that stands before the script: there
  // the slips lay still, and slid in only on the pages after (seen 2026-12-25).
  return (
    <div style={{ display: "contents", ...paceVars(settings) }}>
    <StoryPage box={box} picture={{ picture: screen.picture, lines: screen.lines.map(introLine) }} n={props.n} level={props.level} region="intro-picture" kerb strips>
      <Tail over={<StoryDots n={props.n} of={props.of} />}>{props.go}</Tail>
      <OverTail><span data-region="intro-leave" style={strip}>{props.skip}</span></OverTail>
    </StoryPage>
    </div>
  );
}

/** How often the title asks whether the opening's first picture is here, in ms. */
const ASKS = 400;
/**
 * The opening's first page behind the title's picture, where the next run opens with it: strip by strip, once, as soon as
 * its picture is here. Nobody sees or presses anything of it: what the browser paints it with is ready then for the press
 * that brings it (under.ts).
 */
export function OpeningBehind(props: { readonly box: DesignBox }) {
  const store = useStore(), { art, words } = store.game, [stands, setStands] = useState<boolean | null>(null);
  useEffect(() => {
    const at = setInterval(() => {
      const next = store.storyNext[0];
      if (next === undefined || !filesOf(art, next).every(hasCome)) return;
      clearInterval(at);
      setStands(true);
    }, ASKS);
    return () => clearInterval(at);
  }, [store, art]);
  const page = useStrips(stands === true, props.box.size.w, () => setStands(false));
  const screens = words.intro === undefined ? [] : introScreens(words.intro), first = screens[0];
  if (stands !== true || first === undefined) return null;
  return (
    <div ref={page} style={{ position: "absolute", inset: 0, zIndex: -1 }}>
      <StoryPage box={props.box} picture={{ picture: first.picture, lines: first.lines.map(introLine) }} n={0} level="off" region="story-behind" kerb strips>
        <Tail over={<StoryDots n={0} of={screens.length} />}><OnTail word="Continue" /></Tail>
        <OverTail><OnPaper>Skip</OnPaper></OverTail>
      </StoryPage>
    </div>
  );
}
