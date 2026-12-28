// What the few words of a card or a keepsake leave out, and a player would have to find out by trying: it stands in the box
// that opens on it, under its own words. By the address of its page. Each comes from a careful reader's first run who took
// the words for more or for something else (playtests/readings/pelagic-words.md, 2026-12-25). The wiki answers the same as
// questions (wiki/questions.ts). Who changes such a card reads its line here again.

const MORE: Readonly<Record<string, string>> = {
  "c:vampire_squid": "What the colours do happens twice, but it is one ink: what waits for you to ink happens once. Two of these do no more than one.",
  "c:pelican_eel": "Two of these do no more than one.",
  "c:shape_in_the_ink": "An ink that happens twice makes one copy all the same.",
  "c:trade_teeth": "A Dazzle on that strike halves what it was before the trade. The smaller number lands.",
  "c:king_tide": "All of them skip it: one that you lay in that turn too, and your mana stones. If you lay two of these in one turn, two turns are skipped.",
  "r:squid_pen": "It goes by what a follower costs at that moment, so one made cheaper can join too.",
  "r:jawbone": "It goes to the biggest that eats, so never to a ghost. What a card makes a follower gulp at once stays as the card says.",
  "r:driftwood": "Once for each source, even where the ink happens twice.",
};

export const moreOf = (page: string): string => MORE[page] ?? "";
/** The words of a thing, and under them what they leave out. */
export const withMore = (page: string, text: string): string => (MORE[page] === undefined ? text : `${text}\n${MORE[page]}`);
