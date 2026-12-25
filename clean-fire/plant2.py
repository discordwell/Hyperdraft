import subprocess, sys, pathlib, re
R=pathlib.Path('/tmp/clean-fire/fe'); G='src/table/games/'
h,k,p='hearthstone','kindling','pokemon'
F=[
 ('hs held css',h,'hearthstone.css','.t-hand-card[data-held][data-raised] { transform: translate(var(--up-x, var(--x)), 4%)','.t-hand-card[data-held][data-raised] { transform: translate(var(--up-x, var(--x)), -30%)','a desk'),
 ('kin shade css',k,'kindling.css','.kin-form[data-can=spot], .kin-form[data-look] { pointer-events: auto; }','','cups are full'),
 ('hs double',h,'Power.tsx','performance.now() - since.current > DOUBLE_MS','true','where it turns'),
 ('hs used',h,'Power.tsx','setUsed(true); make(move);','make(move);','where it turns'),
 ('hs power in one click',h,'index.tsx',"|| (move.kind === 'power' && !move.targets.length)",'','one click'),
 ('hs modes chance',h,'index.tsx','(move.modes.length > 0 && !(touch && move.chance))','move.modes.length > 0','answers a question'),
 ('hs maybe',h,'Hearth.tsx','side.traps_unseen.filter((t) => t.may.includes(id))','side.traps_unseen','may be'),
 ('hs dealt',h,'types.ts','return Math.max(a.life + a.armor - b.life - b.armor - gaveArmor(was, now, who), counted(was, now, who), 0);','return Math.max(a.life + a.armor - b.life - b.armor - gaveArmor(was, now, who), 0);','told whole'),
 ('hs pane',h,'Pane.tsx','{(!got || painted) &&','{got && painted &&','without glass'),
 ('kin flight',k,'beat.ts','const takes = Math.min(ms, Math.max(least, Math.min(most, ms * part)));','const takes = Math.max(least, Math.min(most, ms * part));','sets off'),
 ('kin second pulled',k,'index.tsx','...m.targets.slice(1), ','','pulled onto'),
 ('kin also',k,'index.tsx',"...(board.cards[m.source ?? '']?.attacks?.[m.modes[0] ?? 0]?.also ?? [])",'','pulled onto'),
 ('kin looms',k,'Kin.tsx','{!front && grows && <i className="kin-looms"','{false && <i className="kin-looms"','whoever can grow'),
 ('kin line',k,'words.ts','if (fell.length) return','if (!by) return','the line of'),
 ('kin word on wall',k,'Halves.tsx',"if (aim === TABLE && goesOnTheWall(card(source))) return 'play';",'','same drop'),
 ('kin shut half',k,'Halves.tsx',"part === 'mouth' ? 'shut' : null","part === 'mouth' ? 'feed' : null",'same drop'),
 ('kin full once fed',k,'Halves.tsx',"full = !eats && goes('mouth')","full = false",'same drop'),
 ('kin strike',k,'Tools.tsx',"'Attacking ends your turn.'","'Attack.'",'strike held'),
 ('pk pull uses',p,'Mon.tsx',"        own.current?.releasePointerCapture(e.pointerId);\n        onPokemon(el(`thing:${by}`), f, e, 'pull');","        make(move);",'the Active pulled'),
 ('pk strike double',p,'index.tsx','performance.now() - used.current < AGAIN_MS && e.stopPropagation()','undefined','big button'),
 ('pk rose',p,'Mon.tsx','(pointed ? since : rose.current)','(pointed ? since : -Infinity)','comes up under'),
 ('pk ability double',p,'Mon.tsx','(pointed ? since : rose.current) > AGAIN_MS) make(move)','(pointed ? 0 : rose.current) >= 0) make(move)','chosen by one press'),
 ('pk retreat sign',p,'index.tsx','takeUp(el(`thing:${side.active}`), touch)','undefined','retreating'),
 ('pk atOnce final',p,'index.tsx',"ask?.final?.includes(move.id.split('|')[1]) === false && ",'','asked for: with'),
 ('pk atOnce touch',p,'index.tsx',"(!touch || (ask.where === 'deck' && ask.options.length < 3))",'true','asked for: with'),
 ('pk atOnce setup',p,'index.tsx',"phase !== 'setup' && ask?.final",'ask?.final','match begins'),
 ('pk two marks',p,'lay.tsx','`${least - n} more`','doing(does, least)','two cards'),
 ('pk attach',p,'lay.tsx','lay?.cards ? all.concat','false ? all.concat','Energy goes'),
 ('pk hand unsure',p,'Hand.tsx','Array.isArray(later) ? later.filter(','later ? (later as unknown[]).filter(','page stands'),
 ('pk force unsure',p,'Mon.tsx',"if (isUnsure(a.now) || isUnsure(a.now_most)) return { n: a.printed ?? '', upTo: false };",'','page stands'),
]
only=sys.argv[1:]
for name,g,f,a,b,t in F:
    if only and not any(o in name for o in only): continue
    q=R/G/g/f; s=q.read_text()
    if s.count(a)!=1: print('??',name,s.count(a)); continue
    q.write_text(s.replace(a,b))
    try:
        o=subprocess.run(['npx','vitest','run',G+g+'/promises.test.tsx','-t',t.replace('?',''),'--maxWorkers=1','--minWorkers=1'],cwd=R,capture_output=True,text=True)
        m=re.search(r'Tests +(.*)',o.stdout)
        print('RED  ' if 'failed' in (m.group(1) if m else '') else 'GREEN', name,'|',re.sub(r'\x1b\[[0-9;]*m','',m.group(1)) if m else o.stdout[-300:]+o.stderr[-300:],flush=True)
    finally: q.write_text(s)
