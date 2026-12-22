exec(open("/tmp/mcl/edit.py").read().split("W = ")[0])
D = "frontend/src/table/games/minecraft/"
sub(D + "World.tsx", ("""      else if (/^place:torch/.test(spot)) corners(places.torch(n), 0.34 * grown, 0.34 * grown, RED, a);
""", ""))
sub(D + "minecraft.css",
 (".mc-torch:not([data-can=spot], [data-refuses]) .mc-plate { display: none; }",
  ".mc-torch:not([data-can=spot], [data-refuses]) .mc-plate { display: none; }\n"
  "/* its corners stand round it, not on the ground: rocks and folk would hide them there */\n"
  ".mc-torch:is([data-can=spot], [data-refuses])::before { --c: linear-gradient(#ff3d47, #ff3d47) no-repeat; --long: 18px; --thick: 5px; content: ''; position: absolute; inset: -9px -14px -4px; filter: drop-shadow(0 0 5px #ff3d47); pointer-events: none;\n"
  "  background: var(--c) 0 0 / var(--long) var(--thick), var(--c) 0 0 / var(--thick) var(--long), var(--c) 100% 0 / var(--long) var(--thick), var(--c) 100% 0 / var(--thick) var(--long),\n"
  "    var(--c) 0 100% / var(--long) var(--thick), var(--c) 0 100% / var(--thick) var(--long), var(--c) 100% 100% / var(--long) var(--thick), var(--c) 100% 100% / var(--thick) var(--long); }\n"
  ".mc-torch[data-aimed]::before { inset: -15px -20px -10px; }"),
 (".mc:not([data-phone]) .t-reminder { bottom: calc(100% + 58px); } /* over Undo */",
  ".mc:not([data-phone]) .t-reminder { bottom: calc(100% + 56px); max-width: none; padding: 2px 9px; white-space: nowrap; } /* one line over Undo, under the numbers of the cave */"))
