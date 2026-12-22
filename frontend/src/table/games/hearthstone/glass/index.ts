/** The panes of the cards, by the name of the card's painting. This module is big: `import('./glass')` it. */
import type { Cartoon } from './draw';

const panes = import.meta.glob<() => Cartoon>('./panes/*.ts', { eager: true, import: 'default' });
/** The name of a painting in the address the server gives for it. */
const NAME = /([^/]+?)(?:\.\w+)?(?:\?.*)?$/;

/** The drawing for a painting (its address or its name), or none if it has not been drawn yet. */
export const pane = (art: string): Cartoon | null => panes[`./panes/${NAME.exec(art)?.[1]}.ts`]?.() ?? null;
export { glaze, type Glass, type Glazing } from './glaze';
export type { Cartoon } from './draw';
