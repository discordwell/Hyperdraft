// Gloves: his own strikes lighter than v1, the pack 3/2.
export default ({ light, heavy, grow }) => ({
  hunter: { name: "Gloves", health: 80,
    own: { word: "blood", at: 30, says: "His pack bites whoever bled more this turn, you or him." },
    turns: [[grow(1)], [light(3), light(1)], [heavy(6, "through"), light(1)], [heavy(7, "through"), light(3)], [heavy(8, "through"), light(3), light(1)], [heavy(9, "through"), light(4), light(1)], [heavy(10, "through"), light(4), light(2)]],
    frenzy: [[heavy(10, "through"), light(5), light(2)]],
    turned: { turns: [[heavy(7), light(4), light(2)]], frenzy: true } },
  kin: { 2: "kin-silky", 3: "kin-silky", 4: "kin-silky", 5: "kin-silky" }, silky: [[3, 2], [2, 3], [3, 3]],
});
