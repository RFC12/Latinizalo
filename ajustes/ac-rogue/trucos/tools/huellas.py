#!/usr/bin/env python3
"""Turns the fixed addresses of ACC.exe used in the sources into fingerprints that find the same things in any build.
usage: huellas.py ACC.exe src_dir out_dir   (writes huellas.h and the sources with D(n) instead of addresses)"""
import sys,re,struct,bisect,os,glob
import pefile,capstone,numpy as np
from capstone import x86
exe,src,out=sys.argv[1:4]
pe=pefile.PE(exe,fast_load=True); im=bytes(pe.get_memory_mapped_image()); B=0x140000000
pe.parse_data_directories(directories=[pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_IMPORT']])
IAT={x.address:(e.dll.decode(),x.name.decode() if x.name else x.ordinal) for e in pe.DIRECTORY_ENTRY_IMPORT for x in e.imports}
sec={s.Name.rstrip(b'\0').decode():s for s in pe.sections}; t=sec['.text']; T0,T1=t.VirtualAddress,t.VirtualAddress+t.Misc_VirtualSize
txt=im[T0:T1]; D=np.frombuffer(txt,np.uint8).astype(np.int64)
R=(D[:-3]|D[1:-2]<<8|D[2:-1]<<16|D[3:]<<24); R=np.where(R>=1<<31,R-(1<<32),R)
p=sec['.pdata']; fun=sorted(struct.unpack_from('<I',im,o)[0] for o in range(p.VirtualAddress,p.VirtualAddress+p.Misc_VirtualSize-11,12)); fun=[f for f in fun if f]
md=capstone.Cs(capstone.CS_ARCH_X86,capstone.CS_MODE_64); md.detail=True
def mascara(i):
    m=bytearray(b'\1'*i.size)
    e=i.encoding
    if e.disp_size==4 and any(o.type==x86.X86_OP_MEM and o.mem.base==x86.X86_REG_RIP for o in i.operands): m[e.disp_offset:e.disp_offset+4]=b'\0'*4
    if (i.group(capstone.CS_GRP_CALL) or i.group(capstone.CS_GRP_JUMP)) and e.imm_size==4: m[e.imm_offset:e.imm_offset+4]=b'\0'*4
    return bytes(m)
def instrs(rva,n):
    r=[]
    for i in md.disasm(im[rva:rva+n],B+rva):
        if i.mnemonic=='int3' : break
        r.append((i.address-B,i.bytes,mascara(i)))
        if len(r)>200: break
    return r
def veces(pat,mk,tope=2):
    # longest fixed run as anchor
    best=(0,0);s=None
    for k,c in enumerate(list(mk)+[0]):
        if c and s is None: s=k
        if not c and s is not None:
            if k-s>best[1]-best[0]: best=(s,k)
            s=None
    a,b=best
    if b-a<4: return 99
    an=bytes(pat[a:b]); o=0; n=0
    while 1:
        o=txt.find(an,o)
        if o<0: return n
        q=o-a
        if q>=0 and q+len(pat)<=len(txt) and all(not m or txt[q+k]==pat[k] for k,m in enumerate(mk)):
            n+=1
            if n>=tope: return n
        o+=1
def directa(rva):
    pat=mk=b''
    for a,b,m in instrs(rva,400):
        pat+=bytes(b); mk+=m
        if len(pat)>=24 and veces(pat,mk)==1:
            return pat,mk
        if len(pat)>220: break
    return None
def refs(rva):
    r=np.where(np.arange(T0+4,T0+4+len(R))+R==rva)[0]
    return [int(x)+T0 for x in r]          # position of the disp32 (assuming it ends the instruction)
def refs2(rva):
    s=refs(rva)
    for k in (1,2,4): s+= [int(x)+T0 for x in np.where(np.arange(T0+4+k,T0+4+k+len(R))+R==rva)[0]]
    return s
def porRef(rva,quiere=5):
    ok=[]
    for d in refs2(rva)[:400]:
        k=bisect.bisect_right(fun,d)-1
        if k<0: continue
        I=instrs(fun[k],min(d-fun[k]+260,6000)) if d-fun[k]<5000 else []
        j=next((n for n,(a,b,m) in enumerate(I) if a<=d<a+len(b)),None)
        if j is None: continue
        a,b,m=I[j]; o=d-a
        if m[o:o+4]!=b'\0'*4: continue
        if a+len(b)+struct.unpack_from('<i',im,d)[0]!=rva: continue
        for antes in (0,2,5):
            s=max(0,j-antes); pat=mk=b''; fin=None
            for n in range(s,len(I)):
                pat+=bytes(I[n][1]); mk+=I[n][2]
                if n>=j and len(pat)>=24 and sum(mk)>=14 and veces(pat,mk)==1: fin=1; break
                if len(pat)>150: break
            if fin: ok.append((pat,mk,d-I[s][0],a+len(b)-d)); break
        if len(ok)>=quiere: break
    return ok
SALTAR={0x142351000,0x142cff000,0x142d00000,0x144000000}
fs=[f for f in glob.glob(src+'/*') if f.endswith(('.c','.h')) and os.path.basename(f) in('trucos.c','viaje.h','menu.h','opciones.h','gente.h','busca.h')]
rx=re.compile(r'0x14[0-9a-f]{7}(?:ull)?\b'); todo={}
txts={f:open(f).read() for f in fs if not f.endswith('busca.h')}
def sinlab(s): # what only the test builds use is not looked for
    o=[];pila=[]
    for l in s.split('\n'):
        t=l.strip()
        if t.startswith('#if'): pila.append('no' if t.startswith('#ifdef LAB') else '')
        elif t.startswith('#else') and pila: pila[-1]='' if pila[-1]=='no' else pila[-1]
        elif t.startswith('#endif') and pila: pila.pop()
        if 'no' not in pila: o.append(l)
    return '\n'.join(o)
for s in map(sinlab,txts.values()):
    for l in rx.findall(s): todo[int(l.rstrip('ul'),16)]=0
todo=[a for a in sorted(todo) if a not in SALTAR and a!=B]
L=[];mal=[]
for a in todo:
    r=a-B
    if a in IAT: d,n=IAT[a]; L.append((a,'I',d,n)); continue
    if T0<=r<T1:
        c=[]; x=directa(r)
        if x: c.append((x[0],x[1],0,-1))
        c+=porRef(r,3 if x else 5)
        L.append((a,'C',c,None))
    else: L.append((a,'D',porRef(r),None))
    if not L[-1][2]: mal.append(a)
# slots that live inside a known table: same distance, checked against the function they hold
der={}
for a in list(mal):
    b=max([x for x in todo if x<a and a-x<0x2000 and x not in mal and not T0<=x-B<T1 and x not in IAT],default=0)
    if b:
        f=struct.unpack_from('<Q',im,a-B)[0]; x=directa(f-B) if T0<=f-B<T1 else None
        der[a]=(todo.index(b),a-b,x); mal.remove(a)
NOMBRES={0x141e4e7f0:'Decrease Notoriety',0x141e4e850:'Decrease Wanted Level'}   # the game's own list has them with a name
LEE={0x142e1d378:0x14080ed20}   # read by a tiny function: that one is looked for by who calls it
xt={}
for a in list(mal):
    if a in NOMBRES: xt[a]=[(3,NOMBRES[a])]; mal.remove(a)
    elif a in LEE: xt[a]=[(4,)+c for c in porRef(LEE[a]-B)]; mal.remove(a) if xt[a] else None
print(len(todo),'things,',sum(len(l[2]) for l in L if l[1]!='I'),'fingerprints; without any:',[hex(x) for x in mal])
o=open(out+'/huellas.h','w'); o.write('/* made by tools/huellas.py: what to look for in the game. t: 0 the place itself, 1 read from an instruction */\n')
P=[];rows=[]
for n,l in enumerate(L):
    a=l[0]
    if l[1]=='I': rows.append('{0x%xull,1,"%s","%s",%d,0,0,-1,0}'%(a,l[2],l[3] if isinstance(l[3],str) else '',l[3] if isinstance(l[3],int) else 0)); continue
    i0=len(P)
    for pat,mk,off,fin in l[2]: P.append((n,1 if fin>=0 else 0,off,fin,pat,mk))
    if a in der:
        b,d,x=der[a]
        if x: P.append((n,2,0,0,x[0],x[1]))
        rows.append('{0x%xull,2,0,0,0,%d,%d,%d,0x%x}'%(a,i0,len(P)-i0,b,d)); continue
    k=0
    for x in xt.get(a,[]):
        if x[0]==3: P.append((n,3,0,0,x[1].encode()+b'\0',b'\0'*(len(x[1])+1))); k=3
        else: P.append((n,4,x[3],x[4],x[1],x[2]))
    rows.append('{0x%xull,%d,0,0,0,%d,%d,-1,0}'%(a,k,i0,len(P)-i0))
o.write('#define NCOSA %d\nstatic const struct { Q era; char k; const char *dll, *fn; int ord, p0, np, base, mas; } COSA[NCOSA] = {\n%s };\n'%(len(L),',\n'.join(rows)))
h=lambda b:'"'+''.join('\\x%02x'%c for c in b)+'"'
o.write('#define NHUELLA %d\nstatic const struct { short cosa; char t; short off, fin, n; const char *p, *m; } HUELLA[NHUELLA] = {\n%s };\n'%(len(P),',\n'.join('{%d,%d,%d,%d,%d,%s,%s}'%(n,t,off,fin,len(pat),h(pat),h(mk)) for n,t,off,fin,pat,mk in P))); o.close()
idx={a:n for n,a in enumerate(todo)}
def cambia(m):
    v=int(m[0].rstrip('ul'),16)
    if v==B: return 'BASE'
    return 'D(%d)'%idx[v] if v in idx else m[0]
for f,s in txts.items(): open(out+'/'+os.path.basename(f),'w').write(rx.sub(cambia,s))

import json; json.dump(todo,open(out+'/cosas.json','w'))
