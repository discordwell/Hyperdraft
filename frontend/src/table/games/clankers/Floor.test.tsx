import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { MachineAt, RobotAt } from './Floor';
import { coreAt, hallFor, placesOf, type Hall, type Spot } from './layout';
import type { Clankers } from './types';

const HALL = { phone: false, s: 1, w: 1728, h: 934, mid: 864, k: 1, wall: 300, bench: 700, girder: 60 } as Hall;
const SPOT: Spot = { x: 400, y: 600, h: 200, wide: 200, r: 22, spread: 2 };
const robot = (more: object) => ({ name: 'Tinkerling', called: 'Tinkerling', kind: 'chassis', side: 'you', text: '', art: '/x/it.png', cost: 1, power: 1, body: 1, parts: [], mounts: 1, free_mounts: 1, ready: true, sent: false, ...more });

/** 2026-12-24 (the critic): while they attacked nothing told who of one's own could be put in the way. A Bastion Frame can although it is exhausted, and so grey. */
it('while they attack, a shield stands on each of yours that can stand in the way, and says how', () => {
  const block = (source: string, why_not: string | null) => ({ kind: 'block', source, targets: ['theirs'], why_not });
  const board = { phase: 'blocks', active: 'foe', cards: { tired: robot({ ready: false }), held: robot({}), theirs: robot({ side: 'foe', sent: true }) }, you: { compute: 0 } } as unknown as Clankers;
  const shields = (more: object = {}) => {
    const play = {
      board, preview: null, hold: null, aim: null, pointer: { current: {} }, asked: { spots: new Map() }, gathered: new Set(), card: () => undefined, bind: () => () => {}, el: () => null, standing: () => 'use', open: () => false,
      table: { yours: true, over: null, lookingBack: false, beats: [], coming: null, moves: [block('tired', null), block('held', 'It is held')] }, ...more,
    } as unknown as Play;
    const seen = { body: new Map(), power: new Map(), lost: new Set<string>(), shop: {}, attack: null } as never;
    const page = render(<Here.Provider value={play}>{(['tired', 'held', 'theirs'] as const).map((id) => <RobotAt key={id} id={id} board={board} spot={SPOT} hall={HALL} seen={seen} who={id === 'theirs' ? 'foe' : 'you'} struck={null} />)}</Here.Provider>);
    const all = [...page.container.querySelectorAll<HTMLElement>('.clk-robot')].map((e) => e.querySelector<HTMLElement>('.clk-ward')?.dataset.say);
    page.unmount();
    return all;
  };
  expect(shields()).toEqual([expect.stringMatching(/^It can stand in the way\./), undefined, undefined]);
  expect(shields({ hold: { source: 'tired', picked: [] } })).toEqual([undefined, undefined, undefined]); // it is in hand, and whom it may meet is lit
});

/** Robots of one kind on one side, one to four of them and each with three parts, and three machines behind them, as large as the window makes them. */
function* halls() {
  const art = (name: string) => `/x/${name}.png`;
  for (const [wide, high] of [[1728, 894], [1280, 680], [390, 800]]) for (const body of ['tungsten_walker', 'heavy_assembly', 'foundryman', 'loop_engine']) for (let n = 1; n <= 4; n++) for (const who of ['you', 'foe'] as const) {
    const hall = hallFor(wide, high), cards: Record<string, object> = {}, ids = Array.from({ length: n }, (_, i) => `r${i}`), machines = ['m0', 'm1', 'm2'];
    for (const id of ids) {
      const parts = ['scout_drone', 'tickle_saw', 'scout_drone'].map((part, i) => { cards[`${id}p${i}`] = { name: 'Scout Drone', kind: 'gadget', side: who, text: '', art: art(part), cost: 1, power: 1, body: 1 }; return `${id}p${i}`; });
      cards[id] = robot({ side: who, art: art(body), parts, free_mounts: 0, mounts: 3 });
    }
    for (const id of machines) cards[id] = { name: 'Containment Baffle', kind: 'machine', side: who, text: '', art: art('containment_baffle'), cost: 2 };
    const board = { phase: 'building', active: who, cards, yard: ['y'], attack: null, you: { compute: 0, robots: who === 'you' ? ids : [] }, foe: { robots: who === 'foe' ? ids : [] } } as unknown as Clankers, spots = placesOf(hall, board, (side) => board[side].robots);
    const play = { board, preview: null, hold: null, aim: null, pointer: { current: {} }, asked: { spots: new Map() }, gathered: new Set(), card: () => undefined, bind: () => () => {}, el: () => null, standing: () => 'use', open: () => false, table: { yours: true, over: null, lookingBack: false, beats: [], coming: null, moves: [] } } as unknown as Play;
    const seen = { body: new Map(), power: new Map(), lost: new Set<string>(), shop: {}, attack: null } as never;
    const page = render(<Here.Provider value={play}>
      {ids.map((id) => <RobotAt key={id} id={id} board={board} spot={spots.get(id)!} hall={hall} seen={seen} who={who} struck={null} />)}
      {machines.map((id, i) => <MachineAt key={id} id={id} i={i} board={board} hall={hall} who={who} />)}
    </Here.Provider>);
    const tags = [...page.container.querySelectorAll<HTMLElement>('.clk-robot')].flatMap((one) => [...one.querySelectorAll<HTMLElement>('.clk-tags > .clk-duo')].map((tag) => ({ size: px(tag, 'fontSize'), x: px(one, 'left') + px(tag, 'left'), y: px(one, 'top') + px(tag, 'top') })));
    yield { hall, who, tags, page, says: `${wide} ${who} ${body} ${n}:` };
    page.unmount();
  }
}
const px = (el: HTMLElement, of: 'left' | 'top' | 'width' | 'fontSize') => parseFloat(el.style[of]);

/** 2026-12-24 (critic-14e): of a drone on the robot nearest the workshop the body lay under the workshop's own number. */
it('what the parts of a robot are worth never lies under the number of a workshop', () => {
  const wrong: string[] = [];
  let beside = 0;
  for (const { hall, who, tags, says } of halls()) for (const { x, y, size } of tags) {
    const core = coreAt(hall, who), r = hall.phone ? 19 : 43;
    if (Math.abs(y - core.y * hall.s) >= r * hall.s + size) continue;
    beside++;
    if (Math.abs(x - core.x * hall.s) < r * hall.s + 2.4 * size) wrong.push(`${says} ${x.toFixed()} ${y.toFixed()}`);
  }
  expect(beside).toBeGreaterThan(10);
  expect(wrong).toEqual([]);
});

/** 2026-12-25 (critic-14j): the 5 of a baffle lay under a drone's sign, and the +1 of a line under a Tinkerling, with bare floor before both. */
it('the sign of a machine stands clear of what the parts of the robots before it are worth', () => {
  const wrong: string[] = [];
  let signs = 0;
  for (const { hall, tags, page, says } of halls()) for (const machine of page.container.querySelectorAll<HTMLElement>('.clk-machine')) {
    const marks = machine.querySelector<HTMLElement>('.clk-marks')!, em = px(marks, 'fontSize'), at = { x: px(machine, 'left') + px(marks, 'left') + px(machine, 'width') / 2, y: px(machine, 'top') + px(marks, 'top') };
    signs++;
    expect(at.y).toBeGreaterThan((hall.girder + (hall.phone ? 60 : 90)) * hall.s); // below what hangs on the wall
    for (const { x, y, size } of tags) if (Math.abs(y - at.y) < 1.15 * (em + size) && Math.abs(x - at.x) < 1.9 * em + 2.4 * size) wrong.push(`${says} ${machine.dataset.thing} ${x.toFixed()} ${y.toFixed()}`);
  }
  expect(signs).toBe(288);
  expect(wrong).toEqual([]);
});
