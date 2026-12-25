/* Who the player is. The game has an action of its own for it ("ActionSetPlayerEntityBuilder"): this makes the same calls, with any of the characters it has */
#define GESTOR 0x143302328ull
#define F_ASIDE ((Q (*)(Q, Q, Q))0x1407f3a40)   /* handle of a resource by its number */
#define F_SUELTA ((void (*)(Q, Q))0x1407e9a20)
#define F_PONPJ ((void (*)(void *, Q, Q, Q *))0x14142cf20)
#define TABLA 0x1432d7c50ull
static const unsigned long long IDS[] = { 74807302277ull, 67705142909ull, 72563284420ull, 93689738176ull, 93689738200ull, 93689738354ull, 93689738248ull, 93689738282ull, 93689738306ull, 93689738378ull, 93689738123ull, 93689738152ull, 93689738224ull, 93689738330ull, 93689738402ull, 93689738426ull, 93689738509ull, 93689738569ull, 93689738593ull, 93689738617ull, 93689738641ull, 135092204598ull, 135092204911ull, 55656754274ull, 86754127649ull, 86754127707ull, 86754127731ull, 76734375397ull, 76734375453ull, 76734375481ull, 76734375505ull, 76734375537ull, 11821907168ull, 38189378033ull, 40580630643ull, 40580630658ull, 40580630665ull, 40580630672ull, 40580630679ull, 40580630686ull, 40580630693ull, 40580630700ull, 40580630707ull, 40580630721ull, 41248197769ull, 41248197847ull, 41248197841ull, 41248197817ull, 41248197835ull, 41248197829ull, 41248197823ull, 30976163456ull, 32235282346ull, 33792577160ull, 31435962304ull, 28590678566ull };
static void capVuelve(void);
static int ponId(Q id) { static Q asa; Q g, j = 0, m; B a[0x60]; if (!leeq(GESTOR, &g) || !g || !leeq(JUG, &m) || !m || !leeq(m + 0x88, &j) || !j) return -2; asa = F_ASIDE(TABLA, id, 0); if (!asa) return -3; memset(a, 0, sizeof a); *(Q *)(a + 0x48) = asa; a[0x59] = 1; nota("Character %llu: handle %llx data %llx flags %x %x, player %llx", id, asa, *(Q *)asa, *(int *)(asa + 8), *(int *)(asa + 0xc), j); capVuelve(); F_PONPJ(a, g, j, &asa); return 1; }
static int ponPj(int i) { return ponId(IDS[i]); }
/* the game keeps a list of which character stands for the player in each place: the one in use now, by its number */
static Q quienSoy(void) { static Q de, llave; Q g, m = 0, j = 0, l = 0, k, b, id = 0; int i, n; if (!leeq(GESTOR, &g) || !g || !leeq(JUG, &m) || !m || !leeq(m + 0x88, &j) || !j) return 0; if (j != de) { llave = F_ASIDE(TABLA, 0, j); de = j; } if (!llave || !leeq(g + 0x570, &l) || !l) return 0; n = *(unsigned short *)(g + 0x57a); for (i = 0; i < n && i < 64; i++) if (leeq(l + i * 0x48, &k) && k == llave) return leeq(l + i * 0x48 + 0x18, &b) && b && leeq(b + 0x10, &id) ? id : 0; return 0; }

/* People in the world: the same steps the game takes for its own. 1) the design is loaded, 2) it chooses its parts (faces, clothes, weapons) and they are loaded, 3) it's built and put in the world */
#define VACIO 0x1432d7c38ull
typedef struct { Q p; unsigned short cap, n; int x; } Ar; typedef struct { volatile int pend; int x; Q h; } Carga;
#define F_CARGA ((void (*)(void *, void *, void *))0x140023660)
#define F_FUERTE ((Q (*)(Q, Q, Q))0x1407f3ad0)
typedef struct { int fase, n; Q id, hf; Carga L, L2; B ctx[0x200] __attribute__((aligned(16))); ULONGLONG t0; float lado; V4 pos; Q ent; int f2, bando; } Nace; static Nace NA[8] __attribute__((aligned(16)));
static volatile LONG nacen; static int naceEn = -1;
static Q datosDe(Q h) { Q v = 0; int f; if (!h || !leeq(h, &v) || !v) return 0; f = *(volatile int *)(h + 0xc); return f < 0 ? v : 0; }
/* Sides. The game keeps a list of them; each one knows which others it fights */
#define VT_BANDO 0x142a2ed70ull
#define F_BANDO ((Q (*)(Q))0x14134e720)
static Q actor(Q en) { Q x = 0; return leeq(en + 0x130, &x) && x && leeq(x + 0x30, &x) ? x : 0; }
/* The ones brought by the menu. They're born asleep: once their mind is running it's told, a step at a time, what the game tells its own */
#define F_EVENTO ((void (*)(Q, int, Q))0x1408288f0)
#define EV_DESPIERTA (*(int *)0x143295b38ull)
#define EV_LIBRE (*(int *)0x143295b4cull)   /* does as it sees fit */
static Q laArma; static int laRanura;
typedef struct { Q h; int bando, paso; ULONGLONG t; Q arma[4]; int sitio[4], nA; Q contra; ULONGLONG tp, tq, tm, tg; V4 u; int sigue, paso2; float dm; ULONGLONG td, tno, tr; Q no; V4 ul; float vl; Q id; int dur; } Mio; static Mio MIO[16];
static Q mioVivo(int i) { return MIO[i].h ? datosDe(MIO[i].h) : 0; }
/* Walks up to someone, the way the game has its hired men do it */
static int ve(Q ac, Q quien, int paso, int modo, int cerca) { Q x, nv = 0, h = 0, *v; int r = 9; V4 z __attribute__((aligned(16))) = { 0, 0, 0, 0 }; x = ((Q (*)(Q))0x140101960)(ac); if (!x || !leeq(x + 0xe8, &nv) || !nv || !leeq(quien + 0x108, &h) || !h) return -1; v = *(Q **)nv;
  if (((int (*)(Q))v[0xf8 / 8])(nv) != 1) ((B (*)(Q, int, int, int, int *))v[0x80 / 8])(nv, 1, 0, 0, 0); r = ((int (*)(Q))v[0xf8 / 8])(nv); if (r == 1) { Q p = ((Q (*)(Q))v[0xf0 / 8])(nv); if (p) { ((void (*)(Q, int))0x141655a30)(p, cerca); *(int *)(p + 0x184) = modo; } }
  { int res = -1; ((void (*)(Q, Q *, int, V4 *, int, float, int *))v[0x1a8 / 8])(nv, &h, paso, &z, 1, 3.4028235e38f, &res); return r * 100 + res; } }
/* The pace of whoever is already following: 2 walks, 4 jogs, 5 runs, 6 sprints. It's changed on the way, without making him think the path again */
static int marcha(Q ac, int modo) { Q x, nv = 0, p, *v; x = ((Q (*)(Q))0x140101960)(ac); if (!x || !leeq(x + 0xe8, &nv) || !nv) return 0; v = *(Q **)nv; if (((int (*)(Q))v[0xf8 / 8])(nv) != 1 || !(p = ((Q (*)(Q))v[0xf0 / 8])(nv))) return 0; *(volatile int *)(p + 0x184) = modo; return 1; }
/* Starts a fight: the five steps of the game's own "instant fight". It knows by itself if it's an enemy or someone helping */
#define EV_NEUTRO (*(int *)0x143295b40ull)
static int pelea(Q en, Q ac, Q contra) { Q h, hc, t, cl; if (!leeq(en + 0x108, &h) || !h || !leeq(contra + 0x108, &t) || !t) return -1; F_EVENTO(ac, EV_NEUTRO, 0); hc = h; InterlockedIncrement((LONG *)(h + 8)); ((void (*)(Q *))0x1400eb3b0)(&hc); ((void (*)(Q *))0x1400f6a70)(&h); cl = ((Q (*)(Q *, Q *, Q, B, B))0x141361660)(&h, &t, 0, 1, 1); if (!cl) { F_EVENTO(ac, EV_LIBRE, 0); return 0; } ((void (*)(Q *, Q))0x1400f69a0)(&h, cl); return 1; }
static Q idNace;
static void apunta(Q e, int bando, Q *arma, int *sitio, int nA) { int i, k; Q h; if (!leeq(e + 0x108, &h) || !h) return; for (i = 0; i < 16 && MIO[i].h; i++); if (i == 16) for (i = 0; i < 16 && !MIO[i].tm; i++); if (i == 16) return; InterlockedIncrement((LONG *)(h + 8)); MIO[i].bando = bando; for (k = 0; k < nA; k++) { MIO[i].arma[k] = arma[k]; MIO[i].sitio[k] = sitio[k]; } MIO[i].nA = nA; MIO[i].paso = 0; MIO[i].contra = 0; MIO[i].tp = MIO[i].tm = 0; MIO[i].tq = GetTickCount64(); MIO[i].sigue = 0; MIO[i].paso2 = 0; MIO[i].no = 0; MIO[i].tr = 0; MIO[i].vl = 0; MIO[i].dm = 1e9f; MIO[i].td = GetTickCount64(); MIO[i].t = GetTickCount64(); MIO[i].id = idNace; MIO[i].dur = 0; MIO[i].h = h; }
static void aguanta(Q ac, Q id);
static void entrega(Mio *m, Q e) { Q ai = ((Q (*)(Q))0x1400c15f0)(e), hu = ((Q (*)(Q))0x14135af80)(e), h4 = 0, inv; int w; if (!ai || !hu || !leeq(ai + 0x40, &h4) || !h4 || !(inv = ((Q (*)(Q, int))(*(Q **)h4)[0x90 / 8])(h4, 0))) { nota("  no inventory"); return; }
  for (w = 0; w < m->nA; w++) if (datosDe(m->arma[w])) { B r = ((B (*)(Q, Q *, int, B, B, B, B, B))0x1412bb700)(hu + 8, &m->arma[w], m->sitio[w], 1, 0, 1, 0, 0); if (r) ((void (*)(Q))(*(Q **)inv)[0x410 / 8])(inv); nota("  weapon for place %x: %d", m->sitio[w], r); } m->nA = 0; }
static void despierta(void) { int i; ULONGLONG t = GetTickCount64(); for (i = 0; i < 16; i++) { Q e, ac; if (!MIO[i].h) continue; e = mioVivo(i); if (!e || !(ac = actor(e))) { if (t - MIO[i].t > 3000) { nota("Mine %d is gone", i); MIO[i].h = 0; } continue; } if (MIO[i].paso > 2 || t - MIO[i].t < 250 || *(unsigned short *)(ac + 0x12) < 2) continue; if (MIO[i].paso < 2) F_EVENTO(ac, MIO[i].paso ? EV_LIBRE : EV_DESPIERTA, 0); else entrega(&MIO[i], e); MIO[i].paso++; MIO[i].t = t; } }
static int rivales(Q a, Q b) { return ((B (*)(Q, Q, Q))0x1414ec1e0)(a, b, a + 0x28) || ((B (*)(Q, Q, Q))0x1414ec1e0)(a, b, a + 0x38); }
static Q bandos[40]; static int nBandos;
static Q bandoDe(Q c, int b) { Q s = F_BANDO(c); int i; Q v; if (!s || b == 1) return s; for (i = 0; i < nBandos; i++) if (leeq(bandos[i], &v) && v == VT_BANDO && rivales(bandos[i], s)) return bandos[i]; return 0; } /* 1 with Shay, 2 against him */
/* The two marks a complete person carries (one that fights, sees, has weapons). They live in a table of the game: value, and its place in the table */
static const Q MARCA[2] = { 0xb26fdc869d7faf83ull, 0x96e3d13dc916684eull }; static Q marca[2]; static volatile LONG lista; /* 0 no, 1 looking, 2 ready */
static int esMarca(int k) { Q v; return marca[k] && leeq(marca[k], &v) && v == MARCA[k]; }
static void buscaBandos(void) { static B b[(1 << 20) + 0x40]; char *x = 0; MEMORY_BASIC_INFORMATION m; ULONGLONG t = GetTickCount64(); int n = 0; marca[0] = marca[1] = 0; while (VirtualQuery(x, &m, sizeof m) == sizeof m) { if (m.State == MEM_COMMIT && m.Type == MEM_PRIVATE && m.Protect == PAGE_READWRITE) for (SIZE_T z = 0; z < m.RegionSize; z += 1 << 20) { SIZE_T r = 0, k = m.RegionSize - z, i; if (k > sizeof b) k = sizeof b; if ((B *)m.BaseAddress + z < b + sizeof b && (B *)m.BaseAddress + z + k > b) continue; ReadProcessMemory(GetCurrentProcess(), (char *)m.BaseAddress + z, b, k, &r); Q base = (Q)m.BaseAddress + z;
      for (i = 0; i + 0x40 <= r; i += 4) { unsigned d = *(unsigned *)(b + i); if (d == (unsigned)VT_BANDO) { if (!(i & 15) && n < 40 && i < 1 << 20 && *(Q *)(b + i) == VT_BANDO && *(unsigned short *)(b + i + 0x32) < 64) bandos[n++] = base + i; } else if (d == (unsigned)MARCA[0] || d == (unsigned)MARCA[1]) { int q = d == (unsigned)MARCA[1]; if (!marca[q] && *(Q *)(b + i) == MARCA[q] && *(unsigned short *)(b + i + 8) && *(unsigned short *)(b + i + 8) < 0x400 && *(unsigned short *)(b + i + 10) + 1 == *(unsigned short *)(b + i + 22)) marca[q] = base + i; } } } x = (char *)m.BaseAddress + m.RegionSize; } nBandos = n; nota("People: %d sides, marks %llx %llx, in %llu ms", n, marca[0], marca[1], GetTickCount64() - t); }
static DWORD WINAPI hiloGente(void *p) { SetThreadPriority(GetCurrentThread(), THREAD_PRIORITY_BELOW_NORMAL); buscaBandos(); lista = 2; return 0; }
#define FICHA 0x1410bf1c0ull /* the function next to the one that makes a card, which has nothing of its own to tell it by */
static int hayFicha(void) { static const B X[10] = { 0x40, 0x53, 0x48, 0x83, 0xec, 0x20, 0x48, 0x8b, 0xd9, 0xe8 }; return dentroDe(FICHA) && !memcmp((void *)(FICHA - 0x20), X, 10); }
static int malas; /* times something failed here: with three, no more people */
static int limpiaBandos(void) { int i, n = 0; Q v; for (i = 0; i < nBandos; i++) if (leeq(bandos[i], &v) && v == VT_BANDO) bandos[n++] = bandos[i]; return nBandos = n; } /* leftovers in memory look like one for a moment */
static int preparada(void) { if (malas > 2 || !hayFicha()) return 0; if (lista == 2 && (!esMarca(0) || !esMarca(1) || limpiaBandos() < 3)) { static ULONGLONG t; if (GetTickCount64() - t > 8000) { t = GetTickCount64(); lista = 0; } else return 0; } if (!lista && InterlockedCompareExchange(&lista, 1, 0) == 0) CreateThread(0, 0, hiloGente, 0, 0, 0); return lista == 2; }
static void aspApunta(Q e, Q id);
static int nace(Q id, float lado) { int i; Nace *a; Q ids[1]; Ar r; for (i = 0; i < 8 && NA[i].fase; i++); if (i == 8) return -1; a = &NA[i]; memset(a, 0, sizeof *a); a->id = id; a->t0 = GetTickCount64(); a->lado = lado; a->L.h = a->L2.h = VACIO; a->hf = F_FUERTE(TABLA, id, 0); InterlockedIncrement((LONG *)(a->hf + 0xc)); ids[0] = id; memset(&r, 0, sizeof r); r.p = (Q)ids; r.cap = 0x8001; r.n = 1; F_CARGA(&a->L, &r, &a->hf); a->fase = 1; nacen = 1; nota("Birth of %llu: handle %llx", id, a->hf); return 1; }
static void naceDeja(void) { if (naceEn >= 0) NA[naceEn].fase = 0; }
static void naceSigue(Q c) { int i, k; for (i = k = 0; i < 8; i++) k |= NA[i].fase; if (!k) { nacen = 0; return; } for (i = 0; i < 8; i++) { naceEn = i; Nace *a = &NA[i]; Q b, m, g; if (!a->fase) continue; if (GetTickCount64() - a->t0 > 20000) { nota("Birth of %llu given up in step %d (load %x %x, data %llx)", a->id, a->fase, a->L.pend, a->L2.pend, datosDe(a->hf)); a->fase = 0; continue; }
    b = datosDe(a->hf); if (!b) continue;
    if (a->fase == 1) { B big[0x400] __attribute__((aligned(16))), li[0x20] __attribute__((aligned(16))); V4 p __attribute__((aligned(16))); Ar r; static Q ids[4096]; Ar *d; if (!*(B *)(b + 0x128)) continue; memset(big, 0, sizeof big); memset(li, 0, sizeof li); p = donde(c); ((void (*)(void *))0x1400c1100)(big); { Q mu = 0; leeq(c + 0x70, &mu); ((void (*)(void *, Q, void *))0x1400c9e00)(big, mu, &p); } ((void (*)(void *, int))0x1407ad8d0)(li, 0); { static Q lt[2]; lt[0] = marca[0]; lt[1] = marca[1]; *(Q *)li = (Q)lt; *(int *)(li + 8) = 0x20002; } *(Q *)(big + 0x20) = (Q)li; big[0xf1] = 0; ((void (*)(void *))0x1400c4120)(big); a->f2 = big[0xf2] & 1;
      ((void (*)(void *))0x1400bfd40)(a->ctx); ((void (*)(B, int))0x1407ecef0)(1, 0); ((void (*)(void *, void *, int))0x1400b4b00)(big + 0x58, a->ctx, 0); ((void (*)(void))0x140803f40)(); ((void (*)(void *))0x1400c11c0)(big); { Q o = 0; *(int *)(a->ctx + 4) = (int)(GetTickCount() * 2654435761u >> 4); ((void (*)(Q, Q *, void *))0x1400c0a10)(b, &o, a->ctx); nota("  variant %llx, builder %llx", o, datosDe(*(Q *)(a->ctx + 0x18))); } d = (Ar *)(a->ctx + 0x40); nota("  design ready after %llu ms, %d parts", GetTickCount64() - a->t0, d->n); memset(&r, 0, sizeof r); for (k = 0; k < d->n && k < 4096; k++) { Q h = ((Q *)d->p)[k]; ids[r.n++] = *(Q *)(h + 0x10); } r.p = (Q)ids; r.cap = 0x8000 | r.n; if (r.n) F_CARGA(&a->L2, &r, &a->hf); a->fase = 2; continue; }
    if (a->fase == 2) { Q e = 0, arma[4]; int sitio[4], nA = 0; float *f; V4 p; if (*(volatile B *)&a->L2.pend) continue; nota("  parts ready after %llu ms", GetTickCount64() - a->t0); { int l; char z[300]; for (l = k = 0; k < 14; k++) l += snprintf(z + l, 300 - l, " %llx", ((Q *)a->ctx)[k]); nota("  ctx%s", z); B old = 0; if (a->f2) old = ((B (*)(int))0x14009b5d0)(0); { Q b2 = datosDe(*(Q *)(a->ctx + 0x18)); if (b2) ((Q (*)(Q, Q *, void *))(*(Q **)b2)[17])(b2, &e, a->ctx); else nota("  no builder"); } if (a->f2) ((B (*)(int))0x14009b5d0)(old); } nota("  built: %llx kind %x", e, e ? *(int *)(e + 0xd0) : 0); a->fase = 0; if (!e) continue; a->ent = e; NA[0].ent = e; if (a->bando == 9) { Q hh = 0; leeq(e + 0x108, &hh); if (hh) { InterlockedIncrement((LONG *)(hh + 8)); laArma = hh; } nota("  weapon built %llx handle %llx", e, hh); continue; } if (a->bando == 8) { aspApunta(e, a->id); continue; } { Q ac = actor(e), bd = bandoDe(c, a->bando); { Q of = 0, oi = 0; if (ac && leeq(ac + 0x138, &of) && of) leeq(of + 8, &oi); nota("  SIDE of %llu: %llx key %x", a->id, of, (unsigned)oi); } if (ac && bd) *(Q *)(ac + 0x138) = bd; nota("  actor %llx side %d faction %llx", ac, a->bando, bd); } p = donde(c); f = (float *)(c + 0x30); p.x += f[0] * 4 - f[1] * a->lado; p.y += f[1] * 4 + f[0] * a->lado; p.z += .1f; if (a->pos.w) p = a->pos; *(V4 *)(e + 0x50) = (V4){ p.x, p.y, p.z, 1 }; if (leeq(JUG, &g) && leeq(g + 0x88, &m) && m) { { static B fi[8][0x200] __attribute__((aligned(16))); B *P = fi[i]; memset(P, 0, 0x200); ((void (*)(void *))(FICHA - 0x20))(P); { Q *v = *(Q **)P; nota("  card %llx", (Q)v); ((void (*)(void *, Q))v[21])(P, e); { Q l = *(Q *)(P + 0x188); int w; nA = 0; for (w = 0; w < *(unsigned short *)(P + 0x192) && w < 4; w++, l += 0x28) if (*(Q *)l && *(Q *)(l + 0x18)) { Q it, h; *(B *)(*(Q *)l + 0x144) |= 1; it = ((Q (*)(Q, Q))0x140421790)(*(Q *)l, *(Q *)(l + 0x18)); if (it && leeq(it + 0x108, &h) && h) { InterlockedIncrement((LONG *)(h + 8)); arma[nA] = h; sitio[nA++] = *(int *)(l + 0x10); } } } nota("  set up, %d things", *(unsigned short *)(P + 0x192)); ((void (*)(Q, Q, B))0x1400cb040)(e, m, 0);
          ((void (*)(void *, Q))v[22])(P, e);
          nota("  started"); idNace = a->id; apunta(e, a->bando, arma, sitio, nA); } } nota("  in the world at %.1f %.1f %.1f", p.x, p.y, p.z); } } } }
static Q inventario(Q e, Q *hu) { Q ai = ((Q (*)(Q))0x1400c15f0)(e), h4 = 0; *hu = ((Q (*)(Q))0x14135af80)(e); if (!ai || !*hu || !leeq(ai + 0x40, &h4) || !h4) return 0; return ((Q (*)(Q, int))(*(Q **)h4)[0x90 / 8])(h4, 0); }
#ifdef LAB
static void ponArma(Q c) { Q hu, inv; if (!laArma) return; if (!(inv = inventario(c, &hu))) { nota("no inventory"); laArma = 0; return; } { B r = ((B (*)(Q, Q *, int, B, B, B, B, B))0x1412bb700)(hu + 8, &laArma, laRanura, 1, 0, 1, 0, 0); if (r) ((void (*)(Q))(*(Q **)inv)[0x410 / 8])(inv); nota("  my weapon in %x: %d", laRanura, r); } laArma = 0; }
#endif
/* ---- What they do once they're here ---- */
#define MAXENE 8
#define MAXALI 6
#define CAIDO(e) (((B (*)(Q))0x14135bd30)(e))
#define HOSTIL(e) (((B (*)(Q))0x14135c0e0)(e) & 1)
#define F_ALREDEDOR ((int (*)(Q, float, Ar *, int, B))0x141656700)
static int cuantos(int bando) { int i, n = 0; for (i = 0; i < 16; i++) if (MIO[i].h && MIO[i].bando == bando && !MIO[i].tm) n++; for (i = 0; i < 8; i++) if (NA[i].fase && NA[i].bando == bando) n++; return n; }
#define EN_PELEA 0x142d22f90ull /* what a mind is doing: fighting */
static int combate(Q e) { Q ac = actor(e), l = 0, st, d; int i, n; if (!ac || !leeq(ac + 8, &l) || !l) return 0; n = *(unsigned short *)(ac + 0x12); for (i = 0; i < n && i < 40; i++) if (leeq(l + i * 8, &st) && st && leeq(st + 8, &d) && d == EN_PELEA) return 1; return 0; }
/* Their health, the same way the game reaches it for its own options. Written straight to the number: from 1 up nobody falls until somebody hits him */
#define TIPO_SALUD 0x1433058c0ull
static Q salud(Q ac) { Q h = 0, t = 0, *l, i; if (!leeq(ac + 0x40, &h) || !h || !leeq(TIPO_SALUD, &t) || !t) return 0; l = *(Q **)((Q (*)(Q))(*(Q **)h)[0x60 / 8])(h); return leeq((Q)l + 8 * *(B *)(t + 0x65), &i) ? i : 0; }
static int vidaDe(Q ac, int *tope) { Q i = salud(ac); int v = -1, m = 0; if (!i) return -1; ((int (*)(Q, int *))(*(Q **)i)[0])(i, &v); ((int (*)(Q, int *))(*(Q **)i)[1])(i, &m); if (tope) *tope = m; return v; }
static void ponVida(Q ac, int v) { Q i = salud(ac); if (i) *(volatile short *)(i - 0xd0 + 0xb0) = (short)v; }
#ifdef LAB
static int paz;
#endif
static int gMia(Q e) { int i; for (i = 0; i < 16; i++) if (MIO[i].h && mioVivo(i) == e) return MIO[i].bando; return 0; }
/* What eagle vision thinks of somebody: 1 enemy (red) */
#define TIPO_MARCA 0x142ebb918ull
static Q marcaDe(Q e) { Q t = 0; return leeq(TIPO_MARCA, &t) && t ? ((Q (*)(Q, Q))0x1400be260)(e, t) : 0; }
static int esRojo(Q e) { Q m = marcaDe(e); int k; if (!m) return 0; k = *(int *)(m + 0x1f8); if (!k) k = *(int *)(m + 0x98); return k == 1; }
/* people around the player that are against him and still standing */
static int hostiles(Q c, float r, Q *v, int m) { Q bu[64], w = 0; Ar a; int i, k, n = 0; memset(&a, 0, sizeof a); a.p = (Q)bu; a.cap = 0x8040; if (!leeq(objeto + 0x10, &w) || !w) return 0; k = F_ALREDEDOR(w, r, &a, 32, 1); for (i = 0; i < k && i < 64 && n < m; i++) { Q e = datosDe(bu[i]); if (e && e != c && (*(int *)(e + 0xd0) & 0x1ff) == 0xa && actor(e) && HOSTIL(e) && !CAIDO(e) && (esRojo(e) /* the game counts many civilians as against him too */ || combate(e) || gMia(e) == 2)) v[n++] = e; } return n; }
static int hayEnemigo(Q c, float r) { Q v[8]; V4 yo_ = donde(c); int i, n = hostiles(c, r, v, 8); for (i = 0; i < n; i++) if (fabsf(donde(v[i]).z - yo_.z) < 9) return 1; return 0; }
/* The game leaves whoever was looked at in eagle vision painted red for good. This takes the mark off once it's closed */
static void sinMarcas(Q c) { static ULONGLONG tl; ULONGLONG t = GetTickCount64(); Q bu[64], w = 0; Ar a; int i, k; if (t - tl < 250) return; tl = t; if (aguila(c)) return; memset(&a, 0, sizeof a); a.p = (Q)bu; a.cap = 0x8040; if (!leeq(objeto + 0x10, &w) || !w) return; k = F_ALREDEDOR(w, 90, &a, 60, 1);
  for (i = 0; i < k && i < 64; i++) { Q e = datosDe(bu[i]), m = e && (*(int *)(e + 0xd0) & 0x1ff) == 0xa ? marcaDe(e) : 0; if (!m || !*(volatile B *)(m + 0x1e0)) continue; ((void (*)(Q))0x140f234f0)(m); /* the game's own way of forgetting somebody */
#ifdef LAB
    nota("mark off %llx (now %d %d)", e, *(B *)(m + 0x1d0), *(B *)(m + 0x1e0));
#endif
  } }
static V4 huella[40]; static int nHue; /* where he has walked: the one place that is sure to be good to stand on */
static volatile LONG adios;
static int labPaso = 0, labModo = 2; static V4 labV;
static void compania(Q c) { static ULONGLONG tl, t0v; static V4 uyo, rumbo; static float velS; ULONGLONG t = GetTickCount64(); V4 yo_; Q ene[48]; int i, j, ne = 0, na = 0, hay = 0; if (t - tl < 200) return; tl = t; for (i = 0; i < 16; i++) if (MIO[i].h) hay = 1; if (!hay) { adios = 0; nHue = 0; return; }
  if (adios) { adios = 0; for (i = 0; i < 16; i++) { Q e = mioVivo(i); if (e) ((void (*)(Q))0x1400cafc0)(e); } return; }
  yo_ = donde(c); { float v = t0v ? lejos(yo_, uyo) * 1000 / (t - t0v) : 0; if (v < 20) velS += (v - velS) * .6f; if (v > .8f && v < 20) { rumbo.x = (yo_.x - uyo.x) / lejos(yo_, uyo); rumbo.y = (yo_.y - uyo.y) / lejos(yo_, uyo); } uyo = yo_; t0v = t; }
  if (!nHue || lejos(yo_, huella[(nHue - 1) % 40]) > 1.5f) { V4 g; if (suelo(c, yo_, .5f, .5f, &g)) { g.w = 1; huella[nHue++ % 40] = g; } }
  for (i = 0; i < 16; i++) { Q e = mioVivo(i); if (!e || !actor(e)) continue; if (CAIDO(e)) { if (!MIO[i].tm) { MIO[i].tm = t;
#ifdef LAB
      nota("DOWN %d side %d", i, MIO[i].bando);
#endif
      } else if (t - MIO[i].tm > 25000) ((void (*)(Q))0x1400cafc0)(e); continue; } if (MIO[i].bando == 2) { if (lejos(donde(e), yo_) > 130) { ((void (*)(Q))0x1400cafc0)(e); continue; } if (MIO[i].paso > 2) ene[ne++] = e; } else na++; }
  if (na && peleando(c)) { Q v[24]; int n = hostiles(c, 24, v, 24); for (i = 0; i < n; i++) { for (j = 0; j < ne && ene[j] != v[i]; j++); if (j == ne && ne < 48) ene[ne++] = v[i]; } }
  for (i = 0; i < 16; i++) { Mio *m = &MIO[i]; Q e = mioVivo(i), ac, o = 0; V4 p; float d, dm = 1e9f; int quieto; if (!e || m->tm || m->paso < 3 || !(ac = actor(e))) continue; p = donde(e); d = lejos(p, yo_); { float v = (lejos(p, m->ul) + fabsf(p.z - m->ul.z)) / .2f; m->vl += ((v > 12 ? 0 : v) - m->vl) * .3f; m->ul = p; } if (lejos(p, m->u) + fabsf(p.z - m->u.z) > .6f) { m->u = p; m->tq = t; } quieto = t - m->tq > 3500;
#ifdef LAB
    if (paz && m->bando == 2) continue;
    if (m->bando == 1) { static V4 ua[16], us; static ULONGLONG tu; if (i == 0 || t - tu > 200) { static ULONGLONG tz; if (tz != t) { nota("SHAY %.1f %.1f %.1f", yo_.x, yo_.y, yo_.z); us = yo_; tz = t; } } nota("  ali %d: %.1f %.1f %.1f d %.1f dz %.1f v %.1f sigue %d", i, p.x, p.y, p.z, d, p.z - yo_.z, lejos(p, ua[i]) / .2f, m->sigue); ua[i] = p; }
#endif
    if (m->bando == 2) { if (!m->dur && t - m->t > 600) { m->dur = 1; aguanta(ac, m->id); } if (!m->tp || (quieto && d > 3.5f && t - m->tp > 5000)) { m->tp = t; m->tq = t; pelea(e, ac, c); } continue; }
    /* allies don't fall, and each exchange wears their rival down until one hit is enough */
    { Q x = ac; int mx = 0, v; F_INV(&x, 1); v = vidaDe(ac, &mx); if (v > 0 && v < mx) ponVida(ac, mx); } if (m->contra && t - m->tg > 1000) for (j = 0; j < ne; j++) if (ene[j] == m->contra && lejos(donde(ene[j]), p) < 3.6f && combate(e) && combate(ene[j])) { Q r = actor(ene[j]); int mx, v = r ? vidaDe(r, &mx) : -1; m->tg = t; if (v > 1 && mx > 0) { v -= mx * 3 / 10 + 1; ponVida(r, v < 1 ? 1 : v); } }
    /* an ally: whoever is after Shay, sharing them out among all; and with nobody left, back to him */
    for (j = 0; j < ne; j++) if (lejos(donde(ene[j]), yo_) < 30) { int k; float x = lejos(donde(ene[j]), p); if (ene[j] == m->no && t < m->tno) continue; if (ene[j] == m->contra) x -= 6; for (k = 0; k < 16; k++) if (k != i && MIO[k].h && MIO[k].bando == 1 && !MIO[k].tm && MIO[k].contra == ene[j]) x += 5; if (x < dm) { dm = x; o = ene[j]; } }
    if (o && o == m->contra && t - m->tq > 2500 && lejos(donde(o), p) > 3.6f && !combate(e)) { m->no = o; m->tno = t + 9000; o = 0; } /* can't get to that one: leaves him */
    if (o) { if (o != m->contra ? t - m->tp > 1200 : quieto && lejos(donde(o), p) > 3 && t - m->tp > 4000) { int r = pelea(e, ac, o); m->tp = t; m->tq = t; m->contra = o; m->sigue = 0; (void)r;
#ifdef LAB
      nota("ally %d fights %llx: %d", i, o, r);
#endif
      } continue; }
    if (m->contra) { m->contra = 0; m->tp = t; F_EVENTO(ac, EV_NEUTRO, 0); F_EVENTO(ac, EV_LIBRE, 0); m->sigue = 0; m->tr = t; m->dm = 1e9f; m->td = t; continue; }
    if (combate(e) || t - m->tr < 700) { if (combate(e) && t - m->tp > 5000) { m->tp = m->tr = t; F_EVENTO(ac, EV_NEUTRO, 0); F_EVENTO(ac, EV_LIBRE, 0); m->sigue = 0; } continue; } /* still putting the sword away */
    if (((Q (*)(Q))0x141e57b80)(objeto)) { m->sigue = 0; continue; } /* he's at the helm */
    /* he goes at Shay's pace: walks with him, runs with him, sprints when he's been left behind */
    { int q = m->paso2; float dz = fabsf(p.z - yo_.z); if (d > 11 || velS > 4.3f || dz > 3) q = 6; else if (d > 6.5f || velS > 2.6f) q = velS < 2.6f && q == 6 ? 6 : 5; else if (d < 5 && velS < 2.1f) q = 2; else if (!q) q = 4;
      /* no closer in a while: there's no way there for him. He turns up behind, on Shay's own steps and where the camera doesn't look */
      if (d + dz < m->dm - 1 || d < 6 && dz < 2.5f) { m->dm = d + dz; m->td = t; } if (d + dz > m->dm + 6 && t - m->td < 1500) m->dm = d + dz;
      if (nHue && (d > 38 || (t - m->tq > 2500 && t - m->td > 4000 && d + 2 * dz > 9) || (t - m->td > 8000 && d + 2 * dz > 16)) && t - m->tp > 2500) { int k, n = nHue > 40 ? 40 : nHue, nadie = d > 38 || t - m->td > 9000; for (k = 1; k <= n; k++) { V4 h = huella[(nHue - k) % 40], x4; float x = lejos(h, yo_); int tras, j2; Q w = 0; if (x < 5.5f || x > 22 || fabsf(h.z - yo_.z) > 2.5f || x + 2 * fabsf(h.z - yo_.z) > d + 2 * dz - 2) continue; /* it has to be a better place than his */ tras = velS > 1.2f && ((h.x - yo_.x) * rumbo.x + (h.y - yo_.y) * rumbo.y) / x < -.6f; if (!tras && leeq(c + 0x70, &w) && w) { V4 o4 = yo_, di = { h.x - yo_.x, h.y - yo_.y, h.z - yo_.z, 0 }; float l = sqrtf(di.x * di.x + di.y * di.y + di.z * di.z); o4.z += 1.6f; di.x /= l; di.y /= l; di.z /= l; tras = rayo(w, o4, di, l - .8f, &x4); } if (!tras && !(nadie && x > 9)) continue; for (j2 = 0; j2 < 16; j2++) { Q e2 = mioVivo(j2); if (j2 != i && e2 && lejos(donde(e2), h) < 1.1f) break; } if (j2 < 16) continue; pon4(e, h); m->tp = t; m->u = h; m->tq = m->td = t; m->dm = 1e9f; m->sigue = 0; nota("Ally %d catches up (%.0f m, %.1f up)", i, d, yo_.z - p.z); break; } if (k <= n) continue; }
      if (!m->sigue || (d > 6.5f && m->vl < 1.2f && t - m->td > 1800 && t - m->tr > 2500)) { if (m->sigue) F_EVENTO(ac, EV_NEUTRO, 0); m->tr = t; /* he forgot: he's told again */
#ifdef LAB
        nota("  told %d to follow (d %.1f)", i, d);
#endif
        m->sigue = 1; m->tq = t; m->paso2 = q; ve(ac, c, 0, q, 3 + (i & 1)); } else if (q != m->paso2) { m->paso2 = q; marcha(ac, q);
#ifdef LAB
        nota("  pace %d of %d (d %.1f, v %.1f)", q, i, d, velS);
#endif
      } } } }
/* A spot on the ground, in sight and with room, in front for an enemy and beside him for an ally */
static V4 hueco(Q c, int bando) { static const float A[8] = { 0, .6f, -.6f, 1.2f, -1.2f, 1.9f, -1.9f, 3.1f }; static int n; float *f = (float *)(c + 0x30), g0 = atan2f(f[1], f[0]); int i, k; V4 yo_ = donde(c), g, m, no = { 0 }; Q w; n++; if (!leeq(c + 0x70, &w) || !w) return no;
  for (k = 0; k < 3; k++) for (i = 0; i < 8; i++) { float g1 = g0 + A[(i + n) % 8] * (bando == 2 ? 1 : -1) + (bando == 2 ? 0 : 2.4f), R = (bando == 2 ? 7.f : 3.2f) - k * (bando == 2 ? 1.8f : .7f); V4 p = yo_, a = yo_, dir = { cosf(g1), sinf(g1), 0, 0 }; int j, pisa = 0; a.z += 1; p.x += dir.x * R; p.y += dir.y * R; if (rayo(w, a, dir, R + .5f, &m) || !suelo(c, p, 1.3f, 1.8f, &g) || g.z < .2f) continue; for (j = 0; j < 16; j++) { Q e = mioVivo(j); if (e && lejos(donde(e), g) < 1.2f) pisa = 1; } if (pisa) continue; g.z += .05f; g.w = 1; return g; } return no; }
/* asked from the menu; they wait here until the sides of the game are known */
static int existe(Q id); typedef struct { Q id; int bando; } Pide; static Pide pideG[8]; static volatile LONG pgI, pgF;
static void llegan(Q c) { V4 p; int i; if (pgF == pgI) return; for (i = 0; i < 8; i++) if (NA[i].fase && NA[i].id == pideG[pgF % 8].id) return; /* the same one twice at the same time and something of theirs is left without its picture */ if (!preparada()) return; p = hueco(c, pideG[pgF % 8].bando); if (!p.w) { p = donde(c); p.x += .9f; p.w = 1; } if (nace(pideG[pgF % 8].id, 0) != 1) return; for (i = 0; i < 8; i++) if (NA[i].fase == 1 && !NA[i].bando) { NA[i].bando = pideG[pgF % 8].bando; NA[i].pos = p; } pgF++; }
static int trae(Q id, int bando) { if (!id || !existe(id)) return -8; if (cuantos(bando) + pgI - pgF >= (bando == 2 ? MAXENE : MAXALI) || pgI - pgF >= 8) return 0; pideG[pgI % 8].id = id; pideG[pgI % 8].bando = bando; pgI++; return 1; }

#ifdef LAB
/* tree of what an entity is made of, with the resources each part points at */
static FILE *arF; static Q arV[6000]; static int arN;
static int esVt(Q v) { return v > 0x142351000ull && v < 0x142d00000ull && !(v & 7); }
static void arbol(Q o, int pr, int tam) { int i, k; for (i = 0; i < arN; i++) if (arV[i] == o) return; if (arN > 5990) return; arV[arN++] = o;
  for (i = 0; i < tam; i += 8) { Q p, v, x; if (!leeq(o + i, &p) || p < 0x10000 || p >> 47) continue; if (p > 0x140000000ull && p < 0x144000000ull) continue; if (!leeq(p, &v)) continue;
    if (esVt(v)) { for (k = 0; k < arN; k++) if (arV[k] == p) break; if (k < arN) continue; fprintf(arF, "%*s+%x obj %llx vt %llx\n", pr * 2, "", i, p, v); if (pr < 5) arbol(p, pr + 1, 0x180); }
    else { Q id; if (leeq(p + 0x10, &id) && id > 1000000 && id < 200000000000ull && (!v || (leeq(v, &x) && esVt(x)))) { fprintf(arF, "%*s+%x handle id %llu data %llx vt %llx\n", pr * 2, "", i, id, v, v ? x : 0); } } } }
static void verArbol(Q c, int n) { char f[300]; int i, m; Q a; snprintf(f, 300, LABDIR "\\arbol%d.txt", n); if (!(arF = fopen(f, "w"))) return; arN = 0; arV[arN++] = c; if (leeq(c + 0x70, &a)) arV[arN++] = a; leeq(c + 0x78, &a); m = *(unsigned short *)(c + 0x82); fprintf(arF, "entity %llx parts %d\n", c, m); for (i = 0; i < m && i < 200; i++) { Q p; if (leeq(a + i * 8, &p)) arV[arN++] = p; } m = arN; { int j; for (j = 2; j < m; j++) { Q p = arV[j], v = 0; leeq(p, &v); fprintf(arF, "# part %d obj %llx vt %llx\n", j - 2, p, v); arV[j] = 1; arbol(p, 1, 0x200); arV[j] = p; } } fclose(arF); nota("Tree %d done, %d objects", n, arN); }
#endif

/* Pieces of an outfit: each one is a small part of the character that points at a model of the game. +0x18 model, +0x20 what's drawn, bit 3 of +0x34 hidden */
#define VT_PIEZA 0x1423cecc0ull
#define MAXV 480
typedef struct { Q ent, pz; Q id; } Pieza;
static int piezas(Q c, Q *v, int m) { Q a; int i, n, k = 0; if (!leeq(c + 0x78, &a) || !a) return 0; n = *(unsigned short *)(c + 0x82); for (i = 0; i < n && k < m; i++) { Q p, t; if (leeq(a + i * 8, &p) && p && leeq(p, &t) && t == VT_PIEZA) v[k++] = p; } return k; }
static Q idPieza(Q p) { Q h, i; return leeq(p + 0x18, &h) && h && leeq(h + 0x10, &i) ? i : 0; }
static Carga cgP[128]; static Q hP[128], idP[128];
/* Each zone of the game opens its own files. Asking for something that is only in another zone's hangs it: this looks first */
static int existe(Q id) { Q m, *vt, l, e, a, k; int i, n, hay = 0; if (!leeq(0x1432c4600ull, &m) || !m || !leeq(m, (Q *)&vt) || !leeq(m + 0xd0, &l) || !l) return 1; n = *(unsigned short *)(m + 0xda); for (i = 0; i < n && i < 64; i++) { if (!leeq(l + i * 8, &e) || !e || !leeq(e + 0x10, &a) || !a || !leeq(a + 0x38, &k) || !k) continue; hay = 1; if (((int (*)(Q, int, Q))vt[0xc8 / 8])(m, *(int *)(e + 8), id) != -1) return 1; } return !hay; }
static Q modelo(Q id) { if (!existe(id)) return 0; int i; Ar r; Q ids[1]; for (i = 0; i < 128 && idP[i] && idP[i] != id; i++); if (i == 128) return 0; if (!idP[i]) { idP[i] = id; cgP[i].h = VACIO; hP[i] = F_FUERTE(TABLA, id, 0); InterlockedIncrement((LONG *)(hP[i] + 0xc)); ids[0] = id; memset(&r, 0, sizeof r); r.p = (Q)ids; r.cap = 0x8001; r.n = 1;
#ifdef LAB
    nota("loads %llu", id);
#endif
    F_CARGA(&cgP[i], &r, &hP[i]); return 0; } return *(volatile B *)&cgP[i].pend || !datosDe(hP[i]) ? 0 : hP[i]; }
/* The game marks each of its threads with a number, and what is drawn is only sent to the graphics card from number 1. This runs in its window's thread, so it borrows the number for a moment */
/* While pieces come and go, the picture waits: the thread that draws is stopped between two pictures, so it never finds one half done.
   If no picture ends in a while, it is waiting for the game already */
static volatile LONG quieto; static void calla(void) { ULONGLONG t = GetTickCount64(); if (quieto) return; quieto = 1; while (quieto == 1 && GetTickCount64() - t < 120) Sleep(0); } static void sigueDib(void) { InterlockedExchange(&quieto, 0); }
static void posaDib(void) { ULONGLONG t; if (InterlockedCompareExchange(&quieto, 2, 1) != 1) return; t = GetTickCount64(); while (quieto == 2 && GetTickCount64() - t < 700) Sleep(0); }
static volatile int *miHilo(void) { Q *t = (Q *)__readgsqword(0x58); unsigned i = *(unsigned *)0x1432efc74ull; return t && t[i] ? (volatile int *)(t[i] + 0x10) : 0; }
/* the renderer keeps its own list of an entity's pieces: it's taken out and put back, as the game does when it removes one */
static B rehB[0x100] __attribute__((aligned(16)));
static int rehace(Q c, int fin) { Q m, r = 0, h; if (!leeq(c + 0x70, &m) || !m || !leeq(m + 0xd18, &r) || !r || !leeq(c + 0x108, &h) || !h) return 0; if (!fin) { memset(rehB, 0, sizeof rehB); return ((B (*)(Q, Q *, void *))0x140656a30)(r, &h, rehB); } ((void (*)(Q, Q *, void *))0x14065dd00)(r, &h, rehB); return 1; }
/* Cloth: the outfits share the same empty slots and each one fills them with its own materials, so a new piece takes the ones the outfit is already wearing */
typedef struct { Q dueno, hueco, tela, x, y; } Tela;
/* Bones: each one of a model keeps where it was when the model was made (two rows of its turn and its place, 20 bytes after its name). The hood's own bones aren't in every outfit: there they follow the head, with the head's own data so nothing shifts.
   The model is shared by everybody who wears it, so what changes is a copy of its list, one for each set of bones that are missing */
static void guardaHu(Q i, const B *falta, int t);
static struct { Q m, nm; unsigned k; } ya[700]; static int nYa;
static Q copiaMalla(Q m, unsigned k, B **nb) { Q nm, b; int i, t; SIZE_T r; B *p; for (i = 0; i < nYa; i++) if (ya[i].nm == m) m = ya[i].m; for (i = 0; i < nYa; i++) if (ya[i].m == m && ya[i].k == k) { *nb = *(B **)(ya[i].nm + 0x58); return ya[i].nm; } if (nYa == 700 || !leeq(m + 0x58, &b) || !b) return 0; t = *(unsigned short *)(m + 0x62); p = malloc(t * 0x18); nm = (Q)calloc(1, 0x300); if (!p || !nm || !ReadProcessMemory(GetCurrentProcess(), (void *)m, (void *)nm, 0x200, &r)) return 0; memcpy(p, (void *)b, t * 0x18); *(Q *)(nm + 0x58) = (Q)p; ya[nYa].m = m; ya[nYa].k = k; ya[nYa++].nm = nm; *nb = p; return nm; }
static unsigned faltan(Q esq, Q b, int t, B *fal, int *f) { unsigned h = 2166136261u; int k; for (*f = k = 0; k < t; k++) { fal[k] = ((B (*)(Q, unsigned))0x1402716d0)(esq, *(unsigned *)(b + k * 0x18)) == *(B *)0x1423b9d17ull; *f += fal[k]; h = (h ^ fal[k]) * 16777619u; } return h; }
static void huesosDe(Q c, Q i, int cabeza) { Q u, m, a, b, v[MAXV], q, e, x, esq, nm; int k, t, n, d = -1, f, s; B src[20], fal[300], *nb; int hay = 0; unsigned hk; if (!leeq(i + 0x48, &u) || !u || !leeq(i + 0x28, &m) || !m || !leeq(u + 8, &a) || !a || !leeq(m + 0x58, &b) || !b || !leeq(u, &esq) || !esq) return; t = *(unsigned short *)(m + 0x62); if (t < 1 || t > 300) return; hk = faltan(esq, b, t, fal, &f); if (!f) return;
  s = cabeza ? 0 : 2; n = piezas(c, v, MAXV); for (k = 0; k < n; k++) if (idPieza(v[k]) == 60039333567ull && leeq(v[k] + 0x20, &q) && q && leeq(q + 0x28, &e) && e && leeq(e + 0x58, &e) && e && leeq(q + 0x48, &x) && x && leeq(x + 8, &x) && x) { d = ((int *)x)[s]; memcpy(src, (void *)(e + s * 0x18 + 4), 20); hay = 1; } /* the face's own list starts with head, neck and upper back */
  if (!hay) { nota("  no face to take the bones from"); return; } if (!(nm = copiaMalla(m, hk + 1 + cabeza, &nb))) return;
  for (k = 0; k < t; k++) if (fal[k]) { memcpy(nb + k * 0x18 + 4, src, 20); ((int *)a)[k] = d; } *(Q *)(i + 0x28) = nm; guardaHu(i, fal, t); }
static const Q HUECO[4] = { 68382859171ull, 68382859179ull, 68382859183ull, 68382859195ull };
/* the Templar coat: which cloth goes in each slot */
#define NTELA 6
static const Q ABRIGO[NTELA][2] = { { 68382859171ull, 151408578577ull }, { 68382859179ull, 151408578613ull }, { 68382859183ull, 67705143027ull }, { 68382859187ull, 128018056328ull }, { 68382859191ull, 110275695897ull }, { 68382859195ull, 68862574907ull } };
#define CAJA 67705142909ull /* the cloth comes inside the character that wears the coat */
static Q tela(int j) { static Q h[NTELA]; if (!modelo(CAJA)) return 0; if (!h[j]) { h[j] = F_FUERTE(TABLA, ABRIGO[j][1], 0); InterlockedIncrement((LONG *)(h[j] + 0xc)); } return datosDe(h[j]) ? h[j] : 0; }
static const Q PIELC[4]; static Q pielJoven(void);
/* the cloth of another outfit: it comes with that outfit, which has to be loaded first */
static Q delConj(Q id) { static struct { Q id, h; } V_[24]; int i; for (i = 0; i < 24 && V_[i].id && V_[i].id != id; i++); if (i == 24) return 0; if (!V_[i].id) { V_[i].h = F_FUERTE(TABLA, id, 0); InterlockedIncrement((LONG *)(V_[i].h + 0xc)); V_[i].id = id; } return datosDe(V_[i].h) ? V_[i].h : 0; }
/* When a piece is hidden and comes back, the game looks for its bones again and loses what was set by hand: it's kept, and put back */
typedef struct { Q i; int n; int *a; B *falta; } GHu; static GHu gHu[900]; static int nGHu;
static void guardaHu(Q i, const B *falta, int t) { Q u, a; int k; GHu *g; if (!leeq(i + 0x48, &u) || !u || !leeq(u + 8, &a) || !a) return; for (k = 0; k < nGHu && gHu[k].i != i; k++); if (k == 900) return; g = &gHu[k]; if (k == nGHu) nGHu++; else { free(g->a); free(g->falta); } g->i = i; g->n = t; g->a = malloc(t * 4); g->falta = malloc(t); if (!g->a || !g->falta) { g->n = 0; return; } memcpy(g->a, (void *)a, t * 4); memcpy(g->falta, falta, t); }
static int mallas(Q i, Q *o);
static int cuidaHu(Q p) { Q q, in[5], u, a, m; int j, k, n, f = 0; if (!nGHu || !leeq(p + 0x20, &q) || !q) return 0; for (n = mallas(q, in), j = 0; j < n; j++) { GHu *g; for (k = 0; k < nGHu && gHu[k].i != in[j]; k++); if (k == nGHu) continue; g = &gHu[k]; if (!leeq(in[j] + 0x48, &u) || !u || !leeq(u + 8, &a) || !a || !leeq(in[j] + 0x28, &m) || !m || *(unsigned short *)(m + 0x62) != g->n) continue; for (k = 0; k < g->n; k++) if (g->falta[k] && ((int *)a)[k] != g->a[k]) { ((int *)a)[k] = g->a[k]; f++; } } return f; }
typedef struct Aspecto Aspecto; static int deOtro, deOtroPz; static void huesosDeOtro(Q i); static Q telaDe(Q hueco); static void disSigue(Q c); static struct Aspecto *aspDe(Q id);
/* what a piece draws: one mesh, or up to five for the distance */
static Q VT_MALLA, VT_VARIAS;
static int mallas(Q i, Q *o) { Q t, x, u; int k, n = 0; if (!VT_MALLA) { Q v[MAXV], c = persona(), q; int m = piezas(c, v, MAXV); for (k = 0; k < m; k++) if (leeq(v[k] + 0x20, &q) && q && leeq(q, &t)) { if (idPieza(v[k]) == 60039333567ull) VT_MALLA = t; if (idPieza(v[k]) == 1055499200ull) VT_VARIAS = t; } if (!VT_MALLA) { VT_VARIAS = 0; o[0] = i; return 1; } } if (!leeq(i, &t)) return 0; if (t == VT_MALLA) { o[0] = i; return 1; } if (t != VT_VARIAS || !VT_VARIAS) return 0; for (k = 0; k < 5; k++) if (leeq(i + 0x30 + k * 8, &x) && x && leeq(x, &u) && u == VT_MALLA) o[n++] = x; return n; }
static void visteDe(Q c, Q i, const Q *conj) { Q v[MAXV], m, b, l; Tela *e; Q al; int k, j, z, t, n = piezas(c, v, MAXV), hay = 0; if (!leeq(i + 0x28, &m) || !m || !leeq(m + 0x48, &b) || !b) return; t = *(unsigned short *)(m + 0x52); if (t > 16) return; Q tel[16] = { 0 };
  for (k = 0; k < t; k++) { Q h = ((Q *)b)[k]; if (deOtro) { if ((tel[k] = telaDe(h))) hay++; continue; } if (conj == PIELC) { if (*(Q *)(h + 0x10) == 60039333528ull && (tel[k] = pielJoven())) hay++; continue; } if (conj == ABRIGO[0]) { for (j = 0; j < NTELA; j++) if (*(Q *)(h + 0x10) == ABRIGO[j][0] && (tel[k] = tela(j))) hay++; } else if (conj) for (j = 0; j < 4; j++) if (*(Q *)(h + 0x10) == HUECO[j] && (tel[k] = delConj(conj[j]))) hay++; for (j = 0; j < n && !tel[k]; j++) { Q q; if (!leeq(v[j] + 0x20, &q) || !q || q == i || !leeq(q + 0x38, &l) || !l) continue; for (z = 0; z < *(unsigned short *)(q + 0x42); z++) if (((Tela *)l)[z].hueco == h) { tel[k] = ((Tela *)l)[z].tela; hay++; break; } } }
  if (!hay || *(unsigned short *)(i + 0x42)) return; leeq(0x1432d7a20ull, &al); ((void (*)(Q, int, Q))0x140634e00)(i + 0x38, t, al); if (!leeq(i + 0x38, &l) || !l || *(unsigned short *)(i + 0x42) != t) { nota("  no room for cloth"); return; }
  for (e = (Tela *)l, k = 0; k < t; k++, e++) { Q h = ((Q *)b)[k], w = tel[k] ? tel[k] : h; e->dueno = i; InterlockedIncrement((LONG *)(h + 8)); InterlockedDecrement((LONG *)(e->hueco + 8)); e->hueco = h; InterlockedIncrement((LONG *)(w + 0xc)); InterlockedDecrement((LONG *)(e->tela + 0xc)); e->tela = w; } }
static Q reuso; /* a piece put away long ago, to be used again with another shape: his list can't grow for ever */
static Q ponPieza(Q c, Q h, int ver, int cabeza, const Q *conj) { Q v[MAXV], p, w = h, z = 0, d; int n = piezas(c, v, MAXV); if (!n || !leeq(0x142de3738ull, &d) || !d) return 0; if (reuso) { Q q, in[5]; int k, j, ni; p = reuso; reuso = 0; if (leeq(p + 0x20, &q) && q) for (ni = mallas(q, in), j = 0; j < ni; j++) for (k = 0; k < nGHu; k++) if (gHu[k].i == in[j]) { free(gHu[k].a); free(gHu[k].falta); gHu[k--] = gHu[--nGHu]; } } else { p = ((Q (*)(Q))0x1407e8410)(d); if (!p) return 0; /* the same five steps the game takes when it adds one */
  ((void (*)(Q, Q))0x1401029f0)(p, c); *(int *)(p + 0x28) = *(int *)(v[0] + 0x28); *(int *)(p + 0x30) = *(int *)(v[0] + 0x30); *(unsigned short *)(p + 0x34) = (*(unsigned short *)(v[0] + 0x34) & ~8) | (ver ? 0 : 8); ((void (*)(Q, Q))0x1400cb250)(c, p); ((void (*)(Q, int, Q *))(*(Q **)p)[0xa8 / 8])(p, 3, &z); } ((void (*)(Q, Q *))0x1405bb380)(p, &w); { Q i = *(Q *)(p + 0x20), in[5]; if (i) { int k, ni = mallas(i, in), ya = *(Q *)(i + 0x18) != 0; for (k = 0; k < ni; k++) visteDe(c, in[k], conj); ((void (*)(Q, Q))(*(Q **)i)[0x70 / 8])(i, c); if (!ya) ((void (*)(Q))(*(Q **)i)[0x78 / 8])(i); for (k = 0; k < ni; k++) { if (deOtro) huesosDeOtro(in[k]); else huesosDe(c, in[k], cabeza); *(int *)(in[k] + 0x30) &= ~2; } ((void (*)(Q))(*(Q **)i)[0xc8 / 8])(i); } } return p; }
/* the thread that draws has number 1; hidden from any other, a piece never comes back */
static void veVer(Q p, int si) { volatile int *mh = miHilo(); int era = mh ? *mh : 0; if (mh) *mh = 1; ((void (*)(Q, B))(*(Q **)p)[0x150 / 8])(p, si); if (mh) *mh = era; }
/* ---- A hood for more outfits ----
   The game only has a hood in a few (the ones with a hat keep their hat). Both pieces of it, up and down, are added to the others, with the cloth of the outfit when it uses the usual slots, or with the closest one of Shay's others */
#define CAP_SI 75325268461ull
#define CAP_NO 75325267651ull
#define PELO 60039336213ull
static const Q CONJ[5][4] = { { 151408580101ull, 151408580122ull, 120527417350ull, 120527417364ull } /* black */, { 151408580213ull, 151408580220ull, 120527418564ull, 120527418578ull } /* brown */, { 151408580154ull, 151408580161ull, 120527409594ull, 120527409601ull } /* blue grey */,
  { 151408580195ull, 151408580202ull, 120527406054ull, 120527406061ull } /* dark red */, { 151408580129ull, 151408580143ull, 120527414920ull, 120527414927ull } /* grey */ };
static const struct { Q cuerpo; signed char conj, sombrero; } TRAJE[] = { { 67705143034ull, 0, 0 }, { 110275698119ull, 0, 0 } };
/* The hat is part of the coat: with the hood up, what hangs from the head bone is folded into it */
static struct { Q en[12]; B era[12][20]; int n, guardado; } som;
static void sombrero(int guarda) { static const B CERO20[20]; int k; Q x; if (guarda == som.guardado) return; som.guardado = guarda; for (k = 0; k < som.n; k++) if (leeq(som.en[k], &x)) memcpy((void *)som.en[k], guarda ? CERO20 : som.era[k], 20); }
static void miraSombrero(Q cuerpo, Q cara) { Q i, m, u, a, b; int k, d; som.n = 0; if (!leeq(cara + 0x20, &i) || !i || !leeq(i + 0x48, &u) || !u || !leeq(u + 8, &a) || !a) return; d = *(int *)a; if (!leeq(cuerpo + 0x20, &i) || !i || !leeq(i + 0x28, &m) || !m || !leeq(i + 0x48, &u) || !u || !leeq(u + 8, &a) || !a || !leeq(m + 0x58, &b) || !b) return; for (k = 0; k < *(unsigned short *)(m + 0x62) && som.n < 12; k++) if (((int *)a)[k] == d) { som.en[som.n] = b + k * 0x18 + 4; memcpy(som.era[som.n++], (void *)(b + k * 0x18 + 4), 20); } nota("  hat: %d bones", som.n); }
/* ---- The neckerchief ----
   It is the game's own mask: the one Shay puts on against gas, which lives in the same part of him as the hood, so it also protects from smoke. The game takes it off whenever the hood
   moves, so with the hood on Auto the two go together: up when the hands get to the hood, down with it. Without the hood, for the same reasons: fighting and running. In smoke, always */
#define PAN_NO 69025199482ull
#define PAN_SI 69025199477ull
static int peleando(Q c); static volatile ULONGLONG tCorre; static Q cap(Q c); static int puesta(Q h); static volatile LONG capucha;
static int conMasc(Q h) { return ((B (*)(Q))(*(Q **)h)[0x718 / 8])(h); }
static Q mascSube(Q x) { return x + 0x730; } static Q mascBaja(Q x) { return x + 0x738; }
static int enHumo(Q y) { Q g = ((Q (*)(Q, int))(*(Q **)y)[0x90 / 8])(y, 0x11); if (!g) return 0; g += 0x60; return ((B (*)(Q))(*(Q **)g)[0x1c8 / 8])(g) || ((B (*)(Q))(*(Q **)g)[0x98 / 8])(g); }
static void ponMasc(Q y, int si) { Q a, e, r = 0, v; if (!leeq(y + 0x1e8, &a) || !a || !leeq(a + 8, &e) || !e) return; ((void (*)(Q *, Q, Q, Q (*)(Q)))0x14167d8d0)(&r, e, e, si ? mascSube : mascBaja); if (r) InterlockedDecrement((LONG *)(r + 8));
  v = ((Q (*)(void))0x141745c30)(); if (!v) return; *(B *)(v + 0x14) = si; if (si) *(float *)(v + 0x10) = __builtin_inff(); ((void (*)(Q, Q))0x14016b110)(v, e); if (!si) *(B *)(y + 0xb70) = 0; }
/* The game's mask only counts against gas: a smoke bomb carries its own mark of whether it bothers Shay (0x164) and never looks at his face. Every bomb is a copy of its model, so each copy is noted when it is made,
   and while he wears the mask the mark is off */
#define VT_HUMO 0x142a3ec70ull
static Q (*oCopiaH)(Q, Q, int); static struct { volatile Q p; B era; } HUMOS[32]; static volatile LONG nHumo, conM;
static Q hCopiaH(Q o, Q d, int f) { Q r = oCopiaH(o, d, f); if (r) { int i = InterlockedIncrement(&nHumo) & 31; HUMOS[i].p = 0; HUMOS[i].era = *(volatile B *)(r + 0x164); HUMOS[i].p = r; if (conM) *(volatile B *)(r + 0x164) = 0; } return r; }
static void cuidaHumo(int m) { Q v; int i; DWORD o; if (!oCopiaH) { Q *s = (Q *)(VT_HUMO + 0x18); oCopiaH = (Q (*)(Q, Q, int))*s; if (!VirtualProtect(s, 8, PAGE_READWRITE, &o)) return; InterlockedExchangePointer((void **)s, (void *)hCopiaH); VirtualProtect(s, 8, o, &o); }
  conM = m; for (i = 0; i < 32; i++) if (HUMOS[i].p) { if (!leeq(HUMOS[i].p, &v) || v != VT_HUMO) HUMOS[i].p = 0; else if (HUMOS[i].era) *(volatile B *)(HUMOS[i].p + 0x164) = !m; } }
static int bombaCerca(Q c) { Q v, e; int i; for (i = 0; i < 32; i++) if (HUMOS[i].p && HUMOS[i].era && leeq(HUMOS[i].p, &v) && v == VT_HUMO && leeq(HUMOS[i].p + 0x188, &v) && v && (e = datosDe(v)) && lejos(donde(e), donde(c)) < 8) return 1; return 0; }
static void panuelo(Q c, int quiere) { static ULONGLONG tl, tq, tn, tp, tb, ts, tm; static V4 u; static float vel; static int puse, dicho; ULONGLONG t = GetTickCount64(); Q v[MAXV], h, y; V4 p; int i, n, arriba, hay = 0, humo; if (t - tl < 40 || (!quiere && !puse)) { if (!quiere && conM) cuidaHumo(0); return; } tl = t;
  if (!(h = cap(c))) return; y = h - 0x1f0; p = donde(c); if (t > tq && t - tq < 1500) { float w = lejos(p, u) * 1000 / (t - tq); vel += ((w > 14 ? vel : w) - vel) * .5f; } u = p; tq = t; if (peleando(c)) tp = t; if (t - tn > 350) { tn = t; if (hayEnemigo(c, puse ? 20 : 15)) tb = t; } if ((t - tCorre < 160 && vel > .5f) || vel > 3.7f || (vel > 2.7f && t - ts < 300)) ts = t;
  humo = enHumo(y) || bombaCerca(c); arriba = capucha == 1 ? puesta(h) : (tp && t - tp < 2500) || (tb && t - tb < 1500) || (ts && t - ts < 600); arriba = quiere && (arriba || humo); n = conMasc(h) != 0; cuidaHumo(n && quiere); if (n == arriba || (!arriba && !puse)) { if (n == arriba) { if (puse != arriba && dicho != arriba) nota("Neckerchief %s%s", arriba ? "up" : "down", humo ? " (smoke)" : ""); dicho = puse = arriba; } return; }
  if (t - tm < 250) return; tm = t; if (arriba) { n = piezas(c, v, MAXV); for (i = 0; i < n; i++) { Q id = idPieza(v[i]); hay |= id == PAN_NO ? 1 : id == PAN_SI ? 2 : 0; } if (hay != 3) return; } ponMasc(y, arriba); }
/* ---- The coat Shay wears later in the story, on the young Shay ----
   He is still the young one for the game: his face, his hair, his beard and his hood stay, only the clothes are others. When the story gives him anything else to wear, this does nothing */
#define JOVEN 72563284420ull
#define CUERPO_J 72563284503ull
static const Q PRENDA[] = { 67705143034ull, 74385252832ull, 69100933531ull }, SOBRA[] = { CUERPO_J, 83601545518ull, 122615268805ull };
static struct { Q c; int puesto, van; ULONGLONG t; } abr;
static void abrigo(Q c, int quiere) { static Q cv;
#ifdef LAB
  if (laArma) ponArma(c);
#endif
  static ULONGLONG t0, tl; ULONGLONG t = GetTickCount64(); Q v[MAXV]; int i, j, n, joven = 0, ya = 0; if (c != cv) { cv = c; t0 = t; abr.puesto = 0; abr.van = 0; abr.t = 0; } if (t - tl < 250 || t - t0 < 900) return; tl = t; if (!quiere && !abr.puesto) return;
  if (!quiere) { abr.puesto = 0; if (quienSoy() == JOVEN) { nota("Coat: off"); ponPj(2); } return; } n = piezas(c, v, MAXV); for (i = 0; i < n; i++) { Q id = idPieza(v[i]); if (id == CUERPO_J) joven = 1; if (id == PRENDA[0]) ya = 1; } if (!joven) return;
  if (ya) { for (i = 0; i < n; i++) for (j = 0; j < 3; j++) if (idPieza(v[i]) == SOBRA[j] && !(*(unsigned short *)(v[i] + 0x34) & 8)) veVer(v[i], 0); return; } if (abr.van >= 3) return;
  { Q m[3]; int falta = 0; for (j = 0; j < 3; j++) if (!(m[j] = modelo(PRENDA[j]))) falta = 1; for (j = 0; j < NTELA; j++) if (!tela(j)) falta = 1; if (falta) { abr.t = t; return; } if (!abr.t) abr.t = t; if (t - abr.t < 700) return; abr.van++;
    { volatile int *mh = miHilo(); int era = mh ? *mh : -1, k; if (mh) *mh = 1; k = rehace(c, 0); for (j = 0; j < 3; j++) ponPieza(c, m[j], 1, 0, ABRIGO[0]); if (k) rehace(c, 1); if (mh) *mh = era; }
    n = piezas(c, v, MAXV); for (i = 0; i < n; i++) { Q id = idPieza(v[i]), q, l; for (j = 0; j < 3; j++) if (id == SOBRA[j]) veVer(v[i], 0); if ((id == CAP_SI || id == CAP_NO) && leeq(v[i] + 0x20, &q) && q && leeq(q + 0x38, &l) && l) { Tela *e = (Tela *)l; int z; for (z = 0; z < *(unsigned short *)(q + 0x42); z++) for (j = 0; j < NTELA; j++) if (e[z].hueco && *(Q *)(e[z].hueco + 0x10) == ABRIGO[j][0]) { Q w = tela(j); if (!w || w == e[z].tela) continue; InterlockedIncrement((LONG *)(w + 0xc)); InterlockedDecrement((LONG *)(e[z].tela + 0xc)); e[z].tela = w; } *(int *)(q + 0x30) &= ~2; ((void (*)(Q))(*(Q **)q)[0xc8 / 8])(q); } }
    abr.puesto = 1; abr.c = c; nota("Coat: on"); } }
static int W1 = 700, W2 = 60;
static struct { Q c, si, no; int fase, cual; ULONGLONG t, oculta; } capx; /* no first, then si */
static void capVuelve(void) {
#ifdef LAB
  nota("hoods undone(si %llx no %llx fase %d)", capx.si, capx.no, capx.fase);
#endif
  sombrero(0); som.n = 0;  capx.si = capx.no = 0; capx.fase = 0; }
/* The outfits without a hood have nothing painted where it looks, and it came out in patches: it wears the cloth the game made for one */
static int labConj = -1; static const Q CONJDE[5] = { 93689738354ull, 93689738426ull, 93689738282ull, 93689738306ull, 93689738569ull };
static const Q *conjDe(int k) { static const struct { Q pj; int conj; } LISO[] = { { 93689738569ull, 1 } }; Q y = quienSoy(); int i, j; for (i = 0; i < (int)(sizeof LISO / sizeof *LISO); i++) if (y == LISO[i].pj) k = LISO[i].conj; if (labConj >= 0) k = labConj; if (k < 0 || k > 4 || !CONJDE[k]) return 0; j = k; (void)j; return existe(CONJDE[k]) ? CONJ[k] : 0; }
static void capTodas_(Q c, int quiere) { static ULONGLONG tl; ULONGLONG t = GetTickCount64(); Q v[MAXV], h = 0, cara = 0, cuerpo = 0; int i, j, n, nativa = 0, mia = 0, mno = 0, cual = -1; if (capx.si && capx.c == c && (h = cap(c))) sombrero(puesta(h)); if (capx.si && capx.c == c) { int f_ = cuidaHu(capx.si) + cuidaHu(capx.no); (void)f_;
#ifdef LAB
    if (f_) nota("Bones of the hood again: %d", f_);
#endif
  } if (capx.si && capx.no && capx.c == c && t > capx.oculta && (h = cap(c))) { int ya_, s = puesta(h); n = piezas(c, v, MAXV); for (i = ya_ = 0; i < n; i++) if (v[i] == capx.si || v[i] == capx.no) { ya_ = !(*(unsigned short *)(v[i] + 0x34) & 8); if (ya_ != (v[i] == capx.si ? s : !s)) veVer(v[i], !ya_); } } /* the game only moves the pieces the outfit came with: these two follow what it says about the hood */ if (capx.si && capx.c == c && t > capx.oculta) { int si; n = piezas(c, v, MAXV); for (si = -1, i = 0; i < n; i++) if (v[i] == capx.si) si = !(*(unsigned short *)(v[i] + 0x34) & 8); for (i = 0; si >= 0 && i < n; i++) if (idPieza(v[i]) == PELO && si == !(*(unsigned short *)(v[i] + 0x34) & 8)) veVer(v[i], !si); } if (t - tl < 200) return; tl = t; n = piezas(c, v, MAXV); if (!n) return;
  for (i = 0; i < n; i++) { Q id = idPieza(v[i]); if (v[i] == capx.si) mia = id == CAP_SI; else if (v[i] == capx.no) mno = id == CAP_NO; else if (id == CAP_SI) nativa = 1; if (id == 60039333567ull) cara = v[i]; for (j = 0; j < (int)(sizeof TRAJE / sizeof *TRAJE); j++) if (id == TRAJE[j].cuerpo) { cual = j; cuerpo = v[i]; } }
  if ((capx.si && (capx.c != c || !mia)) || (capx.no && !mno)) capVuelve(); if (capx.fase && capx.c != c) capVuelve(); capx.c = c; if (capx.si || nativa || !cara || cual < 0 || !quiere) return;
  if (!capx.fase || capx.cual != cual) { capx.fase = 1; capx.cual = cual; capx.t = 0; } { const Q *conj = conjDe(TRAJE[cual].conj); Q a = modelo(CAP_SI), b = modelo(CAP_NO), q, x; int listo = a && b; if (conj) { if (!modelo(CONJDE[(conj - CONJ[0]) / 4])) listo = 0; for (i = 0; i < 4 && listo; i++) if (!delConj(conj[i])) listo = 0; } if (!listo) { capx.t = 0; return; } if (!capx.t) { capx.t = t; return; } if (t - capx.t < W1) return; /* a moment for its pictures */
    if (!leeq(cara + 0x20, &q) || !q || !leeq(q + 0x48, &x) || !x) return; { volatile int *mh = miHilo(); int era = mh ? *mh : 0, k, si = (h = cap(c)) && puesta(h); if (mh) *mh = 1; k = rehace(c, 0); if (!capx.no) capx.no = ponPieza(c, b, 1, 0, conj); /* and nothing under it: the short hair the game uses there came out through the cloth in these outfits */ else capx.si = ponPieza(c, a, 1, 1, conj); if (k) rehace(c, 1); capx.oculta = t + W2; (void)si; if (mh) *mh = era; } if (!capx.si) { capx.t = t - W1 + 300; return; } /* one at a time: two in the same instant and the first isn't drawn */ capx.fase = 2; if (TRAJE[cual].sombrero) miraSombrero(cuerpo, cara); nota("Hood added to this outfit (%llu)", TRAJE[cual].cuerpo); } }
/* everything here touches what is drawn: with the number of the thread that draws */
static volatile int *hiloEs; static int hiloEra;
static void capTodas(Q c, int quiere) { hiloEs = miHilo(); hiloEra = hiloEs ? *hiloEs : 0; if (hiloEs) *hiloEs = 1; capTodas_(c, quiere); if (hiloEs) *hiloEs = hiloEra; hiloEs = 0; }
#ifdef LAB
static void pelo(Q c, int k, int cero) { static B era[64][20]; static int ei[64]; Q v[MAXV], q, m, b, u, a; int i, n = piezas(c, v, MAXV); for (i = 0; i < n; i++) if (idPieza(v[i]) == 60039336213ull && leeq(v[i] + 0x20, &q) && q && leeq(q + 0x28, &m) && m && leeq(m + 0x58, &b) && b && leeq(q + 0x48, &u) && u && leeq(u + 8, &a)) { if (k < 0) { for (k = 0; k < *(unsigned short *)(m + 0x62); k++) { short *w = (short *)(b + k * 0x18 + 4); float *f = (float *)w; nota("hair %d bone %x: %d %d %d %d | %.3f %.3f %.3f", k, ((int *)a)[k], w[0], w[1], w[2], w[3], f[2], f[3], f[4]); } return; } if (cero) { memcpy(era[k], (void *)(b + k * 0x18 + 4), 20); memset((void *)(b + k * 0x18 + 4), 0, 20); ei[k] = ((int *)a)[k]; ((int *)a)[k] = *(int *)a; } else memcpy((void *)(b + k * 0x18 + 4), era[k], 20), ((int *)a)[k] = ei[k]; } }
static Q pideP, cambiaA; static void labPiezas(Q c) { Q h; static ULONGLONG tL; if (pideP && (h = modelo(pideP)) && !tL) tL = GetTickCount64(); if (pideP && tL && GetTickCount64() - tL > 1500) { tL = 0; h = modelo(pideP); int k; nota("Model %llu ready", pideP); pideP = 0; volatile int *mh = miHilo(); int viejoH = mh ? *mh : -1; nota("  thread number %d", viejoH); if (mh) *mh = 1; if (cambiaA) { Q v[MAXV], w = h; int i, n = piezas(c, v, MAXV); k = 0; for (i = 0; i < n; i++) if (idPieza(v[i]) == cambiaA) { ((void (*)(Q, Q *))0x1405bb380)(v[i], &w); veVer(v[i], 1); nota("  swapped piece %d", i); break; } cambiaA = 0; } else { k = rehace(c, 0); ponPieza(c, h, 1, *(Q *)(h + 0x10) != 75325267651ull, 0); if (k) rehace(c, 1); } if (mh) *mh = viejoH; nota("  redone %d", k); } }
static void volcado(const char *w, Q a, int n) { char z[700]; int i, l = 0; for (i = 0; i < n; i += 8) { Q x = 0; leeq(a + i, &x); l += snprintf(z + l, 700 - l, " %llx", x); if ((i & 0x78) == 0x78 || i + 8 >= n) { nota("%s+%x:%s", w, i & ~0x7f, z); l = 0; } } }
static void telas(Q c) { Q v[MAXV], q, m, a, b; int i, k, n = piezas(c, v, MAXV); for (i = 0; i < n; i++) if (leeq(v[i] + 0x20, &q) && q && leeq(q + 0x28, &m) && m) { char z[900]; int l = 0, t = *(unsigned short *)(m + 0x52); leeq(m + 0x48, &b); for (k = 0; k < t && l < 800; k++) { Q h = 0, d = 0; leeq(b + k * 8, &h); if (h) leeq(h + 0x10, &d); l += snprintf(z + l, 900 - l, " %llu", d); } l += snprintf(z + l, 900 - l, " |"); t = *(unsigned short *)(q + 0x42); if (leeq(q + 0x38, &a) && a) for (k = 0; k < t && l < 800; k++) { Q e = a + k * 0x28, h1 = 0, h2 = 0, d1 = 0, d2 = 0, x3 = 0, x4 = 0; leeq(e + 8, &h1); leeq(e + 16, &h2); leeq(e + 24, &x3); leeq(e + 32, &x4); if (h1) leeq(h1 + 0x10, &d1); if (h2) leeq(h2 + 0x10, &d2); l += snprintf(z + l, 900 - l, " %llu>%llu(%llx,%llx)", d1, d2, x3, x4); } nota("cloth %llu:%s", idPieza(v[i]), z); } }
static void huesos(Q c) {   Q v[MAXV], q, m, u, a, b; int i, k, n = piezas(c, v, MAXV); for (i = 0; i < n; i++) if (leeq(v[i] + 0x20, &q) && q && leeq(q + 0x28, &m) && m && leeq(q + 0x48, &u) && u && leeq(u + 8, &a) && a && leeq(m + 0x58, &b) && b) { char z[1500]; int l = 0, t = *(unsigned short *)(m + 0x62); for (k = 0; k < t && l < 1400; k++) l += snprintf(z + l, 1500 - l, " %x:%x", ((unsigned *)b)[k], ((unsigned *)a)[k]); nota("bones %llu (%d):%s", idPieza(v[i]), t, z); } }
static void dumpPieza(Q c, Q id) { Q v[MAXV], q, h, d; int i, n = piezas(c, v, MAXV); for (i = 0; i < n; i++) if (idPieza(v[i]) == id) { volcado("P", v[i], 0x38); if (leeq(v[i] + 0x20, &q) && q) { Q u; volcado("I", q, 0x50); if (leeq(q + 0x48, &u) && u) { volcado("S", u, 0x28); { Q w; if (leeq(u + 8, &w) && w) volcado("SA", w, 0x40); if (leeq(w, &w) && w) volcado("SB", w, 0x80); } } if (leeq(q + 0x18, &u) && u) volcado("R", u, 0x180); } leeq(v[i] + 0x18, &h); d = datosDe(h); volcado("H", h, 0x20); if (d) volcado("D", d, 0x80); } }
static void verPiezas(Q c) { Q v[MAXV]; char z[1500]; int i, l = 0, n = piezas(c, v, MAXV); for (i = 0; i < n; i++) l += snprintf(z + l, 1500 - l, " %d:%llu/%x%s", i, idPieza(v[i]), *(unsigned short *)(v[i] + 0x34), *(Q *)(v[i] + 0x20) ? "" : "-"); nota("pieces%s", z); }
#endif
#include "ropa.h"
#include "armas.h"
#include "rojas.h"
