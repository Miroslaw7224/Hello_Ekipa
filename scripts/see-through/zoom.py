import sys
from PIL import Image
p,out=sys.argv[1],sys.argv[2]; box=tuple(int(x) for x in sys.argv[3].split(','))
im=Image.open(p).convert('RGBA').crop(box)
bg=Image.new('RGBA',im.size,(120,170,120,255)); bg.alpha_composite(im)
bg=bg.resize((bg.width*2,bg.height*2),Image.LANCZOS); bg.convert('RGB').save(out)
