import sys
from PIL import Image
n=sys.argv[1:];im=[Image.open('/home/claude/test/ontwerp-ijsvuur/'+a+'.png') for a in n];w=max(i.width for i in im)
o=Image.new('RGB',(w,sum(i.height for i in im)));y=0
for i in im:o.paste(i,(0,y));y+=i.height
o.save('/home/claude/test/ontwerp-ijsvuur/duo.png')
