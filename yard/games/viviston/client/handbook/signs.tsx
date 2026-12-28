// What the "?" opens: the signs of the page under it, each as it is drawn there, with two to six words (`wiki/signs.ts`). It adds nothing to that
// page, is read at once without turning anything, and the whole wiki is one press away (asked for so, 2026-12-23).
import { inked } from "../../look/dress.ts";
import { INKS } from "../ink/inks.ts";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { closes } from "../../../../packages/shell/src/ui/click.ts";
import { picture } from "../../look/art.ts";
import { BODY } from "../../look/body/sperm.ts";
import { doors, nowAt } from "../../look/doors.ts";
import { Icon } from "../../look/icon.tsx";
import { wordOf } from "../fight/tokens.ts";
import { harderAt } from "../../rules/siege.ts";
import type { StopKind } from "../../rules/types.ts";
import { type SignId, type SignLine, signsOf } from "../../wiki/signs.ts";
import { BOOK } from "../../wiki/words.ts";
import { Craft } from "../craft.tsx";
import { Box, Mark, StopBadge } from "../marks.tsx";
import { CityPicture } from "../../look/city/picture.tsx";
import { Hovers, PartArt, To } from "./bits.tsx";

/** What stands on that page, as far as its signs say it: the numbers are its own, so that each is found again. */
export type OnPage = { readonly page: { readonly at: string } | { readonly ask: string }; readonly blood: number; readonly containers: number; readonly day: number; readonly lights: number; readonly lightsMax: number; /** Which light goes out when, in this run. */ readonly city: number; readonly chart: { readonly stops: readonly { readonly kind: string; readonly foes: readonly { readonly id: string }[] }[] } };

/** One bay of hers as it stands in a fight: her doors shut over it, and two containers in it. Left, top, width and height of it in her picture. */
const BAY = [772, 14, 238, 388] as const;
function Bay({ high }: { readonly high: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false; const { crate, cubicles, doors: over } = BODY;
    void Promise.all([BODY.picture, over.picture, "box-1", "box-3"].map(picture)).then(([body, sheet, ...boxes]) => {
      const c = ref.current; if (gone || c === null || body === undefined || sheet === undefined) return;
      const k = (high * Math.min(2, devicePixelRatio)) / BAY[3], g = c.getContext("2d") as CanvasRenderingContext2D; c.width = Math.round(BAY[2] * k); c.height = Math.round(BAY[3] * k);
      g.scale(k, k); g.translate(-BAY[0], -BAY[1]); g.drawImage(body, 0, 0, BODY.w, BODY.h);
      boxes.forEach((im, i) => { const at = cubicles[2]![i === 0 ? 0 : 3]!; g.drawImage(im, at.x - crate.wide / 2, at.y + at.high / 2 - crate.high, crate.wide, crate.high); });
      doors(g, sheet, over, nowAt(true, 99, over), 1 / k);
    });
    return () => { gone = true; };
  }, [high]);
  return <canvas ref={ref} style={{ width: (BAY[2] * high) / BAY[3], height: high }} />;
}
const Ring = ({ size, children }: { readonly size: number; readonly children: ReactNode }) => <span className="hb-sign-ring"><svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true"><circle cx={40} cy={40} r={36} fill="none" stroke={inked ? INKS.black : "#f3dccb"} strokeWidth={4} strokeDasharray="15.6 3.25" pathLength={226} /></svg>{children}</span>;

/** `k`: how large, against a desk. */
function drawn(id: SignId, on: OnPage, k: number): ReactNode {
  const n = (x: ReactNode): ReactNode => <b>{x}</b>, drop = <span style={{ color: inked ? INKS.red : "#e0405a", display: "grid" }}><Icon id="bleeds" size={26 * k} /></span>;
  switch (id) {
    case "hull": return <b style={{ fontSize: "1.8em" }}>54</b>;
    case "ring": return <Ring size={76 * k}><b style={{ fontSize: "1.02em" }}>7/12</b></Ring>;
    case "caught": return <span style={{ color: inked ? INKS.blue : "#ffe6a3" }}><Icon id="caught" size={30 * k} /></span>;
    case "far": return inked ? <small>out of reach</small> : <Icon id={id} size={30 * k} />;
    case "dots": return <><Icon id="edge" size={28 * k} />{n(9)}<small>{wordOf(2)}</small></>;
    case "grip": return <>{n(3)}<PartArt id="palm" style={{ width: 58 * k, height: 62 * k }} /></>;
    case "edge": case "block": return <><Icon id={id} size={28 * k} />{n(9)}</>;
    case "wound": return <>{drop}{n(9)}</>;
    case "rib": return <Bay high={76 * k} />;
    case "draws": return <span style={{ display: "flex", alignItems: "center", gap: k === 1 ? 7 : 2 }}>{[1, 1, 0.2].map((lit, i) => <span key={i} style={{ display: "grid", opacity: lit }}><Icon id="draws" size={(k === 1 ? 24 : 19) * k} /></span>)}{n(2)}</span>;
    case "spent": return <><Icon id="spent" size={28 * k} />{n(2)}</>;
    case "way": return <svg viewBox="0 0 90 24" width={90 * k} height={24 * k} aria-hidden="true" fill="none"><path d="M3 18C30 2 58 4 87 14" stroke={inked ? INKS.blue : "#e8b7ac"} strokeWidth={5} strokeLinecap="round" /><path d="M30 1L33 15M60 1.5L58 15" stroke={inked ? INKS.paper : "#fff"} strokeWidth={3} /></svg>;
    case "price": return <span style={{ display: "grid", gap: 2 }}>{[0, 1, 2].map((i) => <Box key={i} i={i} size={18 * k} />)}</span>;
    case "press": return <span className="hb-sign-press"><Mark name="go" size={18 * k} />{BOOK.take}</span>;
    case "gives": return <><Icon id="box" size={28 * k} />{n(2)}</>;
    case "heals": return <>{drop}{n("+7")}</>;
    case "takes": return <><Icon id="day" size={24 * k} />{n(1)}</>;
    case "blood": return <>{drop}{n(on.blood)}</>;
    case "container": return <><Box i={0} size={15 * k} /><Box i={1} size={15 * k} />{n(on.containers)}</>;
    case "day": return <><Icon id="day" size={24 * k} />{n(on.day)}</>;
    case "light": return <><CityPicture w={(k === 1 ? 76 : 60) * k} shown={1.5} of={on.lightsMax} drawn={on.city} lit={on.lights} />{n(on.lights)}</>;
    case "siege": return <span style={{ display: "contents", color: inked ? INKS.red : "#ffa99c" }}><Icon id="edge" size={22 * k} /><Icon id="block" size={22 * k} />{n(`+${harderAt(on.lights)}`)}</span>;
    case "boss": { const lead = on.chart.stops.find((s) => s.kind === "boss")?.foes[0]?.id; return lead === undefined ? <StopBadge kind="boss" size={56 * k} /> : <Craft own id={lead} w={118 * k} />; }
    default: return <StopBadge kind={id satisfies StopKind} size={52 * k} />;
  }
}

export function Signs({ on, go, close, sound }: { readonly on: OnPage; /** The sound's switch, beside what closes it. */ readonly sound: ReactNode; readonly go: (page: string | null) => void; readonly close: () => void }) {
  const root = useRef<HTMLDivElement>(null), k = innerHeight <= 500 ? 0.62 : 1, { page, bar } = signsOf("ask" in on.page ? on.page.ask : on.page.at);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  const row = ({ id, to, name, says }: SignLine): ReactNode => {
    const inside = <><span>{drawn(id, on, k)}</span><span>{name && <b>{name}</b>}{says}</span></>;
    return <li key={id}>{to === null ? <div>{inside}</div> : <To to={to}>{inside}</To>}</li>;
  };
  const list = (lines: readonly SignLine[], rows: number): ReactNode => lines.length > 0 && <ul style={{ ["--rows" as string]: Math.min(rows, lines.length) }}>{lines.map(row)}</ul>;
  return (
    <Hovers go={go}>
      <div ref={root} className="hb hb-signs" data-shelf="how" tabIndex={-1} /* a press beside them takes them away (asked for so by the owner, 2026-12-24) */ onClick={(e) => { if (e.target instanceof Element && e.target.closest("a, button, li") === null) closes(close)(e); }}>
        <header><h1>{BOOK.signs}</h1>{sound}<button type="button" className="hb-signs-close" aria-label={BOOK.close} onClick={close}><Mark name="close" size={24} /></button></header>
        <div>{list(page, page.length > 10 && k === 1 ? 7 : 5)}{list(bar.filter((s) => s.id !== "siege" || harderAt(on.lights) > 0), 5)}</div>
        <footer><button type="button" className="hb-press" data-control="wiki-whole" onClick={() => go(null)}>{BOOK.whole}</button></footer>
      </div>
    </Hovers>
  );
}
