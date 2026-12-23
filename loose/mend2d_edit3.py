exec(open('/tmp/mend2d_edit.py').read().split("D='frontend")[0])
D='frontend/src/table/games/depths/'
sub(D+'depths.css', [
(".dp-plate[data-is=power][data-spent] b { color: #cbb3a2; opacity: .75; }\n", """.dp-plate[data-tube=spent] b { color: #cbb3a2; opacity: .75; }
.dp-plate[data-tube=fires] { filter: drop-shadow(0 0 3px #ffe7a6) drop-shadow(0 0 7px rgb(255 214 120 / .9)); }
.dp-sand { position: absolute; right: -10%; top: -34%; height: 72%; width: auto; }
.dp-plate[data-foe] .dp-sand { right: auto; left: -10%; }
"""),
("\n.dp-face-price, .dp-face-worth,", "\n.dp-face-hull { position: absolute; left: 6%; top: 50%; width: 88%; translate: 0 -50%; }\n.dp-face-price, .dp-face-worth,"),
(".dp-controls .t-pause { width: 78px; height: 78px; font-size: 20px; }\n", """.dp-controls .t-pause { width: 78px; height: 78px; font-size: 20px; }
/* Over Undo, where neither the hand nor the hint lies. */
.dp-controls .t-reminder { right: calc(100% + 4px); bottom: 88px; max-width: 126px; padding: 0; background: none; font: 400 20px/1.05 var(--dp-face); text-transform: uppercase; letter-spacing: .03em; text-wrap: balance; color: #ffe9b4; text-shadow: 0 1px 5px #04141c, 0 0 14px #04141c; }
"""),
("  .dp-controls .t-undo span { font-size: 16px; }\n", "  .dp-controls .t-undo span { font-size: 16px; }\n  .dp-controls .t-reminder { right: calc(100% - 2px); bottom: 56px; max-width: 86px; font-size: 14px; }\n"),
])
