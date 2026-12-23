// Gloves, an oceanic whitetip with a pack of silkies.
export default ({ light, heavy, grow }) => ({
  hunter: { name: "Gloves", health: 80,
    own: { word: "blood", at: 30, says: "Each turn his pack bites whoever bled more, you or him." },
    turns: [[grow(1)], [light(3), light(2)], [heavy(7, "through"), light(2)], [heavy(8, "through"), light(3), light(2)], [heavy(9, "through"), light(4), light(2)], [heavy(10, "through"), light(4), light(2)], [heavy(11, "through"), light(5)]],
    frenzy: [[heavy(11, "through"), light(5), light(3)]],
    turned: { turns: [[heavy(8), light(4), light(3)]], frenzy: true } },
  kin: { 2: "kin-silky", 3: "kin-silky", 4: "kin-silky", 5: "kin-silky", 6: "kin-silky" },
});
