import subprocess, sys, pathlib
R=pathlib.Path('/tmp/clean-fire/plant'); H='tests/table/test_hearthstone_promises.py'; HB='tests/table/test_hearthstone_bots.py'; K='tests/table/test_kindling_promises.py'; KB='tests/table/test_kindling_bots.py'; KW='tests/table/test_kindling_words.py'; M='tests/table/test_pokemon_promises.py'; MB='tests/ai/pokemon/test_bot.py'; MR='tests/cards/pokemon/test_printed_cards.py'
hs='src/table/games/hearthstone.py'; hc='src/engine/hearthstone_core.py'; ks='src/table/games/kindling.py'; kb='src/ai/kindling/bot.py'; ps='src/table/games/pokemon.py'; pc='src/engine/pokemon_core.py'
F=[
 ('trap not shown at end',hs,'card=x.card._replace(seen=True)) if x.down else x','card=x.card) if x.down else x',H,'hidden_cards'),
 ('armed trap unknown',hc,'hearth[i] = Stone(stone.card, True)','hearth[i] = Stone(stone.card._replace(seen=False), True)',H,'dealing_the_hidden'),
 ("trap may be anything","src/ai/hearthstone/port.py","return hidden(x) and trap not in x.past","return hidden(x)",H,"trap_may_be"),
 ('keeper falls',hs,'if any(m.hp <= 0 for s in w.sides for m in s.board):','if False:',H,'killing_blow'),
 ('fallen hero flame',hs,'if not w.may_take(foe) or w.sides[seat].life <= 0:','if not w.may_take(foe):',H,'killing_blow'),
 ('counts asked when over',hs,'    if g.over:\n        return None\n    w = g.clone()\n    own, foe, sees','    w = g.clone()\n    own, foe, sees',H,'killing_blow'),
 ('power not counted',hs,'def _most(w: Game, seat: int) -> int:','def _most(w: Game, seat: int) -> int:\n    w = w.clone(); w.sides[1 - seat].power_used = True',H,'sword'),
 ('counts off by one',hs,'    if sees == "blade":\n        return tuple(own.blade)','    if sees == "blade":\n        return (own.blade[0] - 1, own.blade[1])',H,'comes_to'),
 ('hs sure win off','src/ai/hearthstone/bot.py','(won := eyes.winning(e.sure)) is not None','(won := None) is not None',HB,'win'),
 ('kindling forced off',ks,'return moves[0] if len(moves) == 1 and moves[0].kind in ("promote", "take") else None','return None',K,'one_answer'),
 ('kindling sure off',kb,'            won = winning(st, nodes)','            won = None',KB,'win'),
 ('kindling temper not told',ks,'    if b.rage:\n        out["Temper"] = b.rage\n','',K,'numbers_on'),
 ('kindling fed',kb,'return self._best(st, who, [best, *self._fed(st, who, best)])','return best',KB,'gives_nothing'),
 ('kindling there and back',kb,'        lines += [line[:i] + line[i + 1:j] + line[j + 1:] for i, j in there_and_back]\n','',KB,'gives_nothing'),
 ('pokemon alike counters',ps,'if len(each) > 1 and g.alike(tuple(each)) else each','if False else each',M,'stand_ready'),
 ('pokemon final',ps,'if after.shown >> me & 1 or C.mover(after) != me:','if C.mover(after) != me:',M,'final'),
 ('pokemon made twice',ps,'* (2 if g.attacks_twice(whose, m) else 1)','* 1',M,'plate_says'),
 ('pokemon only off',ps,'            return answers[0]\n        if a.idle and','            return None\n        if a.idle and',M,'every_answer'),
 ('pokemon coin sure',ps,'    looks = 8  #','    looks = 1  #',M,'coin'),
 ("pokemon win off","src/ai/pokemon/bot.py","        line = win.winning(game, self.me, self.budget.win, self.budget.most)","        line = None",MB,"win"),
]
only=sys.argv[1:]
for name,f,a,b,t,k in F:
    if only and not any(o in name for o in only): continue
    p=R/f; s=p.read_text()
    if s.count(a)!=1: print('??',name,s.count(a)); continue
    p.write_text(s.replace(a,b))
    try:
        o=subprocess.run([str(pathlib.Path.home()/'venv/bin/python'),'-m','pytest','-q','-x','-p','no:xdist','-p','no:cacheprovider',t,'-k',k],cwd=R,capture_output=True,text=True)
        tail=[l for l in o.stdout.splitlines() if l.startswith('FAILED') or 'passed' in l or 'failed' in l or 'rror' in l][-2:]
        print('RED ' if o.returncode==1 else 'GREEN' if o.returncode==0 else 'CODE%d'%o.returncode, name, '|', tail[0][:140] if tail else o.stderr[-300:])
    finally: p.write_text(s)
