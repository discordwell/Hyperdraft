// Prints the --a flags that restore every summon as it was at HEAD 2562539f: Big Sal's Goon, the Professor's
// Pickpockets and his class's last wave, the summoning Nightbird and Night Court's one later wave. Spaces escaped.
const esc = (o) => JSON.stringify(o).replace(/ /g, "\\u0020").replace(/'/g, "\\u0027");
const nb = {"actions":[{"id":"whistle","name":"Whistle","effect":[{"op":"summon","enemy":"mack","count":1,"upTo":1,"cast":{"cast":"fixed","name":"Leon Hatch"}}]},{"id":"distract","name":"Distract","effect":[{"op":"applyStatus","status":"exposed","stacks":2,"target":{"sel":"player"}}]},{"id":"whistle_again","name":"Whistles Again","effect":[{"op":"summon","enemy":"mack","count":1,"upTo":1}]},{"id":"leave","name":"Leave","effect":[{"op":"flee","target":{"sel":"self"}}]}],"opener":["whistle","distract","whistle_again"],"then":{"kind":"cycle","order":["leave"]},"swaps":[]};
const w = [{"enemies":[{"enemy":"mugger","cast":{"cast":"fixed","name":"the lawyer's man"},"ownStep":null},{"enemy":"pickpocket","cast":null,"ownStep":null}],"turn":[4,5]}];
const parts = [
  `--content enemies.big_sal.pattern.actions.1.effect.0.enemy="goon"`,
  `--content enemies.professor.pattern.actions.2.effect.0.enemy="pickpocket"`,
  `--content cases.the_school_on_cable_street.waves.1.enemies.0.enemy="pickpocket"`,
  `--content cases.the_school_on_cable_street.waves.1.enemies.1.enemy="pickpocket"`,
  `--content enemies.nightbird.pattern=${esc(nb)}`,
  `--content cases.night_court.waves=${esc(w)}`,
];
process.stdout.write(parts.join(" "));
