import random, math, os
from playwright.sync_api import sync_playwright
def R(x,y,w,h,f,extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}" {extra}/>'
def C(x,y,r,f,extra=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {extra}/>'
def P(d,f,extra=''): return f'<path d="{d}" fill="{f}" {extra}/>'
def E(x,y,rx,ry,f,extra=''): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" {extra}/>'
def L(x1,y1,x2,y2,s,w,extra=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{s}" stroke-width="{w}" stroke-linecap="round" {extra}/>'
def grad(i,stops,v=True):
    s=''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{0 if v else 1}" y2="{1 if v else 0}">{s}</linearGradient>'
def rad(i,c,a=1): return f'<radialGradient id="{i}"><stop offset="0" stop-color="{c}" stop-opacity="{a}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
def sky(a,b,c): return '<defs>'+grad('sky',[(0,a,1),(.6,b,1),(1,c,1)])+'</defs>'+R(0,0,1280,720,'url(#sky)')
def stars(n,seed,ymax=400):
    r=random.Random(seed); return ''.join(C(r.random()*1280,r.random()*ymax,r.choice([1,1,1.5,2.2]),'#fff',f'opacity="{r.uniform(.3,.9):.2f}"') for _ in range(n))
def moon(x,y,r): return '<defs>'+rad('mg','#fff4d6',.55)+'</defs>'+C(x,y,r*4,'url(#mg)')+C(x,y,r,'#fff6df')
def rain(seed,n=340,op=.45,box=(0,0,1280,720)):
    r=random.Random(seed); x0,y0,w,h=box
    return ''.join(L(x,y,x-7,y+r.uniform(18,38),'#cfe2ff',r.choice([1.4,2]),f'opacity="{r.uniform(.15,op):.2f}"') for x,y in ((x0+r.random()*w,y0+r.random()*h) for _ in range(n)))
def snow(seed,n=420):
    r=random.Random(seed); return ''.join(C(r.random()*1280,r.random()*720,r.choice([1.5,2,2.5,3,5]),'#fff',f'opacity="{r.uniform(.35,.95):.2f}"') for _ in range(n))
def pine(x,y,h,f,cap=None):
    s=''
    for i in range(4):
        t=y-h+i*h*.2; w=h*(.12+.07*i); b=t+h*.36
        s+=P(f'M{x},{t} L{x+w},{b} L{x-w},{b} Z',f)
        if cap: s+=P(f'M{x},{t} L{x+w*.45},{t+h*.16} L{x},{t+h*.12} L{x-w*.45},{t+h*.16} Z',cap,'opacity=".75"')
    return s+R(x-h*.03,y-h*.05,h*.06,h*.08,f)
def sea(top,mx,seed):
    s='<defs>'+grad('sea',[(0,'#1d5470',1),(1,'#071a2b',1)])+'</defs>'+R(0,top,1280,720-top,'url(#sea)')
    r=random.Random(seed)
    for i in range(170):
        y=top+4+r.random()**1.4*(720-top-4); spread=20+(y-top)*.55; x=mx+r.gauss(0,spread*.5)
        s+=L(x,y,x+r.uniform(10,60),y,'#ffe9bd',r.choice([2,3]),f'opacity="{r.uniform(.2,.75):.2f}"')
    return s
def tide():
    s=sky('#0b1638','#3b3a6e','#c9776f')+stars(90,1,230)+moon(930,190,52)+sea(400,930,2)
    s+=P('M1280,150 C1190,180 1170,300 1100,340 C1050,380 1060,420 1010,460 L1280,500 Z','#141b34')
    s+=P('M0,520 C300,470 520,610 800,590 C1000,575 1150,520 1280,540 L1280,720 L0,720 Z','#caa27d')
    s+=P('M0,520 C300,470 520,610 800,590 C1000,575 1150,520 1280,540','none','stroke="#fdeede" stroke-width="7" opacity=".8"')
    for x,y,rx,ry,c in [(1010,660,92,34,'#3d3a4d'),(1006,608,70,28,'#56516a'),(1014,566,52,22,'#6d6781'),(1008,533,34,16,'#8a839c'),(880,682,42,18,'#4a4660'),(1135,676,56,24,'#46425a')]:
        s+=E(x,y,rx,ry,c)+E(x-rx*.2,y-ry*.35,rx*.5,ry*.3,'#fff','opacity=".16"')
    return s
def greenhouse():
    s=sky('#071220','#12303c','#24514a')+'<defs>'+rad('gl','#ffc766',.75)+'</defs>'
    s+=C(900,470,430,'url(#gl)')
    s+=R(0,600,1280,120,'#0b1d17')
    s+=P('M620,610 L620,340 L900,170 L1180,340 L1180,610 Z','#f6b658','opacity=".88"')
    for x in range(620,1181,70): s+=L(x,340 if x<=620 or x>=1180 else 340,x,610,'#183328',7)
    for x in range(690,1181,70): s+=L(x,340-170*(1-abs(x-900)/280),x,340,'#183328',6)
    s+=L(620,340,1180,340,'#183328',10)+L(620,470,1180,470,'#183328',6)+P('M620,610 L620,340 L900,170 L1180,340 L1180,610 Z','none','stroke="#183328" stroke-width="13" stroke-linejoin="round"')
    r=random.Random(5)
    for x in range(650,1170,62):
        s+=P(f'M{x-18},610 L{x+18},610 L{x+12},575 L{x-12},575 Z','#5a2f1c')
        for k in range(9):
            a=r.uniform(-1.3,1.3); l=r.uniform(30,75); s+=E(x+math.sin(a)*l*.6,572-math.cos(a)*l*.6,9,l*.4,'#1f4a31',f'transform="rotate({math.degrees(a):.0f} {x+math.sin(a)*l*.6} {572-math.cos(a)*l*.6})"')
    for i in range(60):
        x=r.choice([r.uniform(0,640),r.uniform(1180,1280)]); s+=E(x,r.uniform(610,720),r.uniform(20,55),r.uniform(12,30),r.choice(['#12301f','#173a27','#0e271a']))
    return s+rain(3,420,.55)
def snowfall():
    s=sky('#0c1b3f','#2b4a7c','#8fb0d4')+stars(110,4,300)+moon(1010,150,46)
    s+=P('M0,470 L240,300 L420,440 L640,260 L900,450 L1100,330 L1280,430 L1280,720 L0,720 Z','#3d5c8a')
    r=random.Random(8)
    for x in range(0,1320,52): s+=pine(x+r.uniform(-15,15),560+r.uniform(-20,20),r.uniform(90,150),'#1c3559')
    s+=P('M0,560 C260,500 520,600 800,555 C1000,525 1160,590 1280,560 L1280,720 L0,720 Z','#d9e6f5')
    for x,h in [(700,280),(820,390),(960,300),(1090,430),(1215,320)]: s+=pine(x,690,h,'#102443','#eef5ff')
    return s+snow(9)
def quietsea():
    s=sky('#050c24','#122a55','#3f6f96')+stars(170,11,330)+moon(900,180,60)+sea(390,900,12)
    s+=P('M0,560 C200,500 420,600 640,640 C860,680 1080,650 1280,690 L1280,720 L0,720 Z','#10182c')
    for x,y in [(860,585),(1010,585)]: s+=L(x,y,x,y+90,'#080d1a',14)
    for y,w in [(520,12),(548,12),(592,18)]: s+=L(840,y,1030,y,'#080d1a',w)
    s+=L(860,515,860,590,'#080d1a',10)+L(1010,515,1010,590,'#080d1a',10)
    r=random.Random(3)
    for i in range(260):
        x=r.choice([r.uniform(0,620),r.uniform(1060,1280)]); y=600+r.uniform(0,120); s+=L(x,y,x+r.uniform(-16,16),y-r.uniform(25,70),'#0a1122',3)
    return s
def switchoff():
    s=sky('#0a0d20','#1b1c3c','#2d2440'); r=random.Random(14)
    for i in range(110): s+=C(r.uniform(480,1260),r.uniform(130,560),r.uniform(8,34),r.choice(['#ffb45c','#ff8f6b','#7fb2ff','#ffd98a']),f'opacity="{r.uniform(.12,.45):.2f}" style="filter:blur(5px)"')
    s+=rain(15,300,.6)
    for i in range(130): s+=E(r.uniform(520,1250),r.uniform(20,600),r.uniform(2,6),r.uniform(3,9),'#dbe8ff',f'opacity="{r.uniform(.25,.7):.2f}"')
    for x in [500,880,1245]: s+=R(x,0,22,640,'#0b0a14')
    s+=R(480,300,800,16,'#0b0a14')+R(0,615,1280,105,'#151019')
    s+='<defs>'+rad('lg','#ffbe6a',.8)+'</defs>'+C(1100,500,230,'url(#lg)')
    s+=P('M1045,500 L1155,500 L1130,425 L1070,425 Z','#ffd08a')+L(1100,500,1100,610,'#2a1c17',10)+E(1100,612,48,10,'#2a1c17')
    s+=R(760,560,110,55,'#3a2c3c','rx="10"')+P('M870,572 q34,14 0,30','none','stroke="#3a2c3c" stroke-width="9"')
    for k in (0,30): s+=P(f'M{795+k},550 q-14,-24 0,-46 q14,-22 0,-44','none','stroke="#fff" stroke-width="4" opacity=".3"')
    return s
def cabin():
    s=sky('#04101f','#0c2a3d','#27506a')+stars(150,17,360)
    for i,(c,y) in enumerate([('#54f0a8',120),('#3fd0d8',175),('#8a7cff',75)]):
        s+=P(f'M-50,{y+60} C250,{y-90} 500,{y+130} 780,{y} S1150,{y-60} 1340,{y+20}','none',f'stroke="{c}" stroke-width="58" opacity=".22" style="filter:blur(16px)"')
    r=random.Random(18)
    for x in range(0,1320,60): s+=pine(x+r.uniform(-18,18),540+r.uniform(-25,15),r.uniform(110,190),'#0d2337')
    s+=P('M0,540 C300,500 600,580 900,545 C1100,520 1200,560 1280,550 L1280,720 L0,720 Z','#c5d6ea')
    s+='<defs>'+rad('wg','#ffb450',.75)+'</defs>'+E(940,590,320,130,'url(#wg)')
    s+=R(790,430,300,170,'#3a2118')
    for y in range(450,600,24): s+=L(790,y,1090,y,'#24130d',4)
    s+=P('M750,445 L940,295 L1130,445 Z','#2a1710')+P('M740,448 L940,285 L1140,448 L1105,448 L940,322 L775,448 Z','#eef5ff')
    s+=R(1020,305,40,75,'#4a2b20')+R(1012,295,56,16,'#eef5ff','rx="6"')
    for x in (825,1000): s+=R(x,475,62,62,'#ffc766')+L(x+31,475,x+31,537,'#3a2118',6)+L(x,506,x+62,506,'#3a2118',6)
    s+=R(912,490,56,110,'#6b3a22','rx="4"')
    for x,y,k in [(1040,260,14),(1062,222,19),(1095,185,25)]: s+=C(x,y,k,'#dbe6f5','opacity=".25" style="filter:blur(4px)"')
    s+=pine(690,640,260,'#0a1a2c','#eef5ff')+pine(1200,660,320,'#0a1a2c','#eef5ff')
    return s+snow(19,260)
def lighthouse():
    s=sky('#060a1f','#1a2050','#57568a')+stars(130,21,330)+sea(470,1000,22)
    s+='<defs>'+grad('b1',[(0,'#fff0b8',0),(1,'#fff0b8',.7)],False)+grad('b2',[(0,'#fff0b8',.7),(1,'#fff0b8',0)],False)+rad('lg2','#fff0b8',.9)+'</defs>'
    s+=P('M1000,205 L420,120 L420,330 Z','url(#b1)')+P('M1000,205 L1280,150 L1280,280 Z','url(#b2)')
    s+=P('M760,720 C820,600 880,520 960,510 L1060,505 C1150,520 1200,600 1280,610 L1280,720 Z','#0c0f22')
    s+=P('M955,515 L975,235 L1030,235 L1050,515 Z','#eae6f0')
    for y,h in [(300,45),(400,48)]:
        l=975-20*(y-235)/280; rr=1030+20*(y-235)/280
        s+=P(f'M{l},{y} L{rr},{y} L{rr+3},{y+h} L{l-3},{y+h} Z','#9c3b4a')
    s+=R(962,226,81,14,'#20223a')+R(978,188,48,40,'#ffe9a0')+P('M970,190 L1002,160 L1035,190 Z','#20223a')+C(1002,207,90,'url(#lg2)')+R(993,460,20,45,'#20223a','rx="9"')
    return s
def beachlight():
    s=sky('#050b24','#18356a','#5f86a8')+stars(120,31,300)+moon(760,175,46)+sea(420,760,32)
    s+='<defs>'+grad('bb1',[(0,'#fff0b8',0),(1,'#fff0b8',.55)],False)+rad('lg3','#fff0b8',.85)+'</defs>'
    s+=P('M1062,262 L640,205 L640,330 Z','url(#bb1)','opacity=".8"')
    s+=P('M760,560 C900,470 980,440 1040,436 L1110,432 C1180,440 1230,490 1280,500 L1280,560 Z','#0b1328')
    s+=P('M1040,440 L1054,270 L1092,270 L1106,440 Z','#e9e6f0')
    for y,h in [(310,34),(372,36)]:
        l=1054-10*(y-270)/170; rr=1092+10*(y-270)/170
        s+=P(f'M{l},{y} L{rr},{y} L{rr+2},{y+h} L{l-2},{y+h} Z','#9c3b4a')
    s+=R(1046,262,54,11,'#1c1f38')+R(1058,232,30,32,'#ffe9a0')+P('M1052,234 L1073,212 L1094,234 Z','#1c1f38')+C(1073,248,70,'url(#lg3)')
    s+=P('M0,640 C220,585 520,610 800,630 C980,640 1150,610 1280,600 L1280,720 L0,720 Z','#caa985')
    s+=P('M0,640 C220,585 520,610 800,630 C980,640 1150,610 1280,600','none','stroke="#fdeede" stroke-width="6" opacity=".7"')
    s+=R(930,632,250,14,'#2a2030','rx="6"')+R(950,646,12,40,'#2a2030')+R(1150,646,12,40,'#2a2030')+R(930,596,250,12,'#2a2030','rx="5"')
    s+=P('M930,610 L1180,610 L1180,634 L930,634 Z','#3a2d3c','opacity=".9"')
    return s
def library():
    s=sky('#140d12','#241519','#2f1c18'); r=random.Random(25)
    for sx,w in [(470,200),(1110,170)]:
        s+=R(sx-8,0,w+16,640,'#22120d')
        for sh in range(5):
            y=40+sh*120; x=sx
            while x<sx+w-14:
                bw=r.randint(14,28); bh=r.randint(70,104); s+=R(x,y+104-bh,bw-3,bh,r.choice(['#7a2e2e','#2f4f4a','#8a6a2f','#3b3560','#6b4630','#a2553b'])); s+=R(x,y+104-bh+12,bw-3,5,'#e7c987','opacity=".6"'); x+=bw
            s+=R(sx-8,y+104,w+16,13,'#4a2a1a')
    s+='<defs>'+grad('win',[(0,'#10224a',1),(1,'#3a5a86',1)])+'<clipPath id="w"><path d="M720,520 L720,210 A170,170 0 0 1 1060,210 L1060,520 Z"/></clipPath>'+rad('lg3','#ffbd62',.85)+'</defs>'
    s+=P('M720,520 L720,210 A170,170 0 0 1 1060,210 L1060,520 Z','url(#win)')+'<g clip-path="url(#w)">'+rain(26,170,.8,(720,30,360,500))+'</g>'
    s+=P('M720,520 L720,210 A170,170 0 0 1 1060,210 L1060,520 Z','none','stroke="#5a3320" stroke-width="18"')+L(890,40,890,520,'#5a3320',9)+L(720,215,1060,215,'#5a3320',9)+L(720,370,1060,370,'#5a3320',9)
    s+=R(0,630,1280,90,'#1b0f0c')+C(1070,430,260,'url(#lg3)')
    s+=R(810,440,170,170,'#5c2330','rx="60"')+R(775,540,240,90,'#6e2b3a','rx="30"')+R(762,515,55,120,'#7d3343','rx="26"')+R(975,515,55,120,'#7d3343','rx="26"')
    s+=P('M1040,430 L1120,430 L1102,365 L1058,365 Z','#ffd08a')+L(1080,430,1080,632,'#c9964f',8)+E(1080,636,38,8,'#c9964f')
    return s
def nighttrain():
    s=sky('#071428','#1b3358','#6f8fb8')+stars(130,31,320)+moon(220,140,40)
    s+=P('M0,470 L200,330 L400,450 L620,300 L860,440 L1080,320 L1280,430 L1280,720 L0,720 Z','#2f4a78')
    r=random.Random(32)
    for x in range(0,1320,55): s+=pine(x+r.uniform(-15,15),560+r.uniform(-20,15),r.uniform(100,170),'#142a4d')
    s+=P('M0,560 C300,520 600,600 900,560 C1100,535 1200,580 1280,565 L1280,720 L0,720 Z','#dfeaf7')
    s+=P('M-20,640 C300,600 700,640 1300,590','none','stroke="#8aa0bd" stroke-width="10"')
    x0=130
    s+=R(x0-20,520,1100,18,'#0b1930','rx="6"')
    for i in range(5):
        x=x0+i*215
        s+=R(x,430,200,92,'#1f6b4a','rx="14"')+R(x,500,200,14,'#134430')
        for j in range(3): s+=R(x+16+j*60,448,46,42,'#ffcb6b','rx="8"')
        s+='<defs>'+rad('tg%d'%i,'#ffb450',.5)+'</defs>'+E(x+100,520,150,60,'url(#tg%d)'%i)
    s+=R(x0-60,455,50,67,'#1a5a3e','rx="10"')+C(x0-35,420,16,'#ffe9a8')
    s+=pine(80,700,330,'#0a1a2c','#eef5ff')+pine(1210,700,360,'#0a1a2c','#eef5ff')
    return s+snow(33,380)
def porch():
    s=sky('#0a1426','#1c3048','#3f5a6c')
    r=random.Random(41)
    for x in range(0,720,58): s+=pine(x+r.uniform(-18,18),590+r.uniform(-20,20),r.uniform(120,210),'#122536')
    s+=R(0,590,1280,130,'#0c1c1e')+P('M430,720 C540,660 640,620 760,610 L820,610 C740,640 700,690 690,720 Z','#3c4a55')
    s+='<defs>'+rad('pl','#ffbd62',.8)+'</defs>'+C(960,430,400,'url(#pl)')
    s+=R(720,250,520,360,'#3d261c')
    for y in range(270,610,26): s+=L(720,y,1240,y,'#2a180f',3)
    s+=R(1070,330,120,130,'#ffcb6b','rx="6"')+L(1130,330,1130,460,'#3d261c',7)+L(1070,395,1190,395,'#3d261c',7)
    s+=P('M650,265 L980,110 L1310,265 Z','#241610')+R(660,255,640,24,'#4a2c1c')
    for x in (740,1225): s+=R(x,278,18,330,'#56331f')
    s+=R(690,600,580,26,'#6b4128')+R(690,626,580,30,'#3a2317')
    s+=R(860,420,130,150,'#6e2b3a','rx="34"')+R(845,520,165,55,'#86394a','rx="20"')+L(865,570,865,600,'#2a180f',12)+L(990,570,990,600,'#2a180f',12)
    s+=L(800,278,800,340,'#1a100a',5)+R(778,340,44,56,'#ffe09a','rx="8"')+P('M772,342 L800,320 L828,342 Z','#1a100a')+R(776,394,48,10,'#1a100a')+C(800,368,100,'url(#pl)')
    s+=E(1055,585,40,20,'#8a5a3a')+C(1090,578,17,'#8a5a3a')+P('M1080,566 l4,-16 l10,12 Z M1096,562 l12,-12 l2,18 Z','#8a5a3a')
    return s+rain(42,420,.6,(0,0,660,720))+rain(43,90,.6,(660,270,620,450))
def ferry():
    s=sky('#081030','#24366a','#8a6a8c')+stars(150,51,320)+moon(1080,130,48)+sea(430,1080,52)
    for x,w,h in [(560,190,55),(760,110,32),(1190,200,70)]:
        s+=P(f'M{x-w/2},432 Q{x},{432-h*2} {x+w/2},432 Z','#141d3c')
        r=random.Random(x)
        for i in range(6): s+=pine(x+r.uniform(-w*.3,w*.3),432-h*.6+r.uniform(-8,8),r.uniform(30,55),'#0f1730')
    s+='<defs>'+rad('fy','#ffbd62',.6)+'</defs>'+E(880,560,330,150,'url(#fy)')
    s+=P('M620,545 L1160,545 L1110,630 Q890,652 680,630 Z','#e8eef8')
    s+=P('M646,588 L1135,588 L1122,610 Q890,628 662,610 Z','#1f6b4a')
    s+=R(720,475,360,70,'#f4f6fb','rx="16"')+R(800,420,190,58,'#dfe6f3','rx="14"')
    s+=R(940,370,44,55,'#1f6b4a','rx="8"')+R(940,370,44,12,'#10202c')
    for x in range(745,1050,52): s+=C(x+12,510,15,'#ffcb6b')
    for x in range(820,965,48): s+=R(x,434,30,28,'#ffcb6b','rx="6"')
    for i,(x,y,k) in enumerate([(950,345,16),(920,310,22),(875,280,28)]): s+=C(x,y,k,'#dbe6f5','opacity=".22" style="filter:blur(5px)"')
    for y,x1,x2 in [(652,600,1200),(672,660,1130),(696,720,1040)]: s+=L(x1,y,x2,y,'#ffd98a',3,'opacity=".3"')
    return s
def garden():
    s=sky('#08122e','#223a6b','#7d97c2')+stars(140,61,300)+moon(1130,120,40)
    r=random.Random(62)
    for x in range(0,1320,58): s+=pine(x+r.uniform(-15,15),440+r.uniform(-20,15),r.uniform(90,150),'#152a4e')
    s+=R(0,420,1280,120,'#3d4a66')
    for y in range(440,540,24):
        for x in range(-40,1300,74): s+=R(x+(y//24%2)*37,y,70,20,'#4a5876','rx="4"')
    s+=R(0,406,1280,22,'#eef5ff','rx="11"')
    s+=P('M0,530 C300,500 600,560 900,525 C1100,505 1200,540 1280,530 L1280,720 L0,720 Z','#dfeaf7')
    s+=P('M640,720 C700,650 800,610 880,560 L950,560 C900,620 870,660 880,720 Z','#b9cbe4')
    s+='<defs>'+rad('gw','#ffbd62',.75)+'</defs>'+E(1040,450,300,260,'url(#gw)')
    s+=R(940,380,220,180,'#4a2c1c')+P('M905,390 Q1050,230 1195,390 Z','#eef5ff')
    for x in (962,1070): s+=R(x,420,68,80,'#ffcb6b','rx="30"')+L(x+34,420,x+34,500,'#4a2c1c',6)
    s+=R(1028,505,44,55,'#2a180f','rx="6"')
    s+=L(760,380,760,610,'#10182c',14)+R(736,322,48,62,'#ffe09a','rx="10"')+P('M726,326 L760,296 L794,326 Z','#10182c')+C(760,353,150,'url(#gw)')+E(760,612,34,10,'#10182c')
    s+=P('M620,560 q-8,-110 4,-170 m-2,70 l-46,-52 m46,20 l44,-60 m-44,110 l-60,-20','none','stroke="#1a1a2e" stroke-width="12" stroke-linecap="round"')
    for x,y in [(578,405),(666,378),(562,438),(624,386)]: s+=E(x,y,22,8,'#eef5ff')
    return s+snow(63,420)
def teahouse():
    s=sky('#0a1226','#1b2c48','#46607a')
    r=random.Random(71)
    for x in range(-20,1320,64): s+=pine(x+r.uniform(-15,15),470+r.uniform(-25,20),r.uniform(110,190),'#0f2236')
    s+=P('M0,520 C300,470 600,520 900,490 C1100,470 1200,500 1280,490 L1280,720 L0,720 Z','#10201f')
    s+=P('M120,720 C260,650 420,610 560,590 L640,590 C520,630 430,670 400,720 Z','#3e4c58')
    s+='<defs>'+rad('tg','#ffbd62',.8)+'</defs>'+C(860,430,380,'url(#tg)')
    s+=R(700,330,330,210,'#4a2d1e')+R(700,520,330,22,'#2a180f')
    s+=P('M640,345 C700,330 740,300 780,250 L950,250 C990,300 1030,330 1090,345 L1060,372 C1000,360 960,330 940,300 L790,300 C770,330 730,360 670,372 Z','#1c1a24')
    s+=P('M600,372 Q865,300 1130,372 L1130,392 Q865,330 600,392 Z','#2a2634')
    for x in (730,870):
        s+=R(x,410,110,100,'#ffd98a','rx="6"')+L(x+55,410,x+55,510,'#4a2d1e',6)+L(x,460,x+110,460,'#4a2d1e',6)
    s+=R(1000,450,32,92,'#2a180f','rx="4"')
    for x,y in [(540,520),(470,560),(380,600)]:
        s+=L(x,y-70,x,y-30,'#1a100a',3)+E(x,y-18,16,22,'#ffb454')+C(x,y-18,70,'url(#tg)','opacity=".6"')
    s+=P('M1190,560 q10,-120 -4,-210 m6,90 l-50,-60 m52,20 l46,-70','none','stroke="#0a1618" stroke-width="12" stroke-linecap="round"')
    for x,y,rr in [(1135,380,20),(1236,340,24),(1148,430,18)]: s+=E(x,y,rr,8,'#2c4a3a')
    for x in range(640,1100,36): s+=L(x,392,x-6,440,'#cfe2ff',2,'opacity=".4"')
    return s+rain(72,520,.6)
V=[('NEWID','beachlight',beachlight,['Lighthouse','Waves'],'Guided Sleep Meditation','Ocean Waves'),
('VEncS2O1rXo','teahouse',teahouse,['Evening','Tea House'],'Guided Sleep Story','Gentle Rain'),
('K1Nbk6uAsr0','garden',garden,['Snowy','Garden'],'Guided Sleep Meditation','Soft Snow'),
('eAcvRgu5kvo','ferry',ferry,['Night','Ferry'],'Guided Sleep Meditation','Ocean Waves'),
('AZv8aECYZrY','porch',porch,['Porch','Rain'],'Guided Sleep Meditation','Gentle Rain'),
('D6mtZDLhxvo','train',nighttrain,['Last Train','Through Snow'],'Guided Sleep Story','Soft Snow'),
('euiEeLb0fbY','tide',tide,['Set It','Down'],'Guided Sleep Meditation','Ocean Waves'),
('iJsasqPnoLo','greenhouse',greenhouse,['Greenhouse','Rain'],'Guided Sleep Meditation','Gentle Rain'),
('vUkZ5qe-YEQ','snowfall',snowfall,['Quiet','Snowfall'],'Guided Sleep Meditation','Soft Snow'),
('VlzXwikOZRQ','quietsea',quietsea,['The Quiet','Sea'],'Guided Sleep Story','Ocean Waves'),
('Lt3VTnqttss','switchoff',switchoff,["Can’t","Switch Off?"],'Guided Sleep Meditation','Rain'),
('p0qPOdRgUnI','cabin',cabin,['Snowy','Cabin'],'Guided Sleep Story','Soft Snow'),
('TesZbR5hN5c','lighthouse',lighthouse,['Let Stress','Rest'],'Guided Sleep Meditation','Ocean Waves'),
('dnaFGUArMiI','library',library,['Rainy','Library'],'Guided Sleep Story','Gentle Rain')]
CSS="body{margin:0;overflow:hidden;font-family:Lora,serif;color:#fff} .a{position:absolute;white-space:nowrap}"
def page(v,square):
    vid,key,fn,lines,kind,amb=v; art=fn()
    size=min(128,int(1050/max(len(l) for l in lines)))
    if not square:
        return f'''<style>{CSS}</style><svg width="1280" height="720" viewBox="0 0 1280 720">{art}<defs>{grad('sh',[(0,'#030615',.88),(.45,'#030615',.6),(.72,'#030615',0)],False)}</defs>{R(0,0,1280,720,'url(#sh)')}</svg>
<div class="a" style="left:64px;top:52px;background:#ffd479;color:#14182e;font:700 38px Lora;padding:10px 26px;border-radius:40px">1 HOUR</div>
<div class="a" style="left:62px;top:180px;font:700 {size}px/1.05 Lora;text-shadow:0 6px 26px #000c">{lines[0]}<br><span style="color:#ffe3a6">{lines[1]}</span></div>
<div class="a" style="left:66px;top:{210+int(size*2.1)}px;font:600 38px Lora;text-shadow:0 3px 12px #000">{kind}<br><span style="font:400 31px Lora;opacity:.85">{amb}</span></div>
<div class="a" style="left:66px;bottom:36px;font:600 24px Lora;letter-spacing:5px;opacity:.9">RELAXATION MEDITATION</div>'''
    size=min(190,int(1500/max(len(l) for l in lines)))
    return f'''<style>{CSS}</style><div class="a" style="left:0;top:0;width:1400px;height:1400px;overflow:hidden"><svg width="1400" height="1400" viewBox="{ {'quietsea':500,'cabin':520,'greenhouse':540,'lighthouse':520,'library':530,'switchoff':540,'tide':520,'snowfall':540,'train':300,'porch':520,'ferry':520,'garden':520,'teahouse':520,'beachlight':520}[key] } 0 720 720">{art}</svg></div>
<div class="a" style="left:0;top:0;width:1400px;height:1400px;background:linear-gradient(#030615e6,#03061573 36%,transparent 55%,transparent 82%,#030615cc)"></div>
<div class="a" style="left:0;width:1400px;top:70px;text-align:center;font:700 {size}px/1.05 Lora;text-shadow:0 6px 30px #000c">{lines[0]}<br><span style="color:#ffe3a6">{lines[1]}</span></div>
<div class="a" style="left:0;width:1400px;bottom:140px;text-align:center"><span style="background:#ffd479;color:#14182e;font:700 56px Lora;padding:14px 40px;border-radius:60px">1 HOUR SLEEP</span></div>
<div class="a" style="left:0;width:1400px;bottom:50px;text-align:center;font:600 38px Lora;letter-spacing:8px">RELAXATION MEDITATION</div>'''
os.makedirs('out',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch()
    for square,w,h,scale,suf in [(False,1280,720,1,'16x9'),(True,1400,1400,2,'sq')]:
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=scale)
        for v in V:
            open('p.html','w').write('<meta charset="utf-8">'+page(v,square)); pg.goto('file://'+os.path.abspath('p.html')); pg.evaluate('document.fonts.ready')
            pg.screenshot(path=f'out/{v[1]}-{suf}.jpg',type='jpeg',quality=90 if not square else 88)
    b.close()
