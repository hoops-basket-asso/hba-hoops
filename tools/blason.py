#!/usr/bin/env python3
"""Fabrique le blason de l'appli, ses icônes et sa silhouette à partir du dessin d'origine de Maël N. (img/sources/logo-mael-1600.jpg).
Le tracé n'est pas retouché. Deux adaptations seulement, pour le fond sombre de l'appli : le noir (arc du haut, chaînes) passe en crème,
et les trois étoiles de l'association sont posées sous le ballon. Le texte du bas, illisible en petit, n'est pas repris.
Usage : python3 tools/blason.py   (réécrit img/logo-hba.webp, img/logo-hba-tete.png, img/logo-filigrane.webp et les icônes)"""
import pathlib, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
root=pathlib.Path(__file__).resolve().parent.parent
im=Image.open(root/'img/sources/logo-mael-1600.jpg').convert('RGB'); a=np.array(im).astype(float)
mx=a.max(2); mn=a.min(2)
alpha=np.clip((np.abs(a-247).max(2)-10)/22,0,1)                       # 247 : le gris clair du fond d'origine
al=Image.fromarray((alpha*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
al_np=np.array(al); al_np[1360:,:]=0; al=Image.fromarray(al_np)        # sans le texte du bas
bb=al.getbbox(); CREAM=(240,236,228); STAR=(253,193,15)
dark=a.copy(); dark[(mx-mn<38)&(mx<170)]=CREAM                         # le noir passe en crème
D=Image.fromarray(dark.astype('uint8'),'RGB').convert('RGBA'); D.putalpha(al); D=D.crop(bb)
S=Image.new('RGBA',im.size,CREAM+(255,)); S.putalpha(al); S=S.crop(bb)
def star(size,color):                                                  # étoile à six branches, dessinée en grand puis réduite
    k=4; R=size*k/2; c=R; t=Image.new('RGBA',(int(size*k),int(size*k)),(0,0,0,0)); d=ImageDraw.Draw(t)
    for rot in (-90,90): d.polygon([(c+R*math.cos(math.radians(rot+i*120)),c+R*math.sin(math.radians(rot+i*120))) for i in range(3)],fill=color+(255,))
    return t.resize((size,size),Image.LANCZOS)
for img,colr in ((D,STAR),(S,CREAM)):
    for cx,cy in ((250,1000),(529,1112),(808,1000)):
        st=star(96,colr); img.alpha_composite(st,(cx-48,cy-48))
RATIO=D.size[1]/D.size[0]
def fit(src,w): return src.resize((w,round(w*RATIO)),Image.LANCZOS)
fit(D,720).save(root/'img/logo-hba.webp',quality=92,method=6)
fit(S,760).save(root/'img/logo-filigrane.webp',quality=90,method=6)
fit(D,132).save(root/'img/logo-hba-tete.png',optimize=True)            # recopié en ligne dans l'en-tête (src/page/corps.html)
def fond(sz):                                                          # fond de l'icône : léger halo chaud au centre, #151515 exact sur les bords
    yy,xx=np.mgrid[0:sz,0:sz]; d=np.clip(np.sqrt((xx-sz/2)**2+(yy-sz*0.46)**2)/(sz*0.5),0,1)[...,None]
    return Image.fromarray((np.array([46,37,32])*(1-d)+np.array([21,21,21])*d).astype('uint8'),'RGB').convert('RGBA')
def icone(sz,part,name,src=D,bg=True):
    base=fond(sz) if bg else Image.new('RGBA',(sz,sz),(0,0,0,0)); h=round(sz*part); w=round(h/RATIO); lg=src.resize((w,h),Image.LANCZOS)
    base.alpha_composite(lg,((sz-w)//2,(sz-h)//2)); (base.convert('RGB') if bg else base).save(root/name,optimize=True)
icone(512,.80,'icon-512.png'); icone(192,.80,'icon-192.png'); icone(180,.80,'apple-touch-icon-180.png')
icone(512,.70,'icon-maskable-512.png'); icone(192,.70,'icon-maskable-192.png')   # zone sûre : tout tient dans le rond d'Android
W=Image.new('RGBA',S.size,(255,255,255,255)); W.putalpha(S.split()[3]); icone(512,.70,'icon-mono-512.png',src=W,bg=False)
print('blason :',D.size,'→ logo, silhouette, en-tête et 6 icônes écrits')
