// The handbook as it is drawn, the same beside the game (site.tsx) and inside it (over.tsx): four shelves, a box to look
// something up in, and a page for each thing. What it says is wiki/pages.ts; cards, souvenirs and people look as they do
// in the game.

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CARDS } from "../../content/cards.ts";
import { tongue } from "../../content/game.ts";
import { VOICE_NAMES } from "../../content/voices.ts";
import type { Card } from "../../../../packages/run/src/types.ts";
import type { BookPage, Shelf } from "../../wiki/pages.ts";
import { PAGES, bookTerms, lookUp, pageAt } from "../../wiki/pages.ts";
import { BOOK_WORDS, PARTS } from "../../wiki/words.ts";
import { findTerms } from "../../../../packages/wiki/src/registry.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Badge, CardFace } from "../card.tsx";
import { Face } from "../people.tsx";

type Go = (page: string) => void;
type Of = { readonly p: BookPage; readonly go: Go };

const SHELVES = Object.keys(BOOK_WORDS.shelves) as readonly Shelf[];
const idOf = (p: BookPage): string => p.id.slice(2);
const faceOf = (who: string): string => Object.entries(VOICE_NAMES).find(([, name]) => name === who)?.[0] ?? "";
const RARITIES = ["starter", "common", "uncommon", "rare", "curse"];
const rarityOf = (p: BookPage): number => RARITIES.indexOf((CARDS as Readonly<Record<string, Card>>)[idOf(p)]?.rarity ?? "");

/** Draws the sentences of one page: a word that has a page of its own leads there, the first time it is said. */
function sayer(own: string, go: Go): (text: string) => ReactNode {
  const said = new Set([own]);
  return (text) => {
    const out: ReactNode[] = [];
    let at = 0;
    for (const { start, end, term } of findTerms(bookTerms, text)) {
      const to = `t:${term.id}`;
      if (said.has(to)) continue;
      said.add(to);
      out.push(text.slice(at, start), <button key={start} type="button" className="hb-word" data-to={to} onClick={() => go(to)}>{text.slice(start, end)}</button>);
      at = end;
    }
    return <>{out}{text.slice(at)}</>;
  };
}

// ---------------------------------------------------------------------------
// A thing as it stands on a shelf, or beside what names it.

function Thing({ p, go }: Of) {
  if (p.kind === "card") return <button type="button" className="hb-card" data-to={p.id} aria-label={p.title} onClick={() => go(p.id)}><CardFace id={idOf(p)} level={0} w={150} /></button>;
  const picture = p.kind === "trophy" ? <Badge id={idOf(p)} size={52} /> : p.stop !== undefined ? <Face who={faceOf(p.stop.who)} size={48} /> : null;
  return (
    <button type="button" className="hb-thing" data-to={p.id} onClick={() => go(p.id)}>
      {picture}<span><b>{p.title}</b><span>{p.stop?.says ?? p.short ?? p.lines[0]}</span></span>
    </button>
  );
}

/** Cards stand together, and what is no card after them. */
const Things = ({ of, go }: { readonly of: readonly BookPage[]; readonly go: Go }) => [true, false].map((card) => <div key={`${card}`} className="hb-things" data-cards={card}>{of.filter((p) => (p.kind === "card") === card).map((p) => <Thing key={p.id} p={p} go={go} />)}</div>);

const Part = (props: { readonly title: string; readonly children: ReactNode }) => <section className="hb-part"><h2>{props.title}</h2>{props.children}</section>;

/** What comes later in a test is shut until somebody asks for it. */
const Later = (props: { readonly says: string; readonly children: ReactNode }) => <details className="hb-later"><summary>{props.says}</summary>{props.children}</details>;

function ShelfOf({ shelf, go }: { readonly shelf: Shelf; readonly go: Go }) {
  const here = PAGES.filter((p) => p.shelf === shelf), open = here.filter((p) => !p.again), again = here.filter((p) => p.again);
  const parts = [...new Set(open.map((p) => p.part))];
  const things = (part: string): ReactNode => <Things of={open.filter((p) => p.part === part).sort((a, b) => rarityOf(a) - rarityOf(b))} go={go} />;
  // The first road and what stands on every road are open; the roads behind them are not.
  const shut = (part: string, i: number): boolean => shelf === "stops" && i > 0 && part !== PARTS.anyRoad;
  return (
    <div className="hb-shelf" data-shelf={shelf}>
      {parts.map((part, i) => <Part key={part} title={part}>{shut(part, i) ? <Later says={BOOK_WORDS.later(part)}>{things(part)}</Later> : things(part)}</Part>)}
      {shelf === "stops" && again.length > 0 && <Part title={PARTS.again}><Later says={BOOK_WORDS.again}><Things of={again} go={go} /></Later></Part>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// A page.

function Figure({ p }: { readonly p: BookPage }) {
  const id = idOf(p);
  if (p.kind === "card") {
    const more = tongue.card(id, 0).more;
    return <figure className="hb-faces"><CardFace id={id} level={0} w={232} />{more && <span><CardFace id={id} level={1} w={232} fresh /><figcaption>{BOOK_WORDS.tuned}</figcaption></span>}</figure>;
  }
  if (p.kind === "trophy") return <figure><Badge id={id} size={148} /></figure>;
  return p.stop === undefined ? null : <figure><Face who={faceOf(p.stop.who)} size={132} /></figure>;
}

function Choices({ stop, say }: { readonly stop: NonNullable<BookPage["stop"]>; readonly say: (text: string) => ReactNode }) {
  return (
    <>
      <blockquote><b>{stop.who}</b>{stop.says}</blockquote>
      <p>{stop.road}</p>
      <ul className="hb-choices">
        {stop.choices.map((c) => (
          <li key={c.name}>
            <h3>{c.name}</h3>
            <p data-pays="true"><b>{BOOK_WORDS.costs}</b><span>{say(c.costs)}</span></p>
            <p data-pays="false"><b>{BOOK_WORDS.gives}</b><span>{say(c.gives)}</span></p>
          </li>
        ))}
      </ul>
    </>
  );
}

function PageOf({ p, go }: Of) {
  const known = (ids: readonly string[]): BookPage[] => ids.flatMap((id) => pageAt.get(id) ?? []);
  // A card's words stand on its two faces.
  const lines = p.kind === "card" ? p.lines.slice(-1) : p.stop === undefined ? p.lines : [];
  const see = known(p.see), things = see.filter((x) => x.kind !== "term"), words = see.filter((x) => x.kind === "term");
  const say = sayer(p.id, go);
  return (
    <article className="hb-page" data-page={p.id} data-kind={p.kind}>
      <Figure p={p} />
      <div className="hb-says">
        <h1>{p.title}</h1>
        {lines.map((l) => <p key={l}>{say(l)}</p>)}
        {p.stop !== undefined && <Choices stop={p.stop} say={say} />}
        {p.questions !== undefined && <section><h2>{BOOK_WORDS.asked}</h2><dl>{p.questions.map((q) => <div key={q.id}><dt>{q.q}</dt><dd>{say(q.a)}</dd></div>)}</dl></section>}
        {p.partners.length > 0 && <section><h2>{BOOK_WORDS.with}</h2><Things of={known(p.partners)} go={go} /></section>}
        {see.length > 0 && <section><h2>{BOOK_WORDS.see}</h2><Things of={things} go={go} />{words.length > 0 && <p className="hb-chips">{words.map((w) => <button key={w.id} type="button" data-to={w.id} onClick={() => go(w.id)}>{w.title}</button>)}</p>}</section>}
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// The whole book.

export type BookProps = {
  /** The page it stands open at; null, and it shows a shelf. */
  readonly at: string | null;
  readonly go: (page: string | null) => void;
  /** Back to where it was before; none, and there is nowhere to go back to. */
  readonly back?: (() => void) | undefined;
  readonly close?: () => void;
};

export function Book({ at, go, back, close }: BookProps) {
  const [shelf, setShelf] = useState<Shelf>("words");
  const [typed, setTyped] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const page = at === null ? undefined : pageAt.get(at);
  const found = useMemo(() => lookUp(typed), [typed]);
  const looking = typed.trim() !== "";
  const open: Go = (id) => { setTyped(""); go(id); };
  useEffect(() => { body.current?.scrollTo?.({ top: 0 }); }, [at, looking, shelf]);
  // A page opened puts the book at its own shelf; a tab pressed over it does not, though the page is open for a moment
  // still (a site's page closes by its address, which comes back later).
  useEffect(() => { if (page !== undefined) setShelf(page.shelf); }, [at]);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  // Cards draw their words for a page of the game: here each word's way is the handbook's own.
  return (
    <StoreContext.Provider value={null}>
      <div ref={root} className="hb" tabIndex={-1}>
        <header>
          <h1>{BOOK_WORDS.title}</h1>
          {back !== undefined && <button type="button" className="hb-back" onClick={() => { setTyped(""); back(); }}>{BOOK_WORDS.back}</button>}
          <nav>{SHELVES.map((s) => <button key={s} type="button" data-shelf={s} aria-pressed={s === (page?.shelf ?? shelf) && !looking} onClick={() => { setTyped(""); setShelf(s); go(null); }}>{BOOK_WORDS.shelves[s]}</button>)}</nav>
          <form role="search" onSubmit={(e) => { e.preventDefault(); const [first] = found; if (first !== undefined) open(first.id); }}>
            <input type="search" value={typed} onChange={(e) => setTyped(e.currentTarget.value)} placeholder={BOOK_WORDS.search} aria-label={BOOK_WORDS.search} />
          </form>
          {close !== undefined && <button type="button" className="hb-close" aria-label={BOOK_WORDS.close} onClick={close}>✕</button>}
        </header>
        <div ref={body} className="hb-body">
          {looking ? (found.length > 0 ? <div className="hb-shelf hb-found"><Things of={found} go={open} /></div> : <p className="hb-nothing">{BOOK_WORDS.nothing(typed.trim())}</p>)
            : page !== undefined ? <PageOf p={page} go={open} /> : <ShelfOf shelf={shelf} go={open} />}
        </div>
      </div>
    </StoreContext.Provider>
  );
}
