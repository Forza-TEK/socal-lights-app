import numpy as np, soundfile as sf, subprocess, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1080,1920,30
T_END=17.9
FONT="/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
def F(sz): return ImageFont.truetype(FONT,sz)
# frames (540x960 app) scaled into a phone panel
PW=860; PH=int(PW*960/540); PX=(W-PW)//2; PY=300
def load(n):
    return Image.open(f"frames/{n}.jpg").convert("RGB").resize((PW,PH),Image.LANCZOS)
fr={k:load(k) for k in ["f1_map","f2_search","f3_listing","f4_saved"]}
# logo crop (120px at 210..330 x 420..540 in 540x960 shot)
lg=Image.open("frames/logo_shot.jpg").convert("RGB").crop((210,420,330,540)).resize((420,420),Image.LANCZOS)
m=Image.new("L",(420,420),0); ImageDraw.Draw(m).ellipse((6,6,414,414),fill=255)
logo=Image.new("RGBA",(420,420),(0,0,0,0)); logo.paste(lg,(0,0),m)
# segments: (start,end,frame,caption)
segs=[(0,4.9,"f1_map","A 90-foot tree with\nsnow in Newport Beach"),
      (4.9,7.0,"f2_search","Find events near you"),
      (7.0,11.0,"f3_listing","Nightly thru Dec 27"),
      (11.0,12.9,"f4_saved","Tap the heart to save it")]
taps=[(5.7,7.0,(200,103)),(11.35,12.6,(45,920))]  # time window, app coords (540x960)
def bg(t):
    img=Image.new("RGB",(W,H),(14,12,28))
    d=ImageDraw.Draw(img)
    for y in range(0,H,8):
        c=int(14+22*(y/H)); d.rectangle((0,y,W,y+8),fill=(c,12,28+int(30*y/H)))
    return img
def cap(img,text,a=1.0):
    d=ImageDraw.Draw(img,"RGBA")
    lines=text.split("\n"); y=70
    for ln in lines:
        f=F(78); w=d.textlength(ln,font=f)
        d.text(((W-w)/2+3,y+4),ln,font=f,fill=(0,0,0,int(160*a)))
        d.text(((W-w)/2,y),ln,font=f,fill=(255,255,255,int(255*a)))
        y+=100
def frame_at(t):
    if t>=12.9:
        img=bg(t); d=ImageDraw.Draw(img,"RGBA")
        k=min(1,(t-12.9)/0.4)
        s=1+0.02*(t-12.9)
        lw=int(420*s); l=logo.resize((lw,lw),Image.LANCZOS)
        img.paste(l,((W-lw)//2,430),l)
        for i,(txt,sz,col,yy) in enumerate([("socallights.app",84,(255,214,102),930),("Free Christmas lights &\nholiday events near you",56,(255,255,255),1080)]):
            for j,ln in enumerate(txt.split("\n")):
                f=F(sz); w=d.textlength(ln,font=f)
                d.text(((W-w)/2,yy+j*72),ln,font=f,fill=col+(int(255*k),))
        # badge
        bx,by,bw,bh=330,1400,420,120
        d.rounded_rectangle((bx,by,bx+bw,by+bh),22,fill=(0,0,0,int(255*k)),outline=(160,160,160,int(255*k)),width=3)
        f1=F(26);f2=F(44)
        d.text((bx+40,by+16),"Download on the",font=f1,fill=(255,255,255,int(255*k)))
        d.text((bx+40,by+48),"App Store",font=f2,fill=(255,255,255,int(255*k)))
        return img
    seg=[s for s in segs if s[0]<=t<s[1]][0]
    img=bg(t)
    app=fr[seg[2]]
    z=1+0.03*((t-seg[0])/(seg[1]-seg[0]))
    zw,zh=int(PW*z),int(PH*z)
    a=app.resize((zw,zh),Image.LANCZOS).crop(((zw-PW)//2,(zh-PH)//2,(zw-PW)//2+PW,(zh-PH)//2+PH))
    mask=Image.new("L",(PW,PH),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,PW,PH),48,fill=255)
    img.paste(a,(PX,PY),mask)
    d=ImageDraw.Draw(img,"RGBA")
    d.rounded_rectangle((PX-4,PY-4,PX+PW+4,PY+PH+4),52,outline=(255,255,255,70),width=4)
    # fade-in of caption
    ca=min(1,(t-seg[0])/0.25)
    cap(img,seg[3],ca)
    for (t0,t1,(ax,ay)) in taps:
        if t0<=t<t1:
            p=(t-t0)/(t1-t0)
            cx=PX+ax*PW/540; cy=PY+ay*PH/960
            r=34+26*math.sin(p*math.pi*2)**2
            d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,200,40,110),outline=(255,214,102,255),width=7)
            tw=d.textlength("TAP",font=F(34))
            d.rounded_rectangle((cx-60,cy+70,cx+60,cy+120),25,fill=(255,200,40,235))
            d.text((cx-tw/2,cy+76),"TAP",font=F(34),fill=(30,20,0,255))
    return img
# crossfade at segment boundaries
def frame(t):
    img=frame_at(min(t,T_END-0.001))
    for b in [4.9,7.0,11.0,12.9]:
        if 0<=t-b<0.2:
            prev=frame_at(b-0.001)
            img=Image.blend(prev,img,(t-b)/0.2)
    return img
# audio: narration + soft bells (Jingle Bells, public domain tune)
nar,sr=sf.read("narr.wav"); 
N=int(T_END*sr); aud=np.zeros(N); aud[:len(nar)]+=nar*0.95
bpm=116; beat=60/bpm
E,G,C,D,Fn=659.25,783.99,523.25,587.33,698.46
mel=[(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4),
     (Fn,1),(Fn,1),(Fn,1.5),(Fn,.5),(Fn,1),(E,1),(E,1),(E,.5),(E,.5),(E,1),(D,1),(D,1),(E,1),(D,2),(G,2)]
mus=np.zeros(N); t0=0.3; 
while t0<T_END-1:
    for f,b in mel:
        d=b*beat; 
        if t0>=T_END-0.5: break
        n=np.arange(int(1.2*sr))/sr
        tone=(np.sin(2*np.pi*f*n)+0.4*np.sin(2*np.pi*2*f*n)+0.15*np.sin(2*np.pi*3.01*f*n))*np.exp(-n*4.0)
        i=int(t0*sr); j=min(N,i+len(tone)); mus[i:j]+=tone[:j-i]*0.5
        t0+=d
mus/=max(1e-6,np.abs(mus).max()); 
fade=np.minimum(1,np.minimum(np.arange(N)/(sr*0.5),(N-np.arange(N))/(sr*1.2)))
aud=aud+mus*0.11*fade
aud/=max(1,np.abs(aud).max()/0.95)
sf.write("mix.wav",aud,sr)
# render frames to ffmpeg
cmd=["/usr/local/bin/ffmpeg","-y","-hide_banner","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i","mix.wav",
     "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-t",str(T_END),"-movflags","+faststart","camp_short.mp4"]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(int(T_END*FPS)):
    p.stdin.write(frame(i/FPS).tobytes())
p.stdin.close(); p.wait(); print("done")
