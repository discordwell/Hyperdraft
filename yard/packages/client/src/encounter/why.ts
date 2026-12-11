// Why a card cannot be played, as a player's screen says it. The core gives the reason with the rule it follows,
// " (rule 71)", for a game whose words name their rules (`Words.ruleNumbers`): the text game reads it that way. A screen
// names no rule's number (WORDS rule 7). Regression (the Her Mark 4b look, finding 2): Act 2's first case, Section Four,
// has no enemies, and every attack in a fresh hand said "it targets an enemy and none is on the board (rule 71)".

/** The core's reason without the rule it cites at its end. */
export function plainWhy(why: string): string {
  return why.replace(/ \(rules? [^()]*\)$/, "");
}
