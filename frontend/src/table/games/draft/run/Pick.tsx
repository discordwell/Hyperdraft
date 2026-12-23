/** The packs going round: tear one open, take two, hand on the rest, and watch what comes from the other side. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { MagicFace, Pip } from '../../../magic';
import { Back, Booster, Cloth, Disc, PeopleDefs, Person, Tag } from '../car';
import { Theirs } from './Theirs';
import { Wrap } from '../wrap';
import { draft, type Picking } from './api';
import { Slices } from './piles';
import type { PartProps } from './RunPage';
import { Cards, fit, useCarried, useGlide, usePhone, useRoom } from './touch';
import { Window, countOf } from './Window';

const LEAVE_MS = 380;
const SEEN_MS = 1100; // what an AI took lies lifted out for so long before the pack goes on
const opened = (run: Picking) => `hyperdraft:draft:opened:${run.id}:${run.round}`;
const FULL = 14;

export function Pick({ run, does, show, coming }: PartProps<Picking>) {
  const watch = run.guest !== null;
  const [taken, setTaken] = useState<string[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [sealed, setSealed] = useState(() => !watch && isSealed(run));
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

  // The person's AI has picked: its two cards go to its pile, then the pack goes on.
  const next = useRef(coming);
  next.current = coming;
  const moved = !!coming;
  useEffect(() => {
    if (!moved) return;
    setTaken(next.current!.pool.filter((n) => run.pack.includes(n)));
    const hand = setTimeout(() => {
      setLeaving(true);
      handOn(root.current, run.pack.length <= run.take ? null : toward, run.passing);
    }, SEEN_MS);
    const over = setTimeout(() => {
      setTaken([]);
      setLeaving(false);
      show(next.current!);
    }, SEEN_MS + LEAVE_MS);
    return () => {
      clearTimeout(hand);
      clearTimeout(over);
    };
  }, [moved, run, toward, show]);

  const open = useCallback(() => {
    try {
      sessionStorage.setItem(opened(run), '1');
    } catch { /* it is sealed again after a reload */ }
    setSealed(false);
  }, [run]);

  useEffect(() => {
    if (watch) return;
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || (document.activeElement as HTMLElement | null)?.closest('[data-card], button, a')) return;
      e.preventDefault();
      if (sealed) open();
      else void pass();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [watch, sealed, open, pass]);

  // A new pack comes out of the hand on the other side, or out of the packet just torn.
  const from = () => root.current?.querySelector(sealed || run.pack.length === FULL ? '[data-wrap]' : `[data-packet="${run.passing === 'left' ? 3 : 1}"]`)?.getBoundingClientRect() ?? null;
  useGlide(root, `${run.picks.made} ${sealed} ${taken.join()}`, from);

  return (
    <Cards className="dr-pick" cards={run.cards}
      onTap={(name) => (!watch && run.pack.includes(name) ? take(name) : 'read')}
      onDrop={(name, place) => {
        if (!watch && run.pack.includes(name) && (place === 'mine') !== taken.includes(name)) take(name);
      }}>
      <div ref={root} className="dr-car dr-pick-in" data-leaving={leaving ? '' : undefined} data-few={!sealed && run.pack.length <= 7 ? '' : undefined}>
        <PeopleDefs />
        <Table run={run} taken={taken} lit={!leaving} phone={phone} sealed={sealed} />
        {sealed ? <Packet run={run} onOpen={open} /> : <Pack run={run} taken={taken} phone={phone} />}
        <Mine run={run} taken={taken} phone={phone} sealed={sealed}>
          {watch ? <Theirs>Choosing</Theirs> : <button type="button" className="dr-go" disabled={!ready && !sealed} onClick={() => (sealed ? open() : void pass())}>
            <Disc green={ready || sealed} />
            <span>{sealed ? 'Open it' : last ? `Take the last ${run.pack.length === 1 ? 'one' : 'two'}` : ready || leaving ? `Pass to ${whom}` : taken.length ? 'One more' : `Take ${run.take === 1 ? 'one' : 'two'}`}</span>
          </button>}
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

type Seat = Picking['around'][number];
/** The way the packs go, from this place on. */
const Way = ({ to }: { to: 'left' | 'right' | 'up' | 'down' }) => <svg className="dr-way" data-to={to} viewBox="0 0 34 18" aria-hidden><path d="M2 2L9 9L2 16M12 2L19 9L12 16M22 2L29 9L22 16" fill="none" stroke="currentColor" strokeWidth="4.5" /></svg>;

/** Somebody at the table: what they have taken lies in front of them, their colours once those can be seen, and the pack they hold. */
function Who({ one, run, sealed, flip }: { one: Seat; run: Picking; sealed: boolean; flip?: boolean }) {
  return (
    <div className="dr-who" data-seat={one.seat}>
      <span className="dr-bust"><Person name={one.name} flip={flip} /></span>
      <span className="dr-who-is"><b>{one.name}</b><span>{[...one.colours].map((c) => <Pip key={c} of={c} />)}</span>
        <span className="dr-who-pile" aria-label={`${one.taken} cards taken`}>{Array.from({ length: Math.ceil(one.taken / 2) }, (_, i) => <i key={i} />)}</span>
      </span>
      <span key={run.picks.made} className="dr-packet" data-packet={one.seat} aria-hidden>{sealed ? <Booster nth={run.round} /> : <><Back /><b>{run.pack.length}</b></>}</span>
    </div>
  );
}

/** The window with two of them beside it. It already shows the colours the card you hold would bring. */
function Table({ run, taken, lit, phone, sealed }: { run: Picking; taken: string[]; lit: boolean; phone: boolean; sealed: boolean }) {
  const names = useHeld(run, taken).names;
  const count = countOf(names, run.cards);
  const who = (k: number) => <Who one={run.around[k]} run={run} sealed={sealed} flip={k === 0} />;
  return (
    <>
      <Cloth at={Object.values(count).join()} />
      <Window count={count} lit={lit} left={phone ? undefined : who(0)} right={phone ? undefined : who(1)} />
      {!phone && <><Way to={run.passing === 'left' ? 'up' : 'down'} /><Way to={run.passing === 'left' ? 'down' : 'up'} /></>}
    </>
  );
}

/** Your cards, with those taken from this pack and the one held over them. */
function useHeld(run: Picking, taken: string[]): { names: string[]; over: string | null } {
  const carried = useCarried();
  const names = [...run.pool, ...taken];
  const over = carried !== null && carried.over === 'mine' && !names.includes(carried.name) ? carried.name : null;
  return { names: over ? [...names, over] : names, over };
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
        <div className="dr-went"><span>{run.guest ? 'Gone since last time' : 'Gone since you had it'}</span>{run.gone.map((n) => <div key={n} data-card={n} className="dr-went-card"><MagicFace id={n} card={run.cards[n]} size="tiny" /></div>)}</div>
      )}
    </div>
  );
}

/** What is yours so far, in front of you, with the card you hold over it already in its place. */
function Mine({ run, taken, phone, sealed, children }: { run: Picking; taken: string[]; phone: boolean; sealed: boolean; children: React.ReactNode }) {
  const carried = useCarried();
  const { names, over } = useHeld(run, taken);
  const { plan } = run;
  const near = run.around[2];
  return (
    <div className="dr-mine" data-drop="mine" data-over={carried?.over === 'mine' ? '' : undefined}>
      <Slices names={names} cards={run.cards} fresh={taken} ghost={over} across={!phone} />
      {plan && <p className="dr-plan"><Tag>{[...plan.colours].map((c) => <Pip key={c} of={c} />)} {plan.name}</Tag>{!phone && <span>{plan.line}</span>}</p>}
      {phone && <div className="dr-heads">{run.around.map((one, k) => <Who key={one.seat} one={one} run={run} sealed={sealed} flip={k === 0} />)}<Way to={run.passing} /></div>}
      {children}
      {!phone && <><Way to={run.passing} /><Who one={near} run={run} sealed={sealed} /></>}
    </div>
  );
}
