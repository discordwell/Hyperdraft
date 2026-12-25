HP = "tests/table/test_hearthstone_promises.py"; HR = "tests/table/test_hearthstone_rules.py"; HB = "tests/table/test_hearthstone_bots.py"
K = "tests/table/test_kindling_promises.py"; KW = "tests/table/test_kindling_words.py"; KR = "tests/table/test_kindling_rules.py"; KB = "tests/table/test_kindling_bots.py"
M = "tests/table/test_pokemon_promises.py"; MR = "tests/cards/pokemon/test_printed_cards.py"; MB = "tests/ai/pokemon/test_bot.py"
hc, kc, pc = ("src/engine/%s_core.py" % x for x in ("hearthstone", "kindling", "pokemon"))
hg, kg, pg = ("src/table/games/%s.py" % x for x in ("hearthstone", "kindling", "pokemon"))
G = "frontend/src/table/games/"
Hp, Kp, Mp = (G + x + "/promises.test.tsx" for x in ("hearthstone", "kindling", "pokemon"))
FAULTS = {
 # --- Nine Fires, 22nd
 "h_life": (hc, "s.life = max(0, s.life - n + off)", "s.life = s.life - n + off", [HP, HR]),
 "h_fire_refuses": ("src/ai/hearthstone/port.py", 'if m.kind == "pick" and m.src and g.ask.into:', 'if m.kind == "pick" and m.src and g.ask.into == "table":', [HP, HR]),
 "h_into_card": ("src/cards/hearth/warlock.py", '"blood_rite", "Which of them do you burn?", cards=[c for c in g.sides[me].hand if c.id in drawn], into="hearth"', '"blood_rite", "Which of them do you burn?", cards=[c for c in g.sides[me].hand if c.id in drawn]', [HP, HR]),
 "h_snare_dies": (hg, "            if any(c.id == mover for s in g.sides for c in s.hand):", "            if calm.minion(mover)[1] is not None and any(c.id == mover for s in g.sides for c in s.hand):", [HP, HR]),
 "h_knives": ("src/cards/hearth/rogue.py", 'target="any:character", target_if=_after, play=_pair', 'target="any:minion", target_if=_after, play=_pair', [HP, HR]),
 "h_trap_again": (hc, "                hearth[i] = Stone(stone.card, True)\n", "                hearth[i] = Stone(stone.card._replace(seen=False), True)\n", [HP, HR]),
 "h_empty_deck": (hc, "return mana if drawn <= 0 else min(mana, FIRE + max(0, len(s.hearth) - drawn))", "return mana", [HP, HR]),
 "h_trap_kills": (hg, "        def first(at: int) -> None:\n", "        def first(at: int) -> None:\n            return\n", [HP, HR]),
 # 23rd, 24th
 "h_across": ("src/cards/hearth/mage.py", 'across="After they burn a card, they deal 3 damage split at random among your hero and all your minions."', 'across="After you burn a card, you deal 3 damage split at random among your hero and all your minions."', [HP, HR]),
 "h_kill": (hg, "    if g.over:\n        return None\n    w = g.clone()", "    w = g.clone()", [HP]),
 "h_power_sword": (hg, "    ends = any(\"end\"", "    return _blows(w, seat), False\n    ends = any(\"end\"", [HP, HR]),
 "h_burn_first": (hc, 'return not s.tended or s.tended == "burn" and self._extra_left(seat) > 0', "return not s.tended", [HP, HR]),
 # --- Kindling
 "k_id": (kg, 'if e["kind"] in ("draw", "take") and e["who"] == "foe":', 'if e["kind"] == "draw" and e["who"] == "foe":', [K, KR]),
 "k_gulp": (kc, '            _gain_lights(st, x, held[1].lights)\n            _happen(st, owner, x, "fed")', "            _gain_lights(st, x, held[1].lights)", [K, KR]),
 "k_fronts": ("src/ai/kindling/win.py", "return st.winner is None and st.turn == self.turn and C.to_move(st)[0] == self.me", "return st.winner is None", [KB]),
 "k_last_draw": (kc, "    if any(not x.candles for x in st.sides):  # the match is over: nothing comes between the last candle and the end\n        return\n", "", [K, KR]),
 "k_haunt_across": (kg, '"haunt": _haunt(card.haunt, mine)', '"haunt": _haunt(card.haunt)', [K, KW]),
 "k_mirror": (kc, 'return max((amount(st, 1 - side, b, a.hit) * a.times', 'return max((amount(st, 1 - side, b, a.hit)', [K, KR]),
 # --- Pokemon
 "p_reopen": ("src/ai/pokemon/port.py", "return self.action(game, me, move) if me is not None and move in C.moves(game) else None", "return self.action(game, me, move) if me is not None and move in self.moves(game) else None", [M]),
 "p_safeguard": (pg, '    if g.has(target, "Safeguard") and "ex" in g.face(m).tags:', '    if False:', [M]),
 "p_kind": (pc, '            if letter in have:\n                have.remove(letter)', '            if have:\n                have.pop()', [M, MR]),
 "p_coin": (pg, "    looks = 8 ", "    looks = 3 ", [M]),
 "p_buried": (pg, "return [c for s in game.seats for c in (*s.deck, *s.prizes)]", "return []", [M, MR]),
 "p_told_itself": (pg, "asks = self._ask(g, a, shown, cards) if a is not None and a.seat == me else None", "asks = self._ask(g, a, shown, cards) if a is not None and a.seat == me and self.only(g) is None else None", [M, MR]),
 "p_retreat": ("src/ai/pokemon/policy.py", '        if what == "retreat":', '        if what == "retreat":\n            return []\n        if what == "retreat":', [MB]),
 "p_mulligan": (pc, '    for i, s in enumerate(g.seats):  # both hands are dealt once every hand without a Basic has been shown\n        g.beat(', '        g.beat(', [M, MR]),
}
a, b = FAULTS["p_buried"], FAULTS["p_told_itself"]
FAULTS["p_leak"] = (pg, [a[1], b[1]], [a[2], b[2]], [M])
FAULTS["p_pointed"] = ("src/table/match.py", '        if hidden and who != seat:\n', '        if False:\n', [M, "tests/table/test_what_a_match_promises.py", "tests/table/test_what_is_told.py", "tests/table/test_a_visiting_ai.py"])
FAULTS["p_private"] = (pg, 'shown = b.get("private") if beat["seat"] == "you" else None', 'shown = b.get("private")', [M, "tests/table/test_a_visiting_ai.py", MR])
FAULTS["p_twice"] = (pg, "            if what == \"ko\" and b[\"on\"] in fell:\n                continue", "            if False:\n                continue", [M])
FAULTS["p_same"] = (pc, "sorted([self.cards[e].n for e in m.energy]),\n                     self.cards[m.tool].n", "[*m.energy],\n                     self.cards[m.tool].n", [M, MR])
T = "frontend/src/table/"
FAULTS.update({
 "Mp_pull": (G+"pokemon/Mon.tsx", "        own.current?.releasePointerCapture(e.pointerId);\n        onPokemon(el(`thing:${by}`), f, e, 'pull');\n      }}\n      onPointerUp={(e) => {\n        const f = from.current;\n        from.current = null;\n        if (!f) return;\n        if (off) {", "        make(move);\n      }}\n      onPointerUp={(e) => {\n        const f = from.current;\n        from.current = null;\n        if (!f) return;\n        if (off) {", [Mp]),
 "Mp_sign": (G+"pokemon/index.tsx", "if (hold) flushSync(drop); // what was held is not given to the Active", "", [Mp]),
 "Mp_finds": (G+"pokemon/Mon.tsx", "else if (!pointed && (f.touch || !finds)) point();", "else if (!pointed) point();", [Mp]),
 "Mp_drag": (G+"pokemon/index.tsx", '<Place name="active" exact className="pk-front" data-who={who} label="Your Active Spot">{inside}</Place>', '<div className="pk-front" data-who={who}>{inside}</div>', [Mp]),
 "p_drag": ("src/ai/pokemon/port.py", 'kind, placement = "promote", "active"', 'kind = "promote"', [M, MR, MB]),
 "Kp_wide": (G+"kindling/Table.tsx", 'XX', 'XX', [Kp]),
 "Hp_blank": (G+"hearthstone/Pane.tsx", "{(!got || painted) && <Painting", "{got && painted && <Painting", [Hp]),
 "Hp_across": (G+"hearthstone/Face.tsx", "card.ember_across ?? card.ember ?? ''", "card.ember ?? ''", [Hp]),
 "Hp_blow": (G+"hearthstone/types.ts", "gaveArmor(was, now, who), counted(was, now, who), 0);", "gaveArmor(was, now, who), 0);", [Hp]),
 "Kp_across": (G+"kindling/words.ts", "  if (card.across) return toReader(card)!;\n", "", [Kp]),
 "Kp_shadow": (G+"kindling/kindling.css", ".kin-form[data-can=spot], .kin-form[data-look] { pointer-events: auto; }", "", [Kp]),
 "Kp_flight": (G+"kindling/beat.ts", "const takes = Math.min(ms, Math.max(least, Math.min(most, ms * part)));", "const takes = Math.max(least, Math.min(most, ms * part));", [Kp]),
})

FAULTS["p_drag"] = ("src/ai/pokemon/port.py", '        elif a.kind in ("promote", "switch"):\n            kind, placement = "promote", "active"\n', '', [M])

FAULTS["Kp_wide"] = (G+"kindling/Table.tsx", ["<Place name=\"bench\" className=\"kin-bench\" label=\"Your bench\"\n        style={{ ...at(plan, [mid, y0]), width: u(reach * 2 + (plan.wide ? 110 : 44)), height: u(plan.wide ? 190 : 84) }}><i className=\"kin-over-bench\" /></Place>"], ["<div className=\"kin-bench\"><i className=\"kin-over-bench\" /></div>"], [Kp])

FAULTS["k_full"] = ("src/ai/kindling/port.py", '            out.append(Action(f"lay:{id}", f"Lay {name}", "lay", source=id, placement="bench", disabled_reason="The bench is full"))', "            pass", [K, KR, KW])
FAULTS["Mp_sign2"] = (G+"pokemon/index.tsx", "if (hold) flushSync(drop);", "if (up) flushSync(drop);", [Mp])
