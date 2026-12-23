# asigna color a cada icono de la lamina 512x512 (coordenadas con la imagen derecha)
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
P=dict(gold=1,parch=2,red=3,brown=4,steel=5,green=6,sea=7,orange=8,bone=9,terra=10,leather=11,goldF=12,boneF=13)
L='''215,32 boneF;249,32 boneF;322,22 steel;366,22 steel;410,20 steel;453,20 steel;490,25 brown;322,53 sea;363,53 parch;406,53 steel;401,57 steel;412,49 steel;453,53 sea;489,57 goldF
8,85 brown;28,78 green;8,128 brown;28,120 green;60,82 brown;128,82 orange;162,88 red;162,78 red;196,82 gold;230,82 sea;265,82 steel;299,82 parch;332,82 parch;366,82 goldF;400,82 goldF;435,82 steel;468,82 parch;498,82 terra
60,117 brown;95,115 brown;194,113 steel;259,114 sea;289,113 gold;317,113 terra;348,113 gold;378,113 steel;434,110 bone;495,113 brown;492,121 brown;500,106 brown
60,150 brown;93,145 sea;126,140 sea;160,140 terra;192,140 gold;224,140 gold;256,140 sea;291,139 leather;325,140 steel;360,140 brown;395,138 sea;430,140 parch;420,141 parch;463,139 sea;495,139 terra
94,177 leather;154,163 sea;185,163 terra;218,162 brown;240,162 brown;255,163 brown;281,163 bone;315,160 red
60,184 sea;122,193 bone;178,185 orange;204,183 steel;261,184 brown;294,182 parch;329,180 sea;383,184 steel;410,183 terra;437,183 sea;461,183 steel;489,182 bone
60,219 steel;60,252 parch;16,265 brown;61,287 steel;21,305 steel;94,273 terra;122,250 bone;150,209 bone;152,234 gold;150,259 parch;150,311 sea;147,339 gold;146,373 gold;147,436 steel;156,430 steel;156,442 steel;150,462 gold
174,208 gold;172,234 green;172,266 steel;174,293 brown;174,316 bone;174,339 bone;173,363 brown;173,390 red;174,441 terra;174,464 parch;174,485 bone;197,209 steel;195,246 sea;195,269 sea;196,310 steel;196,364 terra;196,418 brown;195,399 gold
121,308 sea;123,336 steel;122,364 green;123,389 terra;121,440 terra;122,467 sea;122,474 sea;123,494 brown;60,354 red;60,389 red;61,415 orange;61,428 brown;61,457 gold;60,490 red;49,321 gold;72,321 gold;60,332 gold;18,341 leather;18,378 parch;18,416 leather;18,452 goldF;17,488 red
93,306 leather;93,340 parch;93,373 leather;93,403 leather;90,434 bone;94,489 green;93,464 steel'''
L2='''22,20 steel;80,20 gold;112,18 red;8,62 steel;36,60 steel;23,75 steel;65,50 steel;78,55 steel;73,70 steel;110,50 steel;148,48 green;181,48 steel;110,83 steel;148,82 terra;183,75 red;183,90 red
20,100 brown;25,125 steel;72,98 steel;110,117 orange;148,115 green;183,108 red;183,122 red;70,135 brown;58,125 brown;72,177 red;110,185 sea;18,220 steel;70,225 brown;110,220 bone;148,217 bone;180,217 steel
25,275 steel;12,285 steel;70,262 steel;110,252 bone;148,252 gold;181,252 steel;72,297 sea;110,287 brown;181,287 sea;25,325 brown;20,345 steel;70,342 orange;214,322 steel;118,352 brown;163,350 steel;318,353 steel;343,353 red;372,352 gold;395,357 gold
25,382 steel;80,385 brown;130,385 steel;178,385 gold;190,385 gold;222,387 steel;267,385 orange;310,385 orange;355,385 steel;395,385 gold;437,387 orange;482,388 parch;333,445 brown;388,422 parch;400,460 steel;460,455 gold;482,495 steel;423,495 gold;482,420 brown'''
def hoja(im,L,nom):
  a=im[...,3]>40
  s4=nd.generate_binary_structure(2,1)
  lab,n=nd.label(im[...,3]>150,s4);dl,_=nd.label(nd.binary_dilation(a,iterations=1),np.ones((3,3)))
  yy,xx=np.nonzero(lab);S=[];bad=[];de={}
  for it in L.replace('\n',';').split(';'):
      c,k=it.split();x,y=map(int,c.split(','));d=(xx-x)**2+(yy-y)**2;i=d.argmin()
      if d[i]>36: bad.append(it);continue
      q=len(S);S.append((x,y,P[k]));de.setdefault(int(lab[yy[i],xx[i]]),[]).append(q)
  print('malos',bad)
  cl0=np.zeros((512,512),int);G={}
  for l,qs in de.items():
      for q in qs: G.setdefault(int(dl[S[q][1]-6:S[q][1]+7,max(0,S[q][0]-6):S[q][0]+7].max()) if 0 else int(dl[lab==l][0]),[]).append(q)
  for l in range(1,n+1):
      m=lab==l;y,x=np.nonzero(m)
      qs=de.get(l)
      if not qs:
          if nom=='ICO2':
            if y.mean()>405 and x.mean()<310: continue
            k=min(range(len(S)),key=lambda q:((x-S[q][0])**2+(y-S[q][1])**2).min());
            if ((x-S[k][0])**2+(y-S[k][1])**2).min()<=17**2: cl0[y,x]=S[k][2]
            continue
          if len(y)>70: continue
          qs=[q for q in G.get(int(dl[y[0],x[0]]),[]) if (S[q][0]-x.mean())**2+(S[q][1]-y.mean())**2<18**2]
          if not qs: continue
      D=np.array([(x-S[q][0])**2+(y-S[q][1])**2 for q in qs]);w=D.argmin(0);cl0[y,x]=np.array([S[q][2] for q in qs])[w]
  dist,(iy,ix)=nd.distance_transform_edt(lab==0,return_indices=True);cl=np.where(dist<=3.5,cl0[iy,ix],0)
  c2=cl[::2,::2].ravel();runs=[];p=0
  while p<len(c2):
      e=p
      while e<len(c2) and c2[e]==c2[p] and e-p<255: e+=1
      runs+=[int(c2[p]),e-p];p=e
  print('runs',len(runs)//2);F.write('static const unsigned char '+nom+'[] = {'+','.join(map(str,runs))+'};\n')
  Pcol=np.array([[0,0,0],[255,205,80],[245,222,168],[222,42,36],[204,143,87],[200,216,234],[128,204,92],[112,200,235],[255,148,50],[242,235,214],[230,122,76],[70,22,18],[255,205,80],[242,235,214]],float)
  R=np.full((512,512,3),(70,60,110),float)
  rgb=im[...,:3].astype(float);lu=rgb@[.3,.59,.11]/255;sat=(rgb.max(2)-rgb.min(2))/np.maximum(rgb.max(2),1)
  gris=(sat<.25)|(cl>=12);pc=Pcol[cl];col=np.where(((cl>0)&gris)[...,None],np.array([26,15,10])+(pc-[26,15,10])*lu[...,None],rgb)
  q=cl==11;col[q]=(np.array([70,18,16])+(np.array([240,200,110])-[70,18,16])*lu[q][:,None])
  al=im[...,3:]/255.;R=R*(1-al)+col*al;Image.fromarray(R.astype('uint8')).resize((1536,1536),0).save('laminas/'+nom+'.png')

import glob
F=open('iconos.h','w');hoja(np.array(Image.open('laminas/at62.png')),L,'ICO')
d=np.frombuffer(open(glob.glob('laminas/0042*')[0],'rb').read(),np.uint8).reshape(-1,512)[:512]
i=np.full((512,512,4),255,np.uint8);i[...,3]=d;hoja(i,L2,'ICO2');F.close()
