/**
 * A card held up to be read: its painting large, its words with what they mean, and the way into the wiki. A hover opens
 * it beside the card and leaves with the pointer; a right click or a long press holds it open, and then its words can be
 * hovered in turn. While something is held to be aimed it is not there at all.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlay } from '../here';
import { aboutOf } from '../module';
import { refusalOf, thing } from './acting';
import { CloseSign } from './icons';
import { Words, termsIn } from './Words';

export function Inspect() {
  const { looking, hold, game, board, card: find, look, el, pointer, table } = usePlay();
  const box = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState<string[]>([]);
  const id = hold ? null : looking?.id ?? null;
  const pinned = !!looking?.pinned;
  // One the log names may be gone from the board: as it was last seen.
  const card = id === null ? undefined : find(id) ?? [...table.steps].reverse().find((s) => id in s.board.cards)?.board.cards[id];
  const beside = looking?.at;
  useEffect(() => setAsked([]), [id]);

  // Beside the card, on the side with room, wholly inside the window.
  useLayoutEffect(() => {
    const own = box.current;
    if (!own || id === null) return;
    const what = beside ?? el(thing(id));
    const at = what?.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = own;
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (W < 700 || !at) {
      own.style.left = `${Math.max(8, (W - w) / 2)}px`;
      own.style.top = `${Math.max(8, (H - h) / 2)}px`;
      return;
    }
    if (what?.closest('[data-hand], .t-choice')) { // over the hand, not over the cards beside it
      own.style.left = `${Math.min(Math.max(8, at.left + at.width / 2 - w / 2), W - w - 8)}px`;
      own.style.top = `${Math.max(48, at.top - h - 12)}px`;
      return;
    }
    const right = at.right + 14 + w <= W - 8;
    const left = right ? at.right + 14 : Math.max(8, at.left - 14 - w);
    own.style.left = `${left}px`;
    own.style.top = `${Math.min(Math.max(48, at.top + at.height / 2 - h / 2), Math.max(8, H - h - 8))}px`;
  }, [id, pinned, beside, el, card, asked]);

  if (id === null || !card) return null;
  const about = aboutOf(game, card, id, board);
  const refused = table.yours && !table.lookingBack ? refusalOf(table.moves, id) : null;
  const own = game.terms ?? {}; // what the card has
  const spoken = game.spoken ?? own; // what its text speaks of
  const has = (about.terms ?? []).filter((t) => t in own);
  const first = [...new Set([...has, ...termsIn(about.text ?? '', spoken)])];
  const meaning = (term: string) => (has.includes(term) ? own[term] : spoken[term]);
  const explained = [...first, ...asked.filter((t) => !first.includes(t))];
  const say = (term: string) => setAsked((was) => (was.includes(term) ? was : [...was, term]));
  const wiki = game.wiki ? `/draft/${game.id}/wiki` : null;
  const { Face } = game;
  return (
    <>
      {pinned && <div className="t-shade t-inspect-shade" onPointerDown={() => look(null)} data-clear={pointer.current.touch ? undefined : ''} />}
      <div ref={box} className="t-inspect" data-pinned={pinned ? '' : undefined} role={pinned ? 'dialog' : 'tooltip'} aria-label={card.name}>
        <div className="t-inspect-face"><Face id={id} card={card} size="large" /></div>
        <div className="t-inspect-words">
          <strong className="t-inspect-name">{card.name}</strong>
          {about.line && <span className="t-inspect-line">{about.line}</span>}
          {refused && <p className="t-inspect-why">{refused}</p>}
          {about.text && <p><Words text={about.text} terms={spoken} draw={game.signs} onTerm={pinned ? say : undefined} /></p>}
          {explained.length > 0 && (
            <dl>
              {explained.map((t) => (
                <div key={t}>
                  <dt>{wiki && pinned ? <Link to={`${wiki}#glossary-${slug(t)}`} target="_blank">{t}</Link> : t}</dt>
                  <dd><Words text={meaning(t)} terms={without(spoken, t)} draw={game.signs} onTerm={pinned ? say : undefined} /></dd>
                </div>
              ))}
            </dl>
          )}
          {about.flavour && <p className="t-inspect-flavour">{about.flavour}</p>}
          {pinned && wiki && <Link className="t-inspect-wiki" to={about.wiki ? `${wiki}#${about.wiki}` : wiki} target="_blank">Wiki</Link>}
        </div>
        {pinned && <button type="button" className="t-icon t-close" aria-label="Close" onClick={() => look(null)}><CloseSign /></button>}
      </div>
    </>
  );
}

const without = (terms: Readonly<Record<string, string>>, term: string) =>
  Object.fromEntries(Object.entries(terms).filter(([t]) => t !== term));

/** As the wiki names its glossary's anchors. */
export function slug(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
