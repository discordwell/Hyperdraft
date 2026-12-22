import pathlib,os
os.chdir('~/wt/cats-balance/src/table/guides/cats')
def rep(f, pairs):
    p=pathlib.Path(f+'.md'); s=p.read_text()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    p.write_text(s)
rep('shadow-cats',[
("a good match for you is 15 to 10.","a good match for you is 14 to 12."),
("Their bowl gets sick in four matches of ten, so lead for it.","Their bowl gets sick in one match of three, so lead for it."),
("- Snack Rush: their bowl holds 7, feeding it does nothing. Couch and sunbeam.","- Snack Rush: your hardest match, they win two of three. Their bowl holds 7, so feeding it does nothing. Lead for the couch and the sunbeam, and beat what they lead for the bowl."),
("so seeing his hand is worth less. Your hardest match; let him win","so seeing his hand is worth less. A hard match; let him win"),
])
rep('snack-rush',[
("- Shadow Cats: they see what you hold, so lead what they cannot answer, not what you hope they lack.","- Shadow Cats: your best match. They see what you hold, but their numbers are small and your bowl does not mind them: keep leading for it."),
])
rep('naptime-tyrants',[
("- Greg's Diary: your good match; he is glad to lose and you do not mind.","- Greg's Diary: about even; he is glad to lose and you do not mind."),
])
rep('greg-s-diary',[
("- Snack Rush: even.","- Snack Rush: about even."),
("- Naptime Tyrants: your hardest match. They do not","- Naptime Tyrants: about even. They do not"),
])
rep('naptime-denial',[
("- Snack Rush: your hardest match. Their bowl holds 7,","- Snack Rush: a hard match. Their bowl holds 7,"),
("- Shadow Cats and Greg's Diary: they see through or profit from what you lose on purpose.","- Shadow Cats, your hardest match, and Greg's Diary: they see through or profit from what you lose on purpose."),
])
