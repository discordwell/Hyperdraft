/**
 * DraftWiki — `/draft/:game/wiki`, one game's wiki: its manual, glossary,
 * every card in a served deck, and the deck lists.
 *
 * The payload comes from `GET /api/wiki/<game>` (src/server/routes/wiki.py),
 * built by the game's `src/wiki/<game>.py` from the code the engine runs; the
 * types below mirror `src/wiki/schema.py`. `WikiBody` is the page without its
 * frame: the `?` slide-over shows it for a game whose rules sheet is gone.
 *
 * A glossary entry is the element with id `glossary-<slug>` (the contract
 * with the board's `Inspect`), a card `card-<module>-<name>`. Each word of the
 * glossary in any text links to its entry and shows its sentence on hover; a
 * card's name links to the card and shows its picture.
 */

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DRAFT } from '../routes';
import { getMode, type GameModeId } from '../components/brand/modes';
import { usePageRulesSheet } from '../components/lab/RulesSheet';
import { pic } from '../table/kit/face';
import './draftWiki.css';

export interface WikiCardKey {
  module: string;
  name: string;
}

export interface WikiStat {
  label: string;
  value: number | string;
}

export interface WikiCard {
  key: WikiCardKey;
  face: { name: string; cost: string | null; type_line: string; stats: WikiStat[]; icons: string[] };
  rules_text: string;
  flavor: string;
  stats: WikiStat[];
  text_sha: string;
  /** Its picture, as `pic` takes it. */
  art?: string | null;
  /** The heading it stands under. */
  group?: string;
}

export interface WikiPayload {
  game: string;
  title: string;
  rules_version: string;
  manual: {
    id: string; heading: string; paragraphs: string[]; proof: string;
    questions?: { ask: string; answer: string }[];
    cards?: WikiCardKey[];
  }[];
  glossary: { term: string; icon: string | null; sentence: string; proof: string }[];
  cards: WikiCard[];
  decks: { name: string; cards: { key: WikiCardKey; count: number }[]; line?: string }[];
}

type GlossaryEntry = WikiPayload['glossary'][number];

/** Lowercase; each run outside a-z and 0-9 becomes one `-`; no `-` at either end. */
export function glossarySlug(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cardAnchor(key: WikiCardKey): string {
  return `card-${glossarySlug(key.module)}-${glossarySlug(key.name)}`;
}

type Load =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed'; message: string }
  | { kind: 'ready'; wiki: WikiPayload };

function useWiki(game: string): Load {
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  useEffect(() => {
    let live = true;
    setLoad({ kind: 'loading' });
    fetch(`/api/wiki/${encodeURIComponent(game)}`)
      .then(async (r): Promise<Load> => {
        if (r.status === 404) return { kind: 'missing' };
        if (!r.ok) return { kind: 'failed', message: `the server answered ${r.status}` };
        return { kind: 'ready', wiki: (await r.json()) as WikiPayload };
      })
      .catch((e: unknown): Load => ({ kind: 'failed', message: e instanceof Error ? e.message : String(e) }))
      .then((next) => {
        if (live) setLoad(next);
      });
    return () => {
      live = false;
    };
  }, [game]);
  return load;
}

// ── Words that lead somewhere ─────────────────────────────────────────────

/** What a word in a text stands for: a word of the glossary, or a card. */
type Lead = { id: string; say: string; art?: string | null };

interface Book {
  /** Each word that leads somewhere, as it is written. */
  leads: Map<string, Lead>;
  words: RegExp | null;
  look: (card: WikiCard) => void;
}

const BookContext = createContext<Book>({ leads: new Map(), words: null, look: () => undefined });

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function leadsOf(wiki: WikiPayload): Pick<Book, 'leads' | 'words'> {
  const leads = new Map<string, Lead>();
  for (const g of wiki.glossary) leads.set(g.term.toLowerCase(), { id: `glossary-${glossarySlug(g.term)}`, say: g.sentence });
  // Only cards with a picture: a card's name alone says less than the text it stands in.
  for (const c of wiki.cards) if (c.art) leads.set(c.face.name, { id: cardAnchor(c.key), say: c.face.name, art: c.art });
  const all = [...leads.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
  return { leads, words: all.length ? new RegExp(`(?<![A-Za-z0-9])(${all.join('|')})s?(?![A-Za-z0-9])`, 'gi') : null };
}

/** Moves to an anchor inside this wiki body, without changing the location. */
function goTo(from: Element, id: string) {
  const root = from.closest('[data-wiki-body]') ?? document;
  const target = root.querySelector(`[id="${CSS.escape(id)}"]`);
  target?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  if (target) show(target);
}

function show(target: Element) {
  target.classList.remove('wiki-here');
  void (target as HTMLElement).offsetWidth; // so that the light starts again
  target.classList.add('wiki-here');
}

const jump = (id: string) => ({
  href: `#${id}`,
  onClick: (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    goTo(e.currentTarget, id);
  },
});

function LeadLink({ text, lead }: { text: string; lead: Lead }) {
  const [at, setAt] = useState<CSSProperties | null>(null);
  const tipId = useId();
  const own = useRef<HTMLSpanElement>(null);
  const open = () => {
    const box = own.current!.getBoundingClientRect();
    const above = box.top > (lead.art ? 340 : 120);
    setAt({
      left: Math.max(8, Math.min(box.left, window.innerWidth - (lead.art ? 238 : 288))),
      ...(above ? { bottom: window.innerHeight - box.top + 6 } : { top: box.bottom + 6 }),
    });
  };
  const close = () => setAt(null);
  return (
    <span ref={own} onMouseEnter={open} onMouseLeave={close}>
      <a className="wiki-term" {...jump(lead.id)} aria-describedby={at ? tipId : undefined} onFocus={open} onBlur={close}>{text}</a>
      {at && (
        <span role="tooltip" id={tipId} className="wiki-tip" style={at}>
          {lead.art ? <img src={pic(lead.art, 320)} alt={lead.say} /> : lead.say}
        </span>
      )}
    </span>
  );
}

/** A text with its words linked. `own`: the anchor it stands under, which it does not link to. */
function Linked({ text, own }: { text: string; own?: string }) {
  const { leads, words } = useContext(BookContext);
  const parts = useMemo(() => {
    if (!words) return [text];
    const out: ReactNode[] = [];
    const linked = new Set([own]); // each word once in a text
    let at = 0;
    for (const m of text.matchAll(words)) {
      const lead = leads.get(m[1]) ?? leads.get(m[1].toLowerCase());
      if (!lead || linked.has(lead.id)) continue;
      // "Switch your Active Pokémon" is not the card Switch: one word that begins a sentence is only a word.
      if (lead.art && !m[0].includes(' ') && /(?:^|[.!?:]\s|\n)$/.test(text.slice(0, m.index)) && text.length > m[0].length) continue;
      out.push(text.slice(at, m.index));
      linked.add(lead.id);
      out.push(<LeadLink key={m.index} text={m[0]} lead={lead} />);
      at = m.index + m[0].length;
    }
    out.push(text.slice(at));
    return out;
  }, [text, leads, words, own]);
  return <>{parts}</>;
}

// ── The body ──────────────────────────────────────────────────────────────

function Picture({ card, width }: { card: WikiCard; width: number }) {
  const { look } = useContext(BookContext);
  if (!card.art) return null;
  return (
    <button type="button" className="wiki-picture" aria-label={`${card.face.name}, larger`} onClick={() => look(card)}>
      <img src={pic(card.art, width * 1.5)} alt="" width={245} height={342} loading="lazy" decoding="async" />
    </button>
  );
}

function CardEntry({ card, icons, decks }: { card: WikiCard; icons: Map<string, GlossaryEntry>; decks: string[] }) {
  const { face } = card;
  const id = cardAnchor(card.key);
  return (
    <article id={id} aria-label={face.name} className="wiki-card" data-art={card.art ? '' : undefined}>
      <Picture card={card} width={170} />
      <div>
        <header>
          <h3>{face.name}</h3>
          {face.cost && <span className="wiki-line">{face.cost}</span>}
        </header>
        <div className="wiki-line">
          {face.type_line}
          {face.stats.map((s) => <b key={s.label} title={s.label}>{card.art ? `${s.value} ${s.label}` : s.value}</b>)}
          {face.icons.map((icon) => {
            const g = icons.get(icon);
            return <b key={icon}>{g ? <LeadLink text={g.term} lead={{ id: `glossary-${glossarySlug(g.term)}`, say: g.sentence }} /> : icon}</b>;
          })}
        </div>
        <p className="wiki-text"><Linked text={card.rules_text} own={id} /></p>
        {card.flavor && <p className="wiki-flavour">{card.flavor}</p>}
        <dl className="wiki-stats">
          {card.stats.map((s) => (
            <div key={s.label}>
              <dt><Linked text={s.label} /></dt>
              <dd>{typeof s.value === 'string' ? <Linked text={s.value} own={id} /> : s.value}</dd>
            </div>
          ))}
          {decks.length > 0 && (
            <div>
              <dt>{decks.length > 1 ? 'Decks' : 'Deck'}</dt>
              <dd>{decks.map((d, i) => <span key={d}>{i > 0 && ', '}<a className="wiki-term" {...jump(`deck-${glossarySlug(d)}`)}>{d}</a></span>)}</dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}

function Wiki({ wiki }: { wiki: WikiPayload }) {
  const [find, setFind] = useState('');
  const [large, setLarge] = useState<WikiCard | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const book = useMemo<Book>(() => ({ ...leadsOf(wiki), look: setLarge }), [wiki]);
  const cards = useMemo(() => new Map(wiki.cards.map((c) => [cardAnchor(c.key), c])), [wiki]);
  const holds = useMemo(() => {
    const by = new Map<string, string[]>();
    for (const d of wiki.decks) for (const e of d.cards) by.set(cardAnchor(e.key), [...(by.get(cardAnchor(e.key)) ?? []), d.name]);
    return by;
  }, [wiki]);
  const icons = useMemo(() => new Map(wiki.glossary.filter((g) => g.icon).map((g) => [g.icon as string, g])), [wiki]);

  // An address with an anchor in it: the entry is there only now.
  useEffect(() => {
    const target = window.location.hash && body.current?.closest('.wiki')?.querySelector(`[id="${CSS.escape(decodeURIComponent(window.location.hash.slice(1)))}"]`);
    if (!target) return;
    target.scrollIntoView?.({ block: 'start' });
    show(target);
  }, [wiki]);
  useEffect(() => {
    if (!large) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setLarge(null); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [large]);

  const wanted = find.trim().toLowerCase();
  const found = wanted
    ? wiki.cards.filter((c) => [c.face.name, c.face.type_line, c.rules_text].some((t) => t.toLowerCase().includes(wanted)))
    : wiki.cards;
  const groups = new Map<string, WikiCard[]>();
  for (const c of found) groups.set(c.group ?? '', [...(groups.get(c.group ?? '') ?? []), c]);
  return (
    <BookContext.Provider value={book}>
      <div className="wiki-body" ref={body}>
        <nav className="wiki-nav" aria-label="Wiki">
          <a {...jump('wiki-manual')}>Rules</a>
          <a {...jump('wiki-glossary')}>Words</a>
          <a {...jump('wiki-cards')}>Cards</a>
          <a {...jump('wiki-decks')}>Decks</a>
          <input
            type="search" placeholder="Find a card" aria-label="Find a card" value={find}
            onChange={(e) => {
              setFind(e.target.value);
              body.current?.querySelector('#wiki-cards')?.scrollIntoView?.({ block: 'start' });
            }}
          />
        </nav>

        <section aria-labelledby="wiki-manual">
          <h2 id="wiki-manual">Rules</h2>
          {wiki.manual.map((s) => {
            const shown = (s.cards ?? []).map((k) => cards.get(cardAnchor(k))).filter((c): c is WikiCard => !!c);
            return (
              <div key={s.id} id={`manual-${s.id}`} className="wiki-rule">
                <div className="wiki-rule-words">
                  <h3>{s.heading}</h3>
                  {s.paragraphs.map((p, i) => <p key={i}><Linked text={p} /></p>)}
                  {!!s.questions?.length && (
                    <dl className="wiki-asks">
                      {s.questions.map((q) => [<dt key={q.ask}>{q.ask}</dt>, <dd key={`${q.ask}=`}><Linked text={q.answer} /></dd>])}
                    </dl>
                  )}
                </div>
                {shown.length > 0 && <div className="wiki-shown">{shown.map((c) => <Picture key={c.face.name} card={c} width={172} />)}</div>}
              </div>
            );
          })}
        </section>

        <section aria-labelledby="wiki-glossary">
          <h2 id="wiki-glossary">Words</h2>
          <dl className="wiki-words">
            {wiki.glossary.map((g) => {
              const id = `glossary-${glossarySlug(g.term)}`;
              return <div key={g.term} id={id}><dt>{g.term}</dt><dd><Linked text={g.sentence} own={id} /></dd></div>;
            })}
          </dl>
        </section>

        <section aria-labelledby="wiki-cards">
          <h2 id="wiki-cards">Cards</h2>
          {found.length === 0 && <p>No card has “{find.trim()}” on it.</p>}
          {[...groups].map(([group, list]) => (
            <div key={group}>
              {group && <h3 className="wiki-group">{group}</h3>}
              <div className="wiki-cards">{list.map((c) => <CardEntry key={cardAnchor(c.key)} card={c} icons={icons} decks={holds.get(cardAnchor(c.key)) ?? []} />)}</div>
            </div>
          ))}
        </section>

        <section aria-labelledby="wiki-decks">
          <h2 id="wiki-decks">Decks</h2>
          {wiki.decks.map((d) => (
            <div key={d.name} id={`deck-${glossarySlug(d.name)}`} className="wiki-deck">
              <h3>{d.name}</h3>
              {d.line && <p>{d.line}</p>}
              <ul data-art={d.cards.some((e) => cards.get(cardAnchor(e.key))?.art) ? '' : undefined}>
                {d.cards.map((e) => {
                  const anchor = cardAnchor(e.key);
                  const card = cards.get(anchor);
                  const name = card?.face.name ?? e.key.name;
                  return (
                    <li key={anchor}>
                      {card?.art && <a {...jump(anchor)} tabIndex={-1} aria-hidden="true"><img src={pic(card.art, 160)} alt="" width={245} height={342} loading="lazy" /></a>}
                      <span>{e.count} ×</span> <a {...jump(anchor)}>{name}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      </div>
      {large?.art && (
        <button type="button" className="wiki-large" aria-label="Close" onClick={() => setLarge(null)} autoFocus>
          <img src={pic(large.art, 640)} alt={large.face.name} />
        </button>
      )}
    </BookContext.Provider>
  );
}

interface WikiBodyProps {
  game: string;
  /** Add "the Rules sheet still holds its rules" to the no-wiki line. Off where no sheet is left. */
  sheetNote?: boolean;
}

export function WikiBody({ game, sheetNote = true }: WikiBodyProps) {
  const load = useWiki(game);
  const name = getMode(game)?.name ?? game;
  return (
    <div data-wiki-body={game}>
      {load.kind === 'loading' && <p>Loading…</p>}
      {load.kind === 'missing' && (
        <p>{`No wiki for ${name} yet${sheetNote ? '; the Rules sheet still holds its rules.' : '.'}`}</p>
      )}
      {load.kind === 'failed' && <p>The wiki did not load: {load.message}.</p>}
      {load.kind === 'ready' && <Wiki wiki={load.wiki} />}
    </div>
  );
}

/** While the wiki page is up, `?` opens this game's rules, not Magic's. */
function PageRulesSheet({ game }: { game: GameModeId }) {
  usePageRulesSheet(game);
  return null;
}

export function DraftWiki() {
  const { game = '' } = useParams();
  const mode = getMode(game);
  return (
    <main className="wiki">
      {mode && <PageRulesSheet game={mode.id} />}
      <div className="wiki-page">
        <header className="wiki-top">
          <h1>{mode?.name ?? game}</h1>
          <Link to={`${DRAFT}/${game}`}>Play</Link>
        </header>
        <WikiBody game={game} />
      </div>
    </main>
  );
}

export default DraftWiki;
