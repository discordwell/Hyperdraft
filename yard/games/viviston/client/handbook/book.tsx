// The wiki as it is drawn, the same beside the game (site.tsx) and inside it (over.tsx): six shelves, each on a paper of
// its own colour, a box to look something up in, and a page for each thing. What it says is in wiki/.

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Entry, Stop } from "../../wiki/pages.ts";
import { ACTS, entries, entryAt, holdsBack, lookUp, rankOf } from "../../wiki/pages.ts";
import { actsOf } from "../../wiki/source.ts";
import type { Hers } from "../../wiki/hers.ts";
import type { Shelf } from "../../wiki/words.ts";
import { BOOK, SHIPS_SAY, TIP_SAY } from "../../wiki/words.ts";
import { Mark } from "../marks.tsx";
import { FormerNow, HersNow, Hovers, Picture, To, bare } from "./bits.tsx";
import { HowShelf, RulePage } from "./how.tsx";
import { PartPage, PartsShelf } from "./parts.tsx";
import { ArmPage, PeopleShelf, PersonPage } from "./people.tsx";
import { RouteShelf } from "./route.tsx";
import { ShipPage, ShipsShelf } from "./ships.tsx";
import { Shut, SignalPage, StopPage, StopsShelf } from "./stops.tsx";

const SHELVES = Object.keys(BOOK.shelves) as readonly Shelf[];
const SHELF_OF: Readonly<Record<Shelf, () => ReactNode>> = { parts: PartsShelf, people: PeopleShelf, ships: ShipsShelf, stops: StopsShelf, odds: RouteShelf, how: HowShelf };

function PageOf({ e }: { readonly e: Entry }) {
  const id = bare(e.id);
  switch (e.kind) {
    case "part": return <PartPage id={id} />;
    case "person": return <PersonPage id={id} />;
    case "arm": return <ArmPage id={id} />;
    case "foe": return <ShipPage id={id} />;
    case "stop": return <StopPage kind={id as Stop} />;
    case "signal": return <SignalPage id={id} />;
    case "rule": return <RulePage id={id} />;
  }
}

/** Whether a page names a ship met in the last act and nowhere before it: such names wait for a press. */
const inLast = (e: Entry): boolean => e.kind === "foe" && holdsBack(bare(e.id)) === null && actsOf(bare(e.id)).every((a) => a === ACTS.length);

/** The last ship, out of the order of the rest: its place there would tell its name. */
const hidden = (e: Entry): boolean => e.kind === "foe" && holdsBack(bare(e.id)) === "all";

/** The things of a shelf in one narrow list beside an open page, so that the next one is a press away. */
function Index({ of }: { readonly of: Entry }) {
  const here = useRef<HTMLElement>(null);
  const list = useMemo(() => entries().filter((e) => e.kind === of.kind && !e.later).sort((a, b) => (of.kind === "foe" ? 0 : a.title.localeCompare(b.title))), [of.kind]);
  useEffect(() => { here.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" }); }, [of]);
  const line = (e: Entry): ReactNode => <span key={e.id} aria-current={e.id === of.id ? "page" : undefined} data-rank={e.kind === "foe" ? rankOf(bare(e.id)) : undefined}><To to={e.id} quiet>{e.title}</To></span>;
  return (
    <nav ref={here} className="hb-index" aria-label={BOOK.index}>
      {list.filter((e) => !inLast(e) && !hidden(e)).map(line)}
      {of.kind === "foe" && <Shut keep what={SHIPS_SAY.shipsOf(ACTS.at(-1) ?? "")}>{list.filter(inLast).map(line)}</Shut>}
      {list.filter(hidden).map(line)}
    </nav>
  );
}

const Found = ({ of }: { readonly of: readonly Entry[] }) => (
  <div className="hb-found">{of.map((e) => <To key={e.id} to={e.id} quiet className="hb-hit"><span className="hb-hit-pic"><Picture e={e} size={68} /></span><span><b>{e.title}</b><small>{BOOK.shelves[e.shelf]}</small><span>{e.short === "" || e.kind === "arm" ? `${TIP_SAY[e.kind]} ${e.short}` : e.short}</span></span></To>)}</div>
);

export type BookProps = {
  /** The page it stands open at; null, and it shows a shelf. */
  readonly at: string | null;
  readonly go: (page: string | null) => void;
  /** Back to where it was before; none, and there is nowhere to go back to. */
  readonly back?: (() => void) | undefined;
  readonly close?: () => void;
  /** The sound's switch, beside what closes it; none beside the game. */
  readonly sound?: ReactNode;
  /** Opens the tutorial; none beside the game. */
  readonly tutorial?: () => void;
  /** What she has, inside a run. */
  readonly hers?: Hers | null;
  /** It finds parts by their former names, and says them for a while: beside the game only (asked for so, 2026-12-24). */
  readonly former?: boolean;
};

export function Book({ at, go, back, close, sound, tutorial, hers = null, former = false }: BookProps) {
  const [shelf, setShelf] = useState<Shelf>(hers === null ? "how" : "parts");
  const [typed, setTyped] = useState("");
  const root = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const page = at === null ? undefined : entryAt(at);
  const found = useMemo(() => lookUp(typed, former), [typed, former]);
  const looking = typed.trim() !== "", on = page === undefined ? shelf : page.shelf;
  const open = useCallback((id: string) => { setTyped(""); go(id); }, [go]);
  useEffect(() => { body.current?.scrollTo?.({ top: 0 }); }, [at, looking, shelf]);
  // A page reached some other way than from here, by its address or the browser's own back, is not hidden under a search.
  useEffect(() => { setTyped(""); }, [at]);
  // Only as a page opens: a tab pressed on an open page has to win over it.
  useEffect(() => { if (page !== undefined) setShelf(page.shelf); }, [page]);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  const Shown = SHELF_OF[on];
  return (
    <FormerNow.Provider value={former}><HersNow.Provider value={hers}><Hovers go={open}>
      <div ref={root} className="hb" data-shelf={on} tabIndex={-1}>
        {/* The wheel turns the page over a tab too. */}
        <header className="hb-top" onWheel={(e) => body.current?.scrollBy({ top: e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 * e.deltaY : e.deltaY })}>
          <h1>{BOOK.title}</h1>
          <nav>{SHELVES.map((s) => <button key={s} type="button" data-shelf={s} aria-pressed={s === on && !looking} onClick={() => { setTyped(""); setShelf(s); go(null); }}>{BOOK.shelves[s]}</button>)}</nav>
          <form role="search" onSubmit={(e) => { e.preventDefault(); const [first] = found; if (first !== undefined) open(first.id); }}>
            <input type="search" value={typed} onChange={(e) => setTyped(e.currentTarget.value)} placeholder={BOOK.search} aria-label={BOOK.search} />
          </form>
          {back !== undefined && <button type="button" className="hb-press" onClick={() => { setTyped(""); back(); }}>{BOOK.back}</button>}
          {sound}
          {close !== undefined && <button type="button" className="hb-close" aria-label={BOOK.close} onClick={close}><Mark name="close" size={22} /></button>}
        </header>
        <div ref={body} className="hb-body">
          {looking ? (found.length > 0 ? <Found of={found} /> : <p className="hb-nothing">{BOOK.nothing(typed.trim())}</p>)
            : page !== undefined ? <div className="hb-open"><Index of={page} /><PageOf key={page.id} e={page} /></div>
            : <div className="hb-shelf">{on === "how" && tutorial !== undefined && <p className="hb-lead"><button type="button" className="hb-press" data-control="tutorial" onClick={tutorial}>{BOOK.tutorial}</button></p>}<Shown /></div>}
        </div>
      </div>
    </Hovers></HersNow.Provider></FormerNow.Provider>
  );
}
