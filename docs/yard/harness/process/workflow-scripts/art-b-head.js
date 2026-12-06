export const meta = {
  name: 'yard-art-b-cleared',
  description: 'YARD: produce the game art in style B cleared out (the owner: B\'s vibrancy, less busy) from the asset catalog: briefs and model sheets, a pilot, the full batch on the owner\'s ChatGPT login, a look at every image, regeneration, and finals with contact sheets',
  phases: [
    { title: 'Direct', detail: 'a picture brief per card and relic; character sheets generated and approved', model: 'opus' },
    { title: 'Pilot', detail: 'a few images of every kind, prompts fixed until they match the style', model: 'opus' },
    { title: 'Generate', detail: 'the whole catalog, three sessions at a time', model: 'opus' },
    { title: 'Look', detail: 'every image checked by eye against a checklist', model: 'opus' },
    { title: 'Redo', detail: 'rejected images regenerated with amended prompts', model: 'opus' },
    { title: 'Finish', detail: 'sprites normalised, finals and contact sheets', model: 'opus' },
  ],
}
