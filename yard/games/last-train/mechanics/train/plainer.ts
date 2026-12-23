// DESIGN (unit read, 2026-12-23), not for the line as it is: the cards' words without "lay" and "pass", written over what
// the rows say so that the whole pool can be seen. The builder writes them in the rows (`says`) and this file goes.
const PLAINER: readonly (readonly [RegExp, string])[] = [
  // One word for putting a card on a carriage: couple.
  [/for each card you've laid this turn/g, "for each card you've coupled this turn"],
  [/Laying a card costs nothing for the rest of this turn\./g, "Coupling costs nothing for the rest of this turn."],
  [/cards you lay this turn cost nothing/g, "cards you couple this turn cost nothing"],
  [/cards? you lay each turn/g, "$&"],
  [/The first card you lay each turn costs nothing/g, "The first card you couple each turn costs nothing"],
  [/The first two cards you lay each turn cost nothing/g, "The first two cards you couple each turn cost nothing"],
  [/Cards you lay activate (three|four|five) times as they couple\./g, "Cards you couple activate $1 times, not once."],
  // No name for the train's going over: what is ahead has been, what is last was last.
  [/what your train generated in the last pass/g, "what your train last generated"],
  [/if the carriage ahead generated Heat this pass/g, "if the carriage ahead generated Heat"],
  [/for each carriage that generated Heat this pass/g, "for each carriage up to here that generated Heat"],
  [/for every other carriage that generated Heat this pass/g, "for each carriage ahead that generated Heat"],
  [/for each Heat your train generated this pass/g, "for each Heat the carriages ahead generated"],
  [/Every carriage that generated Heat in the last pass activates/g, "Every carriage that generates Heat activates"],
  [/for each carriage that did damage in the last pass/g, "for each carriage that deals damage"],
  [/for each carriage that gained you Block this pass/g, "for each carriage up to here that gained you Block"],
  [/Your train makes no pass as your next turn starts\./g, "Your train doesn't activate as your next turn starts."],
  [/The carriage behind sits out this pass\./g, "The carriage behind doesn't activate."],
  [/It sits out the next pass\./g, "It activates every other time."],
  [/Your Highballs make one more pass\./g, "Your Highballs activate your train once more."],
  [/Your Highballs make (\w+) more passes\./g, "Your Highballs activate your train $1 times more."],
  [/activate (\w+) times each pass, not twice/g, "activate $1 times, not twice"],
];
export const plainer = (t: string): string => PLAINER.reduce((s, [find, put]) => s.replace(find, put), t);
