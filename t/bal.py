import os
H=os.path.expanduser('$LEAD/')
pre=open(H+'reference/workflow-prefix.js').read()
meta="""export const meta = {
  name: 'balance',
  description: 'Each card game measured on the rented machines: a truly strong Hard, a fair Regular, every deck and card with a chance',
  phases: [{ title: 'Measure and mend', detail: 'one agent a game' }],
}
"""
body="""
const T = { type: 'string' }
const OUT = { type: 'object', properties: { landed: T, hard_against_regular: T, pairings: T, cards: T, first_match: T, what_a_player_notices: T, open: { type: 'array', items: T } }, required: ['landed', 'hard_against_regular', 'pairings', 'cards', 'first_match', 'what_a_player_notices', 'open'] }
const C = '$LEAD'
const done = await parallel(args.games.map((g) => () => unit(() => step(`balance:${g}`, `Read ${C}/briefs/BALANCE.md and do what it says for the card game "${g}". Your notes file is ${C}/reports/${g}-balance.notes.md: continue from it if it exists. ${args.about?.[g] ?? ''} What you return is read by the lead: facts and numbers with how many matches they rest on, short.`, { schema: OUT, phase: 'Measure and mend' }))))
return finish({ games: args.games.map((g, i) => ({ game: g, ...(done[i] ?? {}) })) })
"""
open(H+'wf/balance.js','w').write(meta+pre+body)
