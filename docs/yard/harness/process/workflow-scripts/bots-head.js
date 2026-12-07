export const meta = {
  name: 'yard-bots-blind-spots',
  description: 'YARD: fix the simulated players blind spots the Act 1 diagnosis found (Habits never played, stalling on steps whose fill brings enemies, a card scorer that skips a fifth of the pool), commit the fight-by-fight measuring tool, add the Reeling knob, recalibrate the newcomer on the fixed simulator, then an independent check and a new baseline',
  phases: [
    { title: 'Tools', detail: 'the fight-by-fight tool, the Reeling knob, the incoming lint', model: 'opus' },
    { title: 'Bots', detail: 'the fight evaluation, then the run scorer and its refit command', model: 'opus' },
    { title: 'Calibrate', detail: 'the newcomer and the skill presets against the model players', model: 'opus' },
    { title: 'Check', detail: 'an independent check, the merge and the baseline', model: 'opus' },
  ],
}
