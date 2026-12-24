"""Author the shot poses from blocking marks, bake to absolute joint angles in poses.json."""
from math import radians as rad, degrees as deg, sin, cos, atan2, asin, dist
import json
from pathlib import Path

def rotate(pt,orientation):
    x,y,z=pt
    a,b,c=map(rad,orientation)
    x,z=x*cos(b)+z*sin(b),-x*sin(b)+z*cos(b)
    y,z=y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)
    return (x*cos(c)-y*sin(c), x*sin(c)+y*cos(c), z)

def plus(p,q):return [a+b for a,b in zip(p,q)]
def segment(p,q):
    x,y,z=[a-b for a,b in zip(q,p)]
    length=dist(p,q)
    return [round(-deg(asin(z/length)),3),0,round(deg(atan2(x,-y)),3),round(length,4)]
cast={}
# Shoulder span, height from hip and half hip width. Normalised lengths, in rig space.
sizes={'scuff':(.202,.485,.104),'levy':(.224,.545,.115),'unbending':(.345,.55,.17),
       'attendant':(.219,.526,.1),'alabaster':(.183,.566,.094),'greedyguts':(.409,.53,.211),
       'bailiff':(.265,.53,.126),'velvet':(.196,.542,.1),'wheels':(.191,.498,.11)}
def rig(id,name,hip,body,face,arms,legs,weapon=[0,0,0],deck=[0,0,0,0,0,0],second=[0,0,0]):
    w,h,b=sizes[id]
    out=dict(hip=hip,spine=body,head=face,weapon=weapon,offhand=second,deck=deck)
    for i,key in enumerate(('left','right')):
        side=2*i-1
        elbow,hand=arms[2*i:2*i+2]
        knee,foot,yaw=legs[3*i:3*i+3]
        shoulder=plus(hip,rotate((side*w,h,0),body))
        thigh=plus(hip,rotate((side*b,0,0),(0,body[1],0)))
        out[key]=dict(arm=segment(shoulder,elbow),forearm=segment(elbow,hand),
                      thigh=segment(thigh,knee),shin=segment(knee,foot),foot=yaw if type(yaw)==list else [0,yaw,0])
    cast.setdefault(id,{})[name]=out

def skate(name,x,h,tilt,yaw,gaze,arms,k1,k2,deck=[0,0,0,0,0,0],feet=None):
    if feet is None:
        feet=[plus(deck[:3],rotate([a,.205,0],deck[3:])) for a in [-.295,.269]]
    rig('scuff',name,[x,h,0],[12,yaw,tilt],gaze,arms,[k1,feet[0],[0,4,deck[-1]],k2,feet[1],[0,44,deck[-1]]],deck=deck)

skate('idle',-.054,.815,-12,24,[-4,48,-5],
      [[-.28,1.02,.17],[-.307,.78,.29],[.353,1.027,-.08],[.47,.844,.061]],
      [-.184,.51,.232],[.311,.535,.07])
def soldier(name,tilt,gaze,elbows,grip,angle,h=.89,x=0):
    a=plus(grip,rotate([0,.377,0],[0,0,angle]))
    rig('levy',name,[x,h,0],[6,-38,tilt],gaze,[elbows[0],a,elbows[1],grip],
        [[-.26,.47,.087],[-.285,.068,.04],-62,[.114,.461,-.036],[.267,.068,-.07],-18],[0,0,angle])
soldier('idle',6,[7,-54,0],[[-.392,1.085,-.012],[.265,1.12,.258]],[-.013,1.15,.274],51)

soldier('rank',13,[9,-48,3],[[-.47,1.012,.028],[.154,1.121,.278]],[-.113,1.003,.28],64,.856,-.02)
def bake():
    # The contact shots look across the leading forearm.
    for id in ('levy','attendant','alabaster','greedyguts','bailiff'):
        cast[id]['attack']['head'][1]=-74
    from copy import deepcopy
    cast['greedyguts']['cleaver']=deepcopy(cast['greedyguts']['idle'])
    cast['greedyguts']['idle']['head'][1]=-78
    cast['greedyguts']['attack']['head'][1]=-86
    cast['scuff']['attack']['head'][1]=64
    Path(__file__).with_name("poses.json").write_text(json.dumps(cast,indent=2)+'\n')


skate('roll',-.134,.713,-27,37,[2,67,1],[[-.27,1.048,.18],[-.573,.946,.15],[.445,1.01,-.061],[.649,.874,.03]],[-.14,.425,.27],[.312,.518,.21])
skate('pop',-.115,.914,14,8,[16,59,3],[[-.613,1.304,.08],[-.777,1.477,.12],[.277,1.57,.088],[.462,1.842,.106]],[-.313,.583,.274],[.344,.875,.039],[0,.24,0,0,0,34])
skate('spin',.027,.973,-11,-52,[7,-12,-16],[[-.328,1.4,-.244],[-.564,1.627,-.31],[.439,1.385,.23],[.672,1.177,.35]],[-.29,.708,-.27],[.176,.666,.354],[.038,.218,0,-19,-38,-12])
skate('grab',-.062,.682,-31,22,[22,56,-9],[[-.168,.732,.32],[-.145,.388,.19],[.619,1.17,0],[.763,1.413,.03]],[-.417,.671,.23],[.482,.795,.148],[.029,.239,.06,-13,0,13])
skate('grind',-.133,.731,-9,19,[15,61,-4],[[-.49,1.25,.222],[-.72,1.409,.217],[.413,1.127,-.073],[.678,1.04,.071]],[-.301,.481,.311],[.307,.498,.134])
skate('land',-.094,.494,-33,42,[7,55,-21],[[-.297,.643,.222],[-.49,.38,.219],[.525,.571,.035],[.705,.353,.143]],[-.26,.427,.353],[.347,.453,.19])
skate('attack',-.246,.827,28,31,[9,69,16],[[-.713,.996,.141],[-.794,.762,.168],[.051,1.202,.075],[.307,1.304,.193]],[.004,.575,.22],[.251,.901,.038],[.354,.471,.039,-23,5,42])
skate('hit',.087,.71,37,8,[-25,56,32],[[-.581,1.263,.187],[-.616,1.508,.223],[.249,1.431,.037],[.42,1.618,.105]],[-.107,.512,.28],[.389,.511,.211])
skate('recover',.131,.66,-5,13,[12,46,-8],[[-.274,.89,.21],[-.433,.71,.18],[.512,.905,.097],[.374,.714,.24]],[-.153,.507,.188],[.397,.529,.21])
skate('defeat',-.15,.24,-17,18,[48,44,-23],[[-.418,.455,.234],[-.539,.142,.19],[.308,.485,.103],[.299,.195,.327]],[-.183,.411,.368],[.289,.443,.267],feet=[[-.033,.076,.61],[.503,.081,.382]])
skate('sit',-.156,.228,-14,34,[-18,62,6],[[-.432,.38,.15],[-.518,.163,.158],[.344,.451,.073],[.292,.334,.294]],[-.132,.39,.319],[.239,.421,.128],feet=[[.158,.068,.478],[.525,.068,.15]])
skate('flip',-.045,.85,-14,37,[33,45,-24],[[-.451,1.43,.15],[-.628,1.624,.184],[.48,1.188,.02],[.728,1.295,.027]],[-.383,.789,.154],[.489,.825,.104],[.067,.178,0,-141,7,7],[[-.255,.475,.026],[.437,.501,.079]])

soldier('attack',25,[1,-68,0],[[-.535,1.042,.039],[.09,1.11,.314]],[-.291,1.209,.351],101,.798,-.08)
soldier('hit',-21,[-21,-36,-29],[[-.1,1.17,.053],[.486,1.053,.189]],[.204,.923,.326],17,.821,.057)
soldier('recover',19,[24,-38,10],[[-.424,.952,.091],[.168,.821,.241]],[-.074,.808,.268],54,.79)
soldier('defeat',-38,[33,-39,-22],[[-.341,.474,.098],[.438,.498,.22]],[.082,.158,.276],94,.334)
for who in list(sizes)[2:]:
    brute=who=='greedyguts'
    knight=who=='unbending'
    devil=who=='bailiff'
    keeper=who=='attendant'
    lord=who=='alabaster'
    for name,tilt,neck,h,x in [('idle',0,0,.89,0),('attack',22,-10,.819,-.115),('hit',-26,-37,.834,.096),('recover',12,16,.716,0),('defeat',36,39,.346,-.069)]:
        attack=name=='attack'
        hit=name=='hit'
        fall=name=='defeat'
        if devil:h+=.054
        if brute:h-=.055
        if who=='velvet':h+=.108
        if who=='wheels':h-=.082
        if who in ('velvet','wheels'):tilt+=6
        w=.415 if brute else .289 if knight or devil else .177
        yaw=-16 if knight else -29
        legs=[[-w-.026,.461,.103],[-w-.071,.068,.065],-53,[w*.824,.443,.025],[w+.053,.068,-.05],-8]
        if devil:legs=[[-.278,.562,.194],[-.346,.068,.22],-42,[.31,.561,.089],[.38,.068,.083],-8]
        if fall:legs=[[-.32,.123,.249],[-.227,.075,-.127],-58,[.353,.294,.232],[.473,.068,.096],-4]
        if attack:legs[0]=[-w-.246,.422,.28];legs[1]=[-w-.285,.068,.122]
        if who=='velvet':
            legs=[[-.131,.593,.152],[-.259,.314,0],-42,[.131,.589,.063],[.264,.314,0],8]
        reach=x-.4*tilt/30
        elbows=[[reach-.279,h+.295,.051],[reach+.272,h+.257,.158]]
        weapon=[0,0,13]
        offhand=[0,0,-21]
        hands=[[reach-.322,h+.027,.239],[reach+.291,h-.026,.271]]
        if keeper or knight:
            angle=105 if attack else -16 if hit else 60 if fall else 21 if keeper else 17
            grip=[-.351,h+.024,.382] if keeper else [-.541,h+.068,.362]
            if hit:grip=[-.167,h+.078,.416]
            if attack:grip=[-.491,h+.301,.455]
            weapon=[0,0,angle]
            if keeper:
                hands=[plus(grip,rotate([0,.382,0],weapon)),grip]
                elbows[1]=[reach+.203,h+.152,.332]
            else:
                if attack:
                    grip=[-.937,h+.421,.416]
                    elbows[0]=[-.737,h+.114,.253]
                    weapon=[0,0,82]
                hands[0]=grip
                hands[1]=[.519+reach*.5,h-.039,.316]
                elbows[1]=[.513+reach*.55,h+.274,.153]
            elbows[0]=[reach-.496,h+.245,.074]
        elif brute or devil:
            b=.72 if brute else .42
            elbows=[[reach-b*.864,h+.256,-.018],[reach*.65+b*.92,h+.23,.19]]
            hands=[[reach-b,h-.111,.283],[reach*.52+b,h-.117,.45]]
            weapon=[0,0,122 if attack else -8 if hit else 19]
            if attack:
                hands[0]=[reach-b,h+.211,.298]
                elbows[0][1]+=.133
            if devil:offhand=[0,0,-18 if not attack else 58]
        elif lord or who=='velvet':
            hands[0]=[reach-.518,h+.341,.307]
            hands[1]=[reach+.112,h+.155,.286]
            if attack:
                hands[0]=[reach-.805,h+.593,.15];elbows[0]=[reach-.492,h+.457,.083]
            if hit:hands[1]=[reach+.408,h+.381,.294]
        elif who=='wheels':
            hands[1]=[.388,.774,.093]
        if brute and name=='idle':
            rig(who,'hook',[.006,h-.014,0],[12,-21,9],[14,-41,-4],[[-.768,h+.25,.135],[-.741,h+.104,.387],[.606,h+.175,.203],[.626,h-.175,.451]],legs,[0,0,12])
        rig(who,name,[x,h,0],[14 if brute else 21 if devil else 5,yaw,tilt],[neck+(7 if brute else 0),-33 if brute or devil else -44,tilt*.51],
            [elbows[0],hands[0],elbows[1],hands[1]],legs,weapon,[0,.109,0,0,0,0],offhand)
rig('velvet','sit',[.018,.827,-.033],[10,-13,5],[12,-42,5],
    [[-.314,1.105,.093],[-.407,1.015,.427],[.25,1.075,.207],[.315,1.02,.421]],
    [[-.238,.792,.39],[-.194,.311,.356],-21,[.131,.756,.434],[.228,.295,.526],7],
    deck=[-.043,.85,.397,29,8,-4])
bake()
