export default ({ light, heavy, grow }) => ({
  hunter: { name: "Gloves", health: 70,
    own: { word: "blood", at: 35, says: "His pack bites whoever bled this turn, even him." },
    turns: [[grow(1)], [light(3), light(1)], [heavy(6)], [light(4), light(2)], [heavy(7, "through"), light(3)], [light(4), light(3), light(2)], [heavy(9, "through"), light(3)]],
    frenzy: [[heavy(9, "through"), light(4), light(2)]],
    turned: { turns: [[heavy(7, "through"), light(3), light(2)]], frenzy: true } },
  kin: { 2: "kin-silky", 3: "kin-silky", 5: "kin-silky" }, silky: [[2, 2], [2, 3], [3, 3]],
});
