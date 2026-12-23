/** What is done, without what it costs, when it comes, and the words in brackets that only explain. */
const done = (text) => text.replace(/\([^)]*\)/g, '').replace(/^([^\n.,]* — )?(When|Whenever|At)\b[^,\n]*,/gm, '').replace(/^[^\n:."]*: /gm, '');

/** What it does where it is aimed, read from its words. */
export function doesOf(item, card) {
  const text = done(item.text || card?.text || '');
  if (/\bdamage\b|\bfights?\b/i.test(text)) return 'burn';
  if (/counter target/i.test(text)) return 'stop';
  if (/exile.*return (it|that card|those cards|them)/is.test(text)) return 'back';
  if (/destroy|exile|[-−][\dX]+\/[-−][\dX]+|sacrifices/i.test(text)) return 'kill';
  if (/owner(s'|'s) (hand|library)/i.test(text)) return 'back';
  if (/\+\d+\/\+\d+|gets? \+|earthbend|double the power|counters? on target|scavenge|(double|first) strike|indestructible/i.test(text)) return 'grow';
  return /\btap\b|can't (attack|block|be blocked)|gain control/i.test(text) ? 'hold' : null;
}
