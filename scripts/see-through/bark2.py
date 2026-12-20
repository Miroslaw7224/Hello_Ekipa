import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
L=lambda n: Image.open(os.path.join(d,n+'.png')).convert('RGBA')
hand=L('handwear'); W,H=hand.size
lewa=hand.crop((0,0,W//2,H)); la=Image.new('RGBA',(W,H)); la.paste(lewa,(0,0))
prawa=hand.copy(); prawa.paste((0,0,0,0),(0,0,W//2,H))
px,py=385,490
tiles=[]
for ang in (0,12,-12,30):
    c=Image.new('RGBA',(W,H),(120,170,120,255))
    for n in ('tail','legwear','footwear'): c.alpha_composite(L(n))
    c.alpha_composite(la.rotate(ang,resample=Image.BICUBIC,center=(px,py)))
    c.alpha_composite(L('topwear'))
    c.alpha_composite(prawa)
    z=c.crop((200,330,620,650)).resize((630,480),Image.LANCZOS)
    ImageDraw.Draw(z).text((8,8),f'obrot {ang} st.',fill=(0,0,0,255))
    tiles.append(z)
S=Image.new('RGB',(1260,960))
for i,t in enumerate(tiles): S.paste(t,((i%2)*630,(i//2)*480))
S.save(out)
