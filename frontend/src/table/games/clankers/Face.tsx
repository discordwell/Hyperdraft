/** A card held up: the sheet that hangs in the shop, with the machine on it. A robot in play is told layer by layer. */
import { useMaybePlay } from '../../here';
import { usePlay } from '../../kit';
import type { FaceProps } from '../../module';
import { cutOf } from './art';
import { Does } from './does';
import { Cutout, Duo, Machine, Tags } from './Machine';
import { Sign } from './signs';
import { isPart, type Card, type Clankers, type Robot } from './types';

/** Fits a painting into a box of the sheet. */
function fit(card: Pick<Card, 'art'>, w: number, h: number): { w: number; h: number } {
  const cut = cutOf(card);
  if (!cut) return { w, h };
  const k = Math.min(w / cut.w, h / cut.h);
  return { w: cut.w * k, h: cut.h * k };
}

export function Face({ id, card, size }: FaceProps<Card>) {
  const coming = useMaybePlay()?.table.coming; // none on the road: there is no match
  if (!card) return <div className="clk-sheet" data-size={size}><div className="clk-sheet-in clk-sheet-back"><span>?</span></div></div>;
  return size === 'large' && card.parts?.length ? <Layers id={id} robot={card as Robot} /> : <Sheet card={card} size={size} paid={coming?.source === id ? card.paid : undefined} />;
}

/** `paid`: what it has just been played for, where that is not what it prints. */
export function Sheet({ card, size, paid }: { card: Card; size: string; paid?: number }) {
  const cut = cutOf(card);
  const box = fit(card, isPart(card) ? 82 : 86, card.kind === 'core' ? 96 : 84);
  return (
    <div className="clk-sheet" data-size={size} data-kind={card.kind}>
      <div className="clk-sheet-in">
        {cut ? (
          <span className="clk-stands" style={{ width: `${box.w}cqw`, height: `${box.h}cqw`, marginLeft: `${-box.w / 2}cqw` }}>
            <Cutout card={card} shade className="clk-cast" /><Cutout card={card} />
          </span>
        ) : <span className="clk-pic"><Cutout card={card} /></span>}
        {card.kind !== 'core' && <Sign kind="dial" n={paid === undefined ? card.cost ?? card.printed_cost : card.printed_cost} next={paid} className="clk-price" />}
        <span className="clk-duo"><Duo card={card} /></span>
        <b className="clk-name">{card.name}</b>
      </div>
    </div>
  );
}

function partsOf(robot: Robot, board: Clankers, find: (id: string) => unknown) {
  return robot.parts.flatMap((id) => {
    const card = board.cards[id] ?? (find(id) as Card | undefined);
    return card ? [{ id, card }] : [];
  });
}

/** What a hit takes off a robot, first things first. */
export function Rows({ robot }: { robot: Robot }) {
  const { board, card: find } = usePlay<Clankers>();
  const rows = [...partsOf(robot, board, find).reverse().map(({ id, card }) => ({ id, does: <Does card={card} ready={robot.ready} />, name: card.name, power: card.power, body: card.body, full: card.full_body })),
    { id: 'chassis', does: <Does card={robot} />, name: robot.name, power: robot.chassis_power, body: robot.chassis_body, full: robot.chassis_full_body }];
  return (
    <ol className="clk-layers">
      {rows.map((r, i) => (
        <li key={r.id} data-first={i === 0 ? '' : undefined}>
          <span>{r.does}{r.name}</span>
          <Sign kind="blade" n={r.power ?? 0} />
          <Sign kind="nut" n={r.body ?? 0} first={i === 0 && rows.length > 1} />
          <small>{r.full !== undefined && r.full !== r.body ? `of ${r.full}` : ''}</small>
        </li>
      ))}
    </ol>
  );
}

/** A robot with parts, as it stands; what it is made of is told under it. */
function Layers({ robot }: { id: string; robot: Robot }) {
  const { board, card: find } = usePlay<Clankers>();
  const parts = partsOf(robot, board, find), { w, h } = fit(robot, 70, parts.length > 3 ? 48 : 58), way = robot.side === 'you' ? -1 : 1;
  return (
    <div className="clk-sheet" data-size="large" data-kind="robot">
      <div className="clk-sheet-in">
        <span className="clk-stands" style={{ width: `${w}cqw`, height: `${h}cqw`, marginLeft: `${-w / 2}cqw`, bottom: 'auto', top: `${(parts.length > 3 ? 64 : 76) - h}cqw` }}>
          <Machine robot={robot} parts={parts} w={w} h={h} way={way} unit="cqw" />
          <Tags robot={robot} parts={parts} w={w} h={h} way={way} unit="cqw" tag={3.6} />
        </span>
        <Rows robot={robot} />
      </div>
    </div>
  );
}
