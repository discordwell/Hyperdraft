// The game's words: the ones that are needed first in plain sentences, the signs over a foe, and all of them by what they
// are about, each sign beside its word; and one of them, with the cards that speak of it.

import { useEffect, useRef } from "react";
import type { WordEntry } from "../../../../../wiki/src/entries.ts";
import { bare, signAt } from "../../../../../wiki/src/entries.ts";
import { Cards, Copy, Exact, Gl, Head, Plain, SmallAsks, Things, To, cls, unsaid } from "../bits.tsx";
import { cap, entry, headOf, once, signTold, untold } from "../made.ts";
import { useFrame, useReading } from "../state.ts";

const plainly = (x: WordEntry): string => x.plain ?? bare(x.short);
/** Where a game's signs stand, where it says nothing else of one (entries.ts `SignEntry.under`) and has no word of its own for it (`Say.over`). */
const OVER_A_FOE = "Over a foe";

/** `asked`: the place of the sign that led here, which stands lit and in sight with what it means. */
export function WordsPage(props: { readonly asked?: string | null }) {
  const { w, form, reached } = useFrame(), { opened } = useReading();
  const { wordGroups } = w.e, signs = w.e.signs.filter((s) => signTold(w, s, reached, opened)), over = w.e.say.over ?? OVER_A_FOE;
  const words = w.e.words.filter((x) => !untold(w.at.get(`t:${x.id}`), reached));
  const first = words.filter((x) => x.first !== undefined).sort((a, b) => a.first! - b.first!);
  const groups = [...wordGroups.map((g) => ({ ...g, words: words.filter((x) => x.group === g.id) })), { id: "", name: wordGroups.length === 0 ? "" : "Others", words: words.filter((x) => !wordGroups.some((g) => g.id === x.group)) }].filter((g) => g.words.length > 0);
  const lit = useRef<HTMLDivElement>(null);
  useEffect(() => {
    lit.current?.scrollIntoView({ block: "center" });
  }, [props.asked]);
  const large = form !== "desk" ? 38 : 50, small = form !== "desk" ? 26 : 34;
  return (
    <div className="wk-words">
      <Head name={headOf(w, "words")}>
        <p>{w.e.sections.words?.line ?? (first.length > 0 ? "The ones you need first, in plain words." : "")}</p>
      </Head>
      {first.length > 0 && (
        <div className="wk-firsts">
          {first.map((x) => (
            <To key={x.id} to={`t:${x.id}`} className="wk-first">
              <Gl name={x.sign} size={large} />
              <b>{cap(x.name)}</b>
              <p>
                <Plain text={plainly(x)} />
              </p>
            </To>
          ))}
        </div>
      )}
      {once(signs.map((s) => s.under ?? over)).map((head) => (
        <section key={head}>
          <h2>{head}</h2>
          <div className="wk-signs2">
            {signs.filter((s) => (s.under ?? over) === head).map((s) => {
              const on = signAt(s) === props.asked;
              return (
                <div key={`${s.sign} ${s.name}`} ref={on ? lit : undefined} className={cls("wk-sign", on && "wk-asked-for")} data-wk-say={s.line} tabIndex={0}>
                  <Gl name={s.sign} size={small} />
                  <b>
                    {s.to === undefined ? s.name : <To to={s.to}>{s.name}</To>}
                    {on && (
                      <i>
                        <Plain text={s.line} />
                      </i>
                    )}
                  </b>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <h2>{first.length > 0 || signs.length > 0 ? "All of them" : ""}</h2>
      <div className="wk-allw">
        {groups.map((g) => (
          <section key={g.id}>
            {g.name !== "" && <h3>{g.name}</h3>}
            {g.words.map((x) => (
              <To key={x.id} to={`t:${x.id}`}>
                {x.sign !== undefined && <Gl name={x.sign} size={24} />}
                {cap(x.name)}
              </To>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

/** How many cards stand on a word's page before the rest is one press away. */
const SOME = 6;
/** A few of many, from all over the list. */
const few = <T,>(xs: readonly T[], most: number): readonly T[] => (xs.length <= most ? xs : xs.filter((_, i) => i % Math.ceil(xs.length / most) === 0).slice(0, most));

/** The cards and the relics that speak of a word. */
export function Speaking(props: { readonly of: WordEntry }) {
  const { w } = useFrame();
  const { cards, relics } = w.speaking(props.of.id);
  const some = few(cards.length > SOME ? cards.filter((c) => c.starts === undefined) : cards, SOME);
  const more = cards.length > some.length;
  return (
    <>
      {some.length > 0 && (
        <section className="wk-friends">
          <h3>
            {more ? `${cards.length} cards speak of it` : cards.length === 1 ? "The card that speaks of it" : "Cards that speak of it"}
            {more && <To to={`/cards?q=${encodeURIComponent(props.of.name)}`}>all of them</To>}
          </h3>
          <Cards ids={some.map((c) => c.id)} />
        </section>
      )}
      {relics.length > 0 && (
        <section className="wk-friends">
          <h3>{cap(w.e.say.relic?.[1] ?? "relics")} that do</h3>
          <Things of={relics.slice(0, 10).map((r) => `r:${r.id}`)} />
        </section>
      )}
    </>
  );
}

export function WordPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, form } = useFrame();
  const x = entry(w, "t", props.id);
  if (x === null) return null;
  const said = plainly(x), exact = x.exact ?? [], besides = bare(x.short) === said ? null : unsaid(x.short, exact);
  return (
    <div className="wk-one-word">
      <div className="wk-wordtop">
        {x.sign !== undefined && (
          <span className="wk-bigsign">
            <Gl name={x.sign} size={form !== "desk" ? 84 : 150} />
          </span>
        )}
        <div>
          <h1>{cap(x.name)}</h1>
          <p className="wk-big">
            <Plain text={said} />
          </p>
          <Copy />
        </div>
      </div>
      <div className="wk-cols">
        <SmallAsks on={`t:${x.id}`} asked={props.ask} />
        <Exact lines={[...(besides === null ? [] : [besides]), ...exact]} later={x.later} of={`t:${x.id}`} />
      </div>
      <Speaking of={x} />
    </div>
  );
}
