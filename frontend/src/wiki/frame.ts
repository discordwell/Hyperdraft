/**
 * The wiki's frame, the same in every game of the house. It is yardkit's: `kit/` is a copy that nobody edits (`kit-wiki.mjs`),
 * and only this file, `room.ts` and `entries.ts` reach in there. The card games bring their cards, pictures, signs and
 * colours (`draw.tsx`, `dress.css`).
 */
export { WikiRoot, type Nav } from '@kit/shell/src/wiki/frame/Root';
export type { Draw } from '@kit/shell/src/wiki/frame/draw';
export { namesAt } from '@kit/shell/src/wiki/frame/Table';
export { reading, type LitPage } from '@kit/shell/src/wiki/frame/state';
export type { LitThing, Part, Reason } from '@kit/shell/src/wiki/lit-thing';
export type { Ask } from '@kit/wiki/src/entries';
export { addressOf, madeOf, type Wiki } from '@kit/shell/src/wiki/frame/made';
