/**
 * The wiki's frame, the same in every game of the house: yardkit's, in `yard/`. This file and `room.ts` are the only places
 * that reach there, and what they take is what `Dockerfile` and `.dockerignore` let into the client's build (`frame.test.ts`
 * holds the three together). The card games bring their cards, pictures, signs and colours (`draw.tsx`, `dress.css`).
 */
export { WikiRoot, type Nav } from '../../../yard/packages/shell/src/wiki/frame/Root';
export type { Draw } from '../../../yard/packages/shell/src/wiki/frame/draw';
export { reading, type LitPage } from '../../../yard/packages/shell/src/wiki/frame/state';
export type { LitThing } from '../../../yard/packages/shell/src/wiki/lit-thing';
export { addressOf, madeOf, type Wiki } from '../../../yard/packages/shell/src/wiki/frame/made';
