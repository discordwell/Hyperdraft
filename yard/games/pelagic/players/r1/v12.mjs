export default ({ light, heavy, grow }) => ({
  hunter: { name: "Gloves", health: 76,
    own: { word: "blood", at: 38, says: "His pack bites whoever bled this turn, even him." },
    turns: [[grow(1)], [light(3), light(1)], [heavy(6)], [light(4), light(3)], [heavy(8, "through"), light(3)], [light(5), light(4), light(2)], [heavy(10, "through"), light(4)]],
    frenzy: [[heavy(10, "through"), light(5), light(2)]],
    turned: { turns: [[heavy(8, "through"), light(4), light(2)]], frenzy: true } },
  kin: { 2: "kin-silky", 3: "kin-silky", 4: "kin-silky", 5: "kin-silky" }, silky: [[2, 2], [2, 3], [3, 3]],
});
