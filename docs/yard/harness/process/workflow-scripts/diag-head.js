export const meta = {
  name: 'yard-act1-diagnosis',
  description: 'YARD Act 1 on the merged game: two independent diagnoses (by simulation and by reading the content against player logs), then an adversary that tries to refute each proposed change with a probe, and one ranked list for the maintainer',
  phases: [
    { title: 'Diagnose', detail: 'by measurement, and by content and player logs', model: 'opus' },
    { title: 'Refute', detail: 'each proposal probed on paired seeds', model: 'opus' },
  ],
}
