p='frontend/src/table/games/minecraft/lesson.json'; s=open(p).read()
a='''    { "say": "Attack: they fall at 0 health, but their Bed saves them once.", "do": { "kind": "strike" }, "if": { "foe.has_bed": true },
      "else": [
        { "say": "Attack: their Bed is gone, so they fall at 0 health.", "do": { "kind": "strike" } },
'''; assert a in s
s=s.replace(a,'''    { "say": "Attack: their Bed is gone, so they fall at 0 health.", "do": { "kind": "strike" }, "if": { "foe.bed": null },
      "else": [
        { "say": "Attack: they fall at 0 health, but their Bed saves them once.", "do": { "kind": "strike" } },
''')
open(p,'w').write(s)
