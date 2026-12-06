export const meta = {
  name: 'yard-art-pulp',
  description: 'YARD: produce the game art in style B with the pulp palette (the owner: less orange, an authentic pulp cover, rain only where it rains): briefs and catalog recoloured, model sheets, a pilot, the full batch on the owner\'s ChatGPT login, a look at every image, regeneration, and finals with contact sheets',
  phases: [
    { title: 'Direct', detail: 'briefs get ground colours; the catalog takes the pulp blocks and the recast; 16 sheets', model: 'opus' },
    { title: 'Pilot', detail: 'about 30 images of every kind, prompts fixed until they match', model: 'opus' },
    { title: 'Generate', detail: 'the whole catalog, three sessions at a time', model: 'opus' },
    { title: 'Look', detail: 'every image checked by eye against a checklist', model: 'opus' },
    { title: 'Redo', detail: 'rejected images regenerated with amended prompts', model: 'opus' },
    { title: 'Finish', detail: 'finals and contact sheets', model: 'opus' },
  ],
}
