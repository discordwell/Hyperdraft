export const meta = {
  name: 'yard-review-fixes',
  description: 'YARD: the open findings of the 4a code review on the simulator, the bots and rule 129, each reproduced with a failing test before it is fixed, in its own worktree, then an independent check and a re-measure of what the fixes move',
  phases: [
    { title: 'Triage', detail: 'which findings still reproduce at head', model: 'opus' },
    { title: 'Fix', detail: 'measurement, then bots, then rule 129', model: 'opus' },
    { title: 'Check', detail: 'an independent reviewer and a re-measure', model: 'opus' },
  ],
}
