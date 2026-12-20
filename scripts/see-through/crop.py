import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
c=im.crop((760,40,2080,1500)); c.save(sys.argv[2]); print(c.size)
