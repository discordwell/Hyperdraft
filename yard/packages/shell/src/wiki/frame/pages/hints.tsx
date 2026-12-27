// What helps: what a run can be about, and what one gets wrong at first. A hint points at a door and does not walk through
// it.
//
// The owner, 2026-12-24: "If it provides gameplay hints I think that's actually good"; and of a hint that gives the answer:
// "I don't want to destroy the magic".

import { useEffect, useRef } from "react";
import type { DeckEntry } from "../../../../../wiki/src/entries.ts";
import { hintAt } from "../../../../../wiki/src/entries.ts";
import { CARD_W, CardBox, Copy, Head, Pic, Plain, SmallAsks, To, Txt, cls } from "../bits.tsx";
import { entry, headOf } from "../made.ts";
import { useFrame } from "../state.ts";

/** How many of a way's first cards stand with it, and the room between them: each is whole, for its words are read here (a player by hand, 27 December 2026). */
const BEGINS = 3, BETWEEN = 8;

/** `asked`: the place of the hint that led here, which stands lit and in sight. */
export function HintsPage(props: { readonly asked: string | null }) {
  const { w, form, draw } = useFrame();
  const lit = useRef<HTMLElement | null>(null);
  useEffect(() => {
    lit.current?.scrollIntoView({ block: "center" });
  }, [props.asked]);
  /** What the hint with this head has on it: the one that is asked for is lit. */
  const marks = (head: string, own: string) => (hintAt(head) === props.asked ? { className: cls(own, "wk-asked-for"), ref: (el: HTMLElement | null) => void (lit.current = el) } : { className: own });
  const { plans, mistakes, say, sections } = w.e;
  const wide = CARD_W[form].step;
  return (
    <div className="wk-hints">
      <Head name={headOf(w, "hints")}>
        <p>{sections.hints?.line ?? "Nothing here tells you what to do."}</p>
      </Head>
      {plans.length > 0 && (
        <div className="wk-abouts">
          {plans.map((p) => {
            const begins = p.begins ?? [], cards = begins.filter((to) => to.startsWith("c:")).slice(0, BEGINS);
            const n = p.group === undefined ? 0 : w.e.cards.filter((c) => c.group === p.group).length;
            return (
              <div key={p.name} {...marks(p.name, "wk-aboutc")}>
                <div className="wk-begin" style={{ gap: BETWEEN, width: BEGINS * wide + (BEGINS - 1) * BETWEEN, height: Math.round(wide / draw.shape) }}>
                  {cards.map((to) => (
                    <CardBox key={to} id={to.slice(2)} at="step" />
                  ))}
                </div>
                <div>
                  <h3>{p.name}</h3>
                  {p.text.map((t, i) => (
                    <p key={i}>
                      <Txt text={t} />
                    </p>
                  ))}
                  <p className="wk-from">
                    {begins.length > 0 && "Begins with "}
                    {begins.map((to, i) => (
                      <span key={to}>
                        {i > 0 && ", "}
                        <To to={to} className="wk-k">
                          <Plain text={w.at.get(to)?.it.name ?? ""} />
                        </To>
                      </span>
                    ))}
                    {begins.length > 0 && ". "}
                    {n > 0 && <To to={`/cards?group=${p.group}`}>All {n}</To>}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {mistakes.length > 0 && (
        <>
          <h2>What one gets wrong at first</h2>
          <ol className="wk-wrongs">
            {mistakes.map((m) => (
              <li key={m.head} {...marks(m.head, "wk-wrong")}>
                <Pic pic={m.pic ?? say.helper?.pic ?? null} w={form !== "desk" ? 72 : 104} h={form !== "desk" ? 60 : 84} />
                <div>
                  <b>{m.head}</b>
                  <p>
                    <Txt text={m.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

// ---- decks that are ready to play, in the games that have them ---------------------------------------------------------

function DeckTile(props: { readonly of: DeckEntry }) {
  const { form } = useFrame();
  const { of } = props;
  return (
    <To to={`d:${of.id}`} className="wk-evt">
      <Pic pic={of.pic ?? (of.cards[0] === undefined ? null : `c:${of.cards[0].id}`)} w={form !== "desk" ? 180 : 260} h={form !== "desk" ? 100 : 146} fit="cover" />
      <b>
        <Plain text={of.name} />
      </b>
      <p>
        <Plain text={of.line} />
      </p>
    </To>
  );
}

export function DecksPage() {
  const { w } = useFrame();
  return (
    <div>
      <Head name={headOf(w, "decks")}>
        <p>{w.e.sections.decks?.line ?? "Ready to play as they are."}</p>
      </Head>
      <div className="wk-eg">
        {w.e.decks.map((d) => (
          <DeckTile key={d.id} of={d} />
        ))}
      </div>
    </div>
  );
}

export function DeckPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w } = useFrame();
  const d = entry(w, "d", props.id);
  if (d === null) return null;
  const n = d.cards.reduce((s, c) => s + c.n, 0);
  return (
    <div>
      <Head name={d.name}>
        <p>{n} cards</p>
        <Copy />
      </Head>
      <p className="wk-big">
        <Plain text={d.line} />
      </p>
      {(d.text ?? []).map((t, i) => (
        <p key={i}>
          <Txt text={t} />
        </p>
      ))}
      <SmallAsks on={`d:${d.id}`} asked={props.ask} />
      <div className="wk-cg wk-under">
        {d.cards.map((c) => (
          <div key={c.id} className="wk-many">
            <CardBox id={c.id} at="list" hold />
            {c.n > 1 && <b>×{c.n}</b>}
          </div>
        ))}
      </div>
    </div>
  );
}
