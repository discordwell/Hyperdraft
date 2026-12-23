// Rubble: blocks of ice and rock that stand on the field when a fight begins. A shot and a torpedo end at it, a small foe goes round it, a great ship goes through and breaks it.
// Four to twelve cells for a fight, and each block has a reason: something to hide behind, or something that shuts one of her three ways. Places are [ahead of her, to her starboard]; the seed turns the whole field about, whoever stands in it too.
/** A block of two by two, its near corner at t, o. */
export const rock = (t, o) => [[t, o], [t + 1, o], [t, o + 1], [t + 1, o + 1]]
/** A row along her way: what comes from that side ends at it. */
export const wall = (o, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, o])
/** A row across her way. */
export const bar = (t, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [t, from + i])
