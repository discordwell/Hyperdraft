/**
 * The game itself, on the wall: the shadows of what a creature may become. Each has the cups it wants, full where the
 * creature holds that light; when all are full its eyes open, and the creature can step into it.
 */
import { useEffect, useLayoutEffect, useRef, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import { MoveButton, Place, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Move, Who } from '../../types';
import { measure, outline, paper, shade, shadow, turned } from './figures';
import { at, u, usePlan } from './layout';
import { Cup, Heart, Paw } from './signs';
import type { Points } from './Kin';
import { formOf } from './words';
import { foretold, known, list, whom, type Become, type Card, type KinBoard, type Light, type Need } from './types';

export const TINTS: Record<Need, string> = { ember: '#a83a30', rain: '#2a56a8', leaf: '#3d7046', sun: '#a5701c', moon: '#5b3f94', any: '#54506e' };

/** A form's shadow has the colour of the light that leads to it and not to its brother. */
export function tintOf(form: Card | undefined, others: (Card | undefined)[]): string {
  const needs = (form?.needs ?? []).filter((n) => n !== 'any');
  const own = needs.filter((n) => others.every((o) => !o?.needs?.includes(n)));
  const most = [...needs].sort((a, b) => needs.filter((n) => n === b).length - needs.filter((n) => n === a).length)[0];
  return TINTS[own[0] ?? most ?? 'any'];
}

/** The cups a form wants, those still missing at the end. One that takes any light shows the light that fills it. */
function wantsOf(needs: Need[], short: Need[], lights: Light[]): { of: Need; empty: boolean }[] {
  const left = [...short];
  const spare = [...lights];
  const wants = needs.map((of) => {
    const i = left.indexOf(of);
    if (i >= 0) left.splice(i, 1);
    const k = i < 0 && of !== 'any' ? spare.indexOf(of) : -1;
    if (k >= 0) spare.splice(k, 1);
    return { of, empty: i >= 0 };
  });
  return wants.map((w) => (w.of === 'any' && !w.empty ? { ...w, of: spare.shift() ?? w.of } : w)).sort((a, b) => Number(a.empty) - Number(b.empty));
}

export function Wall({ who, id, onPoint }: { who: Who; id: string | null; onPoint: Points }) {
  const play = usePlay<KinBoard>();
  const plan = usePlan();
  const now = id ? play.board.cards[id] : undefined;
  const seen = play.preview && play.preview.move.kind !== 'grow' ? (play.preview.board.cards[id ?? ''] as Card | undefined) : undefined;
  const become = (seen?.form === now?.form && list(seen?.can_become)) || now?.can_become || foretold(now, play.board.cards);
  if (!id || !now) return null;
  const forms = become.map((b) => play.card(b.form));
  const { front, hand } = play.board[who], read = !play.hold && play.looking?.id === id && !!hand?.includes(id);
  const aside = read ? 'read' : !!front && front !== id && play.board.cards[front]?.size === 'vast' ? 'aside' : undefined;
  const over = play.board[who === 'you' ? 'foe' : 'you'].front, half = plan.half[who], spots = (!aside && play.board.cards[over ?? '']?.size === 'vast' && half.yields) || half[aside ?? 'shadows'];
  // The picture of the place hangs between the shadows of one side and those of the other. The inner one moves aside for it: its cups hung lower instead, and lay on the
  // face of every third form (Webmother's, a new player, 2026-12-29).
  const spotOf = (i: number) => { const spot = spots[Math.min(i, spots.length - 1)]; return i > 0 && plan.wide && !aside ? [play.board.place && spots === half.shadows ? half.beside : spot[0], spot[1], HIGH] as const : spot; };
  return (
    <div className="kin-wall" data-who={who}>
      {become.map((b, i) => (
        <Shadow key={`${id} ${b.form}`} who={who} id={id} onPoint={onPoint} b={b} lights={(seen?.form === now.form ? list(seen.lights) : undefined) ?? now.lights ?? []} was={now.can_become?.find((w) => w.form === b.form)} form={forms[i]}
          tint={tintOf(forms[i], forms.filter((_, j) => j !== i))} spot={spotOf(i)} aside={aside} />
      ))}
    </div>
  );
}

/** A shadow that is gone from the wall fades from it: put beside the mark this gives, its dark shape is copied as it goes. */
function useFading(form: string) {
  const mark = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const here = mark.current;
    return () => {
      const was = here?.nextElementSibling as HTMLElement | null | undefined, shade = was?.querySelector('.kin-shade');
      const walls = here?.closest('.kin')?.querySelector('.kin-walls');
      if (!was || !shade || !walls || still()) return;
      const copy = document.createElement('div');
      copy.style.cssText = was.style.cssText;
      copy.className = 'kin-fades';
      copy.dataset.of = form;
      copy.append(shade.cloneNode());
      copy.onanimationend = (e) => e.target === copy && copy.remove();
      walls.append(copy);
    };
  }, [form]);
  return mark;
}

/** So far over a crown its cups may hang where nothing else does. */
const HIGH = -30;
const AT_ONCE = 300; // ms: the second of two quick touches is not meant for the word the first one brought

/** What the word on the wall says is done by pressing it. A mouse that only comes to it is shown what would be.
 * The press does not take the focus from the shadow: that lets go of what it shows, and the word was gone before it was pressed. */
function Press({ move, ...own }: { move: Move } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { make, rest, by, sent, pointer } = usePlay<KinBoard>(), came = useRef(0);
  useEffect(() => { came.current = performance.now(); }, []);
  return <button type="button" tabIndex={-1} data-place={move.placement ?? undefined} disabled={by === 'drag' || sent} {...own} onMouseDown={(e) => e.preventDefault()} onClick={() => (!pointer.current.touch || performance.now() - came.current > AT_ONCE) && make(move)}
    onPointerEnter={(e) => e.pointerType === 'mouse' && rest(move)} onPointerLeave={(e) => e.pointerType === 'mouse' && rest(null, move)} />;
}

function Shadow({ who, id, onPoint, b, was, lights, form, tint, spot, aside }: {
  who: Who; id: string; onPoint: Points; b: Become; lights: Light[]; was?: Become; form?: Card; tint: string; spot: readonly [number, number, number]; aside?: 'aside' | 'read';
}) {
  const play = usePlay<KinBoard>();
  const plan = usePlan();
  const half = plan.half[who];
  const m = measure(b.form);
  const s = m.shadow ?? { x: 0, y: 0, w: 1, h: 1, r: m.r };
  const needs = form?.needs ?? [];
  // Whatever comes off the deck, it has what it had (two new players, 2026-12-29); what it lacked until now may come, and stands there as asked for.
  const short = list(b.short_of) ?? list(was?.short_of) ?? needs, asks = !list(b.short_of) && short.length > 0;
  const full = short.length === 0;
  const open = full && b.ready === true;
  const wants = wantsOf(needs, short, lights);
  const missed = (list(was?.short_of) ?? short).length;
  const [cx, height, free] = spot;
  const { wide, tall } = shade(b.form, height, plan.widest[aside ?? 'shadows']);
  const move = who === 'you' ? play.table.moves.find((o) => o.kind === 'grow' && o.source === id && o.placement === `form_${b.form}`) : undefined;
  // Let go over it, the shadow keeps its face until the creature steps in.
  const aimed = play.aimed ?? (play.sent ? play.preview?.move : null);
  const { coming } = play.table;
  const step = aimed ?? (coming?.by === who ? coming : null);
  const grows = (step?.kind === 'grow' && step.source === id && step.placement === `form_${b.form}`)
    || (aimed?.kind === 'play' && whom(aimed) === id && formOf(aimed) === b.form);
  const mirror = turned(b.form, half.faces);
  const [fx, fy, fr] = m.face ?? [0.5, 0.25, 0.1];
  const head = { y: (s.y + fy * s.h) * tall, r: Math.max(fr * s.h * tall, plan.wide ? 26 : 11) };
  const cup = aside === 'aside' || (aside && !plan.wide) ? (plan.wide ? 34 : 15) : plan.wide ? 46 : 20;
  // The cups hang where neither the creature in front nor the shadow's own eyes are; over a small one's crown, those of two in one line: the lower ones lay in the flames.
  const [from, to, block] = [head.y - head.r * 1.25, head.y + head.r * 1.25, cup * 1.75];
  const lower = height - tall; // a shadow with wide wings is not so tall: its crown is further down the wall
  const [top, clear] = [free - lower, half.clear - lower];
  const middle = Math.max(top, half.clear * 0.5 - lower);
  // A small one in front leaves more of the wall free than a grown one: under a face so high up that nothing fits over it, the cups hang there (Webmother's lay on hers, 2026-12-29).
  const low = clear + (play.board.cards[play.board[who].front ?? '']?.size === 'small' ? half.tall.grown - half.tall.small : 0);
  const hang = aside ? -lower - block : middle + block <= from || middle >= to ? middle : to + block <= clear || (from - block < top && to + block <= low) ? Math.max(to, top) : Math.max(from - block, top);
  const drawn = s.h / (1 - 2 * m.pad); // the figure's picture has its rim round it
  const attack = known(b.attack), hit = known(attack?.damage), health = known(b.health);
  const style = {
    ...at(plan, [cx, half.edge]), width: u(wide), height: u(tall), '--tint': tint, '--share': needs.length ? 1 - short.length / needs.length : 1,
  } as CSSProperties;
  const dark = outline(b.form, mirror, (share) => u(tall * share), true);
  // Of one that is picked out, what it may become is read by a touch, as of the one in front: there it said "It came this turn", or put him back (a new player, twice, 2026-12-29).
  const reads = ((play.hold?.source === id && play.by === 'tap') || play.marked?.source === id) && !play.sent && play.pointer.current.touch && !(move && !move.why_not);
  const own = useFading(b.form), lit = move && play.aimed === move ? move : null;
  return (
    <>
    {/* While the word stands on it, a finger presses all of the shadow, also what whoever is to step into it hides: his crest is just under its face, and
        the second touch there put him away again (2026-12-24). */}
    {lit && play.pointer.current.touch && <Press move={lit} className="kin-cast" aria-hidden style={{ ...style, clipPath: dark }} />}
    <i ref={own} hidden />
    <Place name={who === 'you' ? `form_${b.form}` : undefined} theirs={who === 'foe' ? `form_${b.form}` : undefined} exact className="kin-form" data-who={who} data-under={`What ${who === 'you' ? 'yours' : 'theirs'} can become`} style={style}
      label={`${b.name}${full ? '' : `, missing ${short.join(' and ')}`}`} data-full={full ? '' : undefined} data-open={open ? '' : undefined} data-grows={grows ? '' : undefined}
      data-own-touch={reads ? '' : undefined} onClick={reads ? (e) => play.look(b.look ?? b.form, true, e.currentTarget as HTMLElement) : undefined}
      data-look={b.look ?? b.form} data-small="" onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(id, e)} onPointerLeave={(e) => e.pointerType === 'mouse' && onPoint(null, e)}>
      <i className="kin-shade" data-turned={mirror ? '' : undefined} style={{ WebkitMaskImage: `url(${shadow(b.form)})`, maskImage: `url(${shadow(b.form)})` }} />
      <span className="kin-eyes" data-turned={mirror ? '' : undefined} aria-hidden>
        <img src={paper(b.form)} alt="" draggable={false} style={{
          left: `${(s.x - (m.pad * drawn) / s.r) * 100}%`, top: `${(s.y - m.pad * drawn) * 100}%`, height: `${drawn * 100}%`,
          '--fx': `${(((m.pad / m.r + (1 - (2 * m.pad) / m.r) * fx)) * 100).toFixed(2)}%`, '--fy': `${((m.pad + (1 - 2 * m.pad) * fy) * 100).toFixed(2)}%`, '--fr': u(head.r),
        } as CSSProperties} />
      </span>
      <i className="kin-hit" style={{ clipPath: dark }} />
      {/* Its cups and its name stand over the dark of it, and are it too: pointed at, Grand Finale's name told nothing (a new player, 2026-12-29). */}
      <i className="kin-hit" data-of="name" style={{ top: u(hang - 4), width: u(cup * Math.max(3.6, needs.length * 1.15)), height: u(cup * 1.75) }} />
      {/* As with every creature here, what comes of it is shown first and then done: a finger's first touch shows it, a mouse has seen it when it presses, be it ever so quick: it was one press or two, and nobody could tell which (a new player, 2026-12-28). */}
      {/* Its cups and its name are pressed as it is: the name lit up under the mouse, and a press there did nothing (a new player, 2026-12-29). */}
      {move && !move.why_not && <MoveButton move={move} twice className="kin-step-in"><i className="kin-hit" style={{ clipPath: dark }} />
        <i className="kin-hit" data-of="name" style={{ top: u(hang - 4), width: u(cup * Math.max(3.6, needs.length * 1.15)), height: u(cup * 1.75) }} /></MoveButton>}
    </Place>
    <span className="kin-wants" data-aside={aside ? '' : undefined} style={{ ...at(plan, [cx, half.edge - tall + hang]), '--x': u(cx), '--right': u(plan.w - cx), '--c': u(cup * (needs.length > 3 && !plan.wide ? 0.9 : 1)) } as CSSProperties}>
      <span className="kin-row">{wants.map((w, i) => <Cup key={i} of={w.of} empty={w.empty} state={w.empty ? (asks ? 'asked' : undefined) : i >= needs.length - missed ? 'comes' : undefined} />)}</span>
      <b>{b.name}</b>
      {full && !open && <small>next turn</small>}
      <span className="kin-offer">
        <span className="kin-brings">{attack && <span role="img" aria-label={`${attack.name}: ${hit ?? '?'}`} data-say={known(attack.says)}><Paw cost={attack.cost} has={lights.length}>{hit ?? '?'}</Paw></span>}
          {health !== undefined && <span role="img" aria-label={`Health ${health}`} data-say={`Grown, it would have ${health} health left.`}><Heart share={health / Math.max(1, form?.health ?? health)}>{health}</Heart></span>}</span>
        {lit && <Press move={lit} className="kin-verb" data-on={play.hold ? '' : undefined}>Grow</Press>}
      </span>
    </span>
    </>
  );
}
