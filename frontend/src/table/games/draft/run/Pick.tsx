/** The packs going round: tear one open, take two, hand on the rest, and watch what comes from the other side. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { MagicFace, Pip } from '../../../magic';
import { Back, Booster, Cloth, Disc, PeopleDefs, Person, Tag } from '../car';
import { say } from '../../../audio';
import { Theirs } from './Theirs';
import { Wrap } from '../wrap';
import { PASSES } from '../intro';
import { introSeen } from '../../../memory';
import { draft, type Picking } from './api';
import { atHand, foil, pan, still, useCovered } from './feel';
import { Slices } from './piles';
import type { PartProps } from './RunPage';
import { Cards, fit, useCarried, useGlide, usePhone, useRoom, type Coming } from './touch';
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
    if (next?.phase === 'pick') await atHand(next.pack, next.cards, 700);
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

  useEffect(() => { if (ready) say('ready', { after: last ? 0.5 : 0.3 }); }, [ready, last]);
  // The pictures of a pack are fetched while its packet is still shut.
  useEffect(() => { if (sealed) void atHand(run.pack, run.cards, 0); }, [sealed, run]);
  // A new pack comes out of the hand on the other side, or out of the packet just torn.
  const arrives = (): Coming | null => {
    if (sealed) return null;
    const out = run.pack.length === FULL, el = root.current?.querySelector(out ? '[data-pack]' : `[data-packet="${run.passing === 'left' ? 3 : 1}"]`);
    return { how: out ? 'out' : 'over', at: el?.getBoundingClientRect() };
  };
  useGlide(root, `${run.picks.made} ${sealed} ${taken.join()}`, arrives, run.cards);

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

/** The cards are gathered and go over to the next seat, and every other packet at the table one seat on. */
function handOn(root: HTMLElement | null, toward: number | null, passing: 'left' | 'right') {
  const mine = root?.querySelector('[data-pack]');
  if (!root || !mine || toward === null) return;
  const middle = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
  };
  const packet = (k: number) => root.querySelector<HTMLElement>(`[data-packet="${k}"]`)!;
  const goal = middle(packet(toward)), heap = middle(mine), gathered = 0.42;
  say('gather', { pan: 0 });
  say('slide', { after: (LEAVE_MS * gathered) / 1000, pan: pan(goal.x) });
  if (still()) return;
  root.querySelectorAll('[data-pack-card]').forEach((el, i) => {
    const at = middle(el), askew = ((i * 37) % 13) - 6;
    el.animate([
      { transform: 'none', easing: 'cubic-bezier(.5,0,.6,1)' },
      { transform: `translate(${heap.x - at.x + i * 0.6}px, ${heap.y - at.y - i * 0.6}px) rotate(${askew}deg) scale(.9)`, offset: gathered, easing: 'cubic-bezier(.5,0,.5,1)' },
      { transform: `translate(${goal.x - at.x}px, ${goal.y - at.y}px) rotate(${askew / 3}deg) scale(${goal.w / at.w})` },
    ], { duration: LEAVE_MS, fill: 'forwards' });
  });
  for (const k of [1, 2, 3]) {
    const next = passing === 'left' ? k + 1 : k - 1;
    if (next < 1 || next > 3) continue;
    const at = middle(packet(k)), to = middle(packet(next));
    packet(k).animate([{ transform: 'none' }, { transform: `translate(${(to.x - at.x) / 2}px, ${(to.y - at.y) / 2 - 10}px) scale(1.15) rotate(${(to.x - at.x) * 0.02}deg)` }, { transform: `translate(${to.x - at.x}px, ${to.y - at.y}px)` }], { duration: LEAVE_MS - 60, delay: k * 20, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' });
  }
  // Whoever is handed the pack looks down at it.
  packet(toward).closest('.dr-who')?.querySelector('.dr-bust .dr-person')?.animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(-2.5deg)' }, { transform: 'none' }], { duration: 620, delay: LEAVE_MS - 90, easing: 'ease-in-out' });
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

const PULL = 230; // px across the packet, and its top is off
/** A packet as it is bought. Pull across its top and the foil comes off under your finger; tap it and it is torn at once. */
function Packet({ run, onOpen }: { run: Picking; onOpen: () => void }) {
  const own = useRef<HTMLButtonElement>(null);
  const [torn, setTorn] = useState(false);
  const rip = useRef({ part: 0, way: 1, x: null as number | null, pulled: false, frame: 0 });
  const covered = useCovered();
  const [isNew] = useState(() => run.round === 1 && !introSeen('draft'));
  useEffect(() => { if (!covered) say('laid', { after: 0.23, gain: 2 }); }, [covered]);
  useEffect(() => () => cancelAnimationFrame(rip.current.frame), []);
  /** The top is off as far as `part`, 0 to 1. */
  const tear = (part: number) => {
    const el = own.current, was = rip.current.part;
    if (!el || part <= was) return;
    rip.current.part = part;
    el.dataset.way = rip.current.way > 0 ? 'right' : 'left';
    el.style.setProperty('--torn', `${part}`);
    const r = el.getBoundingClientRect();
    if (Math.floor(part * 9) > Math.floor(was * 9)) foil(r.left + r.width * (rip.current.way > 0 ? part : 1 - part), r.top + r.height * 0.1, 3, rip.current.way * 0.4);
  };
  const off = () => {
    if (torn) return;
    const { x, y } = { x: own.current!.getBoundingClientRect().left + own.current!.offsetWidth / 2, y: own.current!.getBoundingClientRect().top + own.current!.offsetHeight * 0.1 };
    tear(1);
    setTorn(true);
    foil(x, y, 26);
    say('torn', { pan: pan(x) });
    setTimeout(onOpen, still() ? 0 : 230);
  };
  /** All the way, by itself. */
  const goes = () => {
    if (torn || rip.current.frame) return;
    const from = rip.current.part, start = performance.now();
    if (still() || from > 0.9) return off();
    say('foil');
    const on = (now: number) => {
      const part = from + (1 - from) * Math.min(1, Math.max(0, now - start) / 240);
      tear(Math.min(0.99, part));
      if (part < 1) rip.current.frame = requestAnimationFrame(on);
      else off();
    };
    rip.current.frame = requestAnimationFrame(on);
  };
  return (
    <div className="dr-packet-place">
      {isNew && <p className="dr-tells">{PASSES}</p>}
      <button ref={own} type="button" className="dr-wrap" data-wrap="" data-alive="" data-torn={torn ? '' : undefined}
        onClick={() => { if (!rip.current.pulled) goes(); rip.current.pulled = false; }}
        onPointerDown={(e) => {
          Object.assign(rip.current, { x: e.clientX, pulled: false });
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const { x, part } = rip.current, r = e.currentTarget.getBoundingClientRect();
          if (x === null) return; 
          const far = e.clientX - x;
          if (!rip.current.pulled) {
            if (Math.abs(far) < 9) return;
            Object.assign(rip.current, { pulled: true, x: e.clientX, way: part ? rip.current.way : Math.sign(far) });
            return;
          }
          const now = Math.min(1, part + Math.max(0, far * rip.current.way) / Math.min(PULL, r.width * 0.8));
          if (now - part < 0.045) return;
          rip.current.x = e.clientX;
          say('rip', { pan: pan(e.clientX) });
          tear(now);
          if (now >= 1) off();
        }}
        onPointerUp={() => {
          rip.current.x = null;
          if (rip.current.pulled && rip.current.part > 0.3) goes();
        }}
        onPointerCancel={() => { rip.current.x = null; }}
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
