import type { Tone } from './Slab';

/** What the stones are made of, for their chips: the edge, the top and the front of yugioh.css. */
export const STONE: Record<Tone, readonly string[]> = {
  you: ['#f3ecdf', '#d6cbb8', '#b9ad9a'], foe: ['#b9636c', '#9c4b55', '#7d3640'], spell: ['#45b8b2', '#259c97', '#18716f'], trap: ['#a0539b', '#7d3479', '#58215a'],
};

/** And the floor itself, on either side of the water. */
export const FLOOR = { you: ['#efe3cb', '#cbb893', '#a48f6c', '#6f5f52'], foe: ['#b9d0be', '#86a896', '#5d8071', '#3f5b50'] } as const;
