/**
 * `/draft/:game/wiki`, one game's wiki: its rules with their small questions, its words, every card with its picture, and
 * its decks, all linked to one another and searched together. It wears the game's own colours.
 *
 * The payload comes from `GET /api/wiki/<game>` (src/server/routes/wiki.py), built by the game's `src/wiki/<game>.py`
 * from the code the engine runs; the types below mirror `src/wiki/schema.py`. `WikiBody` is the page without its frame:
 * the `?` slide-over shows it for a game whose rules sheet is gone.
 *
 * Anchors: `glossary-<slug>` is a word (`KeywordTip` and the table's cards link there), `card-<module>-<name>` a card,
 * `manual-<id>` a rule, `deck-<slug>` a deck. A word of the glossary, and a card that only other cards make, is a link
 * wherever a text first names it, and says itself on hover.
 */

import { Component, Fragment, createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DRAFT } from '../routes';
import { getMode, type GameModeId } from '../components/brand/modes';
import { usePageRulesSheet } from '../components/lab/RulesSheet';
import { useGameModule } from '../table/LoadGame';
import { pic } from '../table/kit/face';
import type { GameModule } from '../table/module';
import './wiki.css';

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
  /** In no deck: a hero's power, or what other cards bring into play. */
  apart?: boolean;
  face: { name: string; cost: string | null; type_line: string; stats: WikiStat[]; icons: string[] };
  rules_text: string;
  flavor: string;
  stats: WikiStat[];
  text_sha: string;
  /** Its picture, as `/api/pic` takes it. */
  art?: string | null;
  /** The heading it stands under. */
  group?: string;
}

export interface WikiPayload {
  game: string;
  title: string;
  rules_version: string;
  manual: { id: string; heading: string; paragraphs: string[]; proof: string; questions?: { ask: string; answer: string }[] }[];
  glossary: { term: string; icon: string | null; sentence: string; proof: string }[];
  cards: WikiCard[];
  decks: { id?: string | null; name: string; cards: { key: WikiCardKey; count: number }[]; line?: string; art?: string | null }[];
  /** What helps, not what holds. A card in these texts stands in square brackets. */
  hints?: {
    play: string[];
    ways: { name: string; lines: string[]; cards?: string[] }[];
    /** What beginners do, in the first sentence; what to do instead, in the rest. */
    mistakes: string[];
    /** What helps against a deck, by its id. */
    helps: Record<string, string>;
  } | null;
}

/** Lowercase; each run outside a-z and 0-9 becomes one `-`; no `-` at either end. */
export function glossarySlug(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const cardAnchor = (key: WikiCardKey) => `card-${glossarySlug(key.module)}-${glossarySlug(key.name)}`;
const wordAnchor = (term: string) => `glossary-${glossarySlug(term)}`;
const deckAnchor = (name: string) => `deck-${glossarySlug(name)}`;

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

// ── Links ─────────────────────────────────────────────────────────────────

/** What a name in a text leads to, and what it says on hover. */
interface Named {
  anchor: string;
  says: string;
  art?: string | null;
}

interface Links {
  go: (anchor: string) => void;
  named: (text: string) => { text: string; to: Named | null }[];
  cards: ReadonlyMap<string, Named>;
  /** How the game draws the signs in a text. */
  signs: (text: string) => ReactNode;
  uses?: GameModule['uses'];
}

const Linked = createContext<Links>({ go: () => {}, named: (text) => [{ text, to: null }], cards: new Map(), signs: (text) => text });

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const asNamed = (c: WikiCard): Named => ({ anchor: cardAnchor(c.key), says: [c.face.stats.map((s) => `${s.label} ${s.value}`).join(', '), c.rules_text].filter(Boolean).join('. '), art: c.art });

/** Splits a text at the first mention of each word of the glossary (in any case) and of each card made by others. */
function useNamed(wiki: WikiPayload): Links['named'] {
  return useMemo(() => {
    const to = new Map<string, Named>();
    for (const c of wiki.cards) if (c.apart) to.set(c.face.name.toLowerCase(), asNamed(c));
    for (const g of wiki.glossary) to.set(g.term.toLowerCase(), { anchor: wordAnchor(g.term), says: g.sentence });
    if (to.size === 0) return (text) => [{ text, to: null }];
    const names = [...to.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
    const pattern = new RegExp(`(?<![A-Za-z0-9])(${names.join('|')})(?:s|es)?(?![A-Za-z0-9])`, 'gi');
    return (text) => {
      const out: { text: string; to: Named | null }[] = [];
      const said = new Set<string>();
      let at = 0;
      for (const m of text.matchAll(pattern)) {
        const name = m[1].toLowerCase();
        if (said.has(name)) continue;
        said.add(name);
        out.push({ text: text.slice(at, m.index), to: null }, { text: m[0], to: to.get(name)! });
        at = m.index + m[0].length;
      }
      return [...out, { text: text.slice(at), to: null }];
    };
  }, [wiki]);
}

/** A mistake as two parts. "Mr." ends no sentence. */
function mistakeOf(line: string): [wrong: string, instead: string] {
  const end = [...line.matchAll(/[.!?](?=\s+["“A-Z0-9[])/g)].find((m) => !/\b(?:Mr|Mrs|Ms|Dr|St|No)$/.test(line.slice(0, m.index)));
  return end ? [line.slice(0, end.index + 1), line.slice(end.index + 1).trim()] : [line, ''];
}

/** A text of the hints: each `[Card]` is a link that shows the card when pointed at. */
function Hint({ children }: { children: string }) {
  const { cards } = useContext(Linked);
  return <>{children.split(/\[([^[\]]+)\]/).map((s, i) => { const card = i % 2 ? cards.get(s) : undefined; return card ? <TermLink key={i} text={s} to={card} /> : s; })}</>;
}

function To({ anchor, children, className }: { anchor: string; children: ReactNode; className?: string }) {
  const { go } = useContext(Linked);
  return (
    <a className={className} href={`#${anchor}`} onClick={(e: MouseEvent) => { e.preventDefault(); go(anchor); }}>{children}</a>
  );
}

function TermLink({ text, to }: { text: string; to: Named }) {
  const { go } = useContext(Linked);
  const [shown, setShown] = useState(false);
  const tipId = useId();
  return (
    <span className="wiki-term" onMouseEnter={() => setShown(true)} onMouseLeave={() => setShown(false)}>
      <a
        href={`#${to.anchor}`} aria-describedby={shown ? tipId : undefined}
        onFocus={() => setShown(true)} onBlur={() => setShown(false)}
        onClick={(e: MouseEvent) => { e.preventDefault(); go(to.anchor); }}
      >
        {text}
      </a>
      {shown && (
        <span role="tooltip" id={tipId} className="wiki-tip">
          {to.art && <Art art={to.art} width={160} />}
          {to.says}
        </span>
      )}
    </span>
  );
}

function Text({ children }: { children: string }) {
  const { named, signs } = useContext(Linked);
  const parts = useMemo(() => named(children), [named, children]);
  return <>{parts.map((p, i) => (p.to ? <TermLink key={i} text={p.text} to={p.to} /> : <Fragment key={i}>{signs(p.text)}</Fragment>))}</>;
}

/** How the game draws its own pictures, if it does. */
const Drawn = createContext<GameModule['Art']>(undefined);

/** A picture, at about this many CSS pixels. */
function Art({ art, width }: { art: string; width: number }) {
  const Own = useContext(Drawn);
  if (Own) return <span className="wiki-art"><Own art={art} width={width} /></span>;
  if (art.includes(':')) return null; // one that only its game can draw
  return <img className="wiki-art" src={pic(art, width)} srcSet={`${pic(art, width)} 1x, ${pic(art, width * 2)} 2x`} alt="" loading="lazy" decoding="async" />;
}

// ── The body ──────────────────────────────────────────────────────────────

function CardEntry({ card, decks, makers }: { card: WikiCard; decks: string[]; makers: WikiCard[] }) {
  const { face } = card;
  const { named, signs, uses } = useContext(Linked);
  const does = uses?.({ name: face.name, text: card.rules_text });
  return (
    <article id={cardAnchor(card.key)} aria-label={face.name} className="wiki-card">
      {card.art && <div className="wiki-card-art"><Art art={card.art} width={300} /></div>}
      <header>
        <h4>{face.name}</h4>
        {face.cost && <span className="wiki-cost" title="Cost">{signs(face.cost)}</span>}
      </header>
      <p className="wiki-line">
        <span>{face.type_line}</span>
        {face.stats.map((s) => <span key={s.label}>{s.label} <b>{s.value}</b></span>)}
        {face.icons.map((icon) => {
          const word = named(icon).find((p) => p.to);
          return word?.to ? <TermLink key={icon} text={capital(word.text)} to={word.to} /> : <span key={icon}>{icon}</span>;
        })}
      </p>
      {does && <p className="wiki-signs" aria-hidden>{does}</p>}
      {card.rules_text && <p className="wiki-text"><Text>{card.rules_text}</Text></p>}
      {card.flavor && <p className="wiki-flavor">{card.flavor}</p>}
      {card.stats.length > 0 && (
        <dl className="wiki-stats">
          {card.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
        </dl>
      )}
      {(decks.length > 0 || makers.length > 0) && (
        <p className="wiki-in">
          {makers.length > 0 ? 'See ' : 'In '}
          {makers.length > 0
            ? makers.map((m, i) => <span key={m.face.name}>{i > 0 && ', '}<To anchor={cardAnchor(m.key)}>{m.face.name}</To></span>)
            : decks.map((d, i) => <span key={d}>{i > 0 && ', '}<To anchor={deckAnchor(d)}>{d}</To></span>)}
        </p>
      )}
    </article>
  );
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A game's picture that only draws inside a match is left out, not the page with it. */
class OrNothing extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/** Everything that holds the words looked for; all of it while nothing is. */
function useFound(wiki: WikiPayload, asked: string) {
  return useMemo(() => {
    const q = asked.trim().toLowerCase();
    const has = (...texts: (string | undefined)[]) => !q || texts.some((t) => t?.toLowerCase().includes(q));
    const cards = wiki.cards.filter((c) => has(c.face.name, c.face.type_line, c.rules_text, c.flavor, c.group));
    const groups = new Map<string, WikiCard[]>();
    for (const c of cards) groups.set(c.group ?? '', [...(groups.get(c.group ?? '') ?? []), c]);
    const h = wiki.hints;
    return {
      play: h && has(...h.play) ? h.play : [],
      ways: h?.ways.filter((w) => has(w.name, ...w.lines)) ?? [],
      mistakes: h?.mistakes.filter((m) => has(m)).map(mistakeOf) ?? [],
      against: h ? wiki.decks.flatMap((d) => { const text = h.helps[d.id ?? '']; return text && has(d.name, text) ? { deck: d.name, text } : []; }) : [],
      rules: wiki.manual.filter((s) => has(s.heading, ...s.paragraphs, ...(s.questions ?? []).flatMap((x) => [x.ask, x.answer]))),
      words: wiki.glossary.filter((g) => has(g.term, g.sentence)),
      cards, groups,
      decks: wiki.decks.filter((d) => has(d.name, d.line, ...d.cards.map((c) => c.key.name))),
    };
  }, [wiki, asked]);
}

function Wiki({ wiki, game, page }: { wiki: WikiPayload; game?: GameModule; page: boolean }) {
  const [asked, setAsked] = useState('');
  const [goal, setGoal] = useState<{ anchor: string } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const found = useFound(wiki, asked);
  const named = useNamed(wiki);

  const go = useCallback((anchor: string) => {
    setAsked('');
    setGoal({ anchor });
    if (page) window.history.replaceState(window.history.state, '', `#${anchor}`);
  }, [page]);
  const cards = useMemo(() => new Map(wiki.cards.map((c) => [c.face.name, asNamed(c)])), [wiki]);
  const links = useMemo(() => ({ go, named, cards, signs: game?.signs ?? String, uses: game?.uses }), [go, named, cards, game]);

  // A link from a card on the table opens the page at its word; the game's own fonts and colours are on by then.
  useEffect(() => {
    if (page && window.location.hash) setGoal({ anchor: decodeURIComponent(window.location.hash.slice(1)) });
  }, [page]);
  useLayoutEffect(() => {
    const target = goal && body.current?.querySelector<HTMLElement>(`[id="${goal.anchor}"]`);
    if (!target) return;
    target.scrollIntoView?.({ block: 'start' });
    target.animate?.([{ outline: '3px solid var(--w-accent)' }, { outline: '3px solid transparent' }], { duration: 1600, easing: 'ease-in' });
  }, [goal]);

  const byAnchor = useMemo(() => new Map(wiki.cards.map((c) => [cardAnchor(c.key), c])), [wiki]);
  const inDecks = useMemo(() => {
    const out = new Map<string, string[]>();
    for (const d of wiki.decks) for (const c of d.cards) out.set(cardAnchor(c.key), [...(out.get(cardAnchor(c.key)) ?? []), d.name]);
    return out;
  }, [wiki]);
  const makers = useMemo(() => {
    const out = new Map<string, WikiCard[]>();
    if (wiki.cards.some((c) => c.apart)) {
      for (const c of wiki.cards) for (const p of named(c.rules_text)) if (p.to?.anchor.startsWith('card-')) out.set(p.to.anchor, [...(out.get(p.to.anchor) ?? []), c]);
    }
    return out;
  }, [wiki, named]);

  const hints = [
    { anchor: 'hints-ways', name: 'Ways to win', some: found.ways.length },
    { anchor: 'hints-mistakes', name: 'What beginners get wrong', some: found.mistakes.length },
    { anchor: 'hints-against', name: 'Against each deck', some: found.against.length },
  ].filter((h) => h.some);
  const nothing = !found.play.length && !hints.length && !found.rules.length && !found.words.length && !found.cards.length && !found.decks.length;
  const parts: { id: string; name: string; under: { anchor: string; name: string }[] }[] = [
    { id: 'wiki-play', name: 'How to play', under: [] },
    { id: 'wiki-hints', name: 'Hints', under: hints },
    { id: 'wiki-manual', name: 'Rules', under: found.rules.map((s) => ({ anchor: `manual-${s.id}`, name: s.heading })) },
    { id: 'wiki-glossary', name: 'Words', under: [] },
    { id: 'wiki-cards', name: 'Cards', under: [...found.groups.keys()].filter(Boolean).map((g) => ({ anchor: `cards-${glossarySlug(g)}`, name: g })) },
    { id: 'wiki-decks', name: 'Decks', under: [] },
  ].filter((p) => ({ 'wiki-play': found.play, 'wiki-hints': hints, 'wiki-manual': found.rules, 'wiki-glossary': found.words, 'wiki-cards': found.cards, 'wiki-decks': found.decks })[p.id]!.length > 0);

  const pictures = game && !asked && (
    <div className="wiki-pictures">
      {game.intro.map((s) => <OrNothing key={s.title}><figure><div className="t-intro-picture" aria-hidden>{s.picture}</div><figcaption>{s.title}</figcaption></figure></OrNothing>)}
    </div>
  );

  return (
    <Linked.Provider value={links}><Drawn.Provider value={game?.Art}>
      <div ref={body} className="wiki-body">
        <nav className="wiki-ways" aria-label="Contents">
          <input type="search" className="wiki-search" placeholder="Search" aria-label="Search the wiki" value={asked} onChange={(e) => setAsked(e.target.value)} />
          <ul>
            {parts.map((p) => (
              <li key={p.id}>
                <To anchor={p.id}>{p.name}</To>
                {p.under.length > 0 && <ul>{p.under.map((u) => <li key={u.anchor}><To anchor={u.anchor}>{u.name}</To></li>)}</ul>}
              </li>
            ))}
          </ul>
        </nav>

        <div className="wiki-pages">
          {nothing && <p className="wiki-nothing">Nothing here says “{asked.trim()}”.</p>}

          {found.play.length > 0 && (
            <section aria-labelledby="wiki-play">
              <h2 id="wiki-play">How to play</h2>
              {pictures}
              <div className="wiki-told">{found.play.map((p, i) => <p key={i}><Hint>{p}</Hint></p>)}</div>
            </section>
          )}

          {hints.length > 0 && (
            <section aria-labelledby="wiki-hints">
              <h2 id="wiki-hints">Hints</h2>
              {found.ways.length > 0 && (
                <div className="wiki-hint">
                  <h3 id="hints-ways">Ways to win</h3>
                  <dl>{found.ways.map((w) => <div key={w.name}><dt><Hint>{w.name}</Hint></dt><dd>{w.lines.map((l, i) => <p key={i}><Hint>{l}</Hint></p>)}</dd></div>)}</dl>
                </div>
              )}
              {found.mistakes.length > 0 && (
                <div className="wiki-hint">
                  <h3 id="hints-mistakes">What beginners get wrong</h3>
                  <dl>{found.mistakes.map(([wrong, instead]) => <div key={wrong}><dt><Hint>{wrong}</Hint></dt><dd><Hint>{instead}</Hint></dd></div>)}</dl>
                </div>
              )}
              {found.against.length > 0 && (
                <div className="wiki-hint">
                  <h3 id="hints-against">Against each deck</h3>
                  <dl>{found.against.map((a) => <div key={a.deck}><dt><To anchor={deckAnchor(a.deck)}>{a.deck}</To></dt><dd><Hint>{a.text}</Hint></dd></div>)}</dl>
                </div>
              )}
            </section>
          )}

          {found.rules.length > 0 && (
            <section aria-labelledby="wiki-manual">
              <h2 id="wiki-manual">Rules</h2>
              {!found.play.length && pictures}
              {found.rules.map((s) => (
                <div key={s.id} id={`manual-${s.id}`} className="wiki-rule" data-asked={s.questions?.length ? '' : undefined}>
                  <div>
                    <h3>{s.heading}</h3>
                    {s.paragraphs.map((p, i) => <p key={i}><Text>{p}</Text></p>)}
                  </div>
                  {s.questions && s.questions.length > 0 && (
                    <dl>{s.questions.map((x) => <div key={x.ask}><dt>{x.ask}</dt><dd><Text>{x.answer}</Text></dd></div>)}</dl>
                  )}
                </div>
              ))}
            </section>
          )}

          {found.words.length > 0 && (
            <section aria-labelledby="wiki-glossary">
              <h2 id="wiki-glossary">Words</h2>
              <dl className="wiki-words">
                {found.words.map((g) => <div key={g.term} id={wordAnchor(g.term)}><dt>{g.term}</dt><dd>{g.sentence}</dd></div>)}
              </dl>
            </section>
          )}

          {found.cards.length > 0 && (
            <section aria-labelledby="wiki-cards">
              <h2 id="wiki-cards">Cards</h2>
              {[...found.groups].map(([group, cards]) => (
                <div key={group} id={group ? `cards-${glossarySlug(group)}` : undefined}>
                  {group && <h3>{group}</h3>}
                  <div className="wiki-cards">
                    {cards.map((c) => <CardEntry key={cardAnchor(c.key)} card={c} decks={(inDecks.get(cardAnchor(c.key)) ?? []).filter((d) => d !== group)} makers={makers.get(cardAnchor(c.key)) ?? []} />)}
                  </div>
                </div>
              ))}
            </section>
          )}

          {found.decks.length > 0 && (
            <section aria-labelledby="wiki-decks">
              <h2 id="wiki-decks">Decks</h2>
              <div className="wiki-decks">
                {found.decks.map((d) => (
                  <div key={d.name} id={deckAnchor(d.name)} className="wiki-deck">
                    {d.art && <div className="wiki-deck-art"><Art art={d.art} width={300} /></div>}
                    <h3>{d.name}</h3>
                    {d.line && <p>{d.line}</p>}
                    <ul>
                      {d.cards.map((e) => {
                        const anchor = cardAnchor(e.key), card = byAnchor.get(anchor);
                        return (
                          <li key={anchor}>
                            <span className="wiki-count">{e.count} ×</span>
                            {card?.art && <Art art={card.art} width={80} />}
                            <To anchor={anchor}>{card?.face.name ?? e.key.name}</To>
                            {card?.face.cost && <span className="wiki-deck-cost" title="Cost">{links.signs(card.face.cost)}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          <footer>{game?.credit && <p>{game.credit}</p>}rules {wiki.rules_version}</footer>
        </div>
      </div>
    </Drawn.Provider></Linked.Provider>
  );
}

interface WikiBodyProps {
  game: string;
  /** Add "the Rules sheet still holds its rules" to the no-wiki line. Off where no sheet is left. */
  sheetNote?: boolean;
  /** The whole page, not the slide-over: its address follows the links, and the game's own pictures open the rules. */
  page?: { module?: GameModule };
}

export function WikiBody({ game, sheetNote = true, page }: WikiBodyProps) {
  const load = useWiki(game);
  const name = getMode(game)?.name ?? game;
  return (
    <div data-wiki-body={game} className="wiki">
      {load.kind === 'loading' && <p className="wiki-nothing">Loading…</p>}
      {load.kind === 'missing' && (
        <p className="wiki-nothing">{`No wiki for ${name} yet${sheetNote ? '; the Rules sheet still holds its rules.' : '.'}`}</p>
      )}
      {load.kind === 'failed' && <p className="wiki-nothing">The wiki did not load: {load.message}.</p>}
      {load.kind === 'ready' && <Wiki wiki={load.wiki} game={page?.module} page={!!page} />}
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
  const loaded = useGameModule(game);
  const module = loaded.state === 'ready' ? loaded.game : undefined;
  const name = module?.name ?? mode?.name ?? game;
  useEffect(() => {
    document.title = `${name} wiki · HYPERDRAFT`;
  }, [name]);
  return (
    <main className="t-table wiki-page" data-game={game} data-page="wiki" data-dressing={loaded.state === 'loading' ? '' : undefined} style={module?.theme as CSSProperties | undefined}>
      {mode && <PageRulesSheet game={mode.id} />}
      <header className="wiki-head">
        <h1>{name}</h1>
        <nav><Link to={`${DRAFT}/${game}`}>Play</Link><Link to={DRAFT}>All card games</Link></nav>
      </header>
      <WikiBody game={game} page={{ module }} />
    </main>
  );
}

export default DraftWiki;
