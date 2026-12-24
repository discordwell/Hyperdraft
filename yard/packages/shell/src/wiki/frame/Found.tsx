// What the search finds as one types: small questions that were asked before, and entries by their sections; beside the
// list the one that is chosen, whole enough that most who ask need go no further.
//
// The owner, 2026-12-24: "I like search features."

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { Ask, Reached, SectionId } from "../../../../wiki/src/entries.ts";
import { bare, pathOf } from "../../../../wiki/src/entries.ts";
import { find, shownOf } from "../../../../wiki/src/find.ts";
import { CARD_W, Face, Gl, Pic, Plain, Row, Txt, Wide, cls, lineOf, useShut } from "./bits.tsx";
import { WaysOf } from "./pages/events.tsx";
import type { Wiki } from "./made.ts";
import { cap, headOf, picOf, shutBy, untold } from "./made.ts";
import { Short } from "./Peek.tsx";
import type { Frame, LitPage } from "./state.ts";
import { useFrame, useReading } from "./state.ts";

/** One line of what was found: an entry, or a question on its page. */
export type Result = { readonly to: string; readonly ask?: Ask };
type Part = { readonly head: string; readonly asked: boolean; readonly all: { readonly n: number; readonly to: string } | null; readonly rows: readonly Result[] };
/** In the order the eye goes, which is the order the arrows go. `wide`: too many for one column. */
export type Results = { readonly parts: readonly Part[]; readonly order: readonly Result[]; readonly wide: boolean };

/** More than so many stand in two columns. */
const ONE_COLUMN = 7;

/** What a typed line finds; null while it says nothing to look for. */
export function resultsOf(w: Wiki, line: string, at: Reached, opened: ReadonlySet<string>): Results | null {
  const found = find(w.index(), line);
  if (found === null) return null;
  const told = (to: string): boolean => !untold(w.at.get(to), at);
  // An answer about what is still ahead waits with it.
  const open = (to: string): boolean => shutBy(w.at.get(to)?.it, at, opened, to) === null;
  const shown = shownOf({ ...found, hits: found.hits.filter((h) => told(h.doc.to)), asks: found.asks.filter((a) => open(a.ask.on)) });
  const asks: Part[] = shown.asks.length === 0 ? [] : [{ head: "Asked before", asked: true, all: null, rows: shown.asks.map((a) => ({ to: a.ask.on, ask: a.ask })) }];
  const rest = shown.groups.map((g): Part => ({
    head: headOf(w, g.section),
    asked: false,
    all: g.all === undefined ? null : { n: g.all, to: `/${g.section satisfies SectionId}?q=${encodeURIComponent(line.trim())}` },
    rows: g.hits.map((h) => ({ to: h.doc.to })),
  }));
  const parts = shown.asksFirst ? [...asks, ...rest] : [...rest, ...asks];
  return { parts, order: parts.flatMap((p) => p.rows), wide: shown.many > ONE_COLUMN };
}

/** Where a result leads: an entry's page, or the question on it. */
export const leadsTo = (r: Result): string => (r.ask === undefined ? r.to : askedAt(r.ask));
/** The page a question stands on, with the question lit. */
export const askedAt = (a: Ask): string => `${pathOf(a.on)}?ask=${a.id}`;

/** What the line finds; for the root, which gives the frame to all others. */
export function useResults(line: string, frame: Frame): Results | null {
  const { w, reached } = frame, { opened } = useReading();
  return useMemo(() => (line.trim() === "" ? null : resultsOf(w, line, reached, opened)), [w, line, reached, opened]);
}

export function Found(props: { readonly found: Results | null; readonly chosen: number; readonly lit: LitPage; readonly line: string; readonly onChoose: (n: number) => void; readonly more?: (line: string) => ReactNode }) {
  const { w } = useFrame();
  const { found, chosen } = props;
  const list = useRef<HTMLDivElement>(null);
  // (A browser's scrolling may answer with a promise, which React would take for the way to undo this.)
  useEffect(() => {
    list.current?.querySelector(`[data-wk-n="${chosen}"]`)?.scrollIntoView({ block: "nearest" });
  }, [chosen, found]);
  if (found === null || found.order.length === 0)
    return (
      <div className="wk-found" data-wk-found="">
        <div className="wk-none">
          <b>Nothing by that name.</b>
          <p>Try a word from the card, a number, or what the thing looks like.</p>
          {props.more?.(props.line)}
        </div>
      </div>
    );
  const at = found.order[Math.min(chosen, found.order.length - 1)]!;
  let n = 0;
  return (
    <div className={cls("wk-found", found.wide && "wk-wide")} data-wk-found="">
      <div className="wk-hits" ref={list}>
        {found.parts.map((p) => (
          <section key={p.head} className={p.asked ? "wk-asked" : ""}>
            <h3>
              {p.head}
              {p.all !== null && (
                <a href={`#${p.all.to}`} data-wk-to={p.all.to}>
                  all {p.all.n}
                </a>
              )}
            </h3>
            {p.rows.map((r) => {
              const i = n++;
              return r.ask === undefined ? (
                <Row key={r.to} to={r.to} n={i} on={i === chosen} />
              ) : (
                <a key={r.ask.id} className={cls("wk-row wk-question", i === chosen && "wk-on")} href={`#${askedAt(r.ask)}`} data-wk-to={askedAt(r.ask)} data-wk-n={i}>
                  <span>
                    <b>{r.ask.q}</b>
                    <i>{bare(r.ask.a)}</i>
                  </span>
                </a>
              );
            })}
          </section>
        ))}
        {props.more?.(props.line)}
      </div>
      <div className="wk-shown" key={at.ask?.id ?? at.to}>
        {at.ask === undefined ? <Preview to={at.to} lit={props.lit} /> : <Answered ask={at.ask} />}
      </div>
    </div>
  );
}

/** A question with its answer, and under it what it is about. */
export function Answered(props: { readonly ask: Ask }) {
  const { w } = useFrame();
  const x = w.at.get(props.ask.on);
  return (
    <>
      <h2>{props.ask.q}</h2>
      <p className="wk-answer">
        <Txt text={props.ask.a} />
      </p>
      {x !== undefined && (
        <a className="wk-about" href={`#${pathOf(x.to)}`} data-wk-to={x.to}>
          <Pic pic={picOf(w, x.to)} w={64} h={52} />
          <span>
            <b>{cap(x.it.name)}</b>
            <Plain text={lineOf(x)} />
          </span>
        </a>
      )}
    </>
  );
}

function Preview(props: { readonly to: string; readonly lit: LitPage }) {
  const { w, draw, form, reached } = useFrame();
  const shut = useShut();
  const x = w.at.get(props.to);
  if (x === undefined || untold(x, reached)) return null;
  if (shut(x) !== null) return <Short to={props.to} thing={null} lit={props.lit} go={false} />;
  switch (x.kind) {
    case "c": {
      const width = CARD_W[form].pair, high = Math.round(width / draw.shape), tiers = Math.max(draw.tiers(x.it.id), x.it.tiers.length);
      return (
        <div className="wk-two">
          {[0, 1].filter((t) => t < tiers).map((t) => (
            <div key={t} style={{ width, height: high }}>
              <Face id={x.it.id} tier={t} w={width} />
            </div>
          ))}
        </div>
      );
    }
    case "e":
      return (
        <>
          <div className="wk-stand">
            <Pic pic={x.to} w={280} h={210} alt={x.it.name} />
          </div>
          <Short to={x.to} thing={null} lit={props.lit} go={false} />
        </>
      );
    case "r":
      return (
        <>
          <div className="wk-stand">
            <Pic pic={x.to} w={150} h={150} alt={x.it.name} />
          </div>
          <h2>{x.it.name}</h2>
          <p>
            <Txt text={x.it.text} />
          </p>
        </>
      );
    case "v":
      return (
        <>
          {x.it.pic !== undefined && <Wide pic={x.it.pic} alt={x.it.name} />}
          <h2>{x.it.name}</h2>
          <WaysOf of={x.it} />
        </>
      );
    default: {
      const sign = picOf(w, x.to);
      return (
        <>
          <div className="wk-wtop">
            {sign?.startsWith("glyph:") === true && <Gl name={sign.slice(6)} size={48} />}
            <h2>{cap(x.it.name)}</h2>
          </div>
          <p>
            <Plain text={lineOf(x)} />
          </p>
          {(w.asksOn.get(x.to) ?? []).slice(0, 3).map((a) => (
            <div key={a.id} className="wk-sq">
              <b>{a.q}</b>
              <p>
                <Txt text={a.a} />
              </p>
            </div>
          ))}
        </>
      );
    }
  }
}
