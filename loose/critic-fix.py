p='$LEAD/reports/polish/critic.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("(S/cat2.jpg, 18072 to 20189; F/23-093507, both)","(S/cat2.jpg, 18072 to 20189; the phone, S/zc1.jpg, 14421 to 18421)")
r("(S/scpend.jpg, 20133 to 25266; the same on the phone, E/film-end-scp-phone, 14374 to 17440)","(S/scpend.jpg, 20133 to 25266; the same on the phone, S/zs1.jpg, 15216 to 19249)")
r("(S/ck7.jpg, 41218 to 45517; E/film-nd-clankers-desk/sheets/029.jpg)","(S/ck7.jpg, 41218 to 45517; three such in the other film, S/ck11.jpg, 45884 to 47268)")
open(p,'w').write(s)
