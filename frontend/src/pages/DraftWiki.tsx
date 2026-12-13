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
 * with FE-1's KeywordTip). Each glossary term in a card's rules text, or in a
 * manual paragraph, links to its entry and shows its sentence on hover.
 */

import { useEffect, useId, useMemo, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DRAFT } from '../routes';
import { getMode, type GameModeId } from '../components/brand/modes';
import { usePageRulesSheet } from '../components/lab/RulesSheet';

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
}

export interface WikiPayload {
  game: string;
  title: string;
  rules_version: string;
  manual: { id: string; heading: string; paragraphs: string[]; proof: string }[];
  glossary: { term: string; icon: string | null; sentence: string; proof: string }[];
  cards: WikiCard[];
  decks: { name: string; cards: { key: WikiCardKey; count: number }[] }[];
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

// ── Glossary terms in running text ────────────────────────────────────────

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Moves to an anchor inside this wiki body, without changing the location. */
function scrollToAnchor(from: Element, id: string) {
  const root = from.closest('[data-wiki-body]') ?? document;
  const target = root.querySelector(`[id="${id}"]`);
  target?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
}

function TermLink({ text, entry }: { text: string; entry: GlossaryEntry }) {
  const [shown, setShown] = useState(false);
  const tipId = useId();
  const id = `glossary-${glossarySlug(entry.term)}`;
  return (
    <span
      style={{ position: 'relative', display: 'inline' }}
      onMouseEnter={() => setShown(true)}
      onMouseLeave={() => setShown(false)}
    >
      <a
        href={`#${id}`}
        aria-describedby={shown ? tipId : undefined}
        onFocus={() => setShown(true)}
        onBlur={() => setShown(false)}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          e.preventDefault();
          scrollToAnchor(e.currentTarget, id);
        }}
        style={{ color: 'inherit', textDecoration: 'underline dotted', textUnderlineOffset: 3 }}
      >
        {text}
      </a>
      {shown && (
        <span role="tooltip" id={tipId} style={TOOLTIP}>
          {entry.sentence}
        </span>
      )}
    </span>
  );
}

function LinkedText({ text, glossary }: { text: string; glossary: GlossaryEntry[] }) {
  const parts = useMemo(() => {
    if (glossary.length === 0) return [text];
    const bySlug = new Map(glossary.map((g) => [glossarySlug(g.term), g]));
    const terms = glossary.map((g) => g.term).sort((a, b) => b.length - a.length).map(escapeRegExp);
    const pattern = new RegExp(`(?<![A-Za-z0-9])(?:${terms.join('|')})(?![A-Za-z0-9])`, 'gi');
    const out: ReactNode[] = [];
    let at = 0;
    for (const m of text.matchAll(pattern)) {
      const entry = bySlug.get(glossarySlug(m[0]));
      if (!entry || m.index === undefined) continue;
      out.push(text.slice(at, m.index));
      out.push(<TermLink key={m.index} text={m[0]} entry={entry} />);
      at = m.index + m[0].length;
    }
    out.push(text.slice(at));
    return out;
  }, [text, glossary]);
  return <>{parts}</>;
}

// ── The body ──────────────────────────────────────────────────────────────

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 32 }}>
      <h2 id={id} style={LABEL}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function StatList({ stats }: { stats: WikiStat[] }) {
  if (stats.length === 0) return null;
  return (
    <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px 12px', margin: '10px 0 0' }}>
      {stats.map((s) => (
        <div key={s.label} style={{ display: 'contents' }}>
          <dt style={{ ...MONO, color: 'var(--ink-3)' }}>{s.label}</dt>
          <dd style={{ ...MONO, margin: 0, color: 'var(--ink)' }}>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function CardEntry({ card, glossary }: { card: WikiCard; glossary: GlossaryEntry[] }) {
  const { face } = card;
  const iconTerms = new Map(glossary.filter((g) => g.icon).map((g) => [g.icon as string, g]));
  return (
    <article
      id={cardAnchor(card.key)}
      aria-label={face.name}
      style={{ border: '1px solid var(--rule)', background: 'var(--paper)', padding: '12px 14px' }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
        <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400, color: 'var(--ink)' }}>
          {face.name}
        </h3>
        {face.cost && <span style={{ ...MONO, color: 'var(--ink-2)' }}>{face.cost}</span>}
      </header>
      <div style={{ ...MONO, color: 'var(--ink-3)', marginTop: 2 }}>
        {face.type_line}
        {face.stats.map((s) => (
          <span key={s.label} title={s.label} style={{ marginLeft: 10, color: 'var(--ink)' }}>
            {s.value}
          </span>
        ))}
        {face.icons.map((icon) => {
          const entry = iconTerms.get(icon);
          return (
            <span key={icon} style={{ marginLeft: 10 }}>
              {entry ? <TermLink text={entry.term} entry={entry} /> : icon}
            </span>
          );
        })}
      </div>
      <p style={{ ...BODY, whiteSpace: 'pre-line', margin: '10px 0 0' }}>
        <LinkedText text={card.rules_text} glossary={glossary} />
      </p>
      {card.flavor && (
        <p style={{ ...BODY, fontStyle: 'italic', color: 'var(--ink-3)', margin: '8px 0 0' }}>{card.flavor}</p>
      )}
      <StatList stats={card.stats} />
    </article>
  );
}

function Wiki({ wiki }: { wiki: WikiPayload }) {
  const names = new Map(wiki.cards.map((c) => [cardAnchor(c.key), c.face.name]));
  return (
    <>
      <Section id="wiki-manual" title="Manual">
        {wiki.manual.map((s) => (
          <div key={s.id} id={`manual-${s.id}`}>
            <h3 style={HEADING}>{s.heading}</h3>
            {s.paragraphs.map((p, i) => (
              <p key={i} style={{ ...BODY, margin: '0 0 10px' }}>
                <LinkedText text={p} glossary={wiki.glossary} />
              </p>
            ))}
          </div>
        ))}
      </Section>

      <Section id="wiki-glossary" title="Glossary">
        <dl style={{ margin: 0 }}>
          {wiki.glossary.map((g) => (
            <div key={g.term} id={`glossary-${glossarySlug(g.term)}`} style={{ padding: '6px 0', borderBottom: '1px solid var(--rule-2)' }}>
              <dt style={{ ...BODY, fontWeight: 600, color: 'var(--ink)' }}>{g.term}</dt>
              <dd style={{ ...BODY, margin: 0 }}>{g.sentence}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="wiki-cards" title="Cards">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {wiki.cards.map((c) => (
            <CardEntry key={cardAnchor(c.key)} card={c} glossary={wiki.glossary} />
          ))}
        </div>
      </Section>

      <Section id="wiki-decks" title="Decks">
        {wiki.decks.map((d) => (
          <div key={d.name} style={{ marginBottom: 16 }}>
            <h3 style={HEADING}>{d.name}</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {d.cards.map((e) => {
                const anchor = cardAnchor(e.key);
                return (
                  <li key={anchor} style={BODY}>
                    <span style={{ ...MONO, color: 'var(--ink-3)' }}>{e.count} ×</span>{' '}
                    <a
                      href={`#${anchor}`}
                      onClick={(ev) => {
                        ev.preventDefault();
                        scrollToAnchor(ev.currentTarget, anchor);
                      }}
                      style={{ color: 'var(--ink)' }}
                    >
                      {names.get(anchor) ?? e.key.name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </Section>

      <footer style={{ ...MONO, marginTop: 32, color: 'var(--ink-3)' }}>rules {wiki.rules_version}</footer>
    </>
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
      {load.kind === 'loading' && <p style={{ ...MONO, color: 'var(--ink-3)' }}>Loading…</p>}
      {load.kind === 'missing' && (
        <p style={BODY}>{`No wiki for ${name} yet${sheetNote ? '; the Rules sheet still holds its rules.' : '.'}`}</p>
      )}
      {load.kind === 'failed' && <p style={BODY}>The wiki did not load: {load.message}.</p>}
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
    <main style={{ minHeight: '100vh', background: 'var(--paper)', color: 'var(--ink)' }}>
      {mode && <PageRulesSheet game={mode.id} />}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 16px 64px' }}>
        <header style={{ borderBottom: '1px solid var(--rule)', paddingBottom: 14 }}>
          <Link to={DRAFT} style={{ ...MONO, color: 'var(--ink-3)', textDecoration: 'none' }}>
            ← Draft
          </Link>
          <div style={{ ...LABEL, marginTop: 14 }}>{mode ? `${mode.code} · wiki` : 'wiki'}</div>
          <h1 style={{ margin: '4px 0 0', fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 400, color: 'var(--ink)' }}>
            {mode?.title ?? game}
          </h1>
        </header>
        <WikiBody game={game} />
      </div>
    </main>
  );
}

export default DraftWiki;

const MONO: CSSProperties = { fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.04em' };
const LABEL: CSSProperties = {
  margin: 0,
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
  fontWeight: 500,
  letterSpacing: '.14em',
  textTransform: 'uppercase',
  color: 'var(--ink-3)',
};
const HEADING: CSSProperties = {
  margin: '14px 0 4px',
  fontFamily: 'var(--font-serif)',
  fontSize: 22,
  fontWeight: 400,
  color: 'var(--ink)',
};
const BODY: CSSProperties = { fontFamily: 'var(--font-sans)', fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' };
const TOOLTIP: CSSProperties = {
  position: 'absolute',
  left: 0,
  bottom: '100%',
  zIndex: 10,
  width: 'max-content',
  maxWidth: 260,
  padding: '6px 8px',
  background: 'var(--ink)',
  color: 'var(--paper)',
  fontFamily: 'var(--font-sans)',
  fontSize: 12.5,
  fontStyle: 'normal',
  lineHeight: 1.4,
};
