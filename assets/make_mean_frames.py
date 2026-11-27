import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src, out = sys.argv[1], sys.argv[2]
names=["harajuku_gore_main","glitch_zen_main","brutalism_main","textile_main","hologram_shrine","surreal_biodesign_main","oldweb_sdv_main","graphic_main","surrealism_main","indie_sculpture"]
W,H=640,480
acc=None
for k,n in enumerate(names,1):
    im=Image.open(f"{src}/{n}.png").convert("RGBA")
    # gallery thumb with alpha
    t=im.copy(); t.thumbnail((1200,1200), Image.LANCZOS)
    t.save(f"{out}/assets/experiments/{n}.webp","WEBP",quality=80,method=6)
    # crop for mean
    bg=Image.new("RGBA",im.size,(10,10,10,255)); bg.alpha_composite(im); im=bg.convert("RGB")
    r=max(W/im.width,H/im.height); im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
    l=(im.width-W)//2; tp=(im.height-H)//2; im=im.crop((l,tp,l+W,tp+H))
    import numpy as np
    a=np.asarray(im,dtype=np.float64)
    acc=a if acc is None else acc+a
    Image.fromarray((acc/k).round().astype("uint8")).save(f"{out}/assets/mean/mean_{k:02d}.jpg",quality=84)
    print(n, t.size)
