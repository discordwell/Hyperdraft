// The ways through an event, each with what it asks and what it gives: large on its page, and a line each in an answer,
// beside a thing or to what was typed. An answer has an end: as many stand there as there is room for, each whole, and how
// many more there are leads to the page.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { EventEntry, Way } from "../../../../wiki/src/entries.ts";
import { wayName } from "../../../../wiki/src/entries.ts";
import { Plain, Things, To, Txt, cls, useInSight } from "./bits.tsx";
import { cap, costs, untold } from "./made.ts";
import { useFrame } from "./state.ts";

const PEEK = "[data-wk-peek]";
/**
 * Hides of a list what does not fit in the box it stands in, from the last up, each whole; the list's own last line says how
 * many those are. It is done on the page before anything is seen, and before the box finds its place by its size (Peek.tsx).
 */
function useFits() {
  const { form } = useFrame();
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const box = list.current?.closest<HTMLElement>(`${PEEK}, .wk-shown`) ?? null;
    if (list.current === null || box === null) return;
    const lines = [...list.current.children] as HTMLElement[], more = lines.pop()!, all = box.closest<HTMLElement>(".wk-found");
    for (const el of lines) el.hidden = false;
    more.hidden = true;
    // Upright on a phone the short answer is a sheet, which slides.
    if (form === "tall" && box.matches(PEEK)) return;
    // On a phone the answer to what was typed stands over the lists, and the two slide as one.
    const over = (): boolean => box.scrollHeight > box.clientHeight + 1 || (all !== null && box.offsetHeight > all.clientHeight);
    for (let k = lines.length - 1; k > 0 && over(); k--) {
      lines[k]!.hidden = true;
      more.hidden = false;
      more.querySelector("[data-wk-rest]")!.textContent = `and ${lines.length - k} more`;
    }
  });
  return list;
}

/** What it asks: on its page beside its name, over what it gives; `inLine`, where the two stand one behind the other. */
const Asks = ({ way, inLine }: { readonly way: Way; readonly inLine?: true }): ReactNode =>
  way.asks !== undefined && (
    <i className="wk-asks">
      <Txt text={inLine === true ? costs(way.asks) : cap(way.asks)} />
    </i>
  );

/** For an answer of a few lines: the ways of an event with the one that was asked for before the others, and whether it is there. */
function inOrder(of: EventEntry, first: string | null | undefined): { readonly ways: readonly Way[]; readonly asked: boolean } {
  const all = of.ways ?? [], own = first == null ? undefined : all.find((w) => w.id === first);
  return own === undefined ? { ways: all, asked: false } : { ways: [own, ...all.filter((w) => w !== own)], asked: true };
}

/**
 * Every way through an event, what it asks and what it gives, in their order. `asked`: the one that led here, marked and in
 * sight. Regression (a newcomer, 2026-12-28): it stood before the others, and a case's steps read Three, One, Two.
 */
export function WaysOf(props: { readonly of: EventEntry; readonly asked?: string | null }) {
  const { w, reached } = useFrame();
  const { of, asked } = props, ways = of.ways ?? [];
  const lit = useRef<HTMLDivElement>(null);
  useInSight(lit, asked);
  return (
    <>
      {of.text !== undefined && (
        <p className="wk-big">
          <Txt text={of.text} />
        </p>
      )}
      {ways.length > 0 && (
        <div className="wk-waysof">
          {ways.map((way, i) => {
            const leads = (way.leads ?? []).filter((to) => !untold(w.at.get(to), reached));
            return (
              <div key={i} ref={way.id === asked ? lit : undefined} className={cls("wk-way", way.id === asked && "wk-asked-for")}>
                <header>
                  <b>
                    <Plain text={wayName(way)} />
                  </b>
                  <Asks way={way} />
                </header>
                <p>
                  <Txt text={cap(way.gives)} />
                </p>
                {leads.length > 0 && <Things of={leads.filter((to) => !to.startsWith("c:"))} />}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

/** The same in few words: a line for each way, as many as its box has room for. What holds for all of them stands on the page where one of them is asked for. */
export function WayLines(props: { readonly of: EventEntry; readonly first?: string | null }) {
  const { of } = props, { ways, asked } = inOrder(of, props.first);
  const list = useFits();
  return (
    <>
      {of.text !== undefined && !asked && (
        <p>
          <Txt text={of.text} />
        </p>
      )}
      {ways.length > 0 && (
        <ul className="wk-waylines" ref={list}>
          {ways.map((way, i) => (
            <li key={i}>
              <b>
                <Plain text={wayName(way)} />
              </b>{" "}
              <Asks way={way} inLine /> <Txt text={cap(way.gives)} />
            </li>
          ))}
          <li hidden>
            <To to={`v:${of.id}`} className="wk-more-to">
              <span data-wk-rest="" />
            </To>
          </li>
        </ul>
      )}
    </>
  );
}
