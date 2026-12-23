// What Hard does to a run, for the page where one begins, read off the numbers the game plays by: what he meets in every
// case in the line under HARD, the rest in its tooltip. The wiki's page on Hard has all of it.

import type { Content } from "@yard/core";

const turns = (n: number): string => (n === 1 ? "a turn" : `${n} turns`);

export function hardDoes(content: Content): { readonly line: string; readonly rest: string } {
  const { healAfterCase: heal, hard } = content.economy, junk = content.cards[content.hardJunk];
  const swings = Math.min(...Object.values(content.cases).filter((c) => c.lastBlows === true).map((c) => c.act));
  const days = hard.leadLifespan === 1 ? "a day" : `${hard.leadLifespan} days`, more = (hard.eliteBossHp - 10_000) / 100;
  return {
    line: [
      heal.hard < heal.regular ? `You heal ${heal.hard} after a case, not ${heal.regular}.` : null,
      hard.waveEarlier > 0 ? `Enemies come in ${turns(hard.waveEarlier)} sooner.` : null,
      junk === undefined ? null : `A ${junk.name} in your deck.`,
    ].filter((x) => x !== null).join(" "),
    rest: [
      hard.leadLifespan > 0 ? `Leads go cold ${days} sooner, and you have to follow the first one ringed in red.` : "You have to follow the first lead ringed in red.",
      more > 0 ? `Elites and bosses have ${more}% more HP.` : null,
      swings < Infinity ? `From Act ${swings} on, closing a case doesn't stop a swing that's already coming.` : null,
    ].filter((x) => x !== null).join(" "),
  };
}
