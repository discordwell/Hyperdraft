"""One fault at a time in the worktree: apply, run its tests, note red or green, put the file back."""
import subprocess, sys, pathlib, re, time
W = pathlib.Path.home()/'wt/clean-stone-read'
Y='src/engine/yugioh_core.py'; YC='src/cards/yugioh/core_cards.py'; YB='src/ai/yugioh/bot.py'; YW='src/ai/yugioh/win.py'; YT='src/table/games/yugioh.py'
M='src/engine/minecraft_core.py'; MW='src/cards/minecraft/world.py'; MB='src/ai/minecraft/bot.py'; MP='src/ai/minecraft/port.py'
G='frontend/src/table/games/'
def t(g,k): return f'tests/table/test_{g}_{k}.py'
F = [
 ('goat','22 Y: others may come on the turn of a Scapegoat',[(Y,'return 0 if self.flag("no_summon", seat) else self.room(seat)','return self.room(seat)')],t('yugioh','cards')),
 ('struck','22 Y: one that struck for its owner has struck for its taker',[(Y,'for m in d.mons(0) + d.mons(1):  # theirs too','for m in d.mons(seat):  # theirs too')],t('yugioh','cards')),
 ('germ','22 Y: the next Germ must come',[(YC,'"germ_spreads",\n                 me, cid, may=True)','"germ_spreads",\n                 me, cid, may=False)')],t('yugioh','cards')),
 ('frozen','22 Y: frozen still, back out of the hand',[(Y,"                d.flags.pop((\"held\", cid), None)\n",'')],t('yugioh','cards')),
 ('kuriboh','22 Y: guesses used up, any card is dealt',[(Y,'if may_be(CARDS[n], thing)] or kin','if may_be(CARDS[n], thing)] or pool')],t('yugioh','promises')),
 ('tells','22 Y: only who can answer is asked',[(Y,'    if d.plain or not might_answer(d, seat):\n','    if True:\n')],t('yugioh','promises')),
 ('ahead','22 Y: ending the turn is looked at a turn longer',[(YB,'    n.seed ^= luck\n    Y.take(n, move)\n    rng = random.Random(luck)\n','    n.seed ^= luck\n    Y.take(n, move)\n    ahead += n.turn - world.turn\n    rng = random.Random(luck)\n')],t('yugioh','bots')),
 ('dead','22 Y: Hard does not look whether its end is a loss',[(YB,'    if win.leaves_out(d, ranked[0], mind.sees, out_of_time):\n','    if True:\n')],t('yugioh','bots')),
 ('oil','22 M: oil through armor',[(M,'    if through > 0 and "oil" in keys:\n        oil(w, 1 - m.owner, through)','    if target in ("you", "base") and "oil" in keys:\n        oil(w, 1 - m.owner, n)')],t('minecraft','rules')),
 ('sword','22 M: the sword line says 3 beside a Crafting Table',[(MP,'{C.fist(after, seat)}"','{C.card(C.MADE[act[1]]).atk}"')],t('minecraft','promises')),
 ('skin','22 M: a Skinwalker must become somebody',[(MW,'return [*others, m.id] if others else []','return others')],t('minecraft','promises')),
 ('late','23 Y: the search for a win hears no clock',[(YW,'if self.nodes > 0 and self.late is not None and self.late():','if False:')],t('yugioh','bots')),
 ('unsaid','23 Y: who comes by a choice comes unannounced',[(YT,'if kind == "land" and beat["how"] == "special" and','if kind == "land" and beat["how"] == "never" and')],t('yugioh','promises')),
 ('home','23 M: one sent back to hand reads as destroyed',[(MP,'"back to hand" if now is None and','"back to hand" if False and')],t('minecraft','promises')),
 ('peek','23 M: a strike that shows their card can be taken back',[(MP,'return e["is"] == "draw" or e["is"] == "discard" and','return e["is"] == "draw" or e["is"] == "never" and')],t('minecraft','promises')),
 ('guest','23 M: help for a guest does not end with its time',[(MB,'while not found or wide <= WIDEST and clock()','while not found or clock()'),(MB,'level, self.rng, spent)\n            if not','level, self.rng)\n            if not')],t('minecraft','bots')),
 ('guest2','the same, only the looks hear no clock',[(MB,'level, self.rng, spent)\n            if not','level, self.rng)\n            if not')],t('minecraft','bots')),
 ('order','23 Y page: the life goes down before who was struck breaks',[(G+'yugioh/beat.ts','const all = inSight(step.beats as unknown as Happened[])','const all = (step.beats as unknown as Happened[])')],G+'yugioh/beat.test.ts'),
 ('onyou','23 M page: a blow at you has no time of its own',[(G+'minecraft/beats.ts',"(by === 'foe' ? { on: 'you' } : {});","(by === 'foe' ? {} : {});")],G+'minecraft/beats.test.ts'),
 ('burn','23 M page: three that burn go one by one',[(G+'minecraft/beats.ts',"put(raw, day.burn[0] === id ? { burn: day.burn } : { told: true });","put(raw, { burn: [id] });")],G+'minecraft/beats.test.ts'),
 ('midturn','24 M: the turn breaks off when its time is up',[(MB,'                grown += beam[n:]  # nothing was tried after these yet\n','                grown = []\n')],t('minecraft','bots')),
 ('drawn','24 Y page: drawn at them after the battle it goes to defence',[(G+'yugioh/Field.tsx',"{(no || open('place:foe')) && <Place","{open('place:foe') && <Place")],G+'yugioh/drags.test.tsx'),
 ('crowd','24 M page: numbers a little closer than a laptop has room for',[(G+'minecraft/scene/crowd.ts','NUMBERS = 9.2','NUMBERS = 9')],G+'minecraft/scene/places.test.ts'),
 ('own','25 Y: the computer clears away its own cards, and its own Sheep',[(YB,"    if seat not in hit or foe in hit:\n","    if True:\n"),(YB,'return d.side(picks[0]) == d.side(cid) and d.card(cid).call is not None','return False')],t('yugioh','bots')),
 ('raiza','25 Y: Raiza puts her own side\'s card back unasked',[(Y,'may=may or all(d.side(o) == seat for o in options))','may=may)')],t('yugioh','cards')),
]
def run(key):
    name, what, edits, sel = next(f for f in F if f[0]==key)
    files = sorted({e[0] for e in edits})
    try:
        for p,a,b in edits:
            s=(W/p).read_text(); assert s.count(a)==1,(key,p,s.count(a)); (W/p).write_text(s.replace(a,b))
        t0=time.time()
        if sel.startswith('frontend'): cmd=f'cd {W}/frontend && npx vitest run --no-file-parallelism --maxWorkers=1 {sel[9:]}'
        else: cmd=f'ulimit -v 6000000; cd {W} && {pathlib.Path.home()}/venv/bin/python -m pytest -q -p no:xdist -p no:cacheprovider {sel}'
        try: r=subprocess.run(['bash','-c',cmd],capture_output=True,text=True,timeout=400); out=r.stdout+r.stderr; red=r.returncode; assert 'Tests ' in out or 'passed' in out or 'failed' in out, out[-500:]
        except subprocess.TimeoutExpired: out='TIMEOUT'; red=99
        fails=re.findall(r'^FAILED (\S+)|^ *(?:×|FAIL ) *(.*)$',out,re.M)
        print(f"{'RED  ' if red else 'GREEN'} {key}: {what} [{time.time()-t0:.0f}s] rc={red}")
        for a,b in dict.fromkeys(fails): print('      ',(a or b)[:200])
        if red and not fails: print(out[-600:])
    finally:
        subprocess.run(['git','-C',str(W),'checkout','--',*files],check=True)
for k in sys.argv[1:] or [f[0] for f in F]: 
    try: run(k)
    except AssertionError as e: print('NOT PLANTED',e)
    sys.stdout.flush()
print(subprocess.run(['git','-C',str(W),'status','--short'],capture_output=True,text=True).stdout or 'clean')
