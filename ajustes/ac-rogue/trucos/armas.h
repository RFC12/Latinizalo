/* ---- Swords and pistols ---- Shay's own keep their numbers (damage, what is unlocked): only which model he carries changes.
   Every time the game arms him it makes a copy of a model of its own, so that copy is made from the chosen one instead. What he already wears is changed on the spot, while it is put away and he is not fighting */
static volatile LONG armaK[2], armaDa[2], armaMira[2]; /* which one, and whether it was picked just now: then he gets it even where the story has him without any */ static Q armaId(int cla, int k, int lado);
#define VT_COSA 0x14236eb70ull
static const int GANCHO[2][2] = { { 3, 6 }, { 0x12, 0x11 } };
static struct { volatile Q era[2]; Q vista[2]; int k; ULONGLONG t; } elg[2]; static Q (*oCopiaE)(Q, Q, int);
/* The game makes every weapon as a copy of a model: here it's only noted which one it was, to be able to give it back */
static Q hCopiaE(Q o, Q d, int f) { Q h, id, x; int cla, k, l; if (leeq(o + 0x108, &h) && h && leeq(h + 0x10, &id) && id > 70000000000ull && id < 160000000000ull) for (cla = 0; cla < 2; cla++) for (l = 0; l < 2; l++) for (k = 1; (x = armaId(cla, k, l)); k++) if (x == id || (!cla && k == 1 && id == (l ? 73085459055ull : 73085458986ull))) { elg[cla].era[l] = id; goto ya; } ya: return oCopiaE(o, d, f); }
static void armaHook(void) { Q *s = (Q *)(VT_COSA + 0x18); DWORD o; if (oCopiaE) return; oCopiaE = (Q (*)(Q, Q, int))*s; if (!VirtualProtect(s, 8, PAGE_READWRITE, &o)) { oCopiaE = 0; return; } InterlockedExchangePointer((void **)s, (void *)hCopiaE); VirtualProtect(s, 8, o, &o); }
static Q primera(Q e) { Q p[4]; return e && piezas(e, p, 4) ? idPieza(p[0]) : 0; }
static int cuantas(Q inv, int g) { Q q = inv + 0x160 + g * 0x20, l; return leeq(q, &l) && l > 0x10000 && *(int *)(q + 0x10) > 0 ? *(int *)(q + 0x14) : -1; }
/* the weapon stays the one the game gave him, with its numbers: it is its shape that changes */
static Q piezaDe(Q e) { Q p[4]; return e && piezas(e, p, 4) ? p[0] : 0; }
static int cambiaForma(Q e, Q E) { Q p = piezaDe(e), q = piezaDe(E), w = 0, i; int k; volatile int *mh = miHilo(); int era = mh ? *mh : 0; if (!p || !q || !leeq(q + 0x18, &w) || !w || !datosDe(w)) return 0; if (mh) *mh = 1; k = rehace(e, 0); if (leeq(p + 0x20, &i) && i) { ((void (*)(Q))0x1405a3870)(p); *(Q *)(p + 0x20) = 0; } /* the old shape is taken off but not erased: a picture on its way may still be looking at it */ ((void (*)(Q, Q *))0x1405bb380)(p, &w); if (leeq(p + 0x20, &i) && i) { int ya = *(Q *)(i + 0x18) != 0; ((void (*)(Q, Q))(*(Q **)i)[0x70 / 8])(i, e); if (!ya) ((void (*)(Q))(*(Q **)i)[0x78 / 8])(i); *(int *)(i + 0x30) &= ~2; ((void (*)(Q))(*(Q **)i)[0xc8 / 8])(i); } if (k) rehace(e, 1); if (mh) *mh = era; nota("  shape: list %d", k); return 1; }
static int cambiaArma(Q c, Q inv, Q hu, int g, Q E) { volatile int *mh = miHilo(); int era = mh ? *mh : 0; Q e, h = 0; B r = 0; if (mh) *mh = 1; ((void (*)(B, int))0x1407ecef0)(1, 0); e = oCopiaE(E, 0, 1); ((void (*)(void))0x140803f40)(); if (e) leeq(e + 0x108, &h); if (h) { InterlockedIncrement((LONG *)(h + 8)); if (cuantas(inv, g) > 0) ((Q (*)(Q, int, B, B, B))0x1412bb980)(hu + 8, g, 1, 0, 0); r = ((B (*)(Q, Q *, int, B, B, B, B, B))0x1412bb700)(hu + 8, &h, g, 1, 0, 1, 0, 0); if (r) ((void (*)(Q))(*(Q **)inv)[0x410 / 8])(inv); } if (mh) *mh = era; (void)c; return r; }
/* he is all there: while a new outfit is still coming in he has next to nothing on */
static int entero(Q c) { Q v[16]; int i, n = piezas(c, v, 16); if (n < 5 || GetTickCount64() - ropa.t < 700) return 0; for (i = 0; i < n; i++) if (!(*(unsigned short *)(v[i] + 0x34) & 0x100)) return 0; return 1; }
static int lio; static void cuidaArmas(Q c) { static ULONGLONG tl, tp; ULONGLONG t = GetTickCount64(); Q hu, inv, m[2], as[2], l, h, e; int cla, s, k; armaHook();
#ifdef LAB
  { static ULONGLONG ta; static int v; if (lio && t - ta > 330) { ta = t; v++; armaK[0] = 1 + rand() % 24; armaK[1] = 1 + rand() % 12; if (lio > 1 && v % 9 == 0) quiero[T_ROJA] = !quiero[T_ROJA]; if (v % 30 == 0) nota("swap %d", v); } }
#endif
  if (peleando(c)) tp = t; if (t - tl < 90) return; tl = t; for (cla = 0; cla < 2; cla++) if (armaMira[cla] > 0) for (s = 0; s < 2; s++) { Q id = armaId(cla, armaMira[cla], s); if (id) modelo(id); } /* the one being looked at in the menu is brought in beforehand */
  for (cla = 0; cla < 2; cla++) { int vuelve = 0; k = armaK[cla]; if (k != elg[cla].k) { elg[cla].t = 0; } if (!k && !elg[cla].k) continue; vuelve = !k; elg[cla].k = vuelve ? elg[cla].k : k;
    for (s = 0; s < 2; s++) { Q id = vuelve ? elg[cla].era[s] : armaId(cla, k, s); as[s] = id ? modelo(id) : 0; m[s] = as[s] ? datosDe(as[s]) : 0; if (vuelve && !elg[cla].era[s]) { elg[cla].k = 0; break; } } if (!m[0] || !m[1]) continue; if (!elg[cla].t) { elg[cla].t = t; continue; } if (t - elg[cla].t < 200) continue; 
    if (!entero(c)) continue; if (!(inv = inventario(c, &hu))) continue;
    if (!vuelve && armaDa[cla] && cuantas(inv, GANCHO[cla][0]) == 0 && cuantas(inv, GANCHO[cla][1]) == 0 && cuantas(inv, 1) <= 0 && cuantas(inv, 2) <= 0) { for (s = 0; s < 2; s++) k = cambiaArma(c, inv, hu, GANCHO[cla][s], m[s]); nota("Weapons %d given (%d)", cla, k); continue; }
    for (s = 0; s < 2; s++) { int g = GANCHO[cla][s], n = cuantas(inv, g); Q a, b = primera(m[s]); if (n == 0 && !cla) g = s + 1; /* drawn: in his hand */ else if (n < 1) continue; if (!b || !leeq(inv + 0x160 + g * 0x20, &l) || cuantas(inv, g) < 1 || !leeq(l + 0x10, &h) || h < 0x10000 || !(e = datosDe(h)) || !leeq(e, &a) || a != VT_COSA) continue; a = primera(e); if (!a) continue; if (g == GANCHO[cla][s]) elg[cla].vista[s] = a; else if (a != elg[cla].vista[s]) continue; /* something he picked up from someone */
      if (a == b) continue; k = cambiaForma(e, m[s]); if (k) elg[cla].vista[s] = b; nota("Weapon %d.%d in %x: %llu for %llu (%d)", cla, s, g, b, a, k); }
    if (vuelve) elg[cla].k = 0; } }

/* ---- Gestures ----
   What people in the streets do (dance, smoke, sit) is a block of movements. The game plays one on somebody from a "custom action" of a pack: this makes a pack with just that */
#ifdef LAB
typedef struct { Q dato; volatile int a, b; Q id, x[4]; } AsaG;
static AsaG asaA __attribute__((aligned(16))); static Q accG[16] __attribute__((aligned(16))), packG[16] __attribute__((aligned(16))), listG[2];
static int prioG, tipoG = -1; static void volcado(const char *w, Q a, int n);
static int hazGesto(Q c, Q bloque, int modo) { static V4 z0 __attribute__((aligned(16))), z1 __attribute__((aligned(16))), rot __attribute__((aligned(16))) = { 0, 1, 0, 0 }; memset(accG, 0, sizeof accG); memset(packG, 0, sizeof packG); asaA.dato = (Q)accG; asaA.a = 0x100000; asaA.b = (int)0x80100000; asaA.id = 0;
  accG[0] = 0x142a4b460ull; *(float *)((B *)accG + 0x10) = 1; accG[3] = bloque; { static Q uni[8] __attribute__((aligned(16))); static Q par; Q ds; par = 0; if (leeq(0x143063ef8ull, &ds) && ds) par = ((Q (*)(Q, Q))0x1407e84b0)(ds, 0); memset(uni, 0, sizeof uni); uni[0] = bloque; uni[1] = VACIO; *(float *)((B *)uni + 0x10) = -1; *(float *)((B *)uni + 0x14) = .5f; *(int *)((B *)uni + 0x1c) = 3; uni[4] = par; *(unsigned short *)((B *)uni + 0x28) = (modo & 1 ? 0x3eb4 : 0x36b4) & (modo & 2 ? ~0x1000 : ~0); if (par) { volcado("params", par, 0x80); if (tipoG >= 0) *(int *)(par + 0x10) = tipoG; }
    accG[6] = (Q)uni; *(unsigned short *)((B *)accG + 0x38) = *(unsigned short *)((B *)accG + 0x3a) = 1; accG[3] = VACIO; accG[8] = 0; }
  listG[0] = (Q)&asaA; packG[0] = 0x142a4b300ull; packG[4] = VACIO; *(float *)((B *)packG + 0x28) = -1; packG[2] = (Q)listG; *(unsigned short *)((B *)packG + 0x18) = 1; *(unsigned short *)((B *)packG + 0x1a) = 1; z0.x = z0.y = z0.z = z0.w = 0; z1 = z0; rot = (V4){ 0, 1, 0, 0 };
  return ((B (*)(Q, Q, const char *, Q, B, V4 *, int, int, B, int, int, float, V4 *, V4 *, B, B, B, int))0x141361410)((Q)packG, c, "RogueGesture", 0, !(modo & 4), &z0, -1, prioG, 0, 0, 0, .5f, &z1, &rot, 0, 0, 0, 0); }
#endif
