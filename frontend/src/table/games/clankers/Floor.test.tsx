import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { RobotAt } from './Floor';
import type { Hall, Spot } from './layout';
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
