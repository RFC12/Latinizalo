import json,hashlib,shutil,sys
P=[('ajustes/ac-rogue/trucos/AC-Rogue-Cheats.asi','AC-Rogue-Cheats.asi'),('ajustes/ac-rogue/fondo/AC-Rogue-Menu-Background.asi','AC-Rogue-Menu-Background.asi'),('ajustes/ac-rogue/fondo/AC-Rogue-Menu-Background.ini','AC-Rogue-Menu-Background.ini')]
for s,n in P:
    shutil.copyfile(s,'partes/'+n); h=hashlib.sha256(open(s,'rb').read()).hexdigest()
    for f in('parches/mods.json','parches/rogue.json'):
        t=json.load(open(f)); c=0
        for m in t['mods']:
            for a in m.get('archivos',[]):
                if a.get('a')==n and a.get('h')!=h: a.setdefault('antes',[]).append(a['h']) if a['h'] not in a.get('antes',[]) else None; a['h']=h; c+=1
        if c: open(f,'w').write(json.dumps(t,ensure_ascii=False,indent=1)+'\n'); print(f,n,h[:12])
