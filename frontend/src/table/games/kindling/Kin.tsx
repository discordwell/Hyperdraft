/** A creature on the table: cut paper on its feet, with its heart, what it hits for, its cups of light, and what is the matter with it. */
import type { CSSProperties } from 'react';
import { Place, Skull, Thing, useArrival, usePlay } from '../../kit';
import { thing } from '../../kit/acting';
import type { Who } from '../../types';
import { measure, outline, paper, shadow, turned } from './figures';
import { Mouth, useHalves } from './Halves';
import { LEAST, at, least, u, usePlan } from './layout';
import { Picture } from './Picture';
import { Burst, COLOURS, Cup, HauntSign, Heart, Paw, StateSign } from './signs';
import { tintOf } from './Wall';
import { MARKS, known, list, type Card, type KinBoard, type Light, type Size } from './types';

/** Its lights, and what a previewed move adds or takes. */
function cupsOf(now: Light[], then: Light[] | undefined): { of: Light; state?: 'comes' | 'goes' | 'asked' }[] {
  if (!then) return now.map((of) => ({ of }));
  const n = Math.max(now.length, then.length);
  return Array.from({ length: n }, (_, i) => (i >= now.length ? { of: then[i], state: 'comes' } : i >= then.length ? { of: now[i], state: 'goes' } : { of: then[i], state: then[i] === now[i] ? undefined : 'comes' }));
}

/** What will bring it down has torn it already: white where the paper is open. It burns when the blow comes, and not before. */
const TORN = 'M52.3 41.7 54.2 33.5 47.5 30.1 51.2 23.3 46.6 15.3 49.1 8.5 44.1 2.9 45.6 -3.8 43.4 3.0 47.9 8.6 43.4 15.7 48.3 23.7 43.4 30.6 49.9 34.0 47.5 42.3ZM46.5 42.7 45.5 50.3 53.6 54.1 50.2 63.1 56.8 66.4 51.7 75.3 60.0 79.8 57.2 87.8 61.9 93.2 60.3 101.1 63.0 93.0 59.1 87.4 62.7 79.2 54.5 74.7 60.6 65.5 53.5 62.4 59.5 52.9 50.8 49.1 52.8 41.4ZM49.8 43.3 56.9 47.2 62.3 41.3 67.8 48.1 77.9 43.7 81.2 49.4 88.1 44.8 95.2 50.6 88.2 44.2 81.4 47.8 78.2 41.6 68.1 46.1 62.7 38.7 57.4 43.9 50.2 40.7ZM49.4 41.0 41.3 41.9 38.4 51.1 28.1 50.5 23.7 57.6 15.2 58.0 12.1 64.4 15.7 59.0 24.4 58.8 29.0 52.3 39.6 53.3 42.7 44.5 50.6 43.1ZM50.5 42.6 57.1 41.9 59.4 32.5 65.6 32.6 69.2 24.4 65.1 31.9 58.6 31.4 55.8 40.3 49.0 40.7ZM49.1 41.5 44.3 45.0 46.6 53.3 37.5 57.1 39.8 64.1 33.8 67.4 40.2 64.3 38.7 57.7 47.8 54.0 45.6 45.7 50.7 42.4Z';

/** Its health in its heart, and what a move will leave of it beside that until it has. `out`: the candles that go out when it falls. */
function Life({ id, who, ghost, health, left, most, out, falls, style }: { id: string; who: Who; ghost: boolean; health: number; left: number; most: number; out: number; falls: boolean; style: CSSProperties }) {
  const { bind, lands, sent, table: { coming } } = usePlay<KinBoard>(), { now, then, went, came } = useArrival(health, ghost || (left === health && !falls) ? null : falls ? 0 : left, lands), will = then ?? went, made = sent || !!coming;
  return (
    <span className="kin-at" data-then={then !== null ? '' : undefined} data-came={came ? '' : undefined} ref={ghost ? undefined : bind(`stat:${id}.health`)} data-good="up" role="img" aria-label={`Health ${now}${then !== null ? `, would be ${then}` : ''}`}
      data-own-touch="" data-say={`${now} of ${most} health left. At 0 it falls, and ${out === 1 ? 'one' : out} of ${who === 'you' ? 'your' : 'their'} candles go${out === 1 ? 'es' : ''} out.`} style={style}>
      <Heart share={now / Math.max(1, most)} then={then === null ? undefined : then / Math.max(1, most)}>{now}</Heart>
      {/* A skull, and no cross: that read as the button which closes a box. It goes as the blow is dealt, for the torn paper says it from then on (2026-12-24). */}
      {will !== null && !(will <= 0 && made) && <em className="kin-will" data-way={will > now ? 'up' : 'down'} data-last={will <= 0 ? '' : undefined} data-went={then === null ? '' : undefined}>{will <= 0 ? <Skull /> : will}</em>}
    </span>
  );
}

/** Somebody is pointed at, there; or nobody any more. */
export type Points = (id: string | null, at: { clientX: number; clientY: number }) => void;

const SIZES: readonly Size[] = ['small', 'grown', 'vast'];

export function Kin({ id, who, spot, ghost = false, onPoint }: {
  id: string;
  who: Who;
  /** In front, or which on the bench. */
  spot: 'front' | number;
  ghost?: boolean;
  onPoint?: Points;
}) {
  const play = usePlay<KinBoard>();
  const plan = usePlan();
  const c = play.card(id), own = who === 'you' && !ghost, halves = useHalves(id, own), { eats, plays, doing } = halves;
  if (!c?.form) return null;
  const half = plan.half[who];
  const front = spot === 'front';
  const seen = ghost ? undefined : (play.preview?.board.cards[id] as Card | undefined);
  const then = seen?.kind === 'creature' ? seen : undefined;
  const size: Size = c.size ?? 'small';
  const m = measure(c.form);
  const tallOf = (form: string, of: Size) => (front ? half.tall[of] : Math.min(half.small[of], (plan.wide ? 134 : 50) / measure(form).r)); // spread wings do not reach over the next one
  const h = tallOf(c.form, size);
  const vast = front && size === 'vast';
  const point = front ? half.front : half.bench(spot);
  const cut = vast ? h * 0.1 : 0; // the vast stand behind the table: what is under its edge is not seen, however they lean
  const gap = `${(((half.front[1] - half.edge) / plan.h) * 100).toFixed(3)}cqh`;
  // How far up from its feet the table goes, and how much of it is its own: beyond that, under a wide wing or a hem behind the table's edge, lies the last
  // place of the bench, and a card that was let go there was fed to it (2026-12-27).
  const stand = [half.front[1] - half.edge, 2 * plan.ring.front] as const;
  const lights = c.lights ?? list((play.preview?.board.cards[id] as Card | undefined)?.lights) ?? []; // one still in the hand: what it would hold here, and not what its card gives when it is burnt
  const cups = cupsOf(lights, list(then?.lights));
  // What is held can be fed to it: an empty cup waits for each light that would come.
  const held = play.card(play.hold?.source ?? '');
  const passed = held?.hands_over && own && play.hold?.picked.length === 1 ? play.card(play.hold.picked[0].replace(/^thing:/, ''))?.lights?.slice(-held.hands_over) : held?.hands_on; // who gets them is asked by the cups that wait for them
  const waits = eats ? doing !== 'feed' && held?.gives : play.asked.spots.has(thing(id)) && !(list(then?.lights)?.length! > lights.length) && passed;
  if (waits) cups.push(...waits.map((of) => ({ of, state: 'asked' as const })));
  const health = known(c.health) ?? 0;
  const falls = play.preview?.fate(id)?.kind === 'dies' || (then !== undefined && (known(then.health) ?? 1) <= 0) || (!ghost && c.kind === 'creature' && known(c.health) === 0); // it is torn from when the blow lands until it burns
  const left = falls ? 0 : known(then?.health) ?? health;
  const most = known(then?.full_health) ?? c.full_health ?? c.health ?? 1;
  const blow = play.preview?.move.kind === 'attack' && left < health ? play.preview.move : undefined;
  // The star says what the paw says. What the heart loses until they are to move is another number: it stops at what is left, and they may heal first (a new player, 2026-12-28).
  const dealt = (blow?.targets[0] === id && blow.placement === null && known(play.card(blow.source ?? '')?.attacks?.[blow.modes[0] ?? 0]?.damage)) || health - left;
  const less = then && !falls && SIZES.indexOf(then.size!) < SIZES.indexOf(size) ? then : undefined; // it would go back a size
  const room = plan.cup.room[front ? 'front' : 'bench'], each = plan.wide ? 1.08 : 0.9; // of its width, from one to the next: as close as they stand in kindling.css
  const inRow = (rows: number) => Math.ceil(cups.length / rows || 1);
  const wide = (rows: number) => Math.min(front ? plan.cup.front * (rows > 1 ? 0.72 : 1) : plan.cup.bench, room / inRow(rows) / each);
  const rows = [1, 2].find((n) => wide(n) >= plan.cup.least) ?? 3; // so many that they can be counted; in front a second one lies behind the hand (a new player with seven lights, 2026-12-28)
  const cup = wide(rows);
  const attacks = (then && play.preview?.move.kind !== 'attack' ? then : c).attacks ?? c.attacks ?? [];
  const now = c.attacks ?? [];
  const best = attacks.filter((a) => !a.lights_short).pop() ?? attacks[attacks.length - 1]; // on the bench: what it would do to whoever is in front of it now
  const forms = list(c.can_become) ?? [], grows = forms.find((b) => b.ready);
  const last = lights[lights.length - 1];
  const haunts = c.haunts ?? [];
  const states = MARKS.filter((s) => c[s] || then?.[s]);
  const part = front ? plan.part.front : plan.part.bench;
  const num = front ? plan.num.front : plan.num.bench;
  const numeral = front ? u(num) : least(num, LEAST.num);
  const sign = front ? plan.sign.front : plan.sign.bench;
  const out = half.faces === 1 ? -1 : 1; // the side away from the middle: the heart's
  const off = (x: number, y: number): CSSProperties => ({ left: `calc(50% + ${u(x)})`, top: `calc(100% + ${u(y)})` });
  /** On the bench they stand under it: on one side of its middle, or in it. */
  const under = (side: number, down = least(plan.under.heart, LEAST.heart)): CSSProperties => ({ left: `calc(50% + ${side} * ${least(plan.under.apart, LEAST.apart)})`, top: `calc(100% + ${down})` });
  const beat = play.table.beat;
  // It comes, grows and strikes in a way of its own (Fx.tsx), and the frame does not slide it.
  const step = play.table.coming ?? play.table.step;
  const ownWay = !ghost && ((beat?.id === id && (/^(lay|grow|shrink)$/.test(beat.kind) || (beat.kind === 'front' && !!beat.comes))) || (step?.kind === 'attack' && step.source === id));
  /** What the half one is over does stands at the card that is carried there (`useLets`); at the creature, what the other half would do. */
  const says = (half: 'play' | 'feed') => doing !== null && (doing !== half || play.points);
  /** An aimed charm says it at whoever it is held over, theirs as well as yours: it was the one thing let go without a word (2026-12-24). */
  const charmed = !ghost && play.points && play.aim === thing(id) && !!play.board.you.hand?.includes(play.hold?.source ?? '');
  const figure = (
    <span className="kin-body" style={vast ? { height: u(h), top: 0 } : { height: '100%', bottom: 0 }}>
      <span className="kin-paper" data-turned={turned(c.form, half.faces) ? '' : undefined}>
        <span className="kin-cut"><Picture src={paper(c.form)} />
          <i style={{ '--lit': last ? COLOURS[last] : '#ffe2a0', WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` } as CSSProperties} />
          {vast && <i className="kin-sinks" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }} />}
          {falls && <span className="kin-torn" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={TORN} /></svg></span>}
        </span>
      </span>
    </span>
  );
  const body = (
    <Thing
      id={id} ghost={ghost} className="kin-being" data-front={front ? '' : undefined} data-size={size} data-who={who}
      data-own-way={ownWay ? '' : undefined} data-leap={plan.wide ? (front ? 74 : 30) : front ? 30 : 12} data-asleep={c.asleep ? '' : undefined} data-falls={falls ? '' : undefined} data-swallowed={c.swallowed ? '' : undefined} data-less={less ? '' : undefined}
      onPointerEnter={(e) => { halves.comes('body'); if (e.pointerType === 'mouse') onPoint?.(id, e); }} onPointerLeave={(e) => { halves.comes(null); if (e.pointerType === 'mouse') onPoint?.(null, e); }}
      style={{ width: u(h * m.r), height: vast ? `calc(${gap} + ${u(h - cut)})` : u(h) }}
    >
      {/* Two of the vast overlap where they face each other: a wing is whose it is, and the empty corner of the other's picture is not in its way (2026-12-24).
          And whoever can grow has before him, on the wall, what he is to step into: what one sees of it past his head is the wall and not him (2026-12-24). */}
      {(vast || (front && grows)) && <i className="kin-hit" style={{ clipPath: outline(c.form, turned(c.form, half.faces), (share) => u(h * share), false, vast ? { from: 1 - cut / h, wide: stand[1] / (h * m.r) } : undefined) }} />}
      <i className="kin-foot" />
      {/* What it can become now looms behind it in the colour it has on the wall, which may be telling of another one. */}
      {!front && grows && <i className="kin-looms" data-turned={turned(grows.form, half.faces) ? '' : undefined}
        style={{ '--tint': tintOf(play.card(grows.form), forms.filter((b) => b !== grows).map((b) => play.card(b.form))), width: u(h * 1.5 * (measure(grows.form).shadow?.r ?? 1)), height: u(h * 1.5), WebkitMaskImage: `url(${shadow(grows.form)})`, maskImage: `url(${shadow(grows.form)})` } as CSSProperties} />}
      {vast ? <span className="kin-behind" style={{ height: u(h - cut) }}>{figure}</span> : figure}
      {vast && <i className="kin-hem" />}
      {less?.form && <span className="kin-less" style={{ width: u(tallOf(less.form, less.size!) * measure(less.form).r), height: u(tallOf(less.form, less.size!)) }}><Picture src={paper(less.form)} turned={turned(less.form, half.faces)} /></span>}
      {blow && <span className="kin-blow" style={{ '--s': u(num * 1.5) } as CSSProperties}><Burst /><b>{dealt}</b></span>}
      {/* They hang below where one feeds it (`Mouth`), and the light of them below that: with a card over them they are no part of the creature, or there it would be played and not fed (2026-12-24). */}
      <span className="kin-cups" data-rows={rows} style={{ ...(front ? off(...plan.cups) : under(0, least(plan.under.cups, LEAST.cups))), width: u(inRow(rows) * cup * each + 0.5), '--c': u(cup), pointerEvents: eats || halves.full ? 'none' : undefined } as CSSProperties}>
        {cups.map((l, i) => <Cup key={i} of={l.of} state={l.state} empty={l.state === 'asked'} />)}
      </span>
      <Life id={id} who={who} out={c.candles_if_it_falls ?? 1} ghost={ghost} health={health} left={left} most={most} falls={falls}
        style={{ ...(front ? off(out * plan.heart[0], plan.heart[1]) : under(best ? out : 0)), '--s': numeral } as CSSProperties} />
      {(front ? attacks : best ? [best] : []).map((a, i, { length }) => { const was = !then || then.form === c.form ? known(now[attacks.indexOf(a)]?.damage) : undefined, n = known(a.damage), comes = was !== undefined && n !== was; return (
        <span key={i} className="kin-at" data-then={n !== was ? '' : undefined} role="img" aria-label={`${known(a.name)}: ${n ?? '?'}`} data-own-touch="" data-say={known(a.says) ?? now[attacks.indexOf(a)]?.says}
          style={{ ...(front ? off(-out * plan.paw[0], plan.paw[1] - (length - 1 - i) * num * 1.12) : under(-out)), '--s': numeral } as CSSProperties}>
          <Paw cost={a.cost} has={list(then?.lights)?.length ?? lights.length}>{(comes ? was : n) ?? '?'}</Paw>
          {comes && <em className="kin-will" data-way={n === undefined || n > was ? 'up' : 'down'}>{n ?? '?'}</em>}
        </span>
      ); })}
      {haunts.map((g, i) => (
        <span key={i} className="kin-at kin-mark" data-own-touch="" data-say={`${g.name}: ${g.text}`} style={{ ...off(front ? out * (plan.heart[0] - (plan.wide ? 4 : 2)) : out * (plan.wide ? 40 : 15), (front ? plan.heart[1] - num * 0.86 : -8) - i * sign * 1.12), '--s': u(sign) } as CSSProperties}><HauntSign name={g.name} /></span>
      ))}
      {states.map((s, i) => (
        <span key={s} className="kin-at kin-mark" data-own-touch="" data-say={known(then?.marks?.[s]) ?? c.marks?.[s]} style={{ ...off(front ? -out * plan.paw[0] : -out * (plan.wide ? 40 : 15), (front ? plan.paw[1] - attacks.length * num * 1.12 + num * 0.2 : -8) - i * sign * 1.2), '--s': u(sign * 1.1) } as CSSProperties}>
          <StateSign of={s} n={typeof (then ?? c)[s] === 'number' ? ((then ?? c)[s] as number) : undefined} />
        </span>
      ))}
      {!!c.powers_left && who === 'you' && <i className="kin-reach" style={{ ...off(0, -h - (plan.wide ? 6 : 2)), '--s': u(sign) } as CSSProperties} />}
      {!!c.powers_left && who === 'you' && <span className="kin-at kin-mark kin-power" data-own-touch="" data-say={c.marks?.power} style={{ ...off(0, -h - (plan.wide ? 6 : 2)), '--s': u(sign) } as CSSProperties}><StateSign of="power" /></span>}
      {(charmed || (plays && says('play'))) && <span className="kin-at kin-verb" data-on={charmed || doing === 'play' ? '' : undefined} style={off(0, -Math.min(h, plan.wide ? 420 : 170) - plan.verb[0])}>Play</span>}
      {says('feed') && <span className="kin-at kin-verb" data-on={doing === 'feed' ? '' : undefined} data-shut={eats ? undefined : ''} style={off(0, front ? -plan.verb[1] : part[1] + plan.verb[0])}>Feed</span>}
    </Thing>
  );
  return (
    <Place name={own && !eats ? `mouth_${id}` : undefined} theirs={who === 'foe' ? `mouth_${id}` : undefined} exact className="kin-spot" data-front={front ? '' : undefined}
      data-size={size} data-glows={doing === 'feed' || (doing === 'play' && halves.meant) ? 'on' : eats || halves.meant ? '' : undefined} style={{ ...at(plan, point), '--h': u(h) } as CSSProperties}>
      {body}
      {own && <Mouth id={id} halves={halves} stand={stand} lower={vast && !halves.meant ? [plan.belly, part[1], part[2]] : part} whole={[vast ? h - cut + half.front[1] - half.edge : h, part[1], front ? Math.max(h * m.r, part[2]) : part[2]]} />}
    </Place>
  );
}
