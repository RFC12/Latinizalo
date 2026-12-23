"""Makes 'another build' of the game's image to test the search: every section moved, functions pushed apart by junk, and every reference fixed. Only for tests, it can't run."""
import sys,struct,random,bisect,pefile,capstone,pickle
random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 7)
pe=pefile.PE(sys.argv[1],fast_load=True); im=bytes(pe.get_memory_mapped_image()); B=0x140000000
S=[(s.Name.rstrip(b'\0').decode(),s.VirtualAddress,s.Misc_VirtualSize) for s in pe.sections]
t=[s for s in S if s[0]=='.text'][0]; T0,T1=t[1],t[1]+t[2]
p=[s for s in S if s[0]=='.pdata'][0]; ini=sorted(set(struct.unpack_from('<I',im,o)[0] for o in range(p[1],p[1]+p[2]-11,12))-{0})
# cut points: int3 padding runs, so no function is split
cortes=[T0]; o=T0
while 1:
    o=im.find(b'\xcc\xcc\xcc\xcc',o,T1)
    if o<0: break
    while im[o]==0xcc: o+=1
    if o-cortes[-1]>0x3000: cortes.append(o)
    o+=1
nuevo=[];x=T0+0x1000
for k,c in enumerate(cortes): nuevo.append(x); f=cortes[k+1] if k+1<len(cortes) else T1; x+=f-c+random.choice([0,16,32,48,96,240])
finT=x
mov={'.rdata':None,'.data':None}
def sitio(a):
    if T0<=a<T1: k=bisect.bisect_right(cortes,a)-1; return nuevo[k]+a-cortes[k]
    for n,v,z in S:
        if v<=a<v+z+0x1000 and n in desp: return a+desp[n]
    return a
b=(finT+0xffff)&~0xffff; desp={}
prev=None
for n,v,z in S:
    if n=='.text': continue
    desp[n]=b-v; b=(b+z+0x2fff)&~0xfff
out=bytearray(b+0x1000); out[:0x1000]=im[:0x1000]
for n,v,z in S:
    if n!='.text': out[v+desp[n]:v+desp[n]+z]=im[v:v+z]
for k,c in enumerate(cortes): f=cortes[k+1] if k+1<len(cortes) else T1; out[nuevo[k]:nuevo[k]+f-c]=im[c:f]
md=capstone.Cs(capstone.CS_ARCH_X86,capstone.CS_MODE_64); md.skipdata=True
import re
rx=re.compile(r'\[rip ([+-]) (0x[0-9a-f]+|\d+)\]'); n=0
for a,z,m,op in md.disasm_lite(im[T0:T1],T0):
    if z<5: continue
    r=rx.search(op)
    if r:
        d=int(r[2],0)*(1 if r[1]=='+' else -1); by=im[a:a+z]; q=by.rfind(struct.pack('<i',d))
        if q<1: continue
        tgt=a+z+d; na=sitio(a); struct.pack_into('<i',out,na+q,sitio(tgt)-na-z); n+=1
    elif (m=='call' or m[0]=='j') and op.startswith('0x'):
        tgt=int(op,16)
        if not 0<=tgt<len(im): continue
        if im[a+z-4:a+z]!=struct.pack('<i',tgt-a-z): continue
        na=sitio(a); struct.pack_into('<i',out,na+z-4,sitio(tgt)-na-z); n+=1
for nm,v,z in S:   # pointers kept in tables
    if nm in('.rdata','.data'):
        for o in range(v,v+z-7,8):
            q,=struct.unpack_from('<Q',im,o)
            if B+0x1000<=q<B+len(im): struct.pack_into('<Q',out,o+desp[nm],B+sitio(q-B))
h=pe.DOS_HEADER.e_lfanew; opt=pe.FILE_HEADER.SizeOfOptionalHeader; struct.pack_into('<I',out,h+24+56,len(out)); struct.pack_into('<I',out,h+8,0x5555aaaa)
for i,s in enumerate(S):
    q=h+24+opt+40*i; struct.pack_into('<I',out,q+12,s[1]+desp[s[0]] if s[0]!='.text' else T0+0x1000)
    if s[0]=='.text': struct.pack_into('<I',out,q+8,finT-T0-0x1000)
imp=pe.OPTIONAL_HEADER.DATA_DIRECTORY[1]; q=h+24+112+8; struct.pack_into('<I',out,q,sitio(imp.VirtualAddress))
o=sitio(imp.VirtualAddress)
while struct.unpack_from('<I',out,o+12)[0]:
    for d in(0,12,16):
        v,=struct.unpack_from('<I',out,o+d)
        if v: struct.pack_into('<I',out,o+d,sitio(v))
    x,=struct.unpack_from('<I',out,o)
    while x and struct.unpack_from('<Q',out,x)[0]:
        v,=struct.unpack_from('<Q',out,x)
        if not v>>63: struct.pack_into('<Q',out,x,sitio(v))
        x+=8
    o+=20
open(sys.argv[2],'wb').write(out); print(len(cortes),'pieces,',n,'references fixed')
import json; todo=json.load(open('/home/claude/rdm/obra/cosas.json')); json.dump([sitio(a-B) for a in todo],open(sys.argv[2]+'.json','w'))
