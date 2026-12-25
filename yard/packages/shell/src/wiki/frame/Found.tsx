// What the search finds as one types: first the answer, whole enough that most who ask need go no further, and after it
// the lists it was chosen from, the small questions that were asked before and the entries by their sections.
//
// The owner, 2026-12-24: "I like search features." The owner's Mac, the same day, of the second design: "an answer first and
// lists after it", with the thing beside it "and SEE IT, which leads to the thing on the page".

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { AnyEntry, Ask, HintAt, Reached, SectionId, SignEntry } from "../../../../wiki/src/entries.ts";
import { bare, pathOf, wayAt } from "../../../../wiki/src/entries.ts";
import { cardsAsked, cardsWith, find, shownOf, wayNamed } from "../../../../wiki/src/find.ts";
import { CARD_W, Face, Gl, Pic, Plain, Row, To, Txt, Wide, cls, few, useShut } from "./bits.tsx";
import type { Wiki } from "./made.ts";
import { apartIn, cap, entry, headOf, lineOf, picOf, shutBy, signTold, untold } from "./made.ts";
import { Short } from "./Peek.tsx";
import type { Frame, LitPage } from "./state.ts";
import { useFrame, useReading } from "./state.ts";
import { WayLines } from "./ways.tsx";

/** One line of what was found: an entry, or a question on its page. */
export type Result = { readonly to: string; readonly ask?: Ask; /** The one of its ways that was named: a step of a case. */ readonly way?: string; /** The list of the cards that have this word, by its id; `to` is that list. */ readonly cards?: string };
type Part = { readonly head: string; readonly asked: boolean; readonly all: { readonly n: number; readonly to: string } | null; readonly rows: readonly Result[] };
/** In the order the eye goes, which is the order the arrows go. `wide`: too many for one column. */
export type Results = { readonly parts: readonly Part[]; readonly order: readonly Result[]; readonly wide: boolean };

/** More than so many stand in two columns. */
const ONE_COLUMN = 7;

const NOWHERE: ReadonlySet<string> = new Set();

/** What is still ahead counts for so much less: of two that answer a line alike, the one the player has met comes first. */
const AHEAD = 0.9;
/** And what stands on the page the player was on so much more; where the line is its name, before all others of that name: a step is asked for with the step before one's eyes. */
const HERE = { more: 1.1, named: 1 } as const;

/** What a typed line finds; null while it says nothing to look for. `here`: what is lit on the page the player was on. */
export function resultsOf(w: Wiki, line: string, at: Reached, opened: ReadonlySet<string>, reasons: LitPage["reasons"] = [], here: ReadonlySet<string> = NOWHERE): Results | null {
  const found = find(w.index(), line);
  if (found === null) return null;
  // An answer about what is still ahead waits with it, and so does a sign of it.
  const open = (to: string): boolean => shutBy(w.at.get(to)?.it, at, opened, to) === null;
  const told = (to: string): boolean => ((sign) => (sign === undefined ? !untold(w.at.get(to), at) : signTold(w, sign, at, opened)))(w.signs.get(to));
  // A word that names a stop leads to the stop: where both answer the line, the stop does.
  const both = new Set(found.hits.map((h) => h.doc.to)), twice = (to: string): boolean => both.has(w.stopTells.get(to) ?? "");
  const hits = found.hits.filter((h) => told(h.doc.to) && !twice(h.doc.to)).map((h) => {
    const there = here.has(h.doc.to);
    return { ...h, sum: h.exact ? h.sum + (there ? HERE.named : 0) : h.sum * (there ? HERE.more : 1) * (open(h.doc.to) ? 1 : AHEAD) };
  }).sort((a, b) => Number(b.exact) - Number(a.exact) || b.sum - a.sum);
  const shown = shownOf({ ...found, hits, asks: found.asks.filter((a) => open(a.ask.on)) });
  // Of what was asked before, that comes first which has its reason on the page now.
  const known = new Set(reasons.map((r) => r.ask)), byReason = [...shown.asks].sort((a, b) => Number(b.exact) - Number(a.exact) || Number(known.has(b.ask.id)) - Number(known.has(a.ask.id)));
  const asks: Part[] = shown.asks.length === 0 ? [] : [{ head: "Asked before", asked: true, all: null, rows: byReason.map((a) => ({ to: a.ask.on, ask: a.ask })) }];
  const rest = shown.groups.map((g): Part => ({
    head: headOf(w, g.section),
    asked: false,
    all: g.all === undefined ? null : { n: g.all, to: `/${g.section satisfies SectionId}?q=${encodeURIComponent(line.trim())}` },
    rows: g.hits.map((h) => ({ to: h.doc.to, ...((way) => (way === null ? {} : { way }))(wayNamed(h.doc.entry, line)) })),
  }));
  // Whoever asks which cards have something wants those cards, and after them what it is.
  const word = cardsAsked(w.e, line), first = shown.asks[0]?.itself === true;
  const cards: Part[] = word === null ? [] : [{ head: headOf(w, "cards"), asked: false, all: null, rows: [{ to: `/cards?word=${word}`, cards: word }] }];
  const others = word === null ? rest : rest.filter((p) => p.head !== headOf(w, "cards"));
  const parts = first ? [...asks, ...cards, ...others] : [...cards, ...(shown.asksFirst ? [...asks, ...others] : [...others, ...asks])];
  return { parts, order: parts.flatMap((p) => p.rows), wide: parts.reduce((n, p) => n + p.rows.length, 0) > ONE_COLUMN };
}

/** Where a result leads: an entry's page, or the question on it. */
export const leadsTo = (r: Result): string => (r.ask !== undefined ? askedAt(r.ask) : r.way === undefined ? r.to : wayAt(r.to, r.way));
/** The page a question stands on, with the question lit. */
export const askedAt = (a: Ask): string => `${pathOf(a.on)}?ask=${a.id}`;

/** What the line finds; for the root, which gives the frame to all others. */
export function useResults(line: string, frame: Frame, lit: LitPage): Results | null {
  const { w, reached } = frame, { opened } = useReading();
  const { reasons, things } = lit, here = useMemo(() => new Set(things.map((t) => t.to)), [things]);
  return useMemo(() => (line.trim() === "" ? null : resultsOf(w, line, reached, opened, reasons, here)), [w, line, reached, opened, reasons, here]);
}

export function Found(props: { readonly found: Results | null; readonly chosen: number; readonly lit: LitPage; readonly line: string; readonly more?: (line: string) => ReactNode }) {
  const { w, hard } = useFrame();
  const { found, chosen } = props;
  const list = useRef<HTMLDivElement>(null);
  // Another line, or its first answer again: from the head. On a phone answer and lists go along as one, and bringing the
  // first row in sight took the answer over it away (seen 2026-12-24).
  // (A browser's scrolling may answer with a promise, which React would take for the way to undo this.)
  useEffect(() => {
    if (list.current === null) return;
    if (chosen > 0) list.current.querySelector(`[data-wk-n="${chosen}"]`)?.scrollIntoView({ block: "nearest" });
    else for (const el of [list.current, list.current.parentElement!]) el.scrollTop = 0;
  }, [chosen, found]);
  const parts = useMemo(() => (found?.parts ?? []).map((p) => ({ ...p, apart: apartIn(w, p.rows.map((r) => r.to), hard) })), [w, found, hard]);
  if (found === null || found.order.length === 0)
    return (
      <div className="wk-found" data-wk-found="">
        <div className="wk-shown">
          <h2>Nothing by that name.</h2>
          <p className="wk-answer">Try a word from the card, a number, or what the thing looks like.</p>
        </div>
        <div className="wk-hits">
          <Tries />
          {props.more?.(props.line)}
        </div>
      </div>
    );
  const at = found.order[Math.min(chosen, found.order.length - 1)]!;
  // An event's ways may make the box higher, and end where it can grow no further (ways.tsx).
  const ways = at.ask === undefined && w.at.get(at.to)?.kind === "v";
  let n = 0;
  return (
    <div className={cls("wk-found", found.wide && "wk-wide")} data-wk-found="">
      <div className={cls("wk-shown", ways && "wk-grows")} role="status" key={at.ask?.id ?? leadsTo(at)}>
        {at.cards !== undefined ? <Listed word={at.cards} /> : at.ask === undefined ? <Preview to={at.to} way={at.way} lit={props.lit} /> : <Answered ask={at.ask} lit={props.lit} />}
      </div>
      <div className="wk-hits" ref={list}>
        {parts.map((p) => (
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
              return r.cards !== undefined ? (
                <ListRow key={r.to} word={r.cards} n={i} on={i === chosen} />
              ) : r.ask === undefined ? (
                <Row key={r.to} to={r.to} way={r.way} n={i} on={i === chosen} apart={p.apart.get(r.to)} />
              ) : (
                <a key={r.ask.id} className={cls("wk-row wk-question", i === chosen && "wk-on")} href={`#${askedAt(r.ask)}`} data-wk-to={askedAt(r.ask)} data-wk-n={i}>
                  <span>
                    <b>{r.ask.q}</b>
                    <i>{few(bare(r.ask.a))}</i>
                  </span>
                </a>
              );
            })}
          </section>
        ))}
        {props.more?.(props.line)}
      </div>
    </div>
  );
}

/** "34 cards with Key". */
const listName = (w: Wiki, word: string): string => ((n) => `${n} ${n === 1 ? "card" : "cards"} with ${cap(entry(w, "t", word)?.name ?? word)}`)(cardsWith(w.e, word).length);

/** So many of the cards that have a word its row names: with all 68 of one game's keys it was half the page high. */
const NAMED = 4;
/** The row that leads to the list of the cards that have a word. */
function ListRow(props: { readonly word: string; readonly n: number; readonly on: boolean }) {
  const { w } = useFrame(), { word } = props, all = cardsWith(w.e, word);
  return (
    <To to={`/cards?word=${word}`} n={props.n} className={cls("wk-row", props.on && "wk-on")}>
      <Pic pic={picOf(w, `t:${word}`)} w={74} h={46} fit="contain" />
      <span>
        <b>{listName(w, word)}</b>
        <i>{`${all.slice(0, NAMED).map((c) => c.name).join(", ")}${all.length > NAMED ? ` and ${all.length - NAMED} more` : ""}`}</i>
      </span>
    </To>
  );
}

/** So many of them are drawn in the answer, by how much room there is. */
const DRAWN = { desk: 6, phone: 3, tall: 4 } as const;
/** The cards that have a word, as the answer to who asks for them: the first of them drawn, and the way to all. */
function Listed(props: { readonly word: string }) {
  const { w, draw, form } = useFrame(), all = cardsWith(w.e, props.word), wide = form !== "desk" ? CARD_W.phone.step : CARD_W.desk.step;
  return (
    <>
      <h2>{listName(w, props.word)}</h2>
      <div className="wk-fewcards">
        {all.slice(0, DRAWN[form]).map((c) => (
          <To key={c.id} to={`c:${c.id}`}>
            <span style={{ display: "block", width: wide, height: Math.round(wide / draw.shape) }}>
              <Face id={c.id} tier={0} w={wide} />
            </span>
          </To>
        ))}
      </div>
      <div className="wk-leads">
        <To to={`/cards?word=${props.word}`} className="wk-btn">
          {all.length === 1 ? "To the card" : `All ${all.length} of them`}
        </To>
      </div>
    </>
  );
}

/** Questions one could type instead, the game's own: each asks itself when it is pressed. */
function Tries() {
  const { w } = useFrame();
  const tries = w.e.say.examples ?? [];
  return tries.length === 0 ? null : (
    <div className="wk-tries">
      <h3>Or ask</h3>
      {tries.map((q) => (
        <button key={q} type="button" className="wk-try" data-wk-ask={q}>
          {q}
        </button>
      ))}
    </div>
  );
}

/** A question with its answer, before it what the page has to say to it now, what it is about drawn under it, and the way there. */
export function Answered(props: { readonly ask: Ask; readonly lit: LitPage }) {
  const { w } = useFrame();
  const { ask, lit } = props;
  const x = w.at.get(ask.on), now = (lit.reasons ?? []).filter((r) => r.ask === ask.id);
  return (
    <>
      <h2>{ask.q}</h2>
      {now.length > 0 && (
        <ul className="wk-reasons">
          {now.map((r) => (
            <li key={r.says}>
              <em>Now</em>
              <span>
                <Txt text={r.says} />
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="wk-answer">
        <Txt text={ask.a} />
      </p>
      {x !== undefined && (
        <>
          <Shows of={x} />
          <Leads to={x} page={askedAt(ask)} lit={lit} />
        </>
      )}
    </>
  );
}

/** What a word is best seen on, where the game names it (entries.ts `WordEntry.shows`), and may be shown. */
function shownBy(w: Wiki, x: AnyEntry): AnyEntry | null {
  const by = x.kind === "t" && x.it.shows !== undefined ? w.at.get(x.it.shows) : undefined;
  return by ?? null;
}

/** What an answer is about, drawn: a card as it lies once it is played, a foe as it stands, a word on the thing it is seen on. */
function Shows(props: { readonly of: AnyEntry }) {
  const { w, draw, form } = useFrame();
  const shut = useShut();
  const { of } = props, by = shownBy(w, of), x = by === null || shut(by) !== null ? of : by;
  if (shut(x) !== null) return null;
  const k = form !== "desk" ? 0.5 : 1, px = (n: number): number => Math.round(n * k);
  const drawn = ((): ReactNode => {
    switch (x.kind) {
      case "c": {
        if (draw.Placed !== undefined)
          return (
            <div className="wk-placed">
              <draw.Placed card={x.it.id} />
            </div>
          );
        const wide = form !== "desk" ? CARD_W.phone.step : CARD_W.desk.step;
        return (
          <div style={{ width: wide, height: Math.round(wide / draw.shape) }}>
            <Face id={x.it.id} tier={0} w={wide} />
          </div>
        );
      }
      case "e": return <Pic pic={x.to} w={px(270)} h={px(210)} alt={x.it.name} />;
      case "r": return <Pic pic={x.to} w={px(150)} h={px(150)} alt={x.it.name} />;
      case "v": return x.it.pic === undefined ? null : <Wide pic={x.it.pic} alt={x.it.name} />;
      case "t": case "s": case "d": {
        const pic = picOf(w, x.to);
        return pic === null ? null : <Pic pic={pic} w={px(130)} h={px(130)} alt={x.it.name} className="wk-bigsign" />;
      }
      case "u": return null;
    }
  })();
  if (drawn === null) return null;
  // A stop is drawn by its sign already.
  const sign = x !== of && x.kind !== "s" && of.kind === "t" ? of.it.sign : undefined;
  return (
    <div className="wk-shows">
      {drawn}
      {sign !== undefined && <Gl name={sign} size={form !== "desk" ? 26 : 42} />}
    </div>
  );
}

/**
 * The way from an answer to the thing: to where it stands on the page the player was on, lit, or to its page; and where it
 * stands on the page, its page beside that.
 */
function Leads(props: { readonly to: AnyEntry; readonly page: string; readonly lit: LitPage }) {
  const { w } = useFrame();
  const { to, page, lit } = props;
  const tos = [...(page.startsWith(`${to.to}?`) ? [page] : []), to.to, shownBy(w, to)?.to].filter((t) => t !== undefined), now = lit.stands();
  const here = lit.things.some((t, i) => now[i] != null && tos.includes(t.to as (typeof tos)[number]));
  return (
    <div className="wk-leads">
      <button type="button" className="wk-btn" data-wk-see={tos.join(" ")} data-wk-else={page}>
        See it
      </button>
      {here && (
        <To to={page} className="wk-go">
          All about it
        </To>
      )}
    </div>
  );
}

function Preview(props: { readonly to: string; readonly way: string | undefined; readonly lit: LitPage }) {
  const { w, reached } = useFrame();
  const shut = useShut();
  const x = w.at.get(props.to), hint = w.hints.get(props.to), sign = w.signs.get(props.to);
  if (hint !== undefined) return <Hinted hint={hint} />;
  if (sign !== undefined) return <Signed to={props.to} sign={sign} lit={props.lit} />;
  if (x === undefined || untold(x, reached)) return null;
  if (shut(x) !== null) return <Short to={props.to} thing={null} lit={props.lit} go={false} />;
  return (
    <>
      <Told x={x} way={props.way} lit={props.lit} />
      <Leads to={x} page={leadsTo({ to: x.to, ...(props.way === undefined ? {} : { way: props.way }) })} lit={props.lit} />
    </>
  );
}

/** A hint as the answer to what was typed, with the first thing it is about, and the way to where it stands among the others. */
function Hinted(props: { readonly hint: HintAt }) {
  const { w } = useFrame();
  const { hint } = props, shut = useShut();
  const about = hint.about.map((to) => w.at.get(to)).find((x) => x !== undefined && shut(x) === null);
  return (
    <>
      <h2>{hint.head}</h2>
      {hint.text.map((t, i) => (
        <p key={i} className="wk-answer">
          <Txt text={t} />
        </p>
      ))}
      {about !== undefined && <Shows of={about} />}
      <div className="wk-leads">
        <To to={hint.to} className="wk-btn">
          All the hints
        </To>
      </div>
    </>
  );
}

/** A sign as the answer to what was typed: what it is called, itself, what it means; and the way to what it speaks of, or to where it stands among the others. */
function Signed(props: { readonly to: string; readonly sign: SignEntry; readonly lit: LitPage }) {
  const { w, form } = useFrame();
  const { sign } = props, of = sign.to === undefined ? undefined : w.at.get(sign.to), size = form !== "desk" ? 65 : 130;
  return (
    <>
      <h2>{sign.name}</h2>
      <p className="wk-answer">
        <Plain text={sign.line} />
      </p>
      <div className="wk-shows">
        <Pic pic={`glyph:${sign.sign}`} w={size} h={size} className="wk-bigsign" />
      </div>
      {of === undefined ? (
        <div className="wk-leads">
          <To to={props.to} className="wk-btn">
            All the signs
          </To>
        </div>
      ) : (
        <Leads to={of} page={of.to} lit={props.lit} />
      )}
    </>
  );
}

/** An entry as the answer to what was typed. */
function Told(props: { readonly x: AnyEntry; readonly way: string | undefined; readonly lit: LitPage }) {
  const { w, draw, form } = useFrame();
  const { x } = props;
  switch (x.kind) {
    case "c": {
      const width = form !== "desk" ? CARD_W.phone.pair : CARD_W.desk.pair, high = Math.round(width / draw.shape), tiers = Math.max(draw.tiers(x.it.id), x.it.tiers.length);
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
          <Shows of={x} />
          <Short to={x.to} thing={null} lit={props.lit} go={false} />
        </>
      );
    case "v":
      return (
        <>
          <h2><Plain text={x.it.name} /></h2>
          <Shows of={x} />
          <WayLines of={x.it} first={props.way ?? null} />
        </>
      );
    case "r":
      return (
        <>
          <h2><Plain text={x.it.name} /></h2>
          <p className="wk-answer">
            <Txt text={x.it.text} />
          </p>
          <Shows of={x} />
        </>
      );
    default:
      return (
        <>
          <h2><Plain text={cap(x.it.name)} /></h2>
          <p className="wk-answer">
            <Plain text={lineOf(x)} />
          </p>
          <Shows of={x} />
          {(w.asksOn.get(x.to) ?? []).slice(0, 2).map((a) => (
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
