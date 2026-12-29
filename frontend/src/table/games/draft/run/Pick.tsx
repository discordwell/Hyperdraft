/** The packs going round: tear one open, take two, hand on the rest, and watch what comes from the other side. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { isAside } from '../../../aside';
import { MagicFace, Pip } from '../../../magic';
import { Back, Booster, Cloth, Disc, PeopleDefs, Person, Tag } from '../car';
import { say } from '../../../audio';
import { Theirs } from './Theirs';
import { Wrap } from '../wrap';
import { Slip } from '../../../Lesson';
import { draft, type Picking } from './api';
import { atHand, foil, goesTo, glances, pan, shakes, still, useCovered, useStands } from './feel';
import { Slices } from './piles';
import type { PartProps } from './RunPage';
import { GoneOf, some } from './signs';
import { Cards, asCard, asMeant, fit, useCarried, useGlide, usePhone, useRoom, type Coming } from './touch';
import { Own, Tiles } from './Tiles';
import { STEPS, inPack, type Told } from './tutorial';
import { Window, countOf } from './Window';
import { coloursOf } from './words';

const LEAVE_MS = 380;
const SEEN_MS = 1100; // what an AI took lies lifted out for so long before the pack goes on
const opened = (run: Picking) => `hyperdraft:draft:opened:${run.id}:${run.round}`;
const FULL = 14;
const RARE = /mythic|special/; // eight of the 240: one or two in a draft; of the merely rare a pack holds up to eight, and eight lights say nothing
const OFF_MS = 330; // the packet is off the cards

export function Pick({ run, does, show, coming, onSkip }: PartProps<Picking>) {
  const watch = run.guest !== null;
  const [taken, setTaken] = useState<string[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [sealed, setSealed] = useState(() => !watch && isSealed(run));
  const root = useRef<HTMLDivElement>(null);
  const phone = !!usePhone();

  const last = run.pack.length <= run.take;
  const chosen = last ? run.pack : taken;
  const ready = chosen.length === run.take && !leaving && !sealed;
  const toward = run.passing === 'left' ? 1 : 3;
  const whom = run.around[toward - 1].name;

  const lies = `${run.picks.made} ${sealed}`, stands = useStands(lies);
  // A finger's first touch shows the card large. Before anything is yours the first of the pack stands there, or the one the tutorial means.
  const [touched, setTouched] = useState<string | null>(null);
  const take = useCallback((name: string) => {
    if (leaving) return;
    setTouched(null);
    setTaken((was) => (was.includes(name) ? was.filter((n) => n !== name) : was.length < run.take ? [...was, name] : was));
  }, [leaving, run.take]);
  // Until 2026-12-29 a third one sent the first back into the pack, without a word: the table chose for the person.
  const no = (name: string) => (last || taken.length < run.take || taken.includes(name) || !run.pack.includes(name) ? undefined : `You have taken ${run.take === 1 ? 'one' : 'two'}. Put one back to take this one.`);

  const pass = useCallback(async () => {
    if (!ready) return;
    setLeaving(true);
    if (last) setTaken(run.pack);
    const start = performance.now();
    handOn(root.current, last ? null : toward, run.passing);
    setTouched(null);
    const next = await does(draft.pick(run.id, chosen, run.picks.made));
    if (next?.phase === 'pick') await atHand(next.pack, next.cards, 700, phone);
    await new Promise((r) => setTimeout(r, Math.max(0, LEAVE_MS - (performance.now() - start))));
    if (next) {
      setSealed(next.phase === 'pick' && isSealed(next));
      setTaken([]);
      show(next);
    } else {
      root.current?.querySelectorAll('[data-pack-card], [data-packet]').forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    }
    setLeaving(false);
  }, [ready, last, run, toward, does, chosen, show, phone]);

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

  /** Pressed before two are taken the button says no as everything else here does, and the cards one may take from answer it. (It did nothing at all; 2026-12-29.) */
  const [early, setEarly] = useState(0), due = run.take - taken.length;
  const notYet = () => {
    const button = root.current?.querySelector<HTMLElement>('.dr-go');
    if (!button || leaving) return;
    say('refuse', { pan: pan(button.getBoundingClientRect().left) });
    shakes(button);
    glances([...root.current!.querySelectorAll<HTMLElement>('[data-pack-card]:not([data-taken])')]);
    setEarly((n) => n + 1);
  };
  useEffect(() => {
    if (!early) return;
    const gone = () => setEarly(0), timer = setTimeout(gone, 2600);
    addEventListener('pointerdown', gone, { once: true, capture: true });
    return () => { clearTimeout(timer); removeEventListener('pointerdown', gone, true); };
  }, [early]);
  /** Where the cards of the packet stood when it was off them. */
  const outOf = useRef<DOMRect | undefined>(undefined);
  const open = useCallback((from?: DOMRect) => {
    outOf.current = from;
    try {
      sessionStorage.setItem(opened(run), '1');
    } catch { /* it is sealed again after a reload */ }
    setSealed(false);
  }, [run]);
  /** The button and the key tear it as a finger does (the critic, 2026-12-24: with "Open it" the pack was just gone). */
  const tears = useCallback(() => root.current?.querySelector<HTMLElement>('[data-wrap]')?.click(), []);

  const refusing = useRef(notYet);
  refusing.current = notYet;
  useEffect(() => {
    if (watch) return;
    const key = (e: KeyboardEvent) => {
      if (isAside() || (e.key !== 'Enter' && e.key !== ' ') || (document.activeElement as HTMLElement | null)?.closest('[data-card], button, a')) return;
      e.preventDefault();
      if (sealed) tears();
      else if (ready) void pass();
      else refusing.current();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [watch, sealed, ready, tears, pass]);

  useEffect(() => { if (ready) say('ready', { after: last ? 0.5 : 0.3 }); }, [ready, last]);
  // The pictures of a pack are fetched while its packet is still shut.
  useEffect(() => { if (sealed) void atHand(run.pack, run.cards, 0, phone); }, [sealed, run, phone]);
  // A new pack comes out of the hand on the other side, or out of the packet just torn.
  const arrives = (): Coming | null => {
    if (sealed) return null;
    if (run.pack.length === FULL) return { how: 'out', at: outOf.current, shine: run.pack.filter((n) => RARE.test(run.cards[n]?.rarity ?? '')) };
    return { how: 'over', at: root.current?.querySelector(`[data-packet="${run.passing === 'left' ? 3 : 1}"]`)?.getBoundingClientRect() };
  };
  useGlide(root, `${run.picks.made} ${sealed} ${taken.join()}`, arrives, run.cards);

  const told = onSkip && !watch ? inPack(run, { sealed, taken: last ? [] : taken }) : null;
  const looked = !phone || sealed || leaving ? null : touched ?? (!run.pool.length && !taken.length && !watch ? told?.lit[0] ?? run.pack[0] : null);
  return (<>
    {told && <Slip done={told.done} of={STEPS} say={told.say} ticked={leaving || !!told.met} onOver={onSkip!} />}
    <Cards className="dr-pick" cards={run.cards} came={lies}
      does={(name) => (watch || !run.pack.includes(name) ? null : taken.includes(name) ? '−' : '+')} onTap={take} no={no} looked={touched} onLook={phone ? setTouched : undefined}
      onDrop={(name, place) => {
        if (!watch && run.pack.includes(name) && (place === 'mine') !== taken.includes(name)) take(name);
      }}>
      <div ref={root} className="dr-car dr-pick-in" data-leaving={leaving ? '' : undefined} data-few={!sealed && run.pack.length <= 7 ? '' : undefined}>
        <PeopleDefs />
        <Table run={run} taken={taken} lit={!leaving} phone={phone} sealed={sealed} />
        {sealed ? <Packet run={run} onOpen={open} meant={!!told} /> : phone ? <Tiles run={run} taken={taken} looked={looked} told={leaving ? null : told} /> : <Pack run={run} taken={taken} told={leaving ? null : told} />}
        <Mine run={run} taken={taken} phone={phone} looked={looked} onList={() => setTouched(null)} sealed={sealed} meant={!!told?.pile && !leaving}>
          {watch ? <Theirs>Choosing</Theirs> : <button type="button" className="dr-go" data-meant={told?.go && !leaving ? '' : undefined} aria-disabled={!ready && !sealed} onClick={() => { if (sealed || ready) { if (stands()) return sealed ? tears() : void pass(); } else notYet(); }}>
            <Disc green={ready || sealed} />
            <span>{sealed ? 'Open it' : last ? `Take the last ${run.pack.length === 1 ? 'one' : 'two'}` : ready || leaving ? `Pass to ${whom}` : taken.length ? 'One more' : `Take ${run.take === 1 ? 'one' : 'two'}`}</span>
            {early > 0 && <span key={early} className="t-note t-stuff dr-early" role="status">{due === 1 ? 'Take one more card out of the pack' : 'Take two cards out of the pack'}</span>}
          </button>}
        </Mine>
      </div>
    </Cards>
  </>);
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
function handOn(root: HTMLElement | null, toward: number | null, passing: 'left' | 'right'): void {
  const mine = root?.querySelector('[data-pack]');
  if (!root || !mine || toward === null) return;
  const packet = (k: number) => root.querySelector<HTMLElement>(`[data-packet="${k}"]`)!;
  const lies = (el: Element) => el.getBoundingClientRect(), x = (r: DOMRect) => r.left + r.width / 2, y = (r: DOMRect) => r.top + r.height / 2;
  // What one has taken stays: on a phone its two tiles lay in the pile that went to the neighbour, though one's own list kept them (2026-12-29).
  for (const kept of root.querySelectorAll<HTMLElement>('[data-pack-card][data-taken]')) kept.animate?.([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.86' }], { duration: still() ? 1 : 150, fill: 'forwards' });
  goesTo([...root.querySelectorAll<HTMLElement>('[data-pack-card]:not([data-taken])')], lies(mine), lies(packet(toward)), LEAVE_MS, packet(toward).closest('.dr-who')?.querySelector('.dr-bust .dr-person'));
  if (still()) return;
  for (const k of [1, 2, 3]) {
    const next = passing === 'left' ? k + 1 : k - 1;
    if (next < 1 || next > 3) continue;
    const at = lies(packet(k)), to = lies(packet(next)), dx = x(to) - x(at), dy = y(to) - y(at);
    packet(k).animate([{ transform: 'none' }, { transform: `translate(${dx / 2}px, ${dy / 2 - 10}px) scale(1.15) rotate(${dx * 0.02}deg)` }, { transform: `translate(${dx}px, ${dy}px)` }], { duration: LEAVE_MS - 60, delay: k * 20, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' });
  }
}

type Seat = Picking['around'][number];
/** The way the packs go, from this place on. */
const Way = ({ to }: { to: 'left' | 'right' | 'up' | 'down' }) => <svg className="dr-way" data-to={to} viewBox="0 0 34 18" aria-hidden data-say="This way the packs go round. With each new pack they turn."><path d="M2 2L9 9L2 16M12 2L19 9L12 16M22 2L29 9L22 16" fill="none" stroke="currentColor" strokeWidth="4.5" /></svg>;

/** Somebody at the table: what they have taken lies in front of them, their colours once those can be seen, and the pack they hold. */
function Who({ one, run, sealed, flip }: { one: Seat; run: Picking; sealed: boolean; flip?: boolean }) {
  const next = run.passing === 'left' ? 1 : 3, on = run.pack.length > run.take;
  const theirs = sealed ? `${one.name}’s pack is still shut.` : `${one.name} holds a pack of ${some(run.pack.length, 'card')}.${!on ? '' : one.seat === next ? ` Your pack goes to ${one.name} next.` : one.seat === 4 - next ? ' It comes to you next.' : ''}`;
  const mostly = coloursOf(one.colours);
  return (
    <div className="dr-who" data-seat={one.seat} data-say={`${one.name} has taken ${some(one.taken, 'card')}${mostly && `, most of them ${mostly}`}.`}>
      <span className="dr-bust"><Person name={one.name} flip={flip} /></span>
      <span className="dr-who-is"><b>{one.name}</b><span>{[...one.colours].map((c) => <Pip key={c} of={c} />)}</span>
      </span>
      <span key={run.picks.made} className="dr-packet" data-packet={one.seat} aria-hidden data-say={theirs}>{sealed ? <Booster nth={run.round} /> : <><Back /><b>{run.pack.length}</b></>}</span>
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
function Packet({ run, onOpen, meant }: { run: Picking; onOpen: (from?: DOMRect) => void; meant: boolean }) {
  const own = useRef<HTMLButtonElement>(null);
  const [torn, setTorn] = useState(false);
  const rip = useRef({ part: 0, way: 1, x: null as number | null, pulled: false, frame: 0 });
  const covered = useCovered();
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
    say('slide', { after: 0.06, pan: pan(x) });
    setTimeout(() => onOpen(own.current?.querySelector('.dr-wrap-cards')?.getBoundingClientRect()), still() ? 0 : OFF_MS);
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
      <button ref={own} type="button" className="dr-wrap" data-wrap="" data-alive="" data-meant={meant && !torn ? '' : undefined} data-torn={torn ? '' : undefined}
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
        <Wrap nth={run.round as 1 | 2 | 3} top={torn && <MagicFace id={run.pack[FULL - 1]} card={run.cards[run.pack[FULL - 1]]} size="large" />} />
      </button>
    </div>
  );
}

const GROWN = 330, MOST = 1.42; // px a card is wide under the mouse, and so much larger than it lies at the most
/** At a desk every card of the pack can be read where it lies, and the one the mouse is on comes nearer, over its neighbours. */
function Pack({ run, taken, told }: { run: Picking; taken: string[]; told: Told | null }) {
  const own = useRef<HTMLDivElement>(null), room = useRoom(own);
  // The places stay as they are while two are taken: nothing jumps under the pointer.
  const { width, across } = fit(run.pack.length, room.w, room.h - (run.gone.length ? 96 : 0), 10, 300), rows = Math.ceil(run.pack.length / across);
  /** It grows into the pack and not out of the window. */
  const from = (i: number) => ({ '--ox': across > 1 ? (i % across) / (across - 1) : 0.5, '--oy': rows > 1 ? Math.floor(i / across) / (rows - 1) : 0.5 }) as CSSProperties;
  return (
    <div ref={own} className="dr-pack" data-pack="" data-drop="pack" style={{ '--w': `${width}px`, '--across': across, '--grown': width ? Math.max(1.06, Math.min(MOST, GROWN / width)) : 1 } as CSSProperties}>
      <div key={run.picks.made} className="dr-pack-cards">
        {run.pack.map((n, i) => (taken.includes(n) ? <span key={n} className="dr-hole" /> : (
          <div key={n} {...asCard(n, `Take ${n}`)} {...asMeant(told?.lit ?? [], n, told?.cost ? 'cost' : '')} className="dr-pack-card" data-grows="" data-pack-card="" data-glide={n} style={from(i)}>
            <MagicFace id={n} card={run.cards[n]} size="large" />
          </div>
        )))}
      </div>
      {run.gone.length > 0 && (
        <div className="dr-went"><GoneOf count={run.gone.length} watch={run.guest !== null} />{run.gone.map((n) => <div key={n} {...asCard(n)} className="dr-went-card"><MagicFace id={n} card={run.cards[n]} size="tiny" /></div>)}</div>
      )}
    </div>
  );
}

/** What is yours so far, in front of you, with the card you hold over it already in its place. */
function Mine({ run, taken, phone, looked, onList, sealed, meant, children }: { run: Picking; taken: string[]; phone: boolean; looked: string | null; onList: () => void; sealed: boolean; meant: boolean; children: React.ReactNode }) {
  const carried = useCarried();
  const { names, over } = useHeld(run, taken);
  const { plan } = run;
  const near = run.around[2];
  const [serves, setServes] = useState(false); // the mouse lies on the tag, and the cards it counts are lit
  const together = plan && <p className="dr-plan" aria-label={plan.name} data-say={`${plan.cards.length} of your cards go together. ${plan.line}`} onPointerEnter={(e) => setServes(e.pointerType === 'mouse')} onPointerLeave={(e) => e.pointerType === 'mouse' && setServes(false)} onClick={() => { setServes(true); setTimeout(setServes, 2600, false); }}><Tag>{[...plan.colours].map((c) => <Pip key={c} of={c} />)} {plan.name} <b>{plan.cards.length}</b></Tag></p>;
  return (
    <div className="dr-mine" data-drop="mine" data-meant={meant ? '' : undefined} data-over={carried?.over === 'mine' ? '' : undefined}>
      {phone ? <Own run={run} pack={run.pack} names={names} taken={taken} over={over} looked={carried ? null : looked} onList={onList}>{together}</Own>
        : <><Slices names={names} cards={run.cards} fresh={serves && plan ? plan.cards : taken} ghost={over} across />{together}</>}
      {phone && <div className="dr-heads">{run.around.map((one, k) => <Who key={one.seat} one={one} run={run} sealed={sealed} flip={k === 0} />)}</div>}
      {children}
      {!phone && <><Way to={run.passing} /><Who one={near} run={run} sealed={sealed} /></>}
    </div>
  );
}
