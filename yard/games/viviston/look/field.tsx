// The page of a wreck field in the new look. What each thing is stands over it, the thing drifts under that, and she lies below with her hands (`field.ts`). The run knows what is taken; nothing here counts (asked for so, 2026-12-23).
import type { CSSProperties, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { SALVAGE } from '../content/salvage.ts';
import { book } from '../content/game.ts';
import type { CardOffer } from '../rules/types.ts';
import type { ActionKey, DesignBox } from '../../../packages/shell/src/game.ts';
import { painted } from '../client/art.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf } from '../client/face.ts';
import type { Stand } from '../client/her-layer.tsx';
import { calm, her } from '../client/her-layer.tsx';
import { lettersIn } from '../client/fit.ts';
import { Hands } from '../client/marks.tsx';
import { pace } from '../client/move/pace.ts';
import { joins, placeOf } from '../client/pages.tsx';
import type { Props } from '../client/parts.tsx';
import { Choice, Exchange, Go, Page, barOf } from '../client/parts.tsx';
import { usePoint } from '../client/point.ts';
import { Named } from '../client/picked.tsx';
import { Signed } from '../client/signed.tsx';
import { GRAVES, PICKS } from '../client/words.ts';
import { url } from './art.ts';
import { inked } from './dress.ts';
import { fitted, standing } from './calls/call.ts';
import { Field, type Lying, type Piece } from './field.ts';
import { whale } from './index.ts';
import { looseOf, partIn } from './parts.ts';

/** What a wreck field has that is no part. */
const old = (id: string): Piece => ({ src: painted(`deed/${id}`)! }), box = (n: number, x: number, y: number, turn: number): Piece => ({ src: url(`box-${n}`), at: [x, y], wide: 0.56, turn });
const THINGS: Readonly<Record<keyof typeof SALVAGE, () => readonly Piece[]>> = {
  crate: () => [{ src: url('box-1'), turn: -0.14 }], stack: () => [box(2, -0.2, 0.13, 0.05), box(5, 0.24, 0.2, -0.12), box(3, -0.16, -0.14, -0.08), box(4, 0.28, -0.1, 0.09)],
  larder: () => [old('larder')], keel: () => [old('keel')], logbook: () => [old('logbook')], surgery: () => [old('room')], tank: () => [old('tank')], beacon: () => [old('beacon')],
};
/** So much of a part that is painted in a hand, from the top, is seen of it: its arm ends in the dark. */
const UPPER = 0.8;
export function piecesOf(card: CardOffer | null, salvage: string | null): readonly Piece[] {
  if (card === null) return THINGS[salvage as keyof typeof SALVAGE](); const loose = looseOf(card.id), own = partIn(card.id); return loose !== null ? [{ src: loose }] : own !== null ? [{ src: own.src, upper: UPPER }] : [{ src: painted(`part/${card.id}`) ?? painted('part/palm')! }];
}
/** How many racks a find brings: so many of her cubicles open. */
const racksIn = (salvage: string | null): number => (salvage === null ? 0 : (book.salvage[salvage]?.does ?? []).reduce((n, u) => n + (u.v === 'racks' ? Number(u['n']) : 0), 0));
/** So long the page stays for that, ms as drawn: as long as the plates go, and then their frames are seen to stand there. A second press goes on at once (asked for so, 2026-12-23). */
const OPENS = 800;
/** She lies a little lower than where somebody calls: the things need the room over her. */
const lower = (page: DesignBox): Stand => { const at = standing(page); return { ...at, y: at.y + (page.form === 'phone' ? 12 : 52) }; };
/** In the pixels of the page it is laid for: from side to side, how high a thing is and where its middle lies, and where the words over it end. */
const ROOM = { desk: { side: 46, high: 170, wide: 232, mid: 384, words: 284 }, phone: { side: 8, high: 66, wide: 118, mid: 206, words: 168 } } as const;
/** A part has more to say than any other find, and so much more of the breadth: in equal places its words went up under the bar and under the title (seen 2026-12-26). Over them the title has its line, and beside them stands the grip. */
const SHARE = { part: 1.36, find: 0.78 } as const, OVER = { desk: { title: 58, hands: 34, grip: 62, least: 14, most: 18.2 }, phone: { title: 6, hands: 19, grip: 30, least: 9.5, most: 11.5 } } as const, /** The slip they are written on in ink has a frame. */ FRAME = inked ? { desk: { w: 30, h: 34 }, phone: { w: 20, h: 20 } } : { desk: { w: 0, h: 0 }, phone: { w: 0, h: 0 } };

export function FieldPage(props: Props) {
  const { box: shown, send, model: { obs, shell } } = props, page = placeOf(props, 'graveyard'), host = useRef<HTMLDivElement>(null), field = useRef<Field | null>(null), { el } = usePoint(), /** The thing the mouse is on, also one she has too few hands for: those that are left go to it, and stop short. */ [over, setOver] = useState<string | null>(null);
  const phone = shown.form === 'phone', scene = fitted(shown, { her: lower }), { k, box: laid } = scene, room = ROOM[phone ? 'phone' : 'desk'], shares = (page?.things ?? []).map((t) => (t.card === null ? SHARE.find : SHARE.part)), whole = shares.reduce((a, b) => a + b, 0), breadth = (i: number): number => ((laid.size.w - 2 * room.side) * shares[i]!) / whole, wideAt = (i: number): number => Math.min(room.wide, breadth(i) - 14), mid = (i: number): number => room.side + shares.slice(0, i).reduce((a, _, j) => a + breadth(j), 0) + breadth(i) / 2;
  useEffect(() => { if (host.current === null || page === null) return; const it = (field.current = new Field(host.current, whale.arms, { calm: calm(), pace })); return () => { it.dispose(); field.current = null; }; }, [page === null]);
  /** What opens cubicles has been let go into her. */ const [sets, setSets] = useState(false), soon = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => () => clearTimeout(soon.current), []);
  const things: readonly Lying[] = (page?.things ?? []).map((t, i) => ({ id: `${i}`, pieces: piecesOf(t.card, t.salvage), hands: t.hands, lifted: t.lifted && !(sets && racksIn(t.salvage) > 0), gone: sets && t.lifted && racksIn(t.salvage) > 0, open: t.lifted || t.open, at: { x: mid(i), y: room.mid }, wide: t.hands > 2 ? Math.min(1.24 * wideAt(i), breadth(i)) : wideAt(i), high: room.high }));
  useEffect(() => { if (page !== null) field.current?.tells({ things, hands: page.hands, box: laid, stand: scene.inside }); }, [shown, page, sets]);
  const pointed = over ?? el?.closest<HTMLElement>('.lk-find')?.dataset['i'] ?? null; useEffect(() => field.current?.points(pointed), [pointed]);
  if (page === null || obs === null) return null; const rest = barOf(shown), any = page.things.some((t) => t.lifted), says = [page.overboard > 0 ? GRAVES.overboard(page.overboard) : null, page.behind > 0 ? GRAVES.behind(page.behind) : null].filter((x) => x !== null);
  /** A part she has in a hand already counts as in its cubicle. */ const left = obs.racks.free - page.things.filter((t) => t.lifted && t.card !== null).length;
  const goes = (e: MouseEvent): void => {
    const more = page.things.reduce((n, t) => n + (t.lifted ? racksIn(t.salvage) : 0), 0); if (more === 0 || sets || shell.busy || calm() || pace() === 0) return;
    e.preventDefault(); e.stopPropagation(); setSets(true); void her()?.tell({ hold: obs.racks.all + more }); soon.current = setTimeout(() => send({ kind: 'act', key: 'done' as ActionKey }), OPENS * pace());
  };
  return (
    <Page {...props} at="graveyard" made="field" bare rest={rest} stand={scene.stand} preview={false} foot={<span style={{ display: 'contents' }} onClickCapture={goes}><Go k="done" quiet={!any}>{any ? GRAVES.on : GRAVES.nothing}</Go></span>}>
      <header className="lk-field-head"><h1 {...(phone ? { className: 'lk-unseen' } : {})}>{GRAVES.title}</h1>{says.length > 0 ? says.map((x) => <em key={x} className="hf-bad">{x}</em>) : left > 0 && page.things.some((t) => t.card !== null) && <Exchange obs={{ ...obs, racks: { ...obs.racks, free: left } }} room={{ open: true, why: null, overboard: false }} />}</header>
      <article className="lk-field" style={{ left: scene.x, top: scene.y - rest, width: laid.size.w, height: laid.size.h, scale: `${k}`, '--k': k } as CSSProperties}>
        {page.things.map((t, i) => {
          const face = t.card === null ? null : faceOf(t.card), name = face === null ? nameOf(t.salvage!) : face.name, each = breadth(i), wide = wideAt(i), o = OVER[phone ? 'phone' : 'desk'], frame = FRAME[phone ? 'phone' : 'desk'], size = face === null ? undefined : lettersIn(face, each - o.grip - frame.w, room.words - o.title - o.hands - frame.h, o.least, o.most, true, 1.27) || o.least;
          return (
            <div key={i} className="lk-find" data-i={i} data-lifted={t.lifted} style={{ left: mid(i) - each / 2, width: each, height: room.words, ...(size === undefined ? {} : { '--says': `${size}px` }) } as CSSProperties}
              onPointerEnter={(e) => { if (e.pointerType !== 'touch') setOver(`${i}`); }} onPointerLeave={() => setOver(null)}>
              <Choice k={t.key} className="lk-answer" control={`thing-${i}`} can={t.lifted ? { open: true, why: null } : t} {...(t.card === null ? { lit: undefined, will: {} } : { maybe: { is: 'card' as const, card: t.card }, will: joins(obs.racks.free <= 0), card: t.card, send })}>
                <i className="lk-zone" style={{ left: (each - wide) / 2, bottom: room.words - room.mid - room.high / 2, width: wide, height: room.high }} />
                <Hands n={t.hands} size={phone ? 14 : 24} />
                <b><Named {...PICKS[t.lifted ? 'back' : 'take'](name)}><Signed>{name}</Signed></Named></b>
                {face === null ? <span className="lk-gives">{t.words}</span> : <span className="lk-brings"><Grip face={face} size={phone ? 17 : 32} /><span><Does face={face} /></span></span>}
              </Choice>
              {!t.lifted && !t.open && <i className="lk-zone" data-solid="" style={{ left: (each - wide) / 2 + 8, top: room.mid - room.high / 2, width: wide, height: room.high }} />}
            </div>
          );
        })}
      </article>
      <div ref={host} className="lk-crew lk-calling" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / shown.scale}) translate(${-shown.offset.x}px, ${-shown.offset.y}px)` }} />
    </Page>
  );
}
