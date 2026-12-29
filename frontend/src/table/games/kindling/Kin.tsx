/** A creature on the table: cut paper on its feet, with its heart, what it hits for, its cups of light, and what is the matter with it. */
import type { CSSProperties } from 'react';
import { Place, Skull, Thing, useArrival, usePlay } from '../../kit';
import { thing } from '../../kit/acting';
import { isUnsure, type Who } from '../../types';
import { measure, outline, paper, shadow, turned } from './figures';
import { Both, Mouth, Seal, useHalves } from './Halves';
import { LEAST, at, least, u, usePlan } from './layout';
import { Picture } from './Picture';
import { Burst, COLOURS, Cup, HauntSign, Heart, Paw, StateSign } from './signs';
import { jitter } from './Throw';
import { tintOf } from './Wall';
import { Scorch } from './Wear';
import { MARKS, known, list, type Card, type KinBoard, type Light, type Need, type Size } from './types';

/** Its lights, and what a previewed move adds or takes. */
function cupsOf(now: Light[], after: Light[] | undefined): { of: Need; state?: 'comes' | 'goes' | 'asked' }[] {
  const then = list(after), more = isUnsure(after) ? 1 : after && after.length > then!.length ? Math.max(1, after.length - now.length) : 0;
  if (more) return [...now.map((of) => ({ of })), ...Array.from({ length: more }, () => ({ of: 'any' as const, state: 'asked' as const }))]; // off the deck: nobody knows which
  if (!then) return now.map((of) => ({ of }));
  const n = Math.max(now.length, then.length);
  return Array.from({ length: n }, (_, i) => (i >= now.length ? { of: then[i], state: 'comes' } : i >= then.length ? { of: now[i], state: 'goes' } : { of: then[i], state: then[i] === now[i] ? undefined : 'comes' }));
}

/** Those of a kind together, each kind where its first one stood; what comes or goes stays by itself. */
function heaped(cups: ReturnType<typeof cupsOf>): (ReturnType<typeof cupsOf>[number] & { n: number })[] {
  const out: (ReturnType<typeof cupsOf>[number] & { n: number })[] = [];
  for (const cup of cups) {
    const same = out.find((o) => o.of === cup.of && o.state === cup.state);
    if (same) same.n++;
    else out.push({ ...cup, n: 1 });
  }
  return out;
}

/** What will bring it down has cracked it already: from where it was hit thin cracks run out to its edge, and fork. It burns when the blow comes, and not before. */
const CRACKS = (() => {
  let d = '';
  const runs = (x: number, y: number, turn: number, long: number, k: number, forks: number) => {
    d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (let i = 0; i < 7 && x > -4 && x < 104 && y > -4 && y < 104; i++) {
      const a = turn + jitter(i, k) * 1.5, step = (long / 7) * (0.7 + (jitter(i, k + 3) + 0.5) * 0.7);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (forks && (i === 1 || i === 3)) { const at = d; d = ''; runs(x, y, turn + (jitter(i, k + 7) > 0 ? 0.8 : -0.8), long * 0.42, k + 11 * (i + 1), 0); d = `${at}${d}M${x.toFixed(1)} ${y.toFixed(1)}`; }
    }
  };
  for (let i = 0; i < 9; i++) runs(50 + jitter(i, 51) * 3, 41 + jitter(i, 52) * 3, (i / 9) * Math.PI * 2 + jitter(i, 53) * 0.5, 40 + (jitter(i, 54) + 0.5) * 26, 60 + i * 5, 1);
  return d;
})();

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
  const c = play.card(id), own = who === 'you' && !ghost, halves = useHalves(id, own), { eats, takes, seal, doing } = halves;
  if (!c?.form) return null;
  const half = plan.half[who];
  const front = spot === 'front';
  const seen = ghost ? undefined : (play.preview?.board.cards[id] as Card | undefined);
  // Jack of Knives strikes and goes back to the hand as the small one he was: that is no blow at him, and nobody small stands there in his place (a new player, 2026-12-29).
  const after = seen && (play.preview?.board as KinBoard | undefined)?.[who], home = !!after && !!seen && seen.kind === 'creature' && Array.isArray(after.bench) && after.front !== id && !after.bench.includes(id);
  const then = seen?.kind === 'creature' && !home ? seen : undefined;
  const size: Size = c.size ?? 'small';
  const m = measure(c.form);
  const tallOf = (form: string, of: Size) => (front ? half.tall[of] : Math.min(half.small[of], (plan.wide ? 134 : 50) / measure(form).r)); // spread wings do not reach over the next one
  const h = tallOf(c.form, size);
  const vast = front && size === 'vast';
  const point = front ? half.front : half.bench(spot);
  // How far up from its feet the table goes, and how much of it is its own: beyond that, under a wide wing or a hem, lies the last
  // place of the bench, and a card that was let go there was fed to it (2026-12-27).
  const stand = [half.front[1] - half.edge, 2 * plan.ring.front] as const, across = h * m.r, stands = { from: 1 - stand[0] / h, wide: stand[1] / across };
  const lights = c.lights ?? list((play.preview?.board.cards[id] as Card | undefined)?.lights) ?? []; // one still in the hand: what it would hold here, and not what its card gives when it is burnt
  const cups = cupsOf(lights, then?.lights);
  // What is held can be fed to it: an empty cup waits for each light that would come.
  const held = play.card(play.hold?.source ?? '');
  const passed = held?.hands_over && own && play.hold && /^(1|2 thing:play_)/.test(`${play.hold.picked.length} ${play.hold.picked[1] ?? ''}`) ? play.card(play.hold.picked[play.hold.picked.length - 1].replace(/^(thing:play_|thing:|place:on_|place:mouth_)/, ''))?.lights?.slice(-held.hands_over) : held?.hands_on; // who gets them is asked by the cups that wait for them
  const waits = eats ? doing !== 'feed' && held?.gives : play.asked.spots.has(thing(id)) && !(list(then?.lights)?.length! > lights.length) && passed;
  if (waits) cups.push(...waits.map((of) => ({ of, state: 'asked' as const })));
  const health = known(c.health) ?? 0;
  const falls = play.preview?.fate(id)?.kind === 'dies' || (then !== undefined && (known(then.health) ?? 1) <= 0) || (!ghost && c.kind === 'creature' && known(c.health) === 0); // it is torn from when the blow lands until it burns
  const left = falls ? 0 : known(then?.health) ?? health;
  const most = known(then?.full_health) ?? c.full_health ?? c.health ?? 1;
  const blow = play.preview?.move.kind === 'attack' && left < health ? play.preview.move : undefined;
  // The star says what the paw says. What the heart loses until they are to move is another number: it stops at what is left, and they may heal first (a new player, 2026-12-28).
  const dealt = (blow?.targets[0] === id && blow.placement === null && known(play.card(blow.source ?? '')?.attacks?.[blow.modes[0] ?? 0]?.damage)) || health - left;
  // Where more is asked than whom it strikes (which of two blows, or who comes forward after Moonwing's) nothing is foreseen yet: what each blow would do stands over
  // whom one points at all the same (two new players, 2026-12-29).
  const mine = who === 'foe' && play.hold?.source === play.board.you.front && play.aim === thing(id) && !play.aimed ? play.card(play.hold?.source ?? '')?.attacks?.filter((a) => !a.lights_short && known(a.damage)) ?? [] : [];
  const less = then && !falls && SIZES.indexOf(then.size!) < SIZES.indexOf(size) ? then : undefined; // it would go back a size
  const room = plan.cup.room[front ? 'front' : 'bench'], each = plan.wide ? 1.08 : 0.9; // of its width, from one to the next: as close as they stand in kindling.css
  // More than one row in front, or two on the bench, lay behind the hand and on the pile: then those of a kind stand as one cup and their number (a new player, 2026-12-29).
  const heaps = room / Math.ceil(cups.length / (front ? 1 : 2)) / each < plan.cup.least ? heaped(cups) : null;
  const inRow = (rows: number) => (heaps ? Math.ceil(heaps.length / rows) * 1.6 : Math.ceil(cups.length / rows || 1));
  const wide = (rows: number) => Math.min(front ? plan.cup.front * (rows > 1 ? 0.72 : 1) : plan.cup.bench, room / inRow(rows) / each);
  const rows = front ? 1 : [1, 2].find((n) => wide(n) >= plan.cup.least) ?? 2; // so many that they can be counted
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

  const asking = own && play.hold?.picked[0] === `place:mouth_${id}`;

  const figure = (
    <span className="kin-body" style={{ height: '100%', bottom: 0 }}>
      <span className="kin-paper" data-turned={turned(c.form, half.faces) ? '' : undefined}>
        <span className="kin-cut"><Picture src={paper(c.form)} />
          {c.kind === 'creature' && health < (c.full_health ?? health) && <span className="kin-worn" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }}>
            <Scorch id={id} form={c.form} left={health} most={c.full_health ?? health} fresh={beat?.kind === 'hurt' && beat.id === id} /></span>}
          <i style={{ '--lit': last ? COLOURS[last] : '#ffe2a0', WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` } as CSSProperties} />
          {falls && <span className="kin-torn" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={CRACKS} /><path d={CRACKS} /></svg></span>}
        </span>
      </span>
    </span>
  );
  const body = (
    <Thing
      id={id} ghost={ghost} className="kin-being" data-front={front ? '' : undefined} data-size={size} data-who={who}
      data-own-way={ownWay ? '' : undefined} data-leap={plan.wide ? (front ? 74 : 30) : front ? 30 : 12} data-asleep={c.asleep ? '' : undefined} data-falls={falls ? '' : undefined} data-swallowed={c.swallowed ? '' : undefined} data-less={less ? '' : undefined} data-home={home ? '' : undefined}
      onPointerEnter={(e) => { halves.comes('body'); if (e.pointerType === 'mouse') onPoint?.(id, e); }} onPointerLeave={(e) => { halves.comes(null); if (e.pointerType === 'mouse') onPoint?.(null, e); }}
      style={{ width: u(across), height: u(h) }}
    >
      {/* Who stands in front is where his paper is, and not all the box round it: two of the vast overlap where they face each other, and between somebody's legs
          a shadow looks through, who was pressed there and did nothing (2026-12-24 and 29). */}
      {front && <i className="kin-hit" style={{ clipPath: outline(c.form, turned(c.form, half.faces), (share) => u(h * share), false, { stands }) }} />}
      <i className="kin-foot" />
      {/* What it can become now looms behind it in the colour it has on the wall, which may be telling of another one. */}
      {!front && grows && <i className="kin-looms" data-turned={turned(grows.form, half.faces) ? '' : undefined}
        style={{ '--tint': tintOf(play.card(grows.form), forms.filter((b) => b !== grows).map((b) => play.card(b.form))), width: u(h * 1.5 * (measure(grows.form).shadow?.r ?? 1)), height: u(h * 1.5), WebkitMaskImage: `url(${shadow(grows.form)})`, maskImage: `url(${shadow(grows.form)})` } as CSSProperties} />}
      {figure}
      {less?.form && <span className="kin-less" style={{ width: u(tallOf(less.form, less.size!) * measure(less.form).r), height: u(tallOf(less.form, less.size!)) }}><Picture src={paper(less.form)} turned={turned(less.form, half.faces)} /></span>}
      {mine.length > 0 && <span className="kin-blows" style={{ '--s': u(num * 1.35) } as CSSProperties}>{mine.map((a) => <span key={a.name} className="kin-blow"><Burst /><b>{known(a.damage)}</b>{a.fells && <em><Skull /></em>}</span>)}</span>}
      {blow && <span className="kin-blow" style={{ '--s': u(num * 1.5) } as CSSProperties}><Burst /><b>{dealt}</b></span>}
      {/* They hang below where one feeds it (`Mouth`), and the light of them below that: with a card over them they are no part of the creature, or there it would be played and not fed (2026-12-24). */}
      <span className="kin-cups" data-rows={rows} style={{ ...(front ? off(...plan.cups) : under(0, least(plan.under.cups, LEAST.cups))), width: u(inRow(rows) * cup * each + 0.5), '--c': u(cup), pointerEvents: takes || halves.full ? 'none' : undefined } as CSSProperties}>
        {heaps ? heaps.map((l, i) => <span key={i} className="kin-heap"><Cup of={l.of} state={l.state} empty={l.state === 'asked'} />{l.n > 1 && <b>{l.n}</b>}</span>)
          : cups.map((l, i) => <Cup key={i} of={l.of} state={l.state} empty={l.state === 'asked'} />)}
      </span>
      <Life id={id} who={who} out={c.candles_if_it_falls ?? 1} ghost={ghost} health={health} left={left} most={most} falls={falls}
        style={{ ...(front ? off(out * plan.heart[0], plan.heart[1]) : under(best ? out : 0)), '--s': numeral } as CSSProperties} />
      {(front ? attacks : best ? [best] : []).map((a, i, { length }) => { const was = !then || then.form === c.form ? known(now[attacks.indexOf(a)]?.damage) : undefined, n = known(a.damage), comes = was !== undefined && n !== was; return (
        <span key={i} className="kin-at" data-then={n !== was ? '' : undefined} role="img" aria-label={`${known(a.name)}: ${n ?? '?'}`} data-own-touch="" data-say={known(a.says) ?? now[attacks.indexOf(a)]?.says}
          style={{ ...(front ? off(-out * plan.paw[0], plan.paw[1] - (length - 1 - i) * num * 1.12) : under(-out)), '--s': numeral } as CSSProperties}>
          <Paw cost={a.cost} has={list(then?.lights)?.length ?? lights.length} asleep={!!(then ?? c).asleep}>{(comes ? was : n) ?? '?'}</Paw>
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
      {seal && <span className="kin-seal-at" data-second={!front && spot % 2 ? '' : undefined} style={vast ? off(-out * h * m.r * 0.42, -h * 0.62) : off(0, -h - plan.seal.over)}><Seal id={id} at={seal} size={least(front ? plan.seal.front : plan.seal.bench, 36)} out={c.candles_if_it_falls ?? 1} /></span>}
      {(halves.both || asking) && <span className="kin-seal-at" style={off(0, front ? -h * 0.58 : -h - plan.seal.over)}><Both id={id} size={least(plan.seal.front * (front ? 1.45 : 1.1), front ? 62 : 52)} out={c.candles_if_it_falls ?? 1} style={{ '--x': u(point[0]), '--right': u(plan.w - point[0]) } as CSSProperties} /></span>}
    </Thing>
  );
  return (
    <Place name={own && !takes ? `mouth_${id}` : undefined} theirs={who === 'foe' ? `mouth_${id}` : undefined} exact className="kin-spot" data-front={front ? '' : undefined}
      data-size={size} data-glows={doing === 'feed' || doing === 'play' || doing === 'asks' || asking ? 'on' : takes || seal ? '' : undefined} style={{ ...at(plan, point), '--h': u(h), '--i': front ? 0 : spot } as CSSProperties}>
      {body}
      {own && <Mouth id={id} halves={halves} stand={stand} whole={[h, part[1], vast ? across : front ? Math.max(across, part[2]) : part[2]]}
        shape={vast ? outline(c.form, turned(c.form, half.faces), (share) => u(h * share), false, { core: halves.wall ? plan.belly / across : 1, stands, foot: part[2] / across }) : undefined} />}
    </Place>
  );
}
