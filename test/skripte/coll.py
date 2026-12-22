import sys
from PIL import Image
n=int(sys.argv[1]);o=Image.new('RGB',(1500,425*((n+1)//2)))
for i in range(n):o.paste(Image.open(f'/tmp/k{i}.png').convert('RGB').resize((748,422)),((i%2)*750,(i//2)*425))
o.save('/tmp/k_all.png')
