/** The packs going round: tear one open, take two, hand on the rest, and watch what comes from the other side. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { MagicFace, Pip } from '../../../magic';
import { Wrap } from '../wrap';
import { draft, type Picking } from './api';
import { Colours, Stacks } from './piles';
import type { PartProps } from './RunPage';
import { Cards, fit, useCarried, useGlide, usePhone, useRoom } from './touch';

const LEAVE_MS = 380;
const opened = (run: Picking) => `hyperdraft:draft:opened:${run.id}:${run.round}`;
const FULL = 14;

export function Pick({ run, does, show }: PartProps<Picking>) {
  const [taken, setTaken] = useState<string[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [sealed, setSealed] = useState(() => isSealed(run));
  const root = useRef<HTMLDivElement>(null);
  const phone = usePhone();

  const last = run.pack.length <= run.take;
  const chosen = last ? run.pack : taken;
  const ready = chosen.length === run.take && !leaving && !sealed;
  const toward = run.passing === 'left' ? 1 : 3;
  const whom = run.around[toward - 1].name;

  const take = useCallback((name: string) => {
    if (leaving) return;
    setTaken((was) => (was.includes(name) ? was.filter((n) => n !== name) : [...was, name].slice(-run.take)));
  }, [leaving, run.take]);

  const pass = useCallback(async () => {
    if (!ready) return;
    setLeaving(true);
    if (last) setTaken(run.pack);
    const start = performance.now();
    handOn(root.current, last ? null : toward, run.passing);
    const next = await does(draft.pick(run.id, chosen, run.picks.made));
    await new Promise((r) => setTimeout(r, Math.max(0, LEAVE_MS - (performance.now() - start))));
    if (next) {
      setSealed(next.phase === 'pick' && isSealed(next));
      setTaken([]);
      show(next);
    } else root.current?.querySelectorAll('[data-pack-card], [data-packet]').forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    setLeaving(false);
  }, [ready, last, run, toward, does, chosen, show]);

  const open = useCallback(() => {
    try {
      sessionStorage.setItem(opened(run), '1');
    } catch { /* it is sealed again after a reload */ }
    setSealed(false);
  }, [run]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || (document.activeElement as HTMLElement | null)?.closest('[data-card], button, a')) return;
      e.preventDefault();
      if (sealed) open();
      else void pass();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [sealed, open, pass]);

  // A new pack comes out of the hand on the other side, or out of the packet just torn.
  const from = () => root.current?.querySelector(sealed || run.pack.length === FULL ? '[data-wrap]' : `[data-packet="${run.passing === 'left' ? 3 : 1}"]`)?.getBoundingClientRect() ?? null;
  useGlide(root, `${run.picks.made} ${sealed} ${taken.join()}`, from);

  return (
    <Cards className="dr-pick" cards={run.cards}
      onTap={(name) => (run.pack.includes(name) ? take(name) : 'read')}
      onDrop={(name, place) => {
        if (run.pack.includes(name) && (place === 'mine') !== taken.includes(name)) take(name);
      }}>
      <div ref={root} className="dr-pick-in" data-leaving={leaving ? '' : undefined} data-few={!sealed && run.pack.length <= 7 ? '' : undefined}>
        <Around run={run} sealed={sealed} />
        {sealed ? <Packet run={run} onOpen={open} />
          : <Pack run={run} taken={taken} phone={phone} />}
        <Mine run={run} taken={taken} phone={phone}>
          <button type="button" className="t-button t-main dr-pass" data-to={last ? undefined : run.passing} disabled={!ready && !sealed} onClick={() => (sealed ? open() : void pass())}>
            {sealed ? 'Open the pack' : last ? `Take the last ${run.pack.length === 1 ? 'one' : 'two'}` : ready || leaving ? <><i aria-hidden>{run.passing === 'left' ? '←' : '→'}</i> Pass to {whom}</>
              : taken.length ? 'Take one more' : `Take ${run.take === 1 ? 'one' : 'two'}`}
          </button>
        </Mine>
      </div>
    </Cards>
  );
}

function isSealed(run: Picking): boolean {
  if (run.pack.length < FULL) return false;
  try {
    return sessionStorage.getItem(opened(run)) === null;
  } catch {
    return false;
  }
}

/** The cards go together and over to the next seat, and every other packet at the table one seat on. */
function handOn(root: HTMLElement | null, toward: number | null, passing: 'left' | 'right') {
  if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const middle = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
  };
  const packet = (k: number) => root.querySelector<HTMLElement>(`[data-packet="${k}"]`)!;
  const mine = root.querySelector('[data-pack]');
  if (!mine || toward === null) return;
  const goes = (el: Element, to: { x: number; y: number; w: number }, scale: number, ms: number) => {
    const at = middle(el);
    el.animate([{ transform: 'none' }, { transform: `translate(${to.x - at.x}px, ${to.y - at.y}px) scale(${scale})` }], { duration: ms, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' });
  };
  const goal = middle(packet(toward));
  root.querySelectorAll('[data-pack-card]').forEach((el) => goes(el, goal, goal.w / middle(el).w, LEAVE_MS));
  for (const k of [1, 2, 3]) {
    const next = passing === 'left' ? k + 1 : k - 1;
    if (next >= 1 && next <= 3) goes(packet(k), middle(packet(next)), 1, LEAVE_MS);
  }
}

/** The three others across the table: what they have taken, their colours once those can be seen, and the pack each holds. */
function Around({ run, sealed }: { run: Picking; sealed: boolean }) {
  return (
    <div className="dr-around">
      {run.around.map((one) => (
        <div key={one.seat} className="dr-seat" data-seat={one.seat}>
          <div className="dr-seat-who">
            <b>{one.name}</b>
            <span className="dr-seat-colours">{[...one.colours].map((c) => <Pip key={c} of={c} />)}</span>
          </div>
          <span className="dr-seat-pile" aria-label={`${one.taken} cards taken`}>
            {Array.from({ length: Math.ceil(one.taken / 2) }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
          </span>
          <span key={run.picks.made} className="dr-packet" data-packet={one.seat} data-sealed={sealed ? '' : undefined} aria-hidden><b>{sealed ? '' : run.pack.length}</b></span>
        </div>
      ))}
    </div>
  );
}

/** A packet as it is bought. Pull across it, or tap it, and it is open. */
function Packet({ run, onOpen }: { run: Picking; onOpen: () => void }) {
  const [torn, setTorn] = useState(false);
  const pull = useRef<number | null>(null);
  const tear = () => {
    if (torn) return;
    setTorn(true);
    setTimeout(onOpen, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
  };
  return (
    <div className="dr-packet-place">
      <button type="button" className="dr-wrap" data-wrap="" data-torn={torn ? '' : undefined} onClick={tear}
        onPointerDown={(e) => { pull.current = e.clientX; }}
        onPointerMove={(e) => { if (pull.current !== null && Math.abs(e.clientX - pull.current) > 60) tear(); }}
        aria-label="Tear the pack open">
        <Wrap nth={run.round as 1 | 2 | 3} />
      </button>
      <p>Tear it open</p>
    </div>
  );
}

function Pack({ run, taken, phone }: { run: Picking; taken: string[]; phone: boolean }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const left = run.pack.filter((n) => !taken.includes(n));
  // The places stay as they are while two are taken: nothing jumps under the finger.
  const size = phone ? { width: Math.min(room.w * 0.78, (room.h - 62) / 1.3934), across: 1 }
    : fit(run.pack.length, room.w, room.h - (run.gone.length ? 96 : 0), 10, 300);
  const [at, setAt] = useState(0);
  const leaf = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    leaf.current?.scrollTo({ left: 0 });
    setAt(0);
  }, [run.picks.made]);
  const see = () => {
    const el = leaf.current!;
    setAt(Math.round(el.scrollLeft / (size.width + 10)));
  };
  return (
    <div ref={own} className="dr-pack" data-pack="" data-drop="pack" style={{ '--w': `${size.width}px`, '--across': size.across } as CSSProperties}>
      <div ref={leaf} className="dr-pack-cards" data-leaf="" onScroll={phone ? see : undefined}>
        {(phone ? left : run.pack).map((n) => (taken.includes(n) ? <span key={n} className="dr-hole" /> : (
          <div key={n} className="dr-pack-card" data-pack-card="" data-card={n} data-glide={n} role="button" tabIndex={0} aria-label={`Take ${n}`}>
            <MagicFace id={n} card={run.cards[n]} size="large" />
          </div>
        )))}
      </div>
      {phone && (
        <div className="dr-thumbs">
          {left.map((n, i) => (
            <button key={n} type="button" aria-label={n} aria-current={i === at} onClick={() => leaf.current?.scrollTo({ left: i * (size.width + 10), behavior: 'smooth' })}>
              <MagicFace id={n} card={run.cards[n]} size="tiny" />
            </button>
          ))}
        </div>
      )}
      {run.gone.length > 0 && !phone && (
        <div className="dr-went"><span>Gone since you had it</span>{run.gone.map((n) => <div key={n} data-card={n} className="dr-went-card"><MagicFace id={n} card={run.cards[n]} size="tiny" /></div>)}</div>
      )}
    </div>
  );
}

/** What is yours so far, in front of you: it already shows what the card you hold would make of it. */
function Mine({ run, taken, phone, children }: { run: Picking; taken: string[]; phone: boolean; children: React.ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const carried = useCarried();
  const names = [...run.pool, ...taken];
  const over = carried !== null && carried.over === 'mine' && !names.includes(carried.name) ? carried.name : null;
  const { plan } = run;
  return (
    <div className="dr-mine" data-drop="mine" data-over={carried?.over === 'mine' ? '' : undefined}>
      <Colours names={names} cards={run.cards} more={over} />
      <div ref={own} className="dr-mine-cards">
        <Stacks names={names} cards={run.cards} fresh={taken} ghost={over} width={phone ? (room.w - 5 * 4) / 6 : Math.min(150, (room.w - 50) / 6)} height={room.h} />
        {names.length === 0 && !over && <p className="dr-empty">Your cards lie here, by what they cost.</p>}
      </div>
      <div className="dr-side">
        {plan ? <p className="dr-plan"><span>{[...plan.colours].map((c) => <Pip key={c} of={c} />)} <b>{plan.name}</b></span>{plan.line}</p>
          : <p className="dr-plan">Two colours make a deck. See what comes.</p>}
        {children}
      </div>
    </div>
  );
}
