// Room rules (docs/yard/four-dollars/fights.md, section 11, part 1): what one fight does its own way. One file a rule, in
// the folder of the act whose fight has it (act1/, act2/, act3/); each folder's index.ts lists its own.

/** A rule one fight has. `id` is the name its case gives it. */
export type RoomRule = { readonly id: string };
