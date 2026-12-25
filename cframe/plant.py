"""One planted fault at a time in ~/wt/clean-frame-read: put in, run the tests that should see it, put back."""
import subprocess, sys, os, re, json, time
W=os.path.expanduser('~/wt/clean-frame-read'); T='frontend/src/table/'
M,U,V,Wt,Q='tests/table/test_what_a_match_promises.py','tests/table/test_a_match_outlives_an_update.py','tests/table/test_a_visiting_ai.py','tests/table/test_nobody_is_kept_waiting.py','tests/server/test_quiet.py'
O,D,Pi,S='tests/server/test_matches_outlive.py','tests/server/test_doors_that_stay_shut.py','tests/server/test_pictures.py','tests/server/test_a_visitor_holds_up_nobody.py'
P=lambda *n:[f'src/table/{x}.test.tsx' for x in n]
F={
'p1_climb':('21 GET /..%2f answers with a file outside','src/server/client_pages.py','return path if path.is_relative_to(folder.resolve()) and path.is_file() else None','return path if path.is_file() else None',['tests/server/test_client_pages.py']),
'p2_deck_id':('21 a deck id ../../x names another file','src/server/services/deck_storage.py','re.fullmatch(r"[A-Za-z0-9_-]{1,64}", name)','re.match(r"[A-Za-z0-9_./-]{1,64}", name)',['tests/server/test_deck_ids.py']),
'p3_two_saves':('22 two saves of one match: the older lands over the newer','src/table/store.py','with _writing.setdefault(match, threading.Lock()):','with threading.Lock():',[U,O]),
'p4_deleted':('22 the sweep deletes what somebody played','src/table/store.py','        if "steps" in record:\n            _let_go(path, record)\n        else:\n            steps.unlink()','        path.unlink()\n        steps.unlink()',[U,O]),
'p5_clock':("22 the bot's clock does not begin when the person has moved",'src/table/match.py','        if seat not in self.bots:\n            self.patience.begin()\n','',[M,Wt]),
'p6_undo':('22 an undo asked twice takes two moves back','src/server/routes/table.py','late = ask.at != len(seated.match.steps) - 1\n        refused = None if late','late = False\n        refused = None if late',[Wt,O]),
'p7_25s':("22 whoever waits at the end of a bot's turn waits 25 seconds",'src/server/routes/table.py','asyncio.get_running_loop().call_soon(self.tell)','pass',[Wt,O]),
'p8_pointed':('22 source and targets of a move tell the other side a hidden id','src/table/match.py','        return None if move.source in hidden else move.source, tuple(t for t in move.targets if t not in hidden)','        return move.source, tuple(move.targets)',[V,M]),
'p9_broke':('22 both sides are told the name of a card that broke in a hand','src/table/match.py','        return any(card in s.label for s in steps) or any(','        return True or any(',[V,M]),
'p10_429':('22 a refusal by Scryfall is kept as "no picture"','src/server/scryfall.py','raise Refused from why','raise why',[Pi]),
'p11_half':('22 a step half written when the server ended trips the match','src/table/store.py','                if not line.endswith("\\n"):  # the server ended in the middle of it\n                    return\n','',[U,O]),
'p12_loose':('22 a loose name plays the first of several moves it can mean','src/table/telling.py','return hits[0] if len(hits) == 1 else None','return hits[0] if hits else None',[V]),
'p13_warn':('24 the last trick of a lost match is warned of too','src/table/match.py','return self.ahead(move_ids, seat)["lost"] and any(','return self.ahead(move_ids, seat)["lost"] or any(() for _ in ()) and any(',[Wt]),
'p14_alone':("24 the look ahead leaves out the moves the table makes by itself",'src/table/match.py','while self.rules.tells and result.ok and','while False and result.ok and',[M,V]),
'p15_turned':("22 a guest's line goes on after something was turned up",'src/table/guest.py','if match.turned_up and self.mine and','if False and self.mine and',[V]),
'p16_newest':('22 where positions are too many the newest go first','src/table/store.py','_making_room(sorted(kept), held','_making_room(sorted(kept, reverse=True), held',[U]),
'p17_robot':("22 a robot's tries hold a deploy back",'src/server/quiet.py',' and "Headless" not in browser','',[Q]),
'p18_forged':('22 who writes an address into the header opens matches without end','src/server/openings.py','source_of(forwarded_for)','source_of(forwarded_for.split(",")[0])',[D]),
'g1_second_tap':('22 the second quick tap beside the lifted card plays it',T+'play.tsx','return x >= Math.min(card.left, from - half) && x <= Math.max(card.right, from + half);','return x >= card.left && x <= card.right;',P('spends','hands')),
'g2_repeat':('22 Enter held down plays the card',T+'play.tsx',"if (e.repeat && (e.key === 'Enter' || e.key === ' ')) {","if (e.repeat && e.key === ' ') {",P('spends','hands')),
'g3_lost':('22 a move the line has lost is not sent again',T+'useTable.ts','if (!lost(e)) return NOT_MADE;','return NOT_MADE;',P('line')),
'g4_ever':('22 "is thinking" for ever after the server came back',T+'useTable.ts','(page === null || offline || comes(page))','(page === null || comes(page))',P('line')),
'g5_new':('22 every match holds every card up as new',T+'useTable.ts','read: (name, text) => wasRead(gameId, name, text),','read: () => false,',[*P('line'),'src/table/pace.test.ts']),
'g6_older':('22 an older answer comes over a newer board',T+'useTable.ts',"if (answer.last < have - 1) return; // older than what is on the screen",'',P('line')),
'g7_taught':('22 the tutorial changes the decks played last',T+'Match.tsx','if (!page.guest && !taught.current) keepPicked','if (!page.guest) keepPicked',P('Lesson','turn','record')),
'g8_over':('23 the tutorial says to end the turn over a question',T+'lesson-steps.ts','const end = last && ENDS_TURN.test(last.kind) ? last : undefined;','const end = last;',P('Lesson')),
'g9_twice':('23 closing the book calls "Your turn" again',T+'Match.tsx','if (!called) last.current = before;','last.current = before;',P('turn')),
'g10_blow':('22 the last page tells of another blow than the one that won',T+'End.tsx',"inside.filter((line) => line.hurt.includes(over.won ? 'foe' : 'you'))",'inside',P('turn','every-game')),
'g11_pile':('24 the click of a finger that touched a card opens the pile under it',T+'play.tsx',"if (!button || button.contains(touchedOn)) return;\n      e.preventDefault();",'return;\n      e.preventDefault();',P('spends','hands')),
'g12_next':('22 pressing "Next" on ends the turn that comes',T+'kit/things.tsx','late = at - hurried.current > CALM_MS;','late = true;',P('spends','line')),
'g13_still':('22 what a button does that came up under a still pointer is shown',T+'kit/things.tsx',' || (lay && Math.hypot(e.clientX - lay.x, e.clientY - lay.y) < 3)) return;',') return;',P('foreseen','said')),
'g14_dark':('24 all lamps out while they answer',T+'play.tsx','  if (table.answers) return usedOf(table.open);\n','',P('line')),
'g15_setdown':("24 one's own figure set down again strikes who stands half there",T+'play.tsx','return far < AWAY.table || (pointer.current.touch && !ofHand && far < AWAY_FINGER && inside(from.ground, x, y));','return far < AWAY.table;',P('spends')),
'g16_sweep':('24 a sweep over the open board answers "Let it happen"',T+'play.tsx',"if (was.pulled && was.id === null && !was.onward && !s.hold && s.table.yours && Math.hypot(e.clientX - was.x, e.clientY - was.y) > NEAR[was.touch ? 'finger' : 'mouse']) return;",'',P('spends')),
}
def run(n):
    what,f,old,new,tests=F[n]; path=f'{W}/{f}'; s=open(path,encoding='utf8').read()
    assert s.count(old)==1,(n,s.count(old)); assert not subprocess.run(['git','-C',W,'diff','--quiet','--',f]).returncode,(n,'changed already')
    if '--check' in sys.argv: return print('ok',n)
    try:
        open(path,'w',encoding='utf8').write(s.replace(old,new)); t=time.time()
        page=tests[0].startswith('src/')
        cmd=['bash','-c','cd frontend && npx vitest run --maxWorkers=3 --minWorkers=1 --reporter=verbose '+' '.join(tests)] if page else ['python','-m','pytest','-q','-n','4','--tb=line',*tests]
        r=subprocess.run([os.path.expanduser('$LEAD/bin/far'),'-w',WHERE,*cmd],cwd=W,capture_output=True,text=True,stdin=subprocess.DEVNULL); out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr)
    finally: subprocess.run(['git','-C',W,'checkout','-q','--',f],check=True)
    open(f'/tmp/cframe/{n}.log','w').write(out)
    red=sorted(set(re.findall(r'^FAILED (\S+)',out,re.M)) if not page else set(x.strip() for x in re.findall(r'^\s*(?:×|✗|❯ FAIL|FAIL)\s+(.*)',out,re.M)))
    end=[l.strip() for l in out.splitlines() if re.search(r'\d+ (passed|failed)',l)][-2:]
    print(('RED  ' if red else 'GREEN' if r.returncode==0 else 'ODD  '),n,what,'|',end,round(time.time()-t),'s',flush=True)
    for x in red[:5]: print('       ',x[:190],flush=True)
WHERE='4'
for a in sys.argv[1:]:
    if a.startswith('-w'): WHERE=a[2:]
for a in [x for x in sys.argv[1:] if not x.startswith('-')] or F: run(a)
