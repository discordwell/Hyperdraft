import subprocess,sys,re,pathlib
R=pathlib.Path('~/wt/clean-frame')
F=[
 ('hidden card named to the other','src/table/match.py',"        if hidden and who != seat:","        if hidden and who == 'nobody':"),
 ('preview from what is really there','src/table/match.py',"            return fork_for_seat(now.game, seat, self.rules.hand,\n                                 random.Random(seed_for(self.setup.seed, f\"look:{now.made}\", world))), ids","            return fork(now.game), ids"),
 ('undo after something shown','src/table/match.py',"        elif theirs or shown:\n","        elif theirs:\n"),
 ('broken move offered again','src/table/match.py',"            self._bar(move.id)\n            return \"This card broke.","            return \"This card broke."),
 ('undo not in the log','src/table/match.py',"            self.log.append(\"undo\")\n",""),
 ('match moved on under other rules unseen','src/table/match.py',"                steps.append(Step(len(steps), None, \"still\", UPDATED, board=now))\n","                pass\n"),
 ('refusal while hidden decides','src/table/match.py',"            reason = next((refusal for refusal, *_ in made if refusal), None)","            reason = refusal"),
 ('the losing line is not told','src/table/match.py',"        lost = reason is None and self._all_lost(worlds, me)","        lost = False"),
 ('nobody left to move: not ended','src/table/match.py',"        self._no_undo(\"The match is over\" if self._ended else UPDATED)","        self._no_undo(UPDATED)"),
 ('sweep forgets a match still on','src/table/store.py',None,None),
]
only=sys.argv[1:]
for name,f,old,new in F:
    if old is None or (only and not any(o in name for o in only)): continue
    p=R/f; s=p.read_text()
    if s.count(old)!=1: print('??',name,s.count(old)); continue
    p.write_text(s.replace(old,new))
    try:
        r=subprocess.run([sys.executable,'-m','pytest','-q','-x' if 0 else '-q','-n','5','-p','no:cacheprovider','tests/table/test_what_a_match_promises.py','tests/table/test_a_match_outlives_an_update.py','tests/table/test_a_visiting_ai.py','tests/table/test_nobody_is_kept_waiting.py','tests/table/test_what_is_told.py','tests/server/test_matches_outlive.py'],cwd=R,capture_output=True,text=True)
        red=[l[:170] for l in r.stdout.splitlines() if l.startswith('FAILED')]
        print(('RED  ' if red else 'GREEN'),name,'|',len(red)); [print('      ',l) for l in red[:3]]
    finally: p.write_text(s)
    sys.stdout.flush()
