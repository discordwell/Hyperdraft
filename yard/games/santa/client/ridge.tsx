// The title: Santa Claude comes over a roof and holds out a present, and the sky beside him is free for the words. Then the first page of a
// night: a row of houses at midnight and Krampus on the ridge with his arm down a chimney. Three windows go out, one after the other, and his list
// unrolls down the roof: that is the whole story.

import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from "react";
import { cloneElement, useEffect, useState } from "react";
import type { DesignBox, IntroDrawn } from "../../../packages/shell/src/game.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { StartButton, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { SETTINGS_TIP, rulesWord, useRulesTip } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { game } from "../content/index.ts";
import { LINES, linesAfter } from "../content/levels.ts";
import { Page, Snow, moves } from "./ink.tsx";
import { painted } from "./painted.ts";
import { nightsWon } from "./won.tsx";

/** The picture's own size, and the panes of the windows at its right in it: they go out in this order. */
const PICTURE = { w: 1672, h: 941 } as const;
const PANES: readonly (readonly string[])[] = [
  ["1553 623H1578V650H1553Z", "1583 623H1608V649H1583Z", "1553 654H1578V686H1553Z", "1583 653H1608V686H1583Z"],
  ["1412.5 625H1435.5V651H1412.5Z", "1440 625H1464.5V651H1440Z", "1412.5 655H1435.5V689H1412.5Z", "1440 655H1464.5V689H1440Z", "1364.5 808.5H1390V838H1364.5Z", "1394.5 807.5H1419V838H1394.5Z", "1364.5 844H1390V880.5H1364.5Z", "1394.5 843.5H1419V865L1394.5 878Z"],
  ["1235 634H1256.5V662.5H1235Z", "1262.5 632.5H1287V662H1262.5Z", "1235 668.5H1256.5V697H1235Z", "1262.5 667.5H1287V697H1262.5Z"],
];
/** When each goes out, and when the list comes, in ms from the page's coming. */
const OUT = [700, 1400, 2100] as const, LIST = 2700, THERE = 3800;

const CSS = `
@keyframes r-out { 0% { opacity: 1; } 30% { opacity: .15; } 45% { opacity: .9; } 70%, 100% { opacity: 0; } }
@keyframes r-more { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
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
.i-page .r-small button { background: none; border: none; box-shadow: none; color: var(--sheet); text-transform: none; letter-spacing: .02em; font-size: var(--fs-lg); padding: 6px 12px; min-width: 0; text-decoration: underline; text-decoration-color: var(--snow-1); text-underline-offset: 5px; }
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
        {PANES.map((_, i) => props.lit[i] === "going" && <path key={i} d="M1012 96L1002 42M1060 88V26M1110 96L1124 46M966 128L934 92" stroke="var(--glow)" strokeWidth="7" strokeLinecap="round" opacity="0" style={{ animation: `r-more 620ms ${OUT[i]! + 260}ms ease-out both` }} />)}
      </svg>
    </div>
  );
}

const COVER = { w: 1586, h: 992 } as const;
/** The title's picture: he stands at its right, so it is the left that is cut where the page is narrower. A phone's buttons lie over Krampus, so its picture is without him. */
function Cover({ w, h, phone }: DesignBox["size"] & { readonly phone: boolean }) {
  const url = painted(phone ? "cover.phone" : "cover"), k = Math.max(w / COVER.w, h / COVER.h);
  return url === null ? null : <img aria-hidden="true" src={url} alt="" draggable={false} style={{ position: "absolute", left: w - COVER.w * k, top: (h - COVER.h * k) * 0.12, width: COVER.w * k, height: COVER.h * k }} />;
}

export function TitlePage(props: { readonly box: DesignBox; readonly level: string }) {
  const store = useStore(), { box } = props, { w, h } = box.size, phone = box.form === "phone", words = store.game.words, won = nightsWon(store.past), starts = useStarts(), rules = useRulesTip(store.game), save = useSnap().shell.save;
  // With a night to go on with the four stand two by two: what Regular and Hard ask before they give it up needs its room.
  const four = starts.onward !== null, ways = (four ? [starts.onward, starts.tutorial, starts.regular, starts.hard] : [starts.regular, starts.hard, starts.tutorial]).filter((x) => x !== null);
  return (
    <Page act={1} region="title">
      <style>{CSS}</style>
      <Cover w={w} h={h} phone={phone} />
      <Snow size={box.size} n={phone ? 40 : 90} falls={moves(props.level)} />
      <div style={{ position: "absolute", left: w * 0.045, top: h * (phone ? 0.05 : 0.075), width: w * (phone ? 0.5 : 0.36) }}>
        <h1 className="r-name" style={{ fontSize: Math.min(w * 0.09, h * 0.18), whiteSpace: "nowrap" }}>{words.title}</h1>
        {words.hook !== null && !(phone && four) && <p data-words="story" style={{ margin: phone ? "10px 0 0" : "22px 0 0", maxWidth: phone ? 330 : 500, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", lineHeight: 1.25 }}>{words.hook}</p>}
        <div data-region="starts" className="r-starts row" style={{ gap: phone ? 8 : 14, marginTop: phone ? 10 : 24, alignItems: "stretch", justifyContent: "flex-start", ...(four ? { display: "grid", gridTemplateColumns: "1fr 1fr", width: phone ? 372 : Math.min(w * 0.36, 520) } : { flexWrap: "wrap" }) }}>{ways.map((way) => <StartButton key={way.id} way={way} {...(phone && four ? { className: "r-low" } : {})} />)}</div>
      </div>
      {/* What is no part of the picture lies in a strip under it, as the run bar lies over the other pages. */}
      <div className="r-small" style={{ padding: `0 18px 0 ${w * 0.045 - 12}px`, minHeight: phone ? 42 : 46, gap: 4 }}>
        {starts.ending !== null && <StartButton way={starts.ending} />}
        <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>Settings</TipButton>
        {words.terms !== undefined && <TipButton words={rules} data-control="rules" onClick={() => openWiki()}>{sentence(rulesWord(store.game))}</TipButton>}
        {(words.credits ?? []).length > 0 && <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>Credits</TipButton>}
        <span style={{ flex: 1 }} />
        {store.past.last.length > 0 && <span data-region="past" style={phone ? { maxWidth: 210, fontSize: 13, lineHeight: 1.2 } : undefined}><StreakLine />{!phone && <LastRuns />}</span>}
        {save.kind === "stale" && <SaveRefused save={save} />}
        <span style={{ maxWidth: phone ? 270 : undefined }}><RecordNotice holds /></span>
      </div>
      {won > 0 && <List lines={[...(game.content.intro?.lines ?? []).slice(0, phone ? 1 : 3), ...linesAfter(won).map((l) => l.line)]} runs={false} phone={phone} title style={{ right: w * 0.012, bottom: phone ? 58 : 76, width: phone ? 166 : w * 0.178 }} />}
    </Page>
  );
}
const sentence = (x: ReactNode): ReactNode => (typeof x === "string" ? x.charAt(0) + x.slice(1).toLowerCase() : x);

/** A line of his list; one that came with a night won says what it does (content/levels.ts). */
function Won({ of }: { readonly of: (typeof LINES)[number] }) {
  return <span {...useTip({ title: of.line.slice(3), line: `${of.says} On Hard only.` })}>{of.line}</span>;
}
function Line({ line, phone, title }: { readonly line: string; readonly phone: boolean; readonly title: boolean }) {
  const more = LINES.find((x) => x.line === line);
  return <p data-words="story" style={{ marginTop: title ? (phone ? 0 : 4) : phone ? 5 : 11, fontSize: title ? (phone ? 13 : 18) : phone ? "var(--fs-lg)" : 24, lineHeight: title ? 1.2 : undefined, paddingLeft: "1.25em", textIndent: "-1.25em" }}>{more === undefined ? line : <Won of={more} />}</p>;
}

/** His list as it hangs over the roof; on the title (`title`) from the chimney there. */
function List(props: { readonly lines: readonly string[]; readonly runs: boolean; readonly phone: boolean; readonly title?: boolean; readonly children?: ReactNode; readonly style: CSSProperties }) {
  const [head, ...rest] = props.lines, { runs, phone, title = false } = props;
  return (
    <div style={{ position: "absolute", transform: "rotate(-1.6deg)", ...props.style, ...(runs ? { animation: `r-list ${THERE - LIST}ms ${LIST}ms cubic-bezier(.3,.1,.3,1) both` } : {}) }}>
      <div className="r-list" style={{ padding: title ? (phone ? "5px 9px 14px" : "12px 18px 22px") : phone ? "10px 18px 18px" : "20px 32px 34px" }}>
        <p className="display" data-words="story" style={{ fontSize: title ? (phone ? 21 : 36) : phone ? 28 : 52, lineHeight: 0.95, fontFamily: "var(--font-display)", letterSpacing: ".03em" }}>{head}</p>
        {rest.map((l) => <Line key={l} line={l} phone={phone} title={title} />)}
        {props.children !== undefined && <div style={{ marginTop: phone ? 9 : 20 }}>{props.children}</div>}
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
        <List lines={screen.lines.map((l) => introLine(l).text)} runs={!there} phone={phone} style={{ left: w * (phone ? 0.3 : 0.385), top: h * (phone ? 0.36 : 0.535), width: phone ? 330 : 470 }}>
          {cloneElement(button, { className: "i-press", words: { title: "Go anyway", line: "The night begins." }, children: "Go anyway" })}
        </List>
      </Page>
    </div>
  );
}
export const drawFirstPage = (drawn: IntroDrawn): ReactNode => <FirstPage {...drawn} />;
