// scratch: the school scatters.
export default ({ light, heavy, grow }) => ({
  hunter: { name: "Trevally", health: 72,
    own: { word: "scatter", every: 2, at: 34, says: "When it charges, all of yours scatter, and join again as they began." },
    turns: [[grow(1)], [light(3), light(2)], [heavy(7, "through")], [light(4), light(3), light(2)], [heavy(9, "through"), light(2)], [light(5), light(3), light(3)], [heavy(11, "through"), light(3)]],
    frenzy: [[heavy(10, "through"), light(4), light(3)]],
    turned: { turns: [[heavy(8), light(3), light(2)]], frenzy: true } },
});
