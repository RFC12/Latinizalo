# textos.txt -> src/textos_menu.h y las fuentes, solo con las letras que hacen falta
import os,tempfile
from fontTools.ttLib import TTFont; from fontTools import subset; from fontTools.merge import Merger
D='/home/claude/rdm/'
R=[l.rstrip('\n').split('|') for l in open(D+'textos.txt',encoding='utf8') if l.strip() and l[0]!='#']
NOM=['English','Español','Deutsch','Français','Italiano','Русский','Português-Brasil','Polski','Nederlands','日本語','한국어','繁體中文']
q=lambda s:'L"'+s.replace('\\','\\\\').replace('"','\\"')+'"'
h='/* Every text of the menu, in the languages the game has. Same order everywhere:\n   English, Spanish, German, French, Italian, Russian, Brazilian Portuguese, Polish, Dutch, Japanese, Korean, Traditional Chinese. */\n#define NI 12\ntypedef const wchar_t *const Txt[NI];\nstatic Txt IDIOMAS = { '+', '.join(map(q,NOM))+' };\n'
for r in R: h+=f'static Txt {r[0]} = {{ '+', '.join(map(q,r[1:]))+' };\n'
h+='static const wchar_t *const *const TODOS[] = { '+', '.join(r[0] for r in R)+' };\n'
open(D+'src/textos_menu.h','w',encoding='utf8').write(h)
F='/home/claude/dmc/arte/node_modules/@fontsource/'
def letras(js): return set(''.join(r[1+j] for r in R for j in js)+''.join(NOM[j] for j in js))|set(map(chr,range(32,127)))|set('XboxNintendo')
def haz(n,fam,srcs,chars):
    ts=[]; ya=set()
    for s in srcs:
        f=TTFont(F+s)
        if 'GSUB' in f and 'alegreya' in s: # cifras de altura uniforme
            g=f['GSUB'].table; m={}
            for fr in g.FeatureList.FeatureRecord:
                if fr.FeatureTag=='lnum':
                    for li in fr.Feature.LookupListIndex:
                        for st in g.LookupList.Lookup[li].SubTable: m.update(getattr(getattr(st,'ExtSubTable',st),'mapping',{}))
            for t in f['cmap'].tables:
                for k,v in list(t.cmap.items()):
                    if v in m and 48<=k<=57: t.cmap[k]=m[v]
        c=[ord(x) for x in chars if ord(x) in f.getBestCmap() and ord(x) not in ya]; ya|=set(c)
        if not c: continue
        op=subset.Options(); op.layout_features=[]; op.hinting=False; op.notdef_outline=True; op.name_IDs=['*']; z=subset.Subsetter(op); z.populate(unicodes=c); z.subset(f); f.flavor=None
        for t in ('GPOS','GSUB','GDEF','STAT','gasp','meta','DSIG','BASE','vhea','vmtx','kern'):
            if t in f: del f[t]
        p=tempfile.mktemp('.ttf'); f.save(p); ts.append(p)
    f=Merger().merge(ts) if len(ts)>1 else TTFont(ts[0]); f['name'].names=[]
    for i,v in((1,fam),(2,'Regular'),(3,fam),(4,fam),(5,'1.0'),(6,fam.replace(' ',''))): f['name'].setName(v,i,3,1,0x409)
    f['OS/2'].usWeightClass=400; f['OS/2'].fsSelection=0x40; f['head'].macStyle=0; out=f'{D}src/m{n}.ttf'; f.save(out); g=TTFont(out).getBestCmap()
    print(n,fam,os.path.getsize(out),len(g),'faltan',''.join(sorted(x for x in chars if ord(x) not in g)),'glyf' in f)
haz(1,'RDM Title',['im-fell-double-pica-sc/files/im-fell-double-pica-sc-latin-400-normal.woff2'],set('Debug Menu'))
A='alegreya-sans/files/alegreya-sans-%s-%d-normal.woff2'
for n,w,f in((2,500,'RDM Text'),(3,700,'RDM Bold')): haz(n,f,[A%(s,w) for s in('latin','latin-ext','cyrillic')],letras([0,1,2,3,4,5,6,7,8]))
for k,(cod,sub,js) in enumerate((('jp','japanese',[9]),('kr','korean',[10]),('tc','chinese-traditional',[11]))):
    for i,w in enumerate((500,700)): haz(4+k*2+i,f"RDM {'Text' if w==500 else 'Bold'} {cod.upper()}",[f'noto-sans-{cod}/files/noto-sans-{cod}-{s}-{w}-normal.woff2' for s in('latin',sub)],letras(js))
