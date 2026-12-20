import sys, os
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; names=sys.argv[3:]
tiles=[]
for n in names:
    p=os.path.join(d,n+'.png')
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGBA'); im.thumbnail((420,460))
    bg=Image.new('RGBA',(420,490),(120,170,120,255)); bg.alpha_composite(im,(0,30))
    ImageDraw.Draw(bg).text((5,5),n+' '+str(Image.open(p).size),fill=(0,0,0,255)); tiles.append(bg)
cols=4; rows=(len(tiles)+cols-1)//cols
S=Image.new('RGBA',(420*cols,490*rows),(255,255,255,255))
for i,t in enumerate(tiles): S.paste(t,((i%cols)*420,(i//cols)*490))
S.convert('RGB').save(out)
