// The title: Santa Claude comes over a roof and holds out a present, and the sky beside him is free for the words. Then the first page of a
// night: a row of houses at midnight and Krampus on the ridge with his arm down a chimney. Three windows go out, one after the other, and the naughty
// list unrolls down the roof: that is the whole story.

import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from "react";
import { cloneElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DesignBox, IntroDrawn } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { StartButton, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { HardSteps } from "../../../packages/shell/src/ui/Harder.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import type { HardNow } from "../../../packages/shell/src/session/harder.ts";
import { levelName } from "../../../packages/shell/src/session/past.ts";
import { SETTINGS_TIP, rulesWord, useRulesTip } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { game } from "../content/index.ts";
import { GUEST, NO_OFFER, PREMISE } from "../content/after.ts";
import { LINES } from "../content/levels.ts";
import { useFits } from "./fits.ts";
import { Page, Snow, moves } from "./ink.tsx";
import { painted } from "./painted.ts";
import { BOARD, Board, Strip, useOffer } from "./promo.tsx";

/** The picture's own size, and the panes of the windows at its right in it: they go out in this order. */
const PICTURE = { w: 1672, h: 941 } as const;
const PANES: readonly (readonly string[])[] = [
  ["1553 623H1578V650H1553Z", "1583 623H1608V649H1583Z", "1553 654H1578V686H1553Z", "1583 653H1608V686H1583Z"],
  ["1412.5 625H1435.5V651H1412.5Z", "1440 625H1464.5V651H1440Z", "1412.5 655H1435.5V689H1412.5Z", "1440 655H1464.5V689H1440Z", "1364.5 808.5H1390V838H1364.5Z", "1394.5 807.5H1419V838H1394.5Z", "1364.5 844H1390V880.5H1364.5Z", "1394.5 843.5H1419V865L1394.5 878Z"],
  ["1235 634H1256.5V662.5H1235Z", "1262.5 632.5H1287V662H1262.5Z", "1235 668.5H1256.5V697H1235Z", "1262.5 667.5H1287V697H1262.5Z"],
];
/** When each goes out, and when the list comes, in ms from the page's coming. */
const OUT = [700, 1400, 2100] as const, LIST = 2700, THERE = 3800;

/** The tokens that go with each window: from its middle, up the chimney his arm is in, and into his basket, where they lie, in the picture's pixels. */
const CHIMNEY = [1334, 338] as const, MOUTH = { x: 1066, y: 130 } as const;
const HEAP: readonly (readonly [from: readonly [number, number], in_: number, x: number, y: number])[] = [
  [[1580, 652], 0, -42, 6], [[1580, 652], 0, 4, 11], [[1440, 658], 1, 40, 7], [[1392, 842], 1, -20, 0], [[1392, 842], 1, 22, -1], [[1261, 665], 2, -4, -10], [[1261, 665], 2, 34, -9],
];

const CSS = `
@keyframes r-taken { 0% { translate: var(--a); opacity: 0; } 6% { opacity: 1; } 55% { translate: var(--b); opacity: 1; } 58% { translate: var(--b); opacity: 0; } 62% { translate: var(--b); opacity: 1; } 88% { translate: var(--c); } 100% { translate: 0 0; } }
@keyframes r-out { 0% { opacity: 1; } 30% { opacity: .15; } 45% { opacity: .9; } 70%, 100% { opacity: 0; } }
@keyframes r-list { from { clip-path: inset(0 -30px 100% -30px); } to { clip-path: inset(0 -30px -40px -30px); } }
@keyframes r-roll { from { top: 0; } to { top: 100%; } }
@keyframes r-in { from { opacity: 0; } to { opacity: 1; } }
.r-name { font-family: var(--font-display); text-transform: none; letter-spacing: -.01em; line-height: .88; color: var(--sheet); margin: 0; text-shadow: 3px 3px 0 var(--k), -2px -2px 0 var(--k), 2px -2px 0 var(--k), -2px 2px 0 var(--k), 7px 8px 0 var(--k); }
.i-page .r-starts button { background: var(--sheet); color: var(--letters); border: 3px solid var(--k); border-radius: 3px; box-shadow: 4px 5px 0 var(--k); text-transform: none; letter-spacing: .01em; font-size: var(--fs-xl); min-width: min-content; padding: 7px 16px 8px; text-align: left; transition: transform 90ms, box-shadow 90ms; }
.i-page .r-starts button[data-lit] { background: var(--coat); color: var(--sheet); }
.i-page .r-starts button:hover:not(:disabled) { transform: translate(-1px, -2px); box-shadow: 6px 8px 0 var(--k); }
.r-small { position: absolute; inset: auto 0 0; display: flex; align-items: center; background: var(--k); }
.r-small [data-region="past"] { display: flex; align-items: center; gap: 12px; }
.i-page .r-small p, .i-page .r-small [data-region="past"] { color: var(--sheet-2); }
.i-page .r-starts button.r-low { padding: 4px 12px 6px; }
.r-low [data-start-line] { font-size: 13px; }
[data-form="phone"] .i-page .r-starts button { padding: 6px 11px 7px; }
.i-page .r-starts [data-region="hard-steps"] button { text-align: center; padding: 0; }
.i-page .r-starts [data-region="hard-steps"] button:disabled { opacity: 1; background: var(--snow-2); color: var(--dark-3); }
.i-page .r-small button { white-space: nowrap; background: none; border: none; box-shadow: none; color: var(--sheet); text-transform: none; letter-spacing: .02em; font-size: var(--fs-lg); padding: 6px 12px; min-width: 0; text-decoration: underline; text-decoration-color: var(--snow-1); text-underline-offset: 5px; }
.r-list { position: relative; background: var(--sheet); color: var(--letters); border: 3px solid var(--k); border-top-width: 5px; box-shadow: 6px 0 0 var(--k); }
.r-list .r-roll { position: absolute; left: -9px; right: -9px; top: 100%; height: 22px; margin-top: -4px; background: linear-gradient(var(--sheet) 0 55%, var(--sheet-2) 55% 100%); border: 3px solid var(--k); border-radius: 11px; box-shadow: 5px 6px 0 var(--k); }
.r-list p { margin: 0; font-family: var(--font-body); line-height: 1.25; }
`;

/** The picture over the whole page, and the windows that are lit in it still. */
function Ridge(props: { readonly box: DesignBox; readonly lit: readonly ("going" | "off")[] }) {
  const { w, h } = props.box.size, url = painted("ridge"), k = Math.max(w / PICTURE.w, h / PICTURE.h), at = { left: (w - PICTURE.w * k) * 0.5, top: (h - PICTURE.h * k) * (props.box.form === "phone" ? 0.04 : 0.42), width: PICTURE.w * k, height: PICTURE.h * k };
  return (
    <div aria-hidden="true" style={{ position: "absolute", ...at }}>
      {url !== null && <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
      <svg viewBox={`0 0 ${PICTURE.w} ${PICTURE.h}`} width={at.width} height={at.height} style={{ position: "absolute", inset: 0 }}>
        {PANES.map((panes, i) => props.lit[i] !== "off" && <path key={i} d={panes.map((p) => `M${p}`).join("")} fill="var(--glow)" style={{ animation: `r-out 420ms ${OUT[i]}ms linear both` }} />)}
        {/* What he takes is seen once, and where it goes (a reader of the opening, 2026-12-27). */}
        {HEAP.map(([[fx, fy], i, dx, dy], n) => { const x = MOUTH.x + dx, y = MOUTH.y + dy; return (
          <g key={n} style={props.lit[i] === "off" ? undefined : ({ "--a": `${fx - x}px ${fy - y}px`, "--b": `${CHIMNEY[0] - x}px ${CHIMNEY[1] - y}px`, "--c": `${20 + dx * 0.3}px -92px`, animation: `r-taken 1150ms ${OUT[i]! + 120 + (n % 3) * 130}ms cubic-bezier(.4,.1,.5,1) both` } as CSSProperties)}>
            <ellipse cx={x} cy={y} rx="17" ry="13" fill="var(--glow)" stroke="var(--k)" strokeWidth="4" /><ellipse cx={x} cy={y} rx="9" ry="6.5" fill="none" stroke="var(--glow-2)" strokeWidth="3" />
          </g>
        ); })}
      </svg>
    </div>
  );
}

const COVER = { w: 1586, h: 992 } as const;
/** Where the hand with the present begins, in its pixels: on a phone nothing lies over it. */
const PRESENT = 640;
/** The title's picture: he stands at its right, so it is the left that is cut where the page is narrower. A phone's buttons lie over Krampus, so its picture is without him. Before the picture is here its small copy stands there: until 2026-12-25 the title was a bare blue page till the script came. */
/** Where that picture lies on the page: on a phone a little higher, for the board. */
const lies = ({ w, h }: DesignBox["size"], phone: boolean) => ((k: number) => ({ k, left: w - COVER.w * k, top: (h - COVER.h * k) * (phone ? 0.24 : 0.12) }))(Math.max(w / COVER.w, h / COVER.h));
function Cover({ w, h, phone }: DesignBox["size"] & { readonly phone: boolean }) {
  const { k, left, top } = lies({ w, h }, phone);
  return <div aria-hidden="true" style={{ position: "absolute", left, top, width: COVER.w * k, height: COVER.h * k }}><Art artKey={phone ? "cover.phone" : "cover"} w={COVER.w * k} h={COVER.h * k} fit="fill" /></div>;
}
/** What stands on his board, as much of it as stands over the black strip. Over the snow: no flake lies on the owner's words (2026-12-27). */
function OnBoard({ w, h, phone, foot }: DesignBox["size"] & { readonly phone: boolean; readonly foot: number }) {
  const { k, left, top } = lies({ w, h }, phone);
  return <div style={{ position: "absolute", left, top, "--k": `${k}px` } as CSSProperties}><Board h={(h - foot - top) / k - BOARD.y - 6} /></div>;
}

export function TitlePage(props: { readonly box: DesignBox; readonly level: string }) {
  const store = useStore(), { box } = props, { w, h } = box.size, phone = box.form === "phone", words = store.game.words, hard = store.hard(), starts = useStarts(), rules = useRulesTip(store.game), save = useSnap().shell.save, offer = useOffer();
  // With a night to go on with the four stand two by two: what Regular and Hard ask before they give it up needs its room. Regular and Hard are as large as each other always, though only Hard has a line.
  const four = starts.onward !== null, ways = (four ? [starts.onward, starts.tutorial, starts.regular, starts.hard] : [starts.regular, starts.hard, starts.tutorial]).filter((x) => x !== null);
  const fits = useFits<HTMLDivElement>(phone), foot = phone ? 42 : 46;
  // The strip at the foot is higher where its signs take two lines. Regression (a player on a phone, 2026-12-27): "See the ending" made it so, and it lay over the last line of his board.
  const strip = useRef<HTMLDivElement>(null), [low, setLow] = useState<number>(foot);
  useLayoutEffect(() => { const is = Math.max(foot, strip.current?.offsetHeight ?? 0); if (is !== low) setLow(is); });
  // The two lines under the name, down to the buttons.
  const nameH = Math.min(w * 0.09, h * 0.18), at = { left: w * 0.045, top: h * (phone ? 0.05 : 0.075) }, sky = { x: at.left - 12, y: at.top + nameH * 0.9, w: phone ? w * 0.42 : Math.min(w * 0.36, 540) + 12, h: phone ? h * 0.4 : h * 0.22 };
  // On a small phone the buttons are narrower, and the list has what room is beside them. Regression (2026-12-27): there it lay over the words, over Tutorial and Hard, and over the button that makes Hard harder.
  const across = Math.min(372, Math.floor(lies(box.size, phone).left + PRESENT * lies(box.size, phone).k - w * 0.045 - 8)), room = w - w * 0.012 - w * 0.045 - across - 8, short = phone && room < 414;
  // His list lies over the roofs at the left; on a phone, and beside a night to go on with, the buttons are there, and it hangs over the board: then what that says stands on a strip over the list.
  const onBoard = hard !== null && (phone || four), large = phone ? "var(--fs-md)" : `min(var(--fs-xl), ${(w * 0.0185).toFixed(1)}px)`;
  return (
    <Page act={1} region="title">
      <style>{CSS}</style>
      <Cover w={w} h={h} phone={phone} />
      <Snow size={box.size} n={phone ? 40 : 90} falls={moves(props.level)} behind={sky} />
      {!onBoard && <OnBoard w={w} h={h} phone={phone} foot={low} />}
      <div style={{ position: "absolute", ...at, width: w * (phone ? 0.5 : 0.36), ...(phone ? { bottom: low + 8 } : {}) }} ref={fits}><div>
        <h1 className="r-name" style={{ fontSize: nameH, whiteSpace: "nowrap" }}>{words.title}</h1>
        <p data-words="story" style={{ margin: phone ? "9px 0 0" : "20px 0 0", fontSize: large, fontWeight: 700, lineHeight: 1.2 }}>{PREMISE[offer === 0 ? "over" : "on"]}</p>
        {words.hook !== null && <p data-words="story" style={{ margin: phone ? "2px 0 0" : "6px 0 0", maxWidth: phone ? (four ? across : Math.min(330, across)) : 500, fontSize: phone && four ? "var(--fs-sm)" : large, lineHeight: 1.25 }}>{words.hook}</p>}
        <div data-region="starts" className="r-starts row" style={{ gap: phone ? 8 : 14, marginTop: phone ? 10 : 24, alignItems: "stretch", justifyContent: "flex-start", ...(four ? { display: "grid", gridTemplateColumns: "1fr 1fr", width: phone ? across : Math.min(w * 0.36, 520) } : { display: "grid", gridTemplateColumns: phone ? "1fr 1fr" : "1fr 1fr auto", width: phone ? across : Math.min(w * 0.36, 540) }) }}>{ways.map((way) => <StartButton key={way.id} way={way} {...(phone && four ? { className: "r-low" } : {})} />)}
          {/* Under the button of Hard, how much harder it is; the list at the right says what by. */}
          <HardSteps style={{ gridColumn: 2, marginTop: phone ? -2 : -4 }} each={{ minWidth: 0 }} />
        </div>
      </div></div>
      {/* What is no part of the picture lies in a strip under it, as the run bar lies over the other pages. */}
      <div ref={strip} className="r-small" style={{ padding: `0 18px 0 ${w * 0.045 - 12}px`, minHeight: foot, gap: 4 }}>
        {starts.ending !== null && <StartButton way={starts.ending} />}
        <SoundButton row />
        <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>Settings</TipButton>
        {words.terms !== undefined && <TipButton words={rules} data-control="rules" onClick={() => openWiki()}>{sentence(rulesWord(store.game))}</TipButton>}
        {(words.credits ?? []).length > 0 && <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>Credits</TipButton>}
        {onBoard && <span style={{ marginLeft: 8, maxWidth: 176, fontSize: 12, lineHeight: 1.15 }}>{NO_OFFER}</span>}
        <span style={{ flex: 1 }} />
        {store.past.last.length > 0 && <span data-region="past" style={phone ? { maxWidth: 210, fontSize: 13, lineHeight: 1.2 } : undefined}><StreakLine />{!phone && <LastRuns />}</span>}
        {save.kind === "stale" && <SaveRefused save={save} />}
        <span style={{ maxWidth: phone ? 270 : undefined }}><RecordNotice holds /></span>
      </div>
      {hard !== null && <List lines={game.content.intro?.lines ?? []} hard={hard} runs={false} phone={phone} short={short} title={onBoard ? "board" : "roofs"} style={phone ? { right: w * 0.012, bottom: 58, width: short ? room : 414 } : onBoard ? { right: w * 0.176, bottom: 76, width: Math.min(360, w * 0.26) } : { left: w * 0.045, bottom: 62, width: Math.min(w * 0.41, 600) }} />}
    </Page>
  );
}
const sentence = (x: ReactNode): ReactNode => (typeof x === "string" ? x.charAt(0) + x.slice(1).toLowerCase() : x);

/** The sizes of his list: on the first page over the roof, and on the title, where it hangs from the chimney; on a desk and on a phone. */
const SIZES = {
  roof: { desk: { head: 52, line: 24, says: 17, gap: 11, pad: "20px 32px 34px" }, phone: { head: 28, line: 17, says: 13, gap: 5, pad: "10px 18px 18px" } },
  roofs: { head: 32, line: 17, says: 15, gap: 3, pad: "9px 18px 19px" },
  title: { desk: { head: 36, line: 18, says: 15, gap: 5, pad: "12px 18px 24px" }, phone: { head: 21, line: 14, says: 13, gap: 1, pad: "5px 10px 14px" } },
} as const;

/**
 * His list: the three lines, always first; and under them what this night on Hard is harder by, since nights were won on it (the owner,
 * 2026-12-26: "it needs to be revealed to the player that they're doing ascension runs!", "it can show on the naughty list"): under their own
 * small heading, the numbers going on, each line saying itself what it does.
 */
function List(props: { readonly lines: readonly string[]; readonly hard?: HardNow | null; readonly runs: boolean; readonly phone: boolean; readonly title?: "roofs" | "board"; /** It has no room for the three lines it always has beside what was added: only its name stands over that. */ readonly short?: boolean; readonly children?: ReactNode; readonly style: CSSProperties }) {
  const [head, ...rest] = props.lines, { runs, phone, title, hard = null } = props, rules = LINES.slice(0, hard?.at ?? 0), z = title === "roofs" ? SIZES.roofs : SIZES[title === undefined ? "roof" : "title"][phone ? "phone" : "desk"];
  // On the title what was added stands beside the three: one under the other they would hide him whole, or reach up to the buttons.
  const added = rules.length > 0, short = props.short === true && added, beside = (phone || title === "roofs") && added && !short;
  return (
    <div style={{ position: "absolute", transform: "rotate(-1.6deg)", ...props.style, ...(runs ? { animation: `r-list ${THERE - LIST}ms ${LIST}ms cubic-bezier(.3,.1,.3,1) both` } : {}) }}>
      {title === "board" && <span className="promo-room" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", paddingBottom: 3 }}><Strip /></span>}
      <div className="r-list" data-region="list" style={{ padding: z.pad, ...(beside ? { display: "grid", gridTemplateColumns: "max-content 1fr", columnGap: 14 } : {}) }}>
        {!short && <div>
          <p className="display" data-words="story" style={{ fontSize: z.head, lineHeight: 0.95, fontFamily: "var(--font-display)", letterSpacing: ".03em" }}>{head}</p>
          {rest.map((l) => <p key={l} data-words="story" style={{ marginTop: z.gap, fontSize: z.line, lineHeight: 1.2, paddingLeft: "1.25em", textIndent: "-1.25em" }}>{l}</p>)}
        </div>}
        {rules.length > 0 && (
          <div data-region="added" style={beside || short ? {} : { marginTop: z.gap * 2, paddingTop: z.gap, borderTop: "2.5px solid var(--k)" }}>
            <p className="display" style={{ ...(short ? { display: "flex", alignItems: "baseline", gap: 12 } : {}), fontSize: z.line * 1.15, lineHeight: 1.1, fontFamily: "var(--font-display)", letterSpacing: ".02em", textTransform: "none" }}>{short && <span data-words="story" style={{ fontSize: z.head, lineHeight: 0.95, letterSpacing: ".03em", textTransform: "uppercase" }}>{head}</span>}{levelName("hard", rules.length)}</p>
            {rules.map((r, i) => <p key={r.name} style={{ marginTop: z.gap, fontSize: z.says, lineHeight: 1.18, paddingLeft: "1.35em", textIndent: "-1.35em" }}><b style={{ fontSize: z.line }}>{r.line}</b> {r.says}{hard!.fresh && i === rules.length - 1 && <b data-region="hard-new" style={{ color: "var(--coat)" }}> New.</b>}</p>)}
          </div>
        )}
        {props.children !== undefined && <div style={{ marginTop: phone ? 9 : 20, ...(beside ? { gridColumn: "1 / -1" } : {}) }}>{props.children}</div>}
        <span aria-hidden="true" className="r-roll" style={runs ? { animation: `r-roll ${THERE - LIST}ms ${LIST}ms cubic-bezier(.3,.1,.3,1) both` } : undefined} />
      </div>
    </div>
  );
}
function FirstPage({ screen, box, level, go }: IntroDrawn) {
  const [there, setThere] = useState(!moves(level)), { w, h } = box.size, phone = box.form === "phone";
  useEffect(() => { if (there) return; const t = setTimeout(() => setThere(true), THERE + 100); return () => clearTimeout(t); }, [there]);
  // A press while it still moves shows the page as it ends; the next goes on.
  const hurry = (e: MouseEvent): void => { if (there) return; e.preventDefault(); e.stopPropagation(); setThere(true); };
  const button = go as ReactElement<{ readonly className?: string; readonly words?: unknown; readonly children?: ReactNode }>;
  return (
    <div onClickCapture={hurry} style={{ position: "absolute", inset: 0 }}>
      <Page act={1}>
        <style>{CSS}</style>
        <Ridge box={box} lit={there ? ["off", "off", "off"] : ["going", "going", "going"]} />
        <Snow size={box.size} n={phone ? 40 : 90} falls={moves(level)} />
        <Strip style={{ position: "absolute", left: w * 0.03, top: phone ? 14 : 30, transform: "rotate(-1deg)", ...(phone ? { fontSize: 14 } : { fontSize: 19, padding: "7px 24px 8px" }) }} />
        <List lines={screen.lines.map((l) => introLine(l).text)} runs={!there} phone={phone} style={{ left: w * (phone ? 0.3 : 0.385), top: h * (phone ? 0.3 : 0.5), width: phone ? 330 : 470 }}>
          <p data-words="story" style={{ marginBottom: phone ? 9 : 16, fontSize: phone ? 13 : 17, lineHeight: 1.25 }}>{GUEST}</p>
          {cloneElement(button, { className: "i-press", words: { title: "Set off", line: "Overtime begins." }, children: "Set off" })}
        </List>
      </Page>
    </div>
  );
}
export const drawFirstPage = (drawn: IntroDrawn): ReactNode => <FirstPage {...drawn} />;
