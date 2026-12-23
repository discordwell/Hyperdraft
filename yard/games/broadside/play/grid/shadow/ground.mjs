// The ground of each act: what stands on the field when a fight begins. A shot and a torpedo end at rubble, a small foe goes round it, a great ship goes through and breaks it.
//   act 1, the outer ring: rubble that lies still.   act 2, in the ring's gap: rubble that moves a space at the end of every turn, all of it the same way (`drift`).
//   act 3, near the planet's moon: one dark mass, three by three, that nobody breaks or crosses (`mass`: its middle). It pulls: ../../../own.md.
// rubble: one to three rocks to a field, each with a reason: something to hide behind, or something that shuts one of her three ways. Large, unevenly set, and the middle open (the lead, 23 December: they must not read as paving or floes). Places are [ahead of her, to her starboard]; the seed turns the whole field about, whoever stands in it too.
/** One rock, two by two, its near corner at t, o. */
export const rock = (t, o) => [[t, o], [t + 1, o], [t, o + 1], [t + 1, o + 1]]
/** Which way the rubble of act 2 moves, as [ahead of her, to her starboard]. Rocks that move come from one side and cross: what covers her port side now covers her starboard side a few turns on. */
export const DRIFTS = { port: [0, -1], starboard: [0, 1], toward: [-1, 0], along: [1, 0] }
/** What of a fight or a match is ground, for `newFight`. */
export const groundOf = ({ rubble = [], drift = null, mass = null }) => ({ rubble, drift: drift && DRIFTS[drift], mass })
