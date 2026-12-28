f='~/hands/scp.checked'
s=open(f).read()
s=s.replace("P3 | h-clankers mends it for all (the card they play, on a phone held sideways)","P3 x | mended by h-clankers for every game in 86a7704ec5, seen in SCP")
s=s.replace("P7 | h-clankers mends it for all (the mark of won and lost on a first page)","P7 x | mended by h-clankers for every game in 86a7704ec5; in 35c71be7d9 a finger beside the small mark means it too")
s=s.replace("W9 = P7 | the same; a mouse sees nothing either, told to h-clankers","W9 = P7 | the same; a mouse sees it at once")
s=s.rstrip()+"\nD13 x | mended in f60410ad3b\nD14 x | mended in 7d52321990, after their page was loaded: what they know lies open for a moment, then all of it is turned down and mixed before their eyes\nW13 x | mended in b4d785a43c\nW14 x | mended in b4d785a43c: laid out beside its number on paper like their gear, and each is read when pointed at, at the end too\n"
open(f,'w').write(s)
