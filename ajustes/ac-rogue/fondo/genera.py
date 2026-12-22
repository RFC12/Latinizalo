s=open('sombra.hlsl').read()
def lit(n,s): return 'static const char %s[] =\n'%n+'\n'.join('"%s\\n"'%l.replace('\\','\\\\').replace('"','\\"') for l in s.splitlines())+';\n'
open('sombra.h','w').write(lit('SOMBRA',s)+lit('UI',open('ui.hlsl').read()))
