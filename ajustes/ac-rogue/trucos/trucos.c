// AC Rogue Trucos: trucos para un jugador hechos con las funciones del propio juego. Codigo original (MIT).
// Compilar: x86_64-w64-mingw32-gcc -O2 -s -shared -static trucos.c -o AC-Rogue-Cheats.asi -lgdi32
// Habla con el launcher por \\.\pipe\RogueOverhaul (una linea por orden) y se puede usar con teclas dentro del juego.
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "textos.h"
#ifndef SALTA
#define SALTA 0
#endif
#ifndef TUBO
#define TUBO "\\\\.\\pipe\\RogueOverhaul"
#endif
typedef unsigned long long Q; typedef unsigned char B;
static HMODULE yo; static char dir[MAX_PATH]; static FILE*lg;
static void nota(const char*f,...){ char p[MAX_PATH]; if(!lg){ snprintf(p,sizeof p,"%sAC-Rogue-Cheats.log",dir); lg=fopen(p,"w"); if(!lg)return; } SYSTEMTIME t; GetLocalTime(&t); fprintf(lg,"%02d:%02d:%02d ",t.wHour,t.wMinute,t.wSecond); va_list a; va_start(a,f); vfprintf(lg,f,a); va_end(a); fputc('\n',lg); fflush(lg); }
static int leeq(Q a,Q*v){ SIZE_T r=0; return a>0x10000&&ReadProcessMemory(GetCurrentProcess(),(void*)a,v,8,&r)&&r==8; }

/* ---- el juego: funciones de ACC.exe (version comprobada por firma) ---- */
#define VT 0x142ac9510ull
#define JUG 0x143293578ull
typedef void(*Man)(int,Q,void*); typedef int(*EvB)(Q*,B); typedef int(*EvI)(Q*,int); typedef B(*Es)(Q);
typedef int(*Mete)(Q*,int,int,B,B,B); typedef int(*Eq)(Q*,int,int); typedef int(*Cu)(Q*,int,int*);
#define F_INV ((EvB)0x1412f2d80) 
#define F_CURA ((EvI)0x1412f2ea0)
#define F_AIRE ((EvB)0x1412f3020)
#define E_INV ((Es)0x14132a000)
#define E_AIRE ((Es)0x14132a140)
#define F_METE ((Mete)0x1412fb4c0)
#define F_CUENTA ((Cu)0x1412fbc70)
#define F_TOPE ((Cu)0x1412fbce0)
static const struct{Q a; B b[8]; } FIRMA[]={{0x1412f2d80,{0x40,0x57,0x48,0x83,0xec,0x20,0x48,0x8b}},{0x1412f2ea0,{0x40,0x57,0x48,0x83,0xec,0x20,0x48,0x8b}},{0x1412f3020,{0x40,0x57,0x48,0x83,0xec,0x20,0x48,0x8b}},{0x14132a000,{0x48,0x83,0xec,0x28,0xc6,0x44,0x24,0x30}},{0x14132a140,{0x48,0x83,0xec,0x28,0xc6,0x44,0x24,0x30}},{0x1412fb4c0,{0x48,0x89,0x5c,0x24,0x18,0x55,0x41,0x54}},{0x1412fbc70,{0x48,0x89,0x74,0x24,0x10,0x57,0x48,0x83}},{0x1412fbce0,{0x48,0x89,0x74,0x24,0x10,0x57,0x48,0x83}},{0x141ea75a0,{0x48,0x85,0xd2,0x74,0x55,0x53,0x48,0x83}},{0x141e57b80,{0x40,0x53,0x48,0x83,0xec,0x20,0x48,0x8b}},{0x140f78760,{0x48,0x89,0x6c,0x24,0x18,0x57,0x48,0x83}},{0x140f23980,{0x48,0x89,0x6c,0x24,0x18,0x57,0x48,0x83}},{0x141501c90,{0x48,0x8b,0x81,0x28,0x1d,0x00,0x00,0x48}},{0x1400be260,{0x40,0x53,0x48,0x83,0xec,0x20,0x4c,0x8d}},{0x141002040,{0x48,0x8b,0x05,0xf9,0xe3,0xed,0x01,0xc3}},{0x141e7ee40,{0x40,0x53,0x48,0x83,0xec,0x20,0x48,0x8b}},{0x141e4e760,{0x48,0x83,0xec,0x28,0x48,0x85,0xd2,0x74}},{0x141e4e7f0,{0x48,0x83,0xec,0x28,0x48,0x85,0xd2,0x74}},{0x141e4e850,{0x48,0x83,0xec,0x28,0x48,0x85,0xd2,0x74}},{0x141e9c460,{0x48,0x83,0xec,0x38,0x48,0x8b,0xc2,0x48}},{0x1403dfb50,{0x48,0x89,0x5c,0x24,0x08,0x48,0x89,0x74}},{0x1403a2dc0,{0x48,0x89,0x5c,0x24,0x08,0x57,0x48,0x83}},{0x1403b7fc0,{0x48,0x83,0xec,0x48,0x0f,0xb6,0x84,0x24}},{0x14003a9d0,{0x48,0x89,0x5c,0x24,0x08,0x48,0x89,0x74}},{0x14002e1c0,{0x0f,0x28,0x01,0x48,0x8b,0xc2,0x66,0x0f}},{0x140067750,{0x40,0x57,0x48,0x83,0xec,0x20,0x8b,0x41}},{0x140057930,{0x40,0x53,0x48,0x83,0xec,0x20,0x8b,0x41}},{0x140581380,{0x48,0x8b,0x09,0x48,0xff,0x25,0xe6,0x00}},{0x140295460,{0x40,0x53,0x48,0x83,0xec,0x60,0x48,0x8b}},{0x1400a2440,{0x48,0x8b,0x41,0x18,0x41,0xb0,0x01,0x48}},{0x141431340,{0x48,0x8b,0x05,0xf1,0xe0,0xba,0x01,0x0f}},{0x140f8bf10,{0x48,0x89,0x4c,0x24,0x08,0x53,0x55,0x56}},{0x14053ca40,{0x48,0x83,0xec,0x28,0x48,0x8b,0x05,0x3d}},{0x1410ea5d0,{0x48,0x83,0xec,0x28,0xc7,0x44,0x24,0x30}},{0x1401335c0,{0x48,0x89,0x54,0x24,0x10,0x48,0x83,0xec}},{0x141798db0,{0x48,0x8b,0x05,0xd9,0x76,0x8f,0x01,0xc3}},{0x1417d9940,{0x48,0x89,0x5c,0x24,0x08,0x48,0x89,0x6c}},{0x140eccbd0,{0x48,0x8b,0xc4,0x44,0x89,0x48,0x20,0x44}},{0x140fbd1b0,{0x48,0x89,0x5c,0x24,0x10,0x55,0x56,0x57}}};
static volatile ULONGLONG tViva; static volatile Q objeto; static volatile LONG ticks; static DWORD tidP; static volatile LONG nP;

/* proteccion: si una llamada nuestra falla, se anota y el juego sigue */
static __thread void*salta[5]; static __thread int dentro; static volatile LONG fallos; static Q dondeF;
static LONG CALLBACK veh(EXCEPTION_POINTERS*e){ if(dentro&&e->ExceptionRecord->ExceptionCode==EXCEPTION_ACCESS_VIOLATION){ dentro=0; dondeF=e->ContextRecord->Rip; fallos++; e->ContextRecord->Rip=(Q)salta[1]; e->ContextRecord->Rsp=(Q)salta[2]; e->ContextRecord->Rbp=(Q)salta[0]; return EXCEPTION_CONTINUE_EXECUTION; } return EXCEPTION_CONTINUE_SEARCH; }

static Q persona(void){ // personaje del jugador, o 0 si no hay partida
 Q o=objeto,v,c,b,g,j; if(!o||!leeq(o,&v)||v!=VT||!leeq(o+0x18,&c)||!c||!leeq(c+0x70,&b)||!b) return 0; if(!leeq(JUG,&g)||!g||!leeq(g+0x88,&j)||j!=b) return 0; return c; }
static Q ente(Q c){ Q a,b; return leeq(c+0x130,&a)&&a&&leeq(a+0x30,&b)?b:0; }

/* ---- ordenes ---- */
enum{ T_VIDA,T_AIRE,T_INVIS,T_BINV,T_MUNI,T_VIENTO,T_BVIDA,T_CINE,T_CPEL,T_CCOR,T_CESC,T_CCIN,T_CTIM,NT }; static const char*NOM[NT]={"vida","aire","invisible","barcoinvisible","municion","viento","barcovida","cinematicas","capcombate","capcorrer","capescondido","capcinematica","captimon"}; static volatile LONG quiero[NT];
typedef struct{char q[24];int n;}Orden; static Orden cola[32]; static volatile LONG ci,cf; static CRITICAL_SECTION cs; static char ult[128]="";
static void pide(const char*q,int n){ EnterCriticalSection(&cs); if(ci-cf<32){ Orden*o=&cola[ci%32]; snprintf(o->q,24,"%s",q); o->n=n; ci++; } LeaveCriticalSection(&cs); }
static char tx[64]; static void man(Q f,int m){ ((Man)f)(m,objeto,0); }
/* barco del jugador, si esta al timon */
static Q barco(Q c){ Q b,n; if(!leeq(c+0x70,&b)||!leeq(b+0xea8,&n)||!n) return 0; return ((Q(*)(Q))0x141501c90)(n); }
static void barcoVida(Q c,int si){ Q a=((Q(*)(Q))0x141e57b80)(objeto); if(!a) a=barco(c); if(!a) return; Q s=((Q(*)(Q,int))0x140f78760)(a,0); if(!s) return; Q*v=*(Q**)s; if((((B(*)(Q))v[0x338/8])(s)!=0)!=si) ((void(*)(Q,B))v[0x1d0/8])(s,si); }
static void barcoInvis(Q c,int si){ Q a=barco(c); if(!a) return; Q s=((Q(*)(Q,int))0x140f23980)(a,0); if(s) *(B*)(s+0x7e4)=!si; }
static void sinViento(Q c,int si){ Q a=barco(c); if(!a) return; Q s=((Q(*)(Q,Q))0x1400be260)(a,((Q(*)(void))0x141002040)()); if(!s) return; Q*v=*(Q**)s; if((((B(*)(Q))v[0x3b0/8])(s)!=0)!=si) ((void(*)(Q,B))v[0x3b8/8])(s,si); }
static void invisible(int si){ Q a=((Q(*)(Q))0x141e7ee40)(objeto); if(a) *(B*)(a+0x48)=si; }
#ifdef LAB
static char labo[1500];
#endif
static const B MUN[]={5,8,10,11,12,13,14,15,16,17,18,19,40,42,43,44,55,56,57,59,66,75}; // bombas, cuchillos, balas, dardos y municion y tripulacion del barco
static const B MAT[]={1,50,51,52,53,54}; static volatile LONG hayMat[6],topeMat[6];
static int rellena(Q e){ int t=0; for(unsigned i=0;i<sizeof MUN;i++){ int n=0,m=0; Q a=e; if(F_CUENTA(&a,MUN[i],&n)==3) continue; a=e; if(F_TOPE(&a,MUN[i],&m)==3) continue; if(m>0&&m<5000&&n<m){ a=e; F_METE(&a,m-n,MUN[i],0,0,1); t+=m-n; } } return t; }
static ULONGLONG tM; 
#include "viaje.h"
static void hazlo(Orden*o,Q c,Q e){
 int r=-1; Q ee=e; if(!strcmp(o->q,"curar")){ man(0x141ea75a0,1); r=1; }
 else if(!strncmp(o->q,"obj",3)){ r=F_METE(&ee,o->n,atoi(o->q+3),1,0,1); nMat++; }
 else if(!strcmp(o->q,"meta")){ if(hayObj){ viaja(c,pObj,0); r=1; } } else if(!strcmp(o->q,"marca")){ buscaMarca(); if(hayMarca){ viaja(c,pMarca,1); r=1; } } else if(!strcmp(o->q,"alabarco")){ if(hayBarco&&!((Q(*)(Q))0x141e57b80)(objeto)){ viaja(c,pBarco,2); r=1; } } else if(!strcmp(o->q,"vuelve")){ if(hayVuelta){ V4 z=pVuelta; viaja(c,z,0); r=1; } }
 else if(!strcmp(o->q,"capucha")){ Q h=cap(c); if(h) { r=ponCap(h,!puesta(h),0); tManda=GetTickCount64(); } }
 else if(!strcmp(o->q,"equipo"))r=rellena(e);
 else if(!strcmp(o->q,"calma")){ man(0x141e4e760,1); r=1; }
 else if(!strcmp(o->q,"busca")){ man(0x141e4e850,1); man(0x141e4e7f0,1); r=1; }
 snprintf(ult,sizeof ult,"%s %d -> %d",o->q,o->n,r); nota("%s",ult);
}
/* ---- cutscenes: the game itself has a way of jumping to the end of a scene, with everything that happens in it ---- */
#define CINE 0x143298ac0ull
static int leei(Q a){ int v=0; SIZE_T r=0; ReadProcessMemory(GetCurrentProcess(),(void*)a,&v,4,&r); return v; }
static float leef(Q a){ int v=leei(a); float f; memcpy(&f,&v,4); return f; }
static int esCine(Q s){ Q v; if(!leeq(s,&v)||(v!=0x14239a6d0ull&&v!=0x142399310ull)||leei(s+0x21c)==2) return 0; float f=leef(s+0x16c),t=leef(s+0x234); return f-t>.3f&&f<100000; }
/* recorded videos: the game plays them with Bink, and ends them by itself on the last frame */
typedef struct{ unsigned w,h,total,n,ult,rate,div; } Video; static void (WINAPI*oNext)(Video*); static void (WINAPI*oIr)(Video*,unsigned,int); static Video*volatile vVid; static volatile ULONGLONG vT; static volatile LONG vSalta; static Video*vHecho; 
static int esVideo(Video*v){ return v->w>=640&&v->total>60&&v->rate&&(double)v->total*v->div/v->rate>3&&v->n+15<v->total; }
static void WINAPI hNext(Video*v){ if(esVideo(v)){ vVid=v; vT=GetTickCount64(); if(vSalta||(quiero[T_CINE]&&v!=vHecho)){ vSalta=0; vHecho=v; nota("video skipped (%u of %u)",v->n,v->total); oIr(v,v->total,0); return; } } else if(v==vHecho&&v->n<10) vHecho=0; oNext(v); }
static int cine(int salta){ int vi=vT&&GetTickCount64()-vT<400; if(vi&&salta) vSalta=1; Q m,l,s; int n,i,c=vi; if(!leeq(CINE,&m)||!m||!leeq(m+0x10,&l)||!l) return c; n=leei(m+0x18)>>16&0xffff; for(i=0;i<n&&i<512;i++) if(leeq(l+i*8,&s)&&s&&esCine(s)){ c++; if(salta){ *(volatile B*)(s+0x338)=1; nota("cutscene skipped (%.1f of %.1f s)",leef(s+0x234),leef(s+0x16c)); } } return c; }
static Q eU,cU,vU,vC; /* the player as last seen while playing */
/* With the pause screen open the game doesn't hand out the player, but he is still there: only money, materials and equipment are handled */
static void enPausa(void){ Q v,e; ULONGLONG t=GetTickCount64(); static ULONGLONG tm; if(dentro||!eU||persona()) return; if((ci==cf&&t-tm<600)||!leeq(cU,&v)||v!=vC||!vC||ente(cU)!=eU||!leeq(eU,&v)||v!=vU) return;
 if(__builtin_setjmp(salta)){ nota("fallo en pausa %llx",dondeF); if(cf<ci)cf++; return; } dentro=1; tm=t; if(fallos<8){ while(cf<ci){ Orden o=cola[cf%32]; if(strncmp(o.q,"obj",3)&&strcmp(o.q,"equipo")) break; cf++; hazlo(&o,cU,eU); } for(int i=0;i<6;i++){ int n=0; e=eU; F_CUENTA(&e,MAT[i],&n); hayMat[i]=n; } tViva=t; } dentro=0; }
static void trabaja(void){
 if(dentro) return; ULONGLONG t=GetTickCount64(); static ULONGLONG t0,tc; if(quiero[T_CINE]&&t-tc>250){ tc=t; cine(1); } if(t-t0<(vj.fase?15:100)&&ci==cf) return; t0=t; Q c=persona(); if(!c) return; Q e=ente(c); if(!e) return; ticks++; tViva=t; if(raiz&&t-tRaiz>3000) raiz=0; eU=e; cU=c; vU=vC=0; leeq(e,&vU); leeq(c,&vC);
 if(__builtin_setjmp(salta)){ nota("fallo en %llx",dondeF); if(cf<ci)cf++; return; } dentro=1; Q ee=e;
 if(fallos<8){
  static B tuvo[NT]; for(int i=0;i<NT;i++){ int q=quiero[i]!=0||((i==T_VIDA||i==T_INVIS||i==T_BVIDA)&&t<tSalvo); if(!q&&!tuvo[i]) continue; ee=e; // solo se deshace lo que pusimos nosotros
   if(i==T_VIDA){ if((E_INV(e)!=0)!=q) F_INV(&ee,q); } else if(i==T_BVIDA) barcoVida(c,q);
   else if(i==T_AIRE){ if((E_AIRE(e)!=0)!=q) F_AIRE(&ee,q); }
   else if(i==T_INVIS) invisible(q); else if(i==T_BINV) barcoInvis(c,q); else if(i==T_VIENTO) sinViento(c,q);
   tuvo[i]=q; }
#ifdef LAB
  { static ULONGLONG tl; if(t-tl>700){ tl=t; int l=snprintf(labo,sizeof labo,"inv=%d aire=%d barco=%llx pos=%.1f %.1f %.1f ",E_INV(e),E_AIRE(e),barco(c),*(float*)(c+0x50),*(float*)(c+0x54),*(float*)(c+0x58)); Q z=((Q(*)(Q))0x141e7ee40)(objeto); l+=snprintf(labo+l,sizeof labo-l,"invis=%d ",z?*(B*)(z+0x48):-1); { Q a=barco(c); if(a){ Q s=((Q(*)(Q,int))0x140f23980)(a,0); l+=snprintf(labo+l,sizeof labo-l,"bvisible=%d ",s?*(B*)(s+0x7e4):-1); s=((Q(*)(Q,Q))0x1400be260)(a,((Q(*)(void))0x141002040)()); if(s) l+=snprintf(labo+l,sizeof labo-l,"viento=%d ",(*(B(***)(Q))s)[0x3b0/8](s)); } { Q t2=((Q(*)(Q))0x141e57b80)(objeto); l+=snprintf(labo+l,sizeof labo-l,"timon=%llx ",t2); if(t2)a=t2; } if(a){ Q s=((Q(*)(Q,int))0x140f78760)(a,0); if(s) l+=snprintf(labo+l,sizeof labo-l,"binv=%d ",(*(B(***)(Q))s)[0x338/8](s)); } } for(int k=1;k<81;k++){ int n=0,m=0; ee=e; if(F_CUENTA(&ee,k,&n)==3) continue; ee=e; F_TOPE(&ee,k,&m); if(n||m) l+=snprintf(labo+l,sizeof labo-l,"%d=%d/%d ",k,n,m); } } }
#endif
  sigue(c); cuidaCap(c); verEstados(c); if(t-tPide<1500){ static ULONGLONG tb; if(t-tb>250){ tb=t; buscaBarco(c,barco(c)); } }
  static ULONGLONG tm; while(cf<ci){ Orden o=cola[cf%32]; cf++; hazlo(&o,c,e); tm=0; }
  if(quiero[T_MUNI]&&t-tM>500){ tM=t; rellena(e); }
  if(t-tm>600){ tm=t; for(int i=0;i<6;i++){ int n=0; ee=e; F_CUENTA(&ee,MAT[i],&n); hayMat[i]=n; n=0; ee=e; if(F_TOPE(&ee,MAT[i],&n)==3) n=0; topeMat[i]=n; } }
 }
 dentro=0; }

/* ---- enganches ---- */
static BOOL (WINAPI*rP)(LPMSG,HWND,UINT,UINT,UINT); static int traga(LPMSG); static BOOL WINAPI mP(LPMSG m,HWND w,UINT a,UINT b,UINT c){ nP++; trabaja(); BOOL y=rP(m,w,a,b,c); if(y&&(c&PM_REMOVE)) traga(m); return y; }
static void*pon(Q a,void*f){ void*v=*(void**)a; DWORD o; VirtualProtect((void*)a,8,PAGE_READWRITE,&o); *(void*volatile*)a=f; VirtualProtect((void*)a,8,o,&o); return v; }
static void (*rA)(Q,Q); static void mA(Q o,Q c){ objeto=o; rA(o,c); }

static void busca(void){ char*x=0; MEMORY_BASIC_INFORMATION m; static B b[1<<20]; while(VirtualQuery(x,&m,sizeof m)==sizeof m){ if(m.State==MEM_COMMIT&&m.Type==MEM_PRIVATE&&m.Protect==PAGE_READWRITE) for(SIZE_T o=0;o<m.RegionSize;o+=sizeof b){ SIZE_T r=0,k=m.RegionSize-o<sizeof b?m.RegionSize-o:sizeof b; if((B*)m.BaseAddress+o<=b+sizeof b&&(B*)m.BaseAddress+o+k>=b) continue; ReadProcessMemory(GetCurrentProcess(),(char*)m.BaseAddress+o,b,k,&r); for(SIZE_T i=0;i+0x20<=r;i+=16) if(*(Q*)(b+i)==VT){ Q p=(Q)m.BaseAddress+o+i,a=objeto; objeto=p; if(persona()) return; objeto=a; } } x=(char*)m.BaseAddress+m.RegionSize; } }

/* ---- teclas y aviso dentro del juego ---- */
static HWND juego,av; static wchar_t aviso[128]; static ULONGLONG hasta; static int idi;
static BOOL CALLBACK mia(HWND w,LPARAM l){ DWORD p; GetWindowThreadProcessId(w,&p); if(p==GetCurrentProcessId()&&w!=av&&IsWindowVisible(w)){ RECT r; GetClientRect(w,&r); if(r.right>600){ juego=w; return FALSE; } } return TRUE; }
static LRESULT CALLBACK pinta(HWND w,UINT m,WPARAM a,LPARAM b){ if(m==WM_PAINT){ PAINTSTRUCT p; HDC d=BeginPaint(w,&p); RECT r; GetClientRect(w,&r); HBRUSH f=CreateSolidBrush(RGB(14,21,27)),o=CreateSolidBrush(RGB(192,36,28)); FillRect(d,&r,f); RECT t=r; t.right=r.bottom/11; FillRect(d,&t,o); DeleteObject(f); DeleteObject(o); HFONT h=CreateFontW(-r.bottom*42/100,0,0,0,600,0,0,0,DEFAULT_CHARSET,0,0,CLEARTYPE_QUALITY,0,L"Segoe UI"),v=SelectObject(d,h); SetBkMode(d,TRANSPARENT); SetTextColor(d,RGB(239,244,246)); r.left=r.bottom/3; DrawTextW(d,aviso,-1,&r,DT_SINGLELINE|DT_VCENTER|DT_NOPREFIX); SelectObject(d,v); DeleteObject(h); EndPaint(w,&p); return 0; } if(m==WM_NCHITTEST) return HTTRANSPARENT; return DefWindowProcW(w,m,a,b); }
static int menuTecla(int); static void avisa(const wchar_t*x){ wcsncpy(aviso,x,127); if(!juego||!IsWindow(juego)) return; RECT r; GetClientRect(juego,&r); POINT p={0,0}; ClientToScreen(juego,&p); int al=r.bottom/20; if(al<34) al=34; HDC d=GetDC(av); HFONT h=CreateFontW(-al*42/100,0,0,0,600,0,0,0,DEFAULT_CHARSET,0,0,0,0,L"Segoe UI"),v=SelectObject(d,h); SIZE z={300,0}; GetTextExtentPoint32W(d,aviso,wcslen(aviso),&z); SelectObject(d,v); DeleteObject(h); ReleaseDC(av,d); int an=z.cx+al*3/4;
 SetWindowPos(av,HWND_TOPMOST,p.x+(r.right-an)/2,p.y+r.bottom/9,an,al,SWP_NOACTIVATE|SWP_SHOWWINDOW); InvalidateRect(av,0,TRUE); UpdateWindow(av); hasta=GetTickCount64()+2200; }
static const struct{int t;signed char k;const char*o;int n;B x;}TEC[]={{VK_NUMPAD1,T_VIDA,0,0,0},{VK_NUMPAD2,T_MUNI,0,0,1},{VK_NUMPAD3,T_INVIS,0,0,2},{VK_NUMPAD4,T_AIRE,0,0,3},{VK_NUMPAD5,T_BINV,0,0,4},{VK_NUMPAD6,T_VIENTO,0,0,5},{VK_NUMPAD7,-1,"obj1",10000,6},{VK_NUMPAD8,-1,"curar",1,7},{VK_NUMPAD9,-1,"equipo",1,8}};
static DWORD WINAPI teclas(void*z){ (void)z; static const WORD LG[]={LANG_ENGLISH,LANG_SPANISH,LANG_PORTUGUESE,LANG_FRENCH,LANG_ITALIAN,LANG_GERMAN,LANG_POLISH,LANG_RUSSIAN,LANG_CHINESE}; for(int i=0;i<9;i++) if(PRIMARYLANGID(GetUserDefaultUILanguage())==LG[i]) idi=i;
 WNDCLASSW c={0}; c.lpfnWndProc=pinta; c.hInstance=yo; c.lpszClassName=L"RogueOverhaulAviso"; RegisterClassW(&c); av=CreateWindowExW(WS_EX_TOPMOST|WS_EX_NOACTIVATE|WS_EX_TOOLWINDOW|WS_EX_TRANSPARENT|WS_EX_LAYERED,c.lpszClassName,L"",WS_POPUP,0,0,10,10,0,0,yo,0); SetLayeredWindowAttributes(av,0,235,LWA_ALPHA); B antes[16]={0};
 for(;;){ MSG m; while(PeekMessageW(&m,0,0,0,PM_REMOVE)) DispatchMessageW(&m); if(hasta&&GetTickCount64()>hasta){ hasta=0; ShowWindow(av,SW_HIDE); }
  if(!juego||!IsWindow(juego)){ juego=0; EnumWindows(mia,0); } if(juego&&GetForegroundWindow()==juego) for(unsigned i=0;i<sizeof TEC/sizeof*TEC;i++){ B y=(GetAsyncKeyState(TEC[i].t)&0x8000)!=0; if(y&&!antes[i]&&!menuTecla(i)){ wchar_t x[128]; if(TEC[i].k>=0){ int n=!quiero[(int)TEC[i].k]; quiero[(int)TEC[i].k]=n; if(TEC[i].k==T_VIDA) quiero[T_BVIDA]=n; _snwprintf(x,127,L"%ls: %ls",TXT[TEC[i].x][idi],SN[!n][idi]); avisa(x); } else { pide(TEC[i].o,TEC[i].n); if(TEC[i].x==6) _snwprintf(x,127,L"%ls +%d",TXT[6][idi],TEC[i].n); else _snwprintf(x,127,L"%ls",TXT[TEC[i].x][idi]); avisa(x); } } antes[i]=y; }
  Sleep(25); } return 0; }

#include "menu.h"
/* ---- conversacion con el launcher ---- */
static int di(char*s,int z,char*o){ char q[24]="",v[24]=""; int n=0; int k=sscanf(o,"%23s %23s %d",q,v,&n);
 if(k>=3&&!strcmp(q,"pon")){ for(int i=0;i<NT;i++) if(!strcmp(v,NOM[i])){ quiero[i]=n; if(i==T_VIDA) quiero[T_BVIDA]=n; } }
 else if(k>=2&&!strcmp(q,"haz")) pide(v,n);
#ifdef LAB
 else if(k>=2&&!strcmp(q,"lab")) labOrden(v,n);
 else if(k>=1&&!strcmp(q,"cine")){ int l=0,j,u; Q m,L,o,x; labo[0]=0; if(leeq(CINE,&m)&&m&&leeq(m+0x10,&L)){ int c=leei(m+0x18)>>16&0xffff; l=snprintf(labo,1500,"n=%d ",c); for(j=0;j<c&&j<60&&l<1300;j++) if(leeq(L+j*8,&o)&&o){ if(leei(o+0x21c)==2&&!n) continue; l+=snprintf(labo+l,1500-l,"[%llx vt%llx e%d %.1f..%.1f t%.1f ",o&0xffffff,(leeq(o,&x),x&0xffffff),leei(o+0x21c),leef(o+0x168),leef(o+0x16c),leef(o+0x234)); char ya[200]=""; for(u=0x20;u<0x3a0&&l<1300;u+=8){ Q a,e,t2,nm; int cu; if(!leeq(o+u,&a)||a<0x10000) continue; cu=leei(o+u+8)>>16&0xffff; if(cu<1||cu>200) continue; for(int w=0;w<cu&&w<12;w++){ if(!leeq(a+w*8,&e)||!leeq(e,&t2)||t2<0x142351000ull||t2>0x142cff000ull||!leeq(t2+0x28,&nm)) break; B c8[8]; Q dd=0; SIZE_T r9; if(!ReadProcessMemory(GetCurrentProcess(),(void*)nm,c8,8,&r9)||c8[0]!=0x48||c8[1]!=0x8b||c8[2]!=0x05) break; leeq(nm+7+*(int*)(c8+3),&dd); char s9[40]=""; Q ps; if(!leeq(dd+0x18,&ps)||!ReadProcessMemory(GetCurrentProcess(),(void*)ps,s9,39,&r9)) break; s9[30]=0; if(!strstr(ya,s9)&&strlen(ya)<160){ strcat(ya,s9); l+=snprintf(labo+l,1500-l,"%x:%s*%d ",u,s9,cu); } } } l+=snprintf(labo+l,1500-l,"] "); } } nota("%s",labo); }
#endif
 Q c=persona(); int l=snprintf(s,z,"{\"v\":2,\"partida\":%s,\"cola\":%ld,\"ultimo\":\"%s\",\"fallos\":%ld,\"ticks\":%ld",c?"true":"false",ci-cf,ult,fallos,ticks); for(int i=0;i<NT;i++) l+=snprintf(s+l,z-l,",\"%s\":%ld",NOM[i],quiero[i]); for(int i=0;i<6;i++) l+=snprintf(s+l,z-l,",\"n%d\":%ld",MAT[i],hayMat[i]);
#ifdef LAB
 l+=snprintf(s+l,z-l,",\"obj\":\"%llx\",\"nP\":%ld",objeto,nP);
 l+=snprintf(s+l,z-l,",\"menu\":\"%ld cat %d sel %d idi %d/%d vel %g pad %d\"",abierto,cat,sel[cat],mi,IDIOMA_JUEGO,vel,usaMando); if(k==1) l+=snprintf(s+l,z-l,",\"lab\":\"%s\"",labo);
#endif
 l+=snprintf(s+l,z-l,"}\n"); return l; }
static DWORD WINAPI tubo(void*z){ for(;;){ HANDLE p=CreateNamedPipeA(TUBO,PIPE_ACCESS_DUPLEX,PIPE_TYPE_BYTE|PIPE_REJECT_REMOTE_CLIENTS,2,4096,4096,0,0); if(p==INVALID_HANDLE_VALUE){ Sleep(2000); continue; } if(ConnectNamedPipe(p,0)||GetLastError()==ERROR_PIPE_CONNECTED){ char b[256],r[4096]; int u=0; DWORD n; while(u<255&&ReadFile(p,b+u,1,&n,0)&&n){ if(b[u]=='\n'){ b[u]=0; int l=di(r,sizeof r,b); if(!WriteFile(p,r,l,&n,0)) break; u=0; } else u++; } } FlushFileBuffers(p); DisconnectNamedPipe(p); CloseHandle(p); } }
static DWORD WINAPI hilo(void*z){
 for(int i=0;i<(int)(sizeof FIRMA/sizeof*FIRMA);i++) if(memcmp((void*)FIRMA[i].a,FIRMA[i].b,8)&&!(SALTA&&*(B*)FIRMA[i].a==0xe9)){ nota("esta version del juego no es compatible (%llx): no se toca nada",FIRMA[i].a); return 0; }
 InitializeCriticalSection(&cs); AddVectoredExceptionHandler(1,veh);
 rP=pon(0x142351888,mP); rA=pon(VT+8*15,mA); oPausa=pon(VT_PAUSA+56,hPausa); oRaiz=pon(VT_RAIZ,hRaiz); CreateThread(0,0,hiloMapa,0,0,0);
 oIr=*(void**)0x142351b50ull; oNext=pon(0x142351b28ull,hNext); menuPrepara(); nota("listo"); CreateThread(0,0,tubo,0,0,0); CreateThread(0,0,teclas,0,0,0); CreateThread(0,0,menuHilo,0,0,0);
 for(;;){ if(!persona()) busca(); Sleep(persona()?2000:4000); } }
BOOL WINAPI DllMain(HINSTANCE h,DWORD r,void*z){ if(r==DLL_PROCESS_ATTACH){ yo=h; GetModuleFileNameA(h,dir,sizeof dir); char*b=strrchr(dir,'\\'); if(b)b[1]=0; char e[MAX_PATH]; GetModuleFileNameA(0,e,sizeof e); b=strrchr(e,'\\'); if(b&&!_stricmp(b+1,"ACC.exe")&&GetModuleHandleA(0)==(HMODULE)0x140000000ull) CreateThread(0,0,hilo,0,0,0); DisableThreadLibraryCalls(h); } return TRUE; }
