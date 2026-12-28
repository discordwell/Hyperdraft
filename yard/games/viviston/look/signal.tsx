// A signal in the new look: who or what has come is over her, and each answer stands at the thing it is done to. What is a deed of hers is done with her hand on that thing: pulled there, or pressed (asked for so, 2026-12-23).
import { apart, GAP, RIM } from './apart.ts';
import type { CSSProperties, RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Backs } from '../client/back.tsx';
import { Does, Grip } from '../client/card.tsx';
import type { Observation } from '../rules/observe.ts';
import { faceOf, named } from '../client/face.ts';
import { boxPart } from '../client/her.ts';
import { calm, her } from '../client/her-layer.tsx';
import { pace } from '../client/move/pace.ts';
import type { Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, isPhone } from '../client/parts.tsx';
import { SignalPage, placeOf } from '../client/pages.tsx';
import { point, usePoint } from '../client/point.ts';
import { signalWords } from '../client/say.ts';
import { shortOf } from '../client/short.tsx';
import { cues } from '../client/signals/heard.ts';
import { says, wasTold } from '../client/signals/happens.tsx';
import { toldAt } from '../client/signals/table.ts';
import { sound } from '../client/sound/mouth.ts';
import { Named } from '../client/picked.tsx';
import { SIGNAL } from '../client/words.ts';
import { aboutOf, paintOf } from './about.ts';
import { url } from './art.ts';
import { Calling, type Taken } from './calling.ts';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { type Fitted, fitted, LAID, type Somebody } from './calls/call.ts';
import { footAt } from './calls/foot.ts';
import { CALLS } from './calls/index.ts';
import { inked } from './dress.ts';
import { whale } from './index.ts';
import { shotOf } from './people.ts';
import { Scene } from './scene.tsx';
import { Painting } from './somebody.tsx';

type Open = { readonly page: { readonly id: string; readonly choices: readonly { readonly id: string; readonly open: boolean }[] }; readonly obs: Observation };
const answerAt = (e: PointerEvent): HTMLButtonElement | null => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('.lk-answer:not(:disabled)') ?? null;
const idOf = (b: HTMLButtonElement): string => b.dataset['control']!.replace('choose-', '');

/** The hand and the pointer. Says which of her containers is out of its rack. */
function useCalling(root: RefObject<HTMLElement | null>, { box }: Props, open: Open | null, scene: Fitted | null) {
  const host = useRef<HTMLDivElement>(null), calling = useRef<Calling | null>(null), [out, setOut] = useState<readonly number[]>([]), { el } = usePoint();
  const id = open?.page.id ?? '', call = CALLS[id], obs = open?.obs ?? null, racks = obs?.racks.all ?? 0, last = (obs?.containers ?? 0) - 1, when = `${obs?.act} ${obs?.day} ${id}`, lay = call?.[isPhone(box) ? 'phone' : 'desk'];
  const about = obs === null ? null : aboutOf(obs);
  useEffect(() => {
    if (host.current === null || call === undefined || about === null) return; const told = toldAt(id); let waits: ReturnType<typeof setTimeout>[] = [];
    const mine = (calling.current = new Calling(host.current, whale.arms, call, about, { calm: calm(), pace, told: wasTold(when), begins: () => { if (told !== null) waits = says([...cues(told), ...(call.hears ?? [])], when); }, paint: (i) => paintOf(i, racks), there: (answer) => sound.there(`${id}.${answer}` as Parameters<typeof sound.there>[0]), out: (boxes) => setOut((was) => (was.join() === boxes.join() ? was : boxes)) }));
    return () => { waits.forEach(clearTimeout); mine.dispose(); calling.current = null; };
  }, [when]);
  useEffect(() => { if (lay !== undefined && scene !== null && about !== null) calling.current?.lies(obs?.arms.length ?? 0, scene.box, scene.inside, lay, about); }, [when, obs?.arms.length, box, about?.box.id, about?.rack]);
  const pointed = el?.querySelector<HTMLButtonElement>('.lk-answer') ?? null; useEffect(() => calling.current?.points(pointed === null || pointed.disabled ? null : idOf(pointed)), [pointed]);

  useEffect(() => {
    const page = root.current; if (page === null) return;
    const shell = document.documentElement;
    /** The answer is given: the press that waited for her hand. */ let passes = false, eats = false;
    const gives = (b: HTMLButtonElement): void => { const span = b.closest<HTMLElement>('.hf-choice'); if (span !== null) point.at({ ...point.get(), el: span }); passes = true; b.click(); passes = false; delete shell.dataset['pulls']; };
    const press = (e: MouseEvent): void => {
      const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('.lk-answer') : null; if (b === null || passes) return;
      if (eats) { e.stopPropagation(); e.preventDefault(); return; }
      if (calling.current?.does(idOf(b), last < 0 ? null : last, () => gives(b)) === true) { shell.dataset['pulls'] = 'does'; e.stopPropagation(); e.preventDefault(); }
    };
    let has: number | null = null, waits: { readonly taken: Taken; readonly x: number; readonly y: number; readonly pointer: number } | null = null;
    const it = (): Calling | null => calling.current, can = open?.page.choices.filter((c) => c.open).map((c) => c.id) ?? [];
    /** What of hers or of the other is under the pointer and can be pulled now. */
    const takenAt = (e: PointerEvent): Taken | null => {
      const t = e.target, at = { x: e.clientX, y: e.clientY }; if (!(t instanceof Element)) return null; const b = t.closest<HTMLButtonElement>('.lk-answer:not(:disabled)'), id = b === null ? null : idOf(b);
      if (id !== null && it()?.deed(id)?.takes === 'thing') return { is: 'thing', id }; if (t.closest('button, a, [data-solid], [role=dialog], .hf-bar') !== null) return null;
      const hand = it()?.asks('hand', can) === true ? (it()?.handAt(at) ?? null) : null; if (hand !== null) return { is: 'hand', arm: hand };
      const part = it()?.asks('box', can) === true ? (her()?.pick(at.x, at.y) ?? null) : null; return part?.startsWith('box:') === true ? { is: 'box', box: Number(part.slice(4)) } : null;
    };
    const begins = (taken: Taken, e: PointerEvent): void => { if (it()?.pulls(taken, { x: e.clientX, y: e.clientY }, can) !== true) return; has = e.pointerId; shell.dataset['pulls'] = 'has'; aims(null); };
    const buttonOf = (id: string | null): HTMLButtonElement | null => (id === null ? null : page.querySelector<HTMLButtonElement>(`.lk-answer[data-control="choose-${id}"]:not(:disabled)`));
    /** Held to a place, what comes of its answer is told as if the mouse were on its words. */ let aimed: string | null = null;
    const aims = (id: string | null): void => { for (const one of page.querySelectorAll<HTMLElement>('.lk-answer')) { const its = idOf(one as HTMLButtonElement); if (it()?.takes(its) === true) one.dataset['takes'] = its === id ? 'here' : 'it'; else delete one.dataset['takes']; } if (id === aimed) return; const [was, now] = [buttonOf(aimed), buttonOf(id)]; aimed = id; for (const [what, to, other] of [['pointerout', was, now], ['pointerover', now, was]] as const) to?.dispatchEvent(new PointerEvent(what, { bubbles: true, pointerType: 'mouse', relatedTarget: other })); };
    const down = (e: PointerEvent): void => {
      if (e.button !== 0 || has !== null) return; eats = false; const taken = takenAt(e); if (taken === null) return;
      // A press on a thing is its answer; only what is moved is pulled.
      if (taken.is === 'thing') waits = { taken, x: e.clientX, y: e.clientY, pointer: e.pointerId }; else { begins(taken, e); if (has !== null) e.preventDefault(); }
    };
    const move = (e: PointerEvent): void => {
      if (waits !== null && e.pointerId === waits.pointer && Math.hypot(e.clientX - waits.x, e.clientY - waits.y) > 7) { begins(waits.taken, e); waits = null; }
      if (has === null) { if (e.pointerType === 'mouse' && shell.dataset['pulls'] !== 'does') { if (takenAt(e) !== null) shell.dataset['pulls'] = 'can'; else delete shell.dataset['pulls']; } return; }
      if (e.pointerId !== has) return; const over = answerAt(e); it()?.moves({ x: e.clientX, y: e.clientY }, over === null ? null : idOf(over)); aims(it()?.aimed() ?? null);
    };
    const up = (e: PointerEvent): void => {
      waits = null; if (e.pointerId !== has) return; has = null; eats = true; setTimeout(() => { eats = false; }); delete shell.dataset['pulls'];
      const id = e.type !== 'pointerup' ? null : (it()?.aimed() ?? null), to = buttonOf(id);
      it()?.drops(to === null ? null : id, () => { if (to !== null) gives(to); }); aims(null);
    };
    page.addEventListener('click', press, true); addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { page.removeEventListener('click', press, true); removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); delete shell.dataset['pulls']; };
  }, [when, last]);
  const layer = <div ref={host} className="lk-crew lk-calling" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale}) translate(${-box.offset.x}px, ${-box.offset.y}px)` }} />;
  return { layer, out };
}

/** Where the words begin, from the page's left, from under its bar, and from the edge of a painting. */
const HEAD = { desk: [54, 26, 40], phone: [14, 4, 14] } as const;
/** What color the panel is that somebody stands in. */
const PANEL: Readonly<Record<string, string>> = { 'whole-dock-master': '#efc9a6', 'whole-surgeon': '#c3dcd4' };
/** Who has come (`Somebody`): cut free under her hands, and a painting behind her, so that an arm reaches over it and not only its hand. `foot`: how high the page is under its bar. */
function Comes({ who, box, scene: { x, y, k }, rest, foot, phone, first }: { readonly who: Somebody; /** Whoever came aboard first. */ readonly first: string | null; readonly box: DesignBox; readonly scene: Fitted; readonly rest: number; readonly foot: number; readonly phone: boolean }) {
  // Whoever is painted only down to the hips stands in a panel of the comic, and its lower edge cuts them: faded out they hung in the air (the owner, 2026-12-27: "janky").
  if ('cut' in who && inked && who.whole === undefined) { const [left, top, high] = who.at; return <span className="lk-call-who" data-cut="panel" style={{ left: x + k * left, top: y - rest + k * top, height: k * high, '--panel': PANEL[who.cut] ?? '#f3d9b4' } as CSSProperties}><img src={url(who.cut)} alt="" draggable={false} decoding="sync" style={who.turned === undefined ? {} : { transform: 'scaleX(-1)' }} /></span>; }
  if ('cut' in who) { const [left, top, high] = who.at; return <img className="lk-call-who" src={url(who.cut)} alt="" draggable={false} decoding="sync" data-cut={who.whole === undefined ? 'fades' : 'whole'} style={{ left: x + k * left, top: y - rest + k * top, height: k * high, ...(who.turned === undefined ? {} : { transform: 'scaleX(-1)' }) }} />; }
  const id = 'aboard' in who ? first : who.id, shot = id === null ? null : shotOf(id); if (id === null || shot === null) return null; const [sw, sh] = shot.size;
  const lies = (): readonly [left: number, top: number, w: number, h: number] => {
    // All of them, as large as they have room, at that side, on the ground if they stand there: they are of any shape.
    if ('aboard' in who) { const s = Math.min((k * who.to) / sw, foot / sh); return [0, (foot - s * sh) * (shot.over.includes('below') ? 1 : 0.5), s * sw, s * sh]; }
    // At the right all of it is seen, however narrow the page is.
    if ('from' in who) { const w = k * (LAID[phone ? 'phone' : 'desk'].w - who.from), h = (w * sh) / sw; return [x + k * who.from, foot - h, w, h]; }
    if (who.over === true) return [0, 0, k * who.to, (k * who.to * sh) / sw];
    // At the left it is as high as the page: in a narrow one it goes out over the edge, and never ends below the bar or before the foot.
    const w = Math.max(k * who.to, (foot * sw) / sh); return [k * who.to - w, 0, w, foot];
  };
  const [left, top, w, h] = lies();
  return <Scene thing={{ x: left + w / 2, y: rest + top + h / 2, w, h }} box={box} goes="stands" at={NOWHERE} small={1} stays={never}><Painting id={id} shot={shot} style={{ objectPosition: '50% 0' }} /></Scene>;
}
const NOWHERE = { current: { x: 0, y: 0 } }, never = (): boolean => false;
/** The signals that have no page in this look yet keep the one they had. */
export function CallPage(props: Props) {
  const page = placeOf(props, 'signal'); return page !== null && page.id in CALLS ? <Called {...props} /> : <SignalPage {...props} />;
}
/** Each slip that would lie on another, under the bar or on the foot of the page is laid clear of it. `from`, `to`: where the bar ends and the foot begins, in the measure the slips are laid in; by these and not by what is seen, for the page is still on its way in as this is reckoned. */
function useApart(page: RefObject<HTMLElement | null>, from: number, to: number): void {
  useLayoutEffect(() => {
    const root = page.current; if (root === null) return; const all = [...root.querySelectorAll<HTMLElement>(':scope > .hf-choice')], words = root.querySelector<HTMLElement>(':scope > header');
    for (const el of all) el.style.removeProperty('--down');
    const slips = all.map((el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })), downs = apart(slips, slips.map((q) => (words !== null && q.x < words.offsetLeft + words.offsetWidth && words.offsetLeft < q.x + q.w ? words.offsetTop + words.offsetHeight + RIM + GAP : from)), to);
    all.forEach((el, i) => { if (Math.abs(downs[i]!) > 0.5) el.style.setProperty('--down', `${downs[i]!.toFixed(1)}px`); });
  });
}
function Called(props: Props) {
  const { box, send, model: { obs, legal } } = props, page = placeOf(props, 'signal'), root = useRef<HTMLElement>(null), call = page === null ? undefined : CALLS[page.id], lay = call?.[isPhone(box) ? 'phone' : 'desk'], scene = lay === undefined ? null : fitted(box, lay);
  const { layer, out } = useCalling(root, props, page === null || obs === null ? null : { page, obs }, scene); useApart(root, scene === null ? 0 : (barOf(box) + 4 - scene.y) / scene.k, scene === null ? Infinity : (box.size.h - (isPhone(box) ? 48 : 66) - scene.y) / scene.k); if (page === null || obs === null || lay === undefined || scene === null) return null;
  const words = signalWords(page.id, page.about), phone = isPhone(box), rest = barOf(box), last = obs.containers - 1, { k } = scene, { who } = lay, /* beside a painting the words begin where it ends */ from = who !== undefined && 'to' in who ? k * who.to + HEAD[phone ? 'phone' : 'desk'][2] : HEAD[phone ? 'phone' : 'desk'][0], aside = footAt(box, lay, scene) - box.size.w / 2;
  return (
    <Page {...props} at="signal" made="call" bare rest={rest} stand={scene.stand} preview={false} hidden={[...(call?.box === true && last >= 0 ? [boxPart(last)] : []), ...out.map(boxPart)]} foot={legal.has('leave') ? <span style={{ translate: `${aside}px` }}><Go k="leave" quiet>{SIGNAL.none}</Go></span> : undefined}>
      {[who, lay.too].map((one) => one !== undefined && <Comes key={'cut' in one ? one.cut : 'aboard' in one ? 'aboard' : one.id} who={one} box={box} first={obs.people[0]?.id ?? null} scene={scene} rest={rest} foot={box.size.h - rest} phone={phone} />)}
      <article ref={root} className="lk-call" style={{ left: scene.x, top: scene.y - rest, width: scene.box.size.w, height: scene.box.size.h, scale: `${k}`, '--k': k } as CSSProperties}>
        {/* The words stay in the corner of the page. */}
        <header style={{ width: lay.words, left: (from - scene.x) / k, top: (rest + HEAD[phone ? 'phone' : 'desk'][1] - scene.y) / k }}><h1>{words.name}</h1>{words.says.map((line) => <p key={line}>{line}</p>)}</header>
        {page.choices.map((c) => {
          const { at: [x, y, w], thing, right } = lay.answers[c.id]!, { card, who } = named(c.gives), face = card === undefined ? null : faceOf(card), short = c.open ? null : shortOf(obs, c.pays);
          return (
            <Choice key={c.id} k={`choose:${c.id}`} short={short?.of} className="lk-answer" control={`choose-${c.id}`} can={c} will={c.after ?? {}} {...(card === undefined ? {} : { card })} {...(who === undefined ? {} : { who })} send={send} style={{ left: x, top: y, width: w, ...(right === true ? { textAlign: 'right' } : {}) }}>
              {thing !== undefined && <i className="lk-zone" style={{ left: thing[0] - x, top: thing[1] - y, width: thing[2], height: thing[3], rotate: `${thing[4]}deg` } as CSSProperties} />}
              <b><Named>{words.choice(c.id)}</Named></b>
              {c.price !== '' && <em className="hf-bad">{c.price}</em>}{c.gain !== '' && <em className="hf-good">{c.gain}</em>}<Backs of={c.brings} phone={phone} />
              {face !== null && <span className="lk-brings"><Grip face={face} size={phone ? 17 : 32} /><span><Does face={face} /></span></span>}
            </Choice>
          );
        })}
      </article>
      {layer}
    </Page>
  );
}
