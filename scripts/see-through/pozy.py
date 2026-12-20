import sys, os
from PIL import Image, ImageDraw, ImageChops
B=sys.argv[1]; out=sys.argv[2]
L=lambda p,n: Image.open(os.path.join(B,p,n+'.png')).convert('RGBA')
for p in ('pip_baza','pip_mrugniecie','pip_point'):
    print(p,'buty',L(p,'footwear').getchannel('A').getbbox(),'kamizelka',L(p,'topwear').getchannel('A').getbbox())
def lewa(p):
    h=L(p,'handwear'); W,H=h.size; a=Image.new('RGBA',(W,H)); a.paste(h.crop((0,0,500,H)),(0,0)); return a
def prawa(p):
    h=L(p,'handwear'); h=h.copy(); h.paste((0,0,0,0),(0,0,500,h.size[1])); return h
# glowa: oryginal z pip_baza, maska = suma warstw glowy z wypelnionymi dziurami
from PIL import ImageFilter
src=Image.open(os.path.join(B,'pip_baza','src_img.png')).convert('RGBA'); W,H=src.size
m=Image.new('L',(W,H),0)
for n in ('head','face','ears','eyebrow','eyewhite','irides','eyelash','nose','mouth','front hair','back hair'):
    p=os.path.join(B,'pip_baza',n+'.png')
    if os.path.exists(p): m=ImageChops.lighter(m,Image.open(p).getchannel('A').point(lambda v:255 if v>100 else 0))
kam_top=L('pip_baza','topwear').getchannel('A').point(lambda v:255 if v>128 else 0).getbbox()[1]
m=m.filter(ImageFilter.MaxFilter(5))
ImageDraw.floodfill(m,(0,0),128)
m=m.point(lambda v:0 if v==128 else 255)
m.paste(0,(0,kam_top+30,W,H))
m=m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
# biala obwodka: polprzezroczyste jasne piksele przy brzegu wygas
sa=src.load(); ma=m.load()
for y in range(H):
    for x in range(W):
        v=ma[x,y]
        if 0<v<255:
            r,gg,b,_=sa[x,y]
            if min(r,gg,b)>200: ma[x,y]=0

g=src.copy(); g.putalpha(m)
def tulow(p):
    t=L(p,'topwear'); a=t.getchannel('A')
    e=a.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2))
    a2=a.copy(); a2.paste(e.crop((0,705,1024,1024)),(0,705)); t.putalpha(a2); return t
tiles=[]
for nazwa,p in (('w dol','pip_mrugniecie'),('w polowie','pip_point'),('w gorze','pip_baza')):
    c=Image.new('RGBA',(W,H),(120,170,120,255))
    for n in ('tail','legwear','footwear'): c.alpha_composite(L('pip_mrugniecie',n))
    c.alpha_composite(lewa(p))
    c.alpha_composite(tulow('pip_mrugniecie'))
    c.alpha_composite(prawa('pip_mrugniecie'))
    c.alpha_composite(g)
    z=c.crop((0,0,1024,1024)).resize((600,600),Image.LANCZOS)
    ImageDraw.Draw(z).text((8,8),nazwa,fill=(0,0,0,255)); tiles.append(z)
    zz=c.crop((150,300,560,700)).resize((600,585),Image.LANCZOS); tiles.append(zz)
S=Image.new('RGB',(1800,1185),'white')
for i in range(3):
    S.paste(tiles[2*i],(i*600,0)); S.paste(tiles[2*i+1],(i*600,600))
S.save(out)
