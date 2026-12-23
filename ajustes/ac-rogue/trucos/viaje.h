/* Travel, hood and pause screen. All with functions of the game itself; every address is checked by its first bytes before use. */
#include <math.h>
#define ICONOS 0x143303ef0ull   /* MapIconManager */
#define VT_ICONO 0x1429e7aa0ull /* MapIcon */
#define VT_PUERTA 0x1429ea550ull /* the same for a gate to another region */
#define VT_PAUSA 0x1429af030ull /* pause screen */
typedef struct { float x, y, z, w; } V4;
static volatile LONG hayObj, hayMarca, hayVuelta, esPuerta, capucha, nMat; static V4 pObj, pMarca, pVuelta, pBarco; static float dObj, dMarca, dBarco; static volatile LONG hayBarco; static volatile ULONGLONG tPide, tSalvo; /* no damage until then: a trip must never kill Shay */
static float lejos(V4 a, V4 b) { return sqrtf((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
static int vale(float x, float y, float z) { return x == x && y == y && z == z && fabsf(x) < 20000 && fabsf(y) < 20000 && fabsf(z) < 3000 && (x || y); }
static V4 donde(Q en) { V4 v = { 0 }; SIZE_T r; ReadProcessMemory(GetCurrentProcess(), (void *)(en + 0x50), &v, 16, &r); return v; }

/* The mission goal is an icon of the map. They live in the heap, so another thread looks for them while the Travel page is open */
static void buscaMeta(void) {
  static B b[(1 << 20) + 128]; char *x = 0; MEMORY_BASIC_INFORMATION m; V4 yo_ = { 0 }, mejor = { 0 }, pp = { 0 }; int n = 0, np = 0; float dp = 1e9f; float dm = 1e9f; Q c = persona(); if (!c) return; yo_ = donde(c);
  while (VirtualQuery(x, &m, sizeof m) == sizeof m) {
    if (m.State == MEM_COMMIT && m.Type == MEM_PRIVATE && m.Protect == PAGE_READWRITE) for (SIZE_T o = 0; o < m.RegionSize; o += 1 << 20) { SIZE_T r = 0, k = m.RegionSize - o, i; B *p = (B *)m.BaseAddress + o; if (k > sizeof b) k = sizeof b; if (p < b + sizeof b && p + k > b) continue;
        ReadProcessMemory(GetCurrentProcess(), p, b, k, &r); for (i = 0; i < 1 << 20 && i + 0x88 <= r; i += 16) if (*(Q *)(b + i) == VT_ICONO || *(Q *)(b + i) == VT_PUERTA) { float *f = (float *)(b + i + 8); Q h = *(Q *)(b + i + 0x28), id; V4 v = { f[0], f[1], f[2], 0 }; if (!vale(v.x, v.y, v.z) || !leeq(h - 8, &id)) continue; float d = lejos(v, yo_); if (*(Q *)(b + i) == VT_PUERTA) { if (*(int *)(b + i + 0x80) & 0x200000) { np++; if (d < dp) { dp = d; pp = v; } } continue; } if (id < 0xb79319800ull || id > 0xb79319804ull) continue; n++; if (d < dm) { dm = d; mejor = v; } } }
    x = (char *)m.BaseAddress + m.RegionSize; }
  if (!n && np) { mejor = pp; dm = dp; n = np; esPuerta = 1; } else esPuerta = 0; if (n) { pObj = mejor; dObj = dm; } hayObj = n; }
static void buscaBarco(Q c, Q b) { if (b) { pBarco = donde(b); pBarco.z = 0; dBarco = lejos(pBarco, donde(c)); } hayBarco = b && vale(pBarco.x, pBarco.y, 0); }
static void buscaMarca(void) { Q g, c = persona(); float f[2]; SIZE_T r; if (!c || !leeq(ICONOS, &g) || !g) { hayMarca = 0; return; } if (!*(volatile B *)(g + 0x141)) { hayMarca = 0; return; } if (!ReadProcessMemory(GetCurrentProcess(), (void *)(g + 0x98), f, 8, &r) || !vale(f[0], f[1], 0)) { hayMarca = 0; return; } pMarca.x = f[0]; pMarca.y = f[1]; pMarca.z = 0; dMarca = lejos(pMarca, donde(c)); hayMarca = 1; }
static DWORD WINAPI hiloMapa(void *z) { ULONGLONG u = 0; (void)z; for (;; Sleep(120)) { ULONGLONG t = GetTickCount64(); if (!tPide || t - tPide > 1500) continue; if (t - u < 2500 && u) { buscaMarca(); continue; } buscaMarca(); buscaMeta(); u = GetTickCount64(); } }

/* First solid thing between two points */
static int rayo(Q mundo, V4 a, V4 dir, float dist, V4 *da) { B r[0x240] __attribute__((aligned(16))); V4 t __attribute__((aligned(16))), A __attribute__((aligned(16))) = a, D __attribute__((aligned(16))) = dir; Q h; int si = 0; memset(r, 0, sizeof r); A.w = 1; D.w = 0;
  ((void (*)(void *))0x1403dfb50)(r); ((void (*)(void *, int, int))0x1403a2dc0)(r, 11, 0);
  if (((B (*)(void *, Q, V4 *, V4 *, float, B, B))0x1403b7fc0)(r, mundo, &A, &D, dist, 0, 1) && (h = ((Q (*)(void *, int))0x14003a9d0)(r + 0x10, -1))) { *da = *((V4 *(*)(Q, V4 *))0x14002e1c0)(h, &t); si = 1; }
  ((void (*)(void *))0x140067750)(r + 0x50); ((void (*)(void *))0x140057930)(r + 0x40); ((void (*)(void *))0x140581380)(r + 0x10); return si; }
static int suelo(Q c, V4 p, float alto, float bajo, V4 *da) { Q m; V4 a = p, d = { 0, 0, -1, 0 }; a.z += alto; return leeq(c + 0x70, &m) && m && rayo(m, a, d, alto + bajo, da); }
/* A flat, open spot a few steps away from the target, never on top of it */
static int seguro(Q c, V4 a, int marca, V4 *da) { static const float R1[] = { 7, 11, 16, 4 }, R2[] = { 2, 3.5f, 5, 7 }; const float *R = marca == 2 ? R2 : R1; V4 h, g, arriba = { 0, 0, 1, 0 }; Q m; int i, k, j; float alto = marca == 2 ? 9 : marca ? 340 : 2.5f, bajo = marca == 2 ? 8 : marca ? 460 : 7; if (!leeq(c + 0x70, &m) || !m || !suelo(c, a, marca == 2 ? 9 : marca ? 340 : 1.4f, marca == 2 ? 8 : marca ? 460 : 12, &h)) return 0;
  for (i = 0; i < 4; i++) for (k = 0; k < 8; k++) { V4 p = a, t; int mal = 0; p.x += R[i] * cosf(k * .7853982f + i); p.y += R[i] * sinf(k * .7853982f + i); if (!suelo(c, p, alto, bajo, &g) || fabsf(g.z - h.z) > 2.5f || g.z < .3f) continue;
      t = g; t.z += .4f; if (rayo(m, t, arriba, 2.2f, &t)) continue; for (j = 0; j < 4 && !mal; j++) { V4 q = g, w; q.x += j == 0 ? 1.f : j == 1 ? -1.f : 0; q.y += j == 2 ? 1.f : j == 3 ? -1.f : 0; if (!suelo(c, q, 1.2f, 1.8f, &w) || fabsf(w.z - g.z) > .6f) mal = 1; } if (mal) continue; *da = g; return 2; }
  *da = h; return 1; }
/* Open water for the ship: nothing solid within 110 m, looking down from above and also along the surface */
static int tierra(Q c, V4 a) { V4 h, d = { 0 }; Q m; int i, k; if (!leeq(c + 0x70, &m) || !m) return 0; for (k = 1; k < 4; k++) for (i = 0; i < 12; i++) { V4 p = a; float R = k == 1 ? 38 : k == 2 ? 72 : 110, x = i * .5235988f; p.x += R * cosf(x); p.y += R * sinf(x); p.z = 0; if (suelo(c, p, 160, 7, &h)) return k * 100 + i; }
  for (i = 0; i < 16; i++) { V4 p = a; float x = i * .3926991f; d.x = cosf(x); d.y = sinf(x); d.z = 0; p.x += d.x * 32; p.y += d.y * 32; p.z = 3; if (rayo(m, p, d, 80, &h)) return 1000 + i; } return 0; }
/* The same thing the game does in its own "teleport to ghost position" */
static void pon4(Q en, V4 p) { Q at; V4 v = donde(en); p.w = v.w; if (leeq(en + 0x18, &at) && at) ((Q (*)(Q))0x140295460)(at); *(V4 *)(en + 0x50) = p; ((void (*)(Q, Q))0x1400a2440)(en, en + 0x20); }
static struct { int fase, marca, paso; V4 a, meta, desde; ULONGLONG t0, tc; } vj;
static void enBarco(void) { float d = lejos(vj.meta, vj.desde), k = d > 1 ? (d - 130 - 45 * (vj.paso / 3)) / d : 0, l = vj.paso % 3 == 1 ? 90 : vj.paso % 3 == 2 ? -90 : 0; if (k < 0) k = 0; vj.a = vj.desde; vj.a.x += (vj.meta.x - vj.desde.x) * k; vj.a.y += (vj.meta.y - vj.desde.y) * k; if (d > 1) { vj.a.x -= (vj.meta.y - vj.desde.y) / d * l; vj.a.y += (vj.meta.x - vj.desde.x) / d * l; } }
static void viaja(Q c, V4 a, int marca) { Q s = ((Q (*)(Q))0x141e57b80)(objeto); V4 h; int ya; memset(&vj, 0, sizeof vj); vj.marca = marca; vj.meta = vj.a = a; vj.t0 = GetTickCount64(); tSalvo = vj.t0 + 15000; vj.desde = donde(s ? s : c); pVuelta = donde(c); hayVuelta = 1;
  if (s) { enBarco(); vj.fase = 3; pon4(s, vj.a); }
  else { ya = seguro(c, a, marca, &h); if (ya) { vj.a = h; vj.a.z += .05f; tSalvo = vj.t0 + 6000; } else { vj.a.z = marca == 2 ? 9 : marca ? 60 : a.z + .6f; vj.fase = 1; } pon4(c, vj.a); if (ya) nota("Ground already there (%d)", ya); }
  nota("Travel to %.0f %.0f %.1f%s", vj.a.x, vj.a.y, vj.a.z, s ? " with the ship" : ""); }
static void sigue(Q c) { V4 h; ULONGLONG n = GetTickCount64(), t = n - vj.t0; int ya; if (!vj.fase) return;
  if (vj.fase == 3) { Q s = ((Q (*)(Q))0x141e57b80)(objeto); int q; static int libre; if (!s || t > 30000) { vj.fase = 0; tSalvo = n + 8000; return; } tSalvo = n + 10000; if (n - vj.tc < 250 || t < 600) return; vj.tc = n; q = tierra(c, vj.a);
    if (!q) { if (++libre < 5) return; libre = 0; vj.fase = 0; nota("Open water, %d tries", vj.paso); return; } libre = 0; /* it has to stay clear for a second, so what loads late counts too */
    nota("Something solid (%d) at %.0f %.0f", q, vj.a.x, vj.a.y); do { vj.paso++; enBarco(); } while (vj.paso <= 60 && tierra(c, vj.a)); if (vj.paso > 60) { pon4(s, vj.desde); vj.fase = 0; nota("No open water near: back to the start"); return; } pon4(s, vj.a); return; }
  if (t > 700 && n - vj.tc > 200 && (vj.tc = n, ya = seguro(c, vj.meta, vj.marca, &h))) { h.z += .05f; pon4(c, h); vj.fase = 0; tSalvo = n + 6000; nota("Ground at %.1f after %llu ms (%d)", h.z, t, ya); return; } /* waits in the air until the ground has loaded */
  if (t > (vj.marca ? 9000 : 6000)) { V4 p = vj.a; if (vj.marca) p.z = .5f; pon4(c, p); vj.fase = 0; tSalvo = n + 6000; nota("No ground there"); return; } pon4(c, vj.a); }

/* Hood: 0 as the game, 1 up in fights and cutscenes and down otherwise, 2 always up, 3 always down */
static Q cap(Q c) { Q a, h; if (!leeq(c + 0x130, &a) || !a || !leeq(a + 0x40, &h) || !h) return 0; return ((Q (*)(Q, int))(*(Q **)h)[0x90 / 8])(h, 0); }
static int peleando(Q c) { Q b, k; if (!leeq(c + 0x70, &b) || !b || !leeq(b + 0xe80, &k) || !k) return 0; return ((B (*)(Q))0x141431340)(k); }
static int estados(Q c, unsigned *v) { Q b, k, m, d; SIZE_T r = 0; if (!leeq(c + 0x70, &b) || !b || !leeq(b + 0xe80, &k) || !k || !leeq(k + 0x30, &m) || !m || !leeq(m + 0x78, &d) || !d) return 0; ReadProcessMemory(GetCurrentProcess(), (void *)d, v, 64, &r); return r == 64; }
static int puesta(Q h) { return ((int (*)(Q))(*(Q **)h)[0x6f8 / 8])(h) != 1; } /* the game says 1 when it's down */
static int ponCap(Q h, int si, int ya) { return ((B (*)(Q, B, B, B))(*(Q **)h)[(si ? 0x710 : 0x708) / 8])(h, ya, 1, 0); }
static int cine(int);
static volatile ULONGLONG tManda; /* put on or taken off by hand: respected until the situation changes */
static int escondido(Q c);
static void cuidaCap(Q c) { static ULONGLONG tl, tq, tp, tc, te, ts; static V4 u; static float vel_; static int antesQ = -1; ULONGLONG t = GetTickCount64(); int q, esc; Q h; V4 p; if (!capucha || t - tl < 200) return; p = donde(c); if (t > tq && t - tq < 1500) { float v = lejos(p, u) * 1000 / (t - tq); vel_ += ((v > 14 ? vel_ : v) - vel_) * .5f; } u = p; tq = t; tl = t; if (!(h = cap(c))) return;
  if (peleando(c)) tp = t; if (vel_ > 4.2f) { if (!tc) tc = t; if (t - tc > 500) ts = t; } else tc = 0; if (escondido(c)) te = t; esc = cine(0) > 0;
  q = capucha != 1 ? capucha == 2 : esc ? quiero[T_CCIN] : ((Q (*)(Q))0x141e57b80)(objeto) ? quiero[T_CTIM] : (quiero[T_CPEL] && tp && t - tp < 6000) || (quiero[T_CCOR] && ts && t - ts < 3500) || (quiero[T_CESC] && te && t - te < 2500); q = q != 0;
  if (q != antesQ) { antesQ = q; tManda = 0; } if (tManda) return; if (puesta(h) != q) { ponCap(h, q, esc); tl = t + (esc ? 200 : 900); } }

static int escondido(Q c) { unsigned v[16]; return estados(c, v) && v[0] >> 7 & 1; } /* in a bush, a haystack...: seen in game, on when going in and off when coming out */
#ifdef LAB
static void verEstados(Q c) { static unsigned u[16]; unsigned v[16]; char z[600] = ""; int i, l = 0; static ULONGLONG t; if (GetTickCount64() - t < 150) return; t = GetTickCount64(); if (!estados(c, v)) return; for (i = 0; i < 512; i++) if ((v[i / 32] ^ u[i / 32]) >> (i % 32) & 1 && l < 560) l += snprintf(z + l, 600 - l, "%c%d ", v[i / 32] >> (i % 32) & 1 ? '+' : '-', i); if (l) nota("st %s", z); memcpy(u, v, 64); }
#else
#define verEstados(c) (void)0
#endif
/* The pause screen reads money and materials once, when it opens: this asks it to read them again */
static void trabaja(void); static void enPausa(void); static void (*oPausa)(Q, Q, Q, Q); static volatile LONG nPausa;
/* the first page of the pause menu fills in its own bar when it opens (0x140f975c0): we keep that page to fill it in again */
#define VT_RAIZ 0x1429af808ull
static Q (*oRaiz)(Q, Q, Q, Q); static volatile Q raiz, vRaiz; static volatile ULONGLONG tRaiz; static LONG nRaiz;
static Q hRaiz(Q u, Q a, Q b, Q c) { Q r = oRaiz(u, a, b, c), v = 0; leeq(u, &v); vRaiz = v; raiz = u; tRaiz = GetTickCount64(); nRaiz = nMat; return r; }
static void barraRaiz(void) { Q v, u = raiz; if (!u || nRaiz == nMat || dentro) return; nRaiz = nMat; if (!leeq(u, &v) || v != vRaiz || !v) return; if (__builtin_setjmp(salta)) { nota("Pause menu: fault at %llx", dondeF); raiz = 0; return; } dentro = 1; ((void (*)(Q))0x140f975c0)(u); dentro = 0; nota("Pause menu brought up to date"); }
static void hPausa(Q s, Q a, Q b, Q c) { static struct { Q s; LONG n; } P[32]; static int nPag; int i; Q g, u; int e; oPausa(s, a, b, c); if (!nPausa++) nota("Pause screen seen"); trabaja(); enPausa(); barraRaiz(); /* the main loop doesn't get here while the game is paused */ for (i = 0; i < nPag && i < 32 && P[i].s != s; i++); if (i == nPag || i == 32) { i = nPag++ % 32; if (nPag > 32) nPag = 32; P[i].s = s; P[i].n = nMat; /* several pages take turns here */ } if (P[i].n == nMat || !leeq(s + 8, &g) || !g) return; e = *(int *)(g + 0x10); if (e == 2 || e == 3) return; P[i].n = nMat; if (dentro) return; if (__builtin_setjmp(salta)) { nota("Pause screen: fault at %llx", dondeF); return; } dentro = 1;
  ((void (*)(Q))0x140f8bf10)(s); u = ((Q (*)(Q))0x14053ca40)(g); { int oro = ((int (*)(Q))0x1410ea5d0)(u), renta; Q r = 0, q; if (leeq(0x140fbcfe4ull + 7 + 0x22da38dull, &q) && q) r = ((Q (*)(Q, Q))0x1401335c0)(q, ((Q (*)(void))0x141798db0)()); renta = r ? ((int (*)(Q))0x1417d9940)(r) : 0; ((void (*)(Q, Q, int, int))0x140eccbd0)(g, 0x140fbd011ull + 7 + 0x19f52c8ull, oro, renta); { Q z = 0; leeq(g + 0x38, &z); nota("Pause screen %d of %d: %d shown (%llx, %d, %llx)", i, nPag, oro, s, e, z); } } dentro = 0; }
