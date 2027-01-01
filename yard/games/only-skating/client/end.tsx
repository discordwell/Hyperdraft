// A run's last page, on both forms. Behind it stands the fight's own stage (stood.ts): after a loss whoever felled her, over
// her where she lies, and after a win she herself, large and glad, in the place she won in. Along its foot is the kerb with
// her board and every card of the run on it, and beside that the next run at one press: REGULAR and HARD as on the title,
// the one just played first and lit, or HARD after a win on Regular with none on Hard yet; after a loss whoever waits in
// that run stands by it (next-up.tsx). What is large on it is her biggest landing, after a loss as after a win. In words it
// says at most one thing more: after a loss what would have held (hindsight.ts) or how near she was, after a win on
// Regular what Hard has. After a win on Hard Wheels lays out her boards. The map's sign has the whole road (road.tsx).
// What the run counted for it is in counted.ts.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Send, ViewProps } from "../../../packages/shell/src/game.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { WIDE } from "../../../packages/shell/src/layout/screens.ts";
import { DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { AgainButton, OtherButton, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { DealOffer, DealWall, useDress } from "../../../packages/shell/src/ui/Deals.tsx";
import { useLargest } from "../../../packages/shell/src/ui/largest.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useOwnUndo } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { story } from "../bible/story.ts";
import { ALBUM, Album, useDied } from "./album.tsx";
import type { Best, Left } from "./counted.ts";
import { heldWords, whoseBlow } from "./counted.ts";
import { Death, WORDS_COME } from "./death.tsx";
import { DEATHS, deathOf, deathSays, paintedDeath } from "./deaths.ts";
import { useNextRun } from "./first.ts";
import type { Owned } from "./her-board.tsx";
import { BOARD_HIGH, HerBoard } from "./her-board.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { DARKENS, lightOf, paintDark } from "./last.tsx";
import { cornerSizes, marginOf, underCorner } from "./margins.ts";
import { pictureStands } from "./over.tsx";
import { PACE, usePaceVars } from "./pace.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { FIG, PLATE, pageObs } from "./shape.tsx";
import { Meant, ON_HARD } from "./skin/boards.tsx";
import type { Ending, Laid } from "./stood.ts";
import { COMES_NEARER, endingAs, laidEnd, pastHer, roomTo } from "./stood.ts";
import { NextUp, nextRoom } from "./next-up.tsx";
import { whole } from "./sum.tsx";
import { TakeBack, undoRoom } from "./take-back.tsx";
import { keep, layFirst, mostly, wheelsSays } from "./wheels.ts";
import { WheelsStands, useWheelsMood } from "./wheels-stands.tsx";

const P: CSSProperties = { margin: 0, textWrap: "balance" };
const BRASS = "var(--game-brass, var(--hot))";
/** How many of the ways to die there have been, on the white edge of the print: a press opens the wall of them. */
const ON_EDGE: CSSProperties = { font: "inherit", fontWeight: 700, color: "inherit", background: "none", border: 0, height: "100%", padding: "0 0.7em", textDecoration: "underline", textUnderlineOffset: "0.2em", cursor: "pointer" };
/** "The Receiver" inside a sentence. */
const inside = (name: string): string => name.replace(/^The /, "the ");

/** What the page's words are laid out by: where they stand, in shares of the page across, and how large its title is, px of a page 1728 by 934 and of a phone's 390 high. `beside`: between them, where she lies across the place from him. Regression (2026-12-27): they began at the left edge, over her, and over his face where he had come to her all the same. */
const WORDS: Readonly<Record<Ending | "beside", { readonly from: number; readonly to: number; readonly title: readonly [desk: number, phone: number] }>> = {
  lost: { from: 0.6, to: 0.975, title: [168, 74] },
  beside: { from: 0.29, to: 0.665, title: [150, 62] },
  won: { from: 0.54, to: 0.975, title: [190, 84] },
  deals: { from: 0.335, to: 0.978, title: [104, 38] },
};

/** The run's end on a page of either form. While the story's pictures lie over it, it is the place and the kerb alone. */
export function EndingPage(props: ViewProps<Shape>) {
  const { model: m, box, send } = props, o = pageObs(m);
  const offers = useEndingOffer(o?.screen.view === "over" && o.screen.result === "won", o?.run.difficulty ?? "regular");
  useNextRun();
  usePaceVars();
  // UNDO stands on the kerb of a run just lost, and nowhere on this page else.
  useOwnUndo();
  const words = useRef<HTMLDivElement>(null), store = useStore(), [laid, setLaid] = useState(false), cameSo = useRef<boolean | null>(null), [album, setAlbum] = useState(false), died = useDied(o === null || pictureStands(m) ? null : deathOf(o)), ways = useTip({ title: ALBUM, line: "See them all." });
  if (o?.screen.view !== "over") return null;
  const as = endingAs(o), at = laidEnd(m, as, box);
  if (pictureStands(m)) {
    return (
      <div data-region="ending-page" style={{ position: "absolute", inset: 0 }}>
        <Place at={at} box={box} />
        <Kerb box={box} />
      </div>
    );
  }
  // Where there is a painting of how she died, the words stand beside that and not beside the two of them.
  const death = deathOf(o), painting = paintedDeath(o), painted = painting !== null, beside = at.beside && !painted;
  // As it was when the page came: the fight's end is forgotten while the painting is still on its way.
  if (painted) cameSo.current ??= m.ends != null && !store.clock.frozen() && levelOf(m.shell.settings.motion) !== "off";
  const comes = cameSo.current === true;
  return (
    <div data-region={as === "deals" && offers ? "won-page" : "ending-page"} data-ended={as} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Ground at={at} as={as} box={box} now={m.ends != null} words={words} />
      {painting !== null && <Death picture={painting} box={box} comes={comes} onThere={() => setLaid(true)} says={(death === null ? null : deathSays(death)) ?? "How she died."} edge={<UiButton control="album" tip={ways} label={`${ALBUM}: ${died.length} of ${DEATHS.length}`} onClick={(e) => (e.stopPropagation(), setAlbum(true))} style={ON_EDGE}>{Math.max(1, died.length)} of {DEATHS.length}</UiButton>} />}
      <Words as={beside ? "beside" : as} box={box} at={words} past={beside ? pastHer(at) : 0} waits={!painted && m.ends != null && at.last !== null && at.him !== null && !at.beside && store.stageApi?.drawn !== undefined} {...(comes && !laid ? { after: WORDS_COME } : {})}>
        {as === "lost" ? <Lost as={beside ? "beside" : "lost"} o={o} best={m.best ?? null} left={m.left ?? null} hindsight={m.hindsight ?? null} says={death === null || !painted ? null : deathSays(death)} /> : offers ? <Offered o={o} best={m.best ?? null} send={send} box={box} /> : <Won o={o} best={m.best ?? null} />}
      </Words>
      <Foot o={o} as={as} offers={offers} box={box} send={send} />
      {!footLay(box, true).keeps && <Keeps on="top" box={box} />}
      {album && <Album box={box} died={died} now={death} onShut={() => setAlbum(false)} />}
    </div>
  );
}

// ---- what stands behind it -------------------------------------------------------------------------------------------------

/** The place, where no stage is here yet. */
function Place(props: { readonly at: Laid; readonly box: DesignBox }) {
  const { w, h } = props.box.size;
  return useStore().hasStage ? null : <Art artKey={PLATE[props.at.place]} w={w} h={h} fit="cover" style={{ position: "absolute", inset: 0 }} />;
}

/** What lies between the stage and the words: after a loss the dark the fight ended in, after a win only as much of it as the words need. */
function Ground(props: { readonly at: Laid; readonly as: Ending; readonly box: DesignBox; /** The page has come out of the fight just now. */ readonly now: boolean; readonly words: RefObject<HTMLDivElement | null> }) {
  const { at, as, box } = props, from = WORDS[as].from * 100;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <Place at={at} box={box} />
      {as === "lost" ? <Dark at={at} box={box} now={props.now} words={props.words} /> : <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to right, transparent ${from - 14}%, rgb(8 8 18 / .74) ${from + 6}%)` }} />}
    </div>
  );
}

/** The words wait no longer than this for whoever walks before them, ms. */
const WAITS = 2 * COMES_NEARER;
/**
 * The dark of the fight's last picture (last.tsx), with its light on both of them. Where the page has come out of the
 * fight just now it goes along with the picture as the stage draws that nearer, once, and with him where he is still on
 * his way to her; and the words come once he is out from under them. Regressions (filmed, 2026-12-25): it went by the
 * browser's time and the picture by the page's, and where those two parted the light lay beside them; and on a phone,
 * where he has furthest to go, his light was cut off by a straight edge and he walked with YOU LOST across his body.
 */
function Dark(props: { readonly at: Laid; readonly box: DesignBox; readonly now: boolean; readonly words: RefObject<HTMLDivElement | null> }) {
  const { her: at, him, part, last } = props.at, { w, h } = props.box.size, store = useStore();
  const canvas = useRef<HTMLCanvasElement>(null), alone = useRef<HTMLCanvasElement>(null), [now] = useState(props.now), comes = now && last !== null && store.stageApi?.drawn !== undefined;
  const dawns = comes && last.him === null && him !== null;
  const wordsCome = (): void => void (props.words.current !== null && (props.words.current.style.opacity = "1"));
  // The part of the fight's picture that filled the page before, and how far from there to this page's the stage has drawn it.
  const nearer = last === null ? 1 : last.her.height / at.height, was = last === null ? part : { x: at.feet.x - last.her.feet.x / nearer, y: at.feet.y - last.her.feet.y / nearer, w: w / nearer }, came = useRef(comes ? 0 : 1), follows = useRef((_far: number): void => {});
  useLayoutEffect(() => {
    // Where both of them were in the picture that was painted last.
    let drawn = "";
    const goes = (far: number): void => {
      came.current = far;
      const go = (a: number, b: number): number => a + (b - a) * far, x = go(was.x, part.x), y = go(was.y, part.y), k = w / go(was.w, part.w);
      const on = ({ feet, height }: Laid["her"], off = 0) => ({ feet: { x: (feet.x + off - x) * k, y: (feet.y - y) * k }, height: height * k });
      const strays = him !== null && comes ? (store.stageApi?.drawnAt?.(FIG.foe(him.uid))?.strays ?? 0) : 0, her = on(at), his = him === null ? null : on(him, strays);
      // Out from under them in this picture, and as near as he comes from here: the nearer it is, the wider he stands in it.
      if (him === null || [{ x, k }, { x: part.x, k: w / part.w }].every((p) => (roomTo(him) + strays - p.x) * p.k <= w * WORDS.lost.from + 1)) wordsCome();
      // As the one dark goes the other comes, and both together are as dark as either.
      if (canvas.current !== null && alone.current !== null) (alone.current.style.opacity = String(1 - far)), (canvas.current.style.opacity = String(far / (1 - DARKENS.to * (1 - far))));
      const now = [her, his].map((f) => (f === null ? "" : `${Math.round(f.feet.x * 2)} ${Math.round(f.feet.y * 2)} ${Math.round(f.height * 2)}`)).join();
      if (now === drawn) return;
      drawn = now;
      paintDark(canvas.current, lightOf({ her, him: his }, Number.POSITIVE_INFINITY));
      paintDark(alone.current, lightOf({ her, him: null }, Number.POSITIVE_INFINITY));
    };
    follows.current = goes;
    goes(came.current);
  });
  // The stage draws while the page is written anew as well, before what stands on it: it is followed from the first picture to the last, and not from one writing to the next.
  const { stageApi } = store;
  useLayoutEffect(() => (comes ? stageApi?.drawn?.((far) => follows.current(far)) : undefined), [comes, stageApi]);
  const { clock } = store;
  useEffect(() => {
    let waits = true;
    const from = clock.now();
    clock.loop(() => (waits &&= clock.now() - from < WAITS) || (wordsCome(), false));
    return () => void (waits = false);
  }, [clock]);
  const lies: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <>
      <canvas ref={canvas} data-region="last-light" style={lies} />
      {/* Nobody struck her last: whoever stands there comes out of the dark. */}
      {dawns && <canvas ref={alone} style={lies} />}
    </>
  );
}

// ---- its words ---------------------------------------------------------------------------------------------------------------

function Words(props: { readonly as: keyof typeof WORDS; readonly box: DesignBox; readonly at: RefObject<HTMLDivElement | null>; /** They begin no further left than this, a share of the page across. */ readonly past: number; /** Until whoever walks before them is past them (`Dark`). */ readonly waits: boolean; /** Or until so many ms from now, as the painting leaves their place (death.tsx). */ readonly after?: number; readonly children: ReactNode }) {
  const { w, h } = props.box.size, phone = props.box.form === "phone", { to } = WORDS[props.as], from = Math.max(WORDS[props.as].from, props.past), deals = props.as === "deals", [waits] = useState(props.waits);
  useLargest(props.at);
  const top = deals ? (phone ? 4 : 40) : underCorner(w, phone), foot = kerbH(props.box) + (phone ? 6 : 22);
  return (
    <div ref={props.at} className="col" style={{ position: "absolute", left: Math.round(w * from), width: Math.round(w * (to - from)), top, bottom: foot, height: h - top - foot, boxSizing: "border-box", justifyContent: phone && props.as === "beside" ? "flex-start" : "center", alignItems: deals ? "stretch" : "flex-start", gap: phone ? (deals ? 6 : props.as === "won" ? 12 : 8) : deals ? 14 : 20, fontSize: asText(phone ? 17 : 28), lineHeight: 1.25, textShadow: "0 1px 8px rgb(4 5 12 / .9)", ...(waits ? { opacity: 0, transition: `opacity ${PACE.short}ms` } : {}), ...(props.after === undefined ? {} : { animation: `words-come ${PACE.short}ms linear ${props.after}ms backwards` }) }}>
      {props.after !== undefined && <style>{"@keyframes words-come{from{opacity:0}}"}</style>}
      {props.children}
    </div>
  );
}

function Title(props: { readonly as: keyof typeof WORDS; /** Its own size, where the words are many. */ readonly px?: number; readonly children: ReactNode }) {
  const px = WORDS[props.as].title[useForm() === "phone" ? 1 : 0];
  // Its letters are as high as nine tenths of a line, so two lines of them stand apart; one takes no more room than its letters.
  const lines: CSSProperties = props.as === "deals" ? { margin: 0, lineHeight: 1 } : { margin: "-0.09em 0", lineHeight: 1.04 };
  return <h1 className="display" style={{ ...lines, fontSize: props.px ?? px, textWrap: "balance" }}>{props.children}</h1>;
}

/** Its words, before the press and after it, each in two lines in the row on the kerb (sheet.ts). */
const KEEP = { keep: "KEEP\nTHIS RUN", open: "OPEN\nTHIS RUN", file: "SAVE AS\nA FILE" } as const;
/**
 * The run kept in this browser at one press, and then the way to its page (the owner, 2026-12-24: "we should store run
 * histories locally but only on demand"): a quiet plate between the ways to the next run and TITLE, in the same place on
 * every last page. A page too narrow for it there (`footLay`) has it at its top left, where no last page has anything.
 * Where the browser has no room, that is said in its place, with the file beside it.
 */
export function Keeps(props: { readonly box: DesignBox; readonly on: "kerb" | "top" }) {
  const { w } = props.box.size, at: CSSProperties | undefined = props.on === "kerb" ? undefined : { position: "absolute", left: Math.round(w * 0.025), top: 5 };
  return <div data-region="keeps" data-on={props.on} style={at}><KeepRun labels={KEEP} className="keep" box={{ gap: 12 }} /></div>;
}

/** The line the story keeps for a run lost in this act (bible/story.ts `loss/act-<n>`): the dark gods say it. */
const GODS_SAY = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");
export function lossLine(act: number): { readonly by: string; readonly text: string } | null {
  const text = story.strings?.find((x) => x.path === `loss/act-${act}`)?.text;
  return text === undefined ? null : { by: GODS_SAY, text };
}

/** What is said of a lost run: what the run itself proves of how it would have held, and where it proves nothing how close a boss was. */
function Lost(props: { readonly as: "lost" | "beside"; readonly o: SkateObs; readonly best: Best | null; readonly left: Left | null; readonly hindsight: string | null; /** What the painting beside it says. */ readonly says: string | null }) {
  const { best } = props, said = lossLine(props.o.run.act), phone = useForm() === "phone", landed = best !== null && best.deals > 0;
  return (
    <>
      {/* What is large is what she did; a run with no landing in it has only its title. */}
      <Title as={props.as} {...(landed ? { px: phone ? 50 : 104 } : {})}>You lost</Title>
      {props.says !== null && <p data-region="death-says" data-words="story" style={{ ...P, fontStyle: "italic" }}>{props.says}</p>}
      <BeatYou />
      {said !== null && (
        <div data-loss-act={props.o.run.act}>
          <Captions lines={[said]} words="story" />
        </div>
      )}
      <Landing best={best} px={phone ? 64 : 150} over />
      {props.hindsight !== null ? <p data-region="hindsight" style={P}>{props.hindsight}</p> : props.left !== null && <Close left={props.left} />}
    </>
  );
}

/**
 * Whose blow it was, where it was a foe's. Regression (a reader new to it, 2026-12-27): the one name on the page was whom her
 * biggest landing was on, and he was taken for the man who stands over her. The step that lost the run is gone after a
 * reload: the runs this browser remembers still say it.
 */
function BeatYou() {
  const store = useStore(), said = store.ended(), at = said?.end?.at, was = at === undefined ? undefined : store.past.last.find((r) => r.at === at);
  const name = whoseBlow(said?.by?.name ?? was?.by ?? null, said?.by?.foe ?? was?.foe ?? null);
  return name === null ? null : <p data-region="beat-you" style={P}>{name} beat you.</p>;
}

/** How close a boss was, on his bar, and the line she still held where that comes near it. */
function Close(props: { readonly left: Left }) {
  const { left } = props, held = heldWords(left);
  return (
    <div data-region="beaten" style={{ alignSelf: "stretch" }}>
      <p style={P}>{leftWords(left)}</p>
      {!left.held && (
        <span aria-hidden="true" style={{ display: "block", height: "0.5em", margin: "0.3em 0", background: "color-mix(in srgb, var(--game-bone) 22%, transparent)" }}>
          <span style={{ display: "block", height: "100%", width: `${Math.max(1, (100 * left.hp) / left.of)}%`, background: "#e02c42" }} />
        </span>
      )}
      {/* A line is one blow: how close she was is the one she was still holding. */}
      {held !== null && <p data-region="unlanded" style={P}>{held}</p>}
    </div>
  );
}
const leftWords = (l: Left): string => (l.held ? "You never saw what holds her up." : `${l.name} had ${whole(l.hp)} of ${whole(l.of)} left.`);

/** The run's biggest landing, the number large; `under` the title, its height clear of it; `over`: the page's largest thing, on a line under the words that say what it is. */
function Landing(props: { readonly best: Best | null; readonly px: number; readonly under?: true; readonly over?: true }) {
  const { best, px } = props;
  if (best === null || best.deals <= 0) return null;
  return (
    <p data-region="biggest-landing" style={{ ...P, ...(props.under === true ? { marginTop: Math.round(px * 0.3) } : {}) }}>
      Your biggest landing:{props.over === true ? <br /> : " "}<b className="display" style={{ fontSize: px, lineHeight: props.over === true ? 1.06 : 0.9, color: BRASS, verticalAlign: "-0.06em" }}>{whole(best.deals)}</b>
      {best.on !== "" && <> <span style={{ display: "inline-block", paddingTop: "0.35em" }}>on {inside(best.on)}</span></>}
    </p>
  );
}

/** A run won on Regular by one whom Wheels has lent no board yet: what is new to him is on Hard, so that is what the page says and the button it lights (2026-12-24: the words sent him to Hard and the light to Regular again). */
const useToHard = (o: SkateObs): boolean => (useStore().dealsNow()?.offered.length ?? 0) === 0 && o.screen.view === "over" && o.screen.result === "won" && o.run.difficulty === "regular";

/** A run won, with no boards laid out: on Regular, what Hard has. */
function Won(props: { readonly o: SkateObs; readonly best: Best | null }) {
  const phone = useForm() === "phone", toHard = useToHard(props.o);
  return (
    <>
      <Title as="won">You won</Title>
      <Landing best={props.best} px={phone ? 44 : 104} under />
      {toHard && <p data-region="on-hard" style={P}>{ON_HARD}</p>}
    </>
  );
}

/**
 * How the page comes: she rolls in with her cart, the three come off it one after the other, a sixth of a second apart,
 * and the board just won on has its paint scraped off where it hangs. Nothing that is pressed moves: only what is drawn on it.
 */
const WHEELS_IN = 620;
/** How long she is glad of the run, ms: on the owner's line her picture for it comes a second after the page. */
const GLAD = 3500;
const COMES = (won: string | null): string => `
@keyframes wheels-in { from { transform: translateX(-110%); } }
@keyframes board-off { from { transform: translate(-60%, -150%) rotate(-64deg) scale(.3); opacity: 0; } 30% { opacity: 1; } }
@keyframes board-told { from { opacity: 0; } }
@keyframes scraped { from { stroke-dashoffset: 125; } to { stroke-dashoffset: 0; } }
[data-region="won-page"] .wheels-cart { animation: wheels-in ${WHEELS_IN}ms cubic-bezier(.15,.7,.3,1) backwards; }
${[0, 1, 2].map((i) => `[data-region="won-page"] [data-region="deals"] > :nth-child(${i + 1}) { & svg { animation: board-off 380ms cubic-bezier(.2,1.25,.4,1) ${480 + i * 167}ms backwards; } & .board-name, & .board-says { animation: board-told 200ms ease-out ${700 + i * 167}ms backwards; } }`).join("\n")}
${won === null ? "" : `[data-region="won-page"] [data-deal-mark="${won}"] [data-scraped] path { stroke-dasharray: 125; animation: scraped 520ms ease-in 1200ms backwards; }`}
`;

/** How wide the wall of `n` boards is on a desk (packages/shell/src/ui/Deals.tsx `DealWall`): its name, and each board with the gap before it. The fewest px her words take beside it. */
const wallWide = (n: number): number => 114 + 54 * n, SAYS = 300;
/**
 * How a win on Hard is laid out: how tall her cart stands, the room beside it, whether her words and the wall of `boards`
 * share a line of that, and how much smaller both are drawn where it holds less than the wall. The title is smaller where it
 * names the board won on. Regression (a run won on Hard at 1024 by 768, 2026-12-24): with seven boards the wall ran off
 * the page, and her words stood one to a line, over the gold number and under the wall.
 */
export function offeredLay(box: DesignBox, boards: number, named: boolean) {
  const { w } = box.size, phone = box.form === "phone", { from, to, title } = WORDS.deals, tall = phone ? 70 : 168, gap = phone ? 12 : 24;
  const cart = Math.round(tall * 1.28), room = Math.round(w * (to - from)) - cart - gap, wall = wallWide(boards);
  return { tall, cart, gap, room, wall, beside: !phone && room - gap - wall >= SAYS, small: phone ? 1 : Math.min(1, room / wall), title: !named ? title[phone ? 1 : 0] : phone ? 25 : Math.round(title[0] * Math.min(1, w / WIDE.w)) };
}

/** A run won on Hard: Wheels with three boards for the next one. Her words are the page's own; the boards are `boards.tsx`'s. */
function Offered(props: { readonly o: SkateObs; readonly best: Best | null; readonly send: Send<Shape>; readonly box: DesignBox }) {
  const { o, best, send } = props, { shell } = useSnap(), store = useStore(), phone = props.box.form === "phone", { w } = props.box.size;
  const board = store.deal(), tally = o.tally ?? null, cards = o.run.deck.length;
  // What she says is of the run as it ended: it stands while the page does.
  const [says] = useState(() => wheelsSays({ board: board?.id ?? null, wall: store.dealsNow()?.wall ?? [], tally, best, cards, hp: o.run.hp, maxHp: o.run.maxHp }));
  useState(() => layFirst(says.meant));
  useState(() => board !== null && keep(board.id, { deals: best?.deals ?? 0, on: best?.on ?? "", cards, kind: mostly(tally)?.kind ?? null }));
  const { tall, cart, gap, beside, small, title } = offeredLay(props.box, store.dealsNow()?.wall.length ?? 0, board !== null), her = Math.round(tall * 0.93);
  // She is glad of it once she has rolled in.
  const [mood, glad] = useWheelsMood();
  useEffect(() => {
    const t = setTimeout(() => glad("glad", GLAD), WHEELS_IN);
    return () => clearTimeout(t);
  }, [glad]);
  return (
    <>
      {!store.clock.frozen() && levelOf(shell.settings.motion) !== "off" && <style>{COMES(board?.id ?? null)}</style>}
      {/* On a phone it stands beside the signs at the top, and ends before them. */}
      <div className="row" style={{ alignItems: "baseline", gap: phone ? "2px 10px" : "16px 34px", flexWrap: "wrap", fontSize: asText(phone ? 14 : 24), ...(phone ? { marginRight: Math.round(w * WORDS.deals.to - cornerSizes(w, true).x + 4) } : {}) }}>
        <Title as="deals" px={title}>{board === null ? "You won" : `You won on ${board.name}`}</Title>
        <Landing best={best} px={phone ? 24 : 60} />
      </div>
      <div className="row" data-region="wheels" style={{ gap, flexWrap: "nowrap", alignItems: "center", flex: "none", height: tall }}>
        <div className="wheels-cart" style={{ position: "relative", flex: "none", height: tall, width: cart }}>
          <WheelsStands page="won" tall={her} mood={mood} style={{ position: "absolute", left: 0, bottom: Math.round(tall * 0.04) }} />
        </div>
        {/* Where they don't both have room beside her cart, the wall of boards hangs under her words. */}
        <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "flex-start", gap: phone ? 2 : beside ? gap : 8 }}>
          <p data-region="wheels-says" style={{ ...P, flex: beside ? "1 1 0" : "none", minWidth: 0, fontSize: asText(phone ? 16 : Math.round(30 * small)), lineHeight: phone ? 1.05 : undefined }}>{says.line !== null && `\u201c${says.line}\u201d`}</p>
          <span style={{ flex: "none", ...(small < 1 ? { width: "max-content", transform: `scale(${small})`, transformOrigin: "0 50%" } : {}) }}><DealWall met={says.meant} /></span>
        </div>
      </div>
      <Meant.Provider value={says.meant}>
        <DealOffer send={send} none={false} first={says.meant} style={{ gap: phone ? 14 : 36, justifyContent: "space-between" }} />
      </Meant.Provider>
    </>
  );
}

// ---- its foot ----------------------------------------------------------------------------------------------------------------

function Kerb(props: { readonly box: DesignBox; readonly children?: ReactNode }) {
  const { w, h } = props.box.size, { iron, stone } = kerbOf(props.box);
  return (
    <div data-region="ends-foot" style={{ position: "absolute", left: 0, top: h - iron - stone, width: w, height: iron + stone }}>
      <KerbStone iron={iron} stone={stone} />
      {props.children}
    </div>
  );
}

/** What stands in the row over the kerb's right end, in px: a plate of the next run (sheet.ts), the gap after each thing, TITLE, KEEP THIS RUN, how far the row's end is from the margin, and what UNDO keeps beside it. */
const ROW = { desk: { plate: 200, gap: 16, title: 61, keep: 100, end: 14, undo: 10 }, phone: { plate: 104, gap: 8, title: 41, keep: 75, end: 0, undo: 2 } } as const;
/** The least of her board on which its cards can be told apart. */
const LEAST = 280;
/**
 * How wide the row is, and how much of the page her board has before it: with whoever waits in the next run and UNDO in the
 * row (`lost`) a narrow page has less for it. `keeps`: whether KEEP THIS RUN has room there, on every last page of this
 * width or on none, so that it keeps one place.
 */
function footLay(box: DesignBox, lost: boolean): { readonly board: number; readonly ways: number; readonly edge: number; readonly keeps: boolean } {
  const { w } = box.size, phone = box.form === "phone", z = ROW[phone ? "phone" : "desk"], { iron, stone } = kerbOf(box), edge = marginOf(w, phone);
  const wins = z.end + z.title + 2 * (z.gap + z.plate), waits = z.gap + nextRoom(box) + z.gap + z.undo + undoRoom(box), keeps = w - 2 * edge - wins - waits - z.gap - z.keep >= LEAST;
  const ways = Math.ceil(wins + (keeps ? z.gap + z.keep : 0) + (lost ? waits : 0));
  return { edge, ways, keeps, board: Math.round(Math.min(w * 0.42, ((stone + iron) * 1.24) / BOARD_HIGH, w - 2 * edge - ways)) };
}

/** The next run's one press; ui/Again.tsx says the difficulty after it. */
export const AGAIN_WORDS = "Drop in again";
/**
 * Her board with the run's cards on it over the kerb's left end, and over its right one what goes back into a run just lost
 * and the ways on. The next run is one press, straight to its first choice: no page asks how hard, the story is not told again.
 */
function Foot(props: { readonly o: SkateObs; readonly as: Ending; readonly offers: boolean; readonly box: DesignBox; readonly send: Send<Shape> }) {
  const { o, as, box, send, offers } = props, phone = box.form === "phone", { iron, stone } = kerbOf(box), z = ROW[phone ? "phone" : "desk"];
  const { edge, board, keeps } = footLay(box, as === "lost"), next = useToHard(o) ? "hard" : o.run.difficulty;
  const deal = useStore().deal(), { again, none } = useDress().words, on = offers ? (again?.none ?? none.title) : deal === null ? null : (again?.on(deal.name) ?? deal.name);
  return (
    <Kerb box={box}>
      <HerBoard deck={o.run.deck as unknown as readonly Owned[]} wide={board} next={null} style={{ position: "absolute", left: edge, bottom: phone ? 3 : 7, rotate: "-0.6deg" }} />
      <div data-row="ways" style={{ position: "absolute", right: edge + z.end, top: iron, height: stone }}>
        <TakeBack style={{ position: "relative", right: "auto", bottom: "auto", flex: "none", marginRight: z.undo }} />
        {/* The one lit is the same again, on the board that was lost with where there was one; beside boards laid out it is hers. */}
        {as === "lost" && <NextUp box={box} difficulty={next} />}
        <AgainButton label={AGAIN_WORDS} difficulty={next} send={send} noDeal={offers}>
          {DIFFICULTY_NAME[next].toUpperCase()}
          {on !== null && <small>{on.trim()}</small>}
        </AgainButton>
        <OtherButton difficulty={next} className="other">{DIFFICULTY_NAME[next === "hard" ? "regular" : "hard"].toUpperCase()}</OtherButton>
        {keeps && <Keeps on="kerb" box={box} />}
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => send({ kind: "title" })}>
          TITLE
        </TipButton>
      </div>
    </Kerb>
  );
}
