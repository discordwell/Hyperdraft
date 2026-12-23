// scratch: it turns on whoever struck it hardest.
export default ({ light, heavy, grow }) => ({
  hunter: { name: "Barracuda", health: 72,
    own: { word: "hardest", at: 34, says: "Its heavy bite goes to whoever struck it hardest." },
    turns: [[grow(1)], [heavy(4), light(2)], [heavy(7), light(2)], [heavy(8), light(3), light(2)], [heavy(9), light(4), light(2)], [heavy(10), light(4), light(3)], [heavy(11), light(5), light(3)]],
    frenzy: [[heavy(11), light(5), light(3)]],
    turned: { turns: [[heavy(8), light(5), light(4)]], frenzy: true } },
});
