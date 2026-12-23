// What the "?" opens: the signs of the page under it, each as it is drawn there, with two to six words (`wiki/signs.ts`). It adds nothing to that
// page, is read at once without turning anything, and the whole wiki is one press away (asked for so, 2026-12-23).
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { picture } from "../../look/art.ts";
import { Icon, Turns } from "../../look/icon.tsx";
import { harderAt } from "../../rules/siege.ts";
import type { StopKind } from "../../rules/types.ts";
import { type SignId, type SignLine, signsOf } from "../../wiki/signs.ts";
import { BOOK } from "../../wiki/words.ts";
import { Box, Mark, StopBadge } from "../marks.tsx";
import { Hovers, PartArt, To } from "./bits.tsx";

/** What stands on that page, as far as its signs say it: the numbers are its own, so that each is found again. */
export type OnPage = { readonly page: { readonly at: string } | { readonly ask: string }; readonly blood: number; readonly containers: number; readonly day: number; readonly lights: number };

/** One bay of hers, cut out of her picture: left, top, width and height there. */
const BAY = [766, 58, 248, 330] as const;
function Bay({ high }: { readonly high: number }) {
  const [im, setIm] = useState<HTMLImageElement | null>(null), k = high / BAY[3];
  useEffect(() => { let gone = false; void picture("bays-sperm").then((is) => { if (!gone) setIm(is); }); return () => { gone = true; }; }, []);
  return <i style={{ display: "block", width: BAY[2] * k, height: high, ...(im === null ? {} : { background: `url(${im.src}) ${-BAY[0] * k}px ${-BAY[1] * k}px / ${im.width * k}px auto no-repeat` }) }} />;
}
const Ring = ({ size, children }: { readonly size: number; readonly children: ReactNode }) => <span className="hb-sign-ring"><svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true"><circle cx={40} cy={40} r={36} fill="none" stroke="#f3dccb" strokeWidth={4} strokeDasharray="15.6 3.25" pathLength={226} /></svg>{children}</span>;
/** The quarters of the city as the bar has them, one of them out. */
const Windows = ({ size }: { readonly size: number }) => <svg viewBox="0 0 45 27" height={size} aria-hidden="true">{Array.from({ length: 15 }, (_, i) => <rect key={i} x={9 * (i % 5)} y={9.5 * Math.floor(i / 5)} width={6.4} height={7} fill={i === 4 ? "none" : "var(--game-lamp)"} stroke={i === 4 ? "#6d5a68" : "none"} />)}</svg>;

/** `k`: how large, against a desk. */
function drawn(id: SignId, on: OnPage, k: number): ReactNode {
  const n = (x: ReactNode): ReactNode => <b>{x}</b>, drop = <span style={{ color: "#e0405a", display: "grid" }}><Icon id="bleeds" size={26 * k} /></span>;
  switch (id) {
    case "hull": return <b style={{ fontSize: "1.8em" }}>54</b>;
    case "pull": return <Ring size={66 * k}>{n("7/12")}</Ring>;
    case "caught": return <span style={{ color: "#ffe6a3" }}><Icon id="caught" size={30 * k} /></span>;
    case "never": case "far": return <Icon id={id} size={30 * k} />;
    case "dots": return <><Icon id="edge" size={28 * k} />{n(9)}<Turns n={2} size={24 * k} /></>;
    case "grip": return <>{n(3)}<PartArt id="palm" style={{ width: 58 * k, height: 62 * k }} /></>;
    case "edge": case "block": return <><Icon id={id} size={28 * k} />{n(9)}</>;
    case "wound": return <>{drop}{n(9)}</>;
    case "rib": return <Bay high={66 * k} />;
    case "draws": return <><Icon id="draws" size={28 * k} />{n(9)}</>;
    case "spent": return <><Icon id="spent" size={28 * k} />{n(2)}</>;
    case "way": return <svg viewBox="0 0 90 24" width={90 * k} height={24 * k} aria-hidden="true" fill="none"><path d="M3 18C30 2 58 4 87 14" stroke="#e8b7ac" strokeWidth={5} strokeLinecap="round" /><path d="M30 1L33 15M60 1.5L58 15" stroke="#fff" strokeWidth={3} /></svg>;
    case "price": return <span style={{ display: "grid", gap: 2 }}>{[0, 1, 2].map((i) => <Box key={i} i={i} size={18 * k} />)}</span>;
    case "press": return <span className="hb-sign-press"><Mark name="go" size={18 * k} />{BOOK.take}</span>;
    case "gives": return <><Icon id="box" size={28 * k} />{n(2)}</>;
    case "heals": return <>{drop}{n("+7")}</>;
    case "takes": return <><Icon id="day" size={24 * k} />{n(1)}</>;
    case "blood": return <>{drop}{n(on.blood)}</>;
    case "container": return <><Box i={0} size={15 * k} /><Box i={1} size={15 * k} />{n(on.containers)}</>;
    case "day": return <><Icon id="day" size={24 * k} />{n(on.day)}</>;
    case "light": return <><Windows size={28 * k} />{n(on.lights)}</>;
    case "siege": return <span style={{ display: "contents", color: "#ffa99c" }}><Icon id="edge" size={22 * k} /><Icon id="block" size={22 * k} />{n(`+${harderAt(on.lights)}`)}</span>;
    default: return <StopBadge kind={id satisfies StopKind} size={(id === "boss" ? 62 : 52) * k} />;
  }
}

export function Signs({ on, go, close }: { readonly on: OnPage; readonly go: (page: string | null) => void; readonly close: () => void }) {
  const root = useRef<HTMLDivElement>(null), k = innerHeight <= 500 ? 0.62 : 1, { page, bar } = signsOf("ask" in on.page ? on.page.ask : on.page.at);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  const row = ({ id, to, name, says }: SignLine): ReactNode => {
    const inside = <><span>{drawn(id, on, k)}</span><span>{name && <b>{name}</b>}{says}</span></>;
    return <li key={id}>{to === null ? <div>{inside}</div> : <To to={to}>{inside}</To>}</li>;
  };
  const list = (lines: readonly SignLine[], rows: number): ReactNode => lines.length > 0 && <ul style={{ ["--rows" as string]: Math.min(rows, lines.length) }}>{lines.map(row)}</ul>;
  return (
    <Hovers go={go}>
      <div ref={root} className="hb hb-signs" data-shelf="how" tabIndex={-1}>
        <header><h1>{BOOK.signs}</h1><button type="button" className="hb-signs-close" aria-label={BOOK.close} onClick={close}><Mark name="close" size={24} /></button></header>
        <div>{list(page, page.length > 10 && k === 1 ? 7 : 5)}{list(bar.filter((s) => s.id !== "siege" || harderAt(on.lights) > 0), 5)}</div>
        <footer><button type="button" className="hb-press" data-control="wiki-whole" onClick={() => go(null)}>{BOOK.whole}</button></footer>
      </div>
    </Hovers>
  );
}
