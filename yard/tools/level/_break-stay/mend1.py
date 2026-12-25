import pathlib, sys
root = pathlib.Path(__file__).resolve().parents[3]
def swap(path, *pairs):
    p = root / path
    t = p.read_text()
    for a, b in pairs:
        if t.count(a) != 1: sys.exit(f"{path}: {t.count(a)} of {a[:60]!r}")
        t = t.replace(a, b)
    p.write_text(t)
swap("packages/core/src/ops.ts",
  ("  /** Everybody beaten for good, or gone, in this fight; `only` those put down, and not who walked out. */\n  | { readonly count: \"beaten\"; readonly only?: \"down\" }",
   "  /** Everybody beaten for good, or gone, in this fight; `only` those put down, and not who walked out: those down now, or (`everDown`) also who has got up since. */\n  | { readonly count: \"beaten\"; readonly only?: \"down\" | \"everDown\" }"))
swap("packages/core/src/state.ts",
  ("/** He walked out on his own feet. */ readonly left?: true }[];",
   "/** He walked out on his own feet. */ readonly left?: true; /** And had been put down before that, and got up. */ readonly fell?: true }[];"))
swap("packages/core/src/engine/encounter.ts",
  ("...(left ? { left: true as const } : {}) });", "...(left ? { left: true as const, ...(gone!.falls === undefined ? {} : { fell: true as const }) } : {}) });"))
swap("packages/core/src/engine/interpreter.ts",
  ("      return c.only === \"down\" ? enc.defeated.filter((d) => d.left !== true).length + (enc.down ?? []).length : enc.defeated.length;",
   "      if (c.only === undefined) return enc.defeated.length;\n      return enc.defeated.filter((d) => d.left !== true || (c.only === \"everDown\" && d.fell === true)).length + (enc.down ?? []).length + (c.only === \"everDown\" ? enc.enemies.filter((e) => e.falls !== undefined).length : 0);"))
swap("packages/core/src/text/grammar.ts",
  ("return c.only === \"down\" ? \"man you've put down here\"", "return c.only !== undefined ? \"man you've put down here\""),
  ("return c.only === \"down\" ? \"the number of men you've put down here\"", "return c.only !== undefined ? \"the number of men you've put down here\""),
  ("return c.only === \"down\" && !atLeast && n === 0 ?", "return c.only !== undefined && !atLeast && n === 0 ?"))
swap("packages/content-noir/src/jobs.ts",
  ("const nobodyDown: Condition = { cond: \"compare\", of: { count: \"beaten\", only: \"down\" }, atMost: 0 };",
   "/** Whoever has got up again was put down all the same: the fee is gone for good. */\nconst nobodyDown: Condition = { cond: \"compare\", of: { count: \"beaten\", only: \"everDown\" }, atMost: 0 };"))
