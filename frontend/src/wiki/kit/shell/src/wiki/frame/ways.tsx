// The ways through an event, each with what it asks and what it gives: large on its page, and a line each in an answer,
// beside a thing or to what was typed. An answer has an end: as many stand there as there is room for, each whole, and how
// many more there are leads to the page.

import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import type { EventEntry, Way } from "../../../../wiki/src/entries.ts";
import { Plain, Things, To, Txt } from "./bits.tsx";
import { cap, untold } from "./made.ts";
import { useFrame } from "./state.ts";

const PEEK = "[data-wk-peek]";
/**
 * Hides of a list what does not fit in the box it stands in, from the last up, each whole; the list's own last line says how
 * many those are. It is done on the page before anything is seen, and before the box finds its place by its size (Peek.tsx).
 */
function useFits(): RefObject<HTMLUListElement | null> {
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

const Asks = ({ way }: { readonly way: Way }): ReactNode =>
  way.asks !== undefined && (
    <i className="wk-asks">
      <Txt text={cap(way.asks)} />
    </i>
  );

/** Every way through an event, what it asks and what it gives. */
export function WaysOf(props: { readonly of: EventEntry }) {
  const { w, reached } = useFrame();
  const { of } = props, ways = of.ways ?? [];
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
              <div key={i} className="wk-way">
                <header>
                  <b>
                    <Plain text={way.name} />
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

/** The same in few words: a line for each way, as many as its box has room for. */
export function WayLines(props: { readonly of: EventEntry }) {
  const { of } = props, ways = of.ways ?? [];
  const list = useFits();
  return (
    <>
      {of.text !== undefined && (
        <p>
          <Txt text={of.text} />
        </p>
      )}
      {ways.length > 0 && (
        <ul className="wk-waylines" ref={list}>
          {ways.map((way, i) => (
            <li key={i}>
              <b>
                <Plain text={way.name} />
              </b>{" "}
              <Asks way={way} /> <Txt text={cap(way.gives)} />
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
