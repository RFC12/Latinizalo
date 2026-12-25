/* Templar outfits (white, and black and red with a name) for Assassin's Creed Rogue. Original code (MIT).
 * Build: windres traje.rc -O coff -o r.o && gcc -O2 -s -shared -static traje.c r.o -o AC-Rogue-Templar-Outfit.asi -lz -lgdi32
 * When the game starts, and before it opens its files, this draws Shay's first outfit again with the cloth the player's own game already has.
 * The new pictures go at the end of DataPC_extra_chr.forge and its index points to them: the original data is never touched, and Enabled = 0 takes it all back.
 * Nothing from the game is included here: only the design (what each part is made of, colours, trims and crosses). */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>

#include <zlib.h>
typedef uint8_t u8; typedef uint16_t u16; typedef uint32_t u32; typedef uint64_t u64;
static HMODULE yo; static void *fuera[5]; static char motivo[160]; static wchar_t base[MAX_PATH]; static FILE *lg;
static void nota(const char *f, ...) { wchar_t p[MAX_PATH]; va_list a; if (!lg) { swprintf(p, MAX_PATH, L"%ls.log", base); lg = _wfopen(p, L"w"); if (!lg) return; } va_start(a, f); vfprintf(lg, f, a); va_end(a); fputc('\n', lg); fflush(lg); }
static void mal(const char *m) { snprintf(motivo, sizeof motivo, "%s", m); __builtin_longjmp(fuera, 1); }
/* everything asked for is given back at the end, also after an error */
static void *pool[256]; static int np; static void *mem(size_t n) { void *p; if (np >= 256 || !(p = calloc(1, n + 16))) mal("not enough memory"); return pool[np++] = p; } static void limpia(void) { while (np) free(pool[--np]); }
#define R16(p) (*(const u16 *)(p))
#define R32(p) (*(const u32 *)(p))
#define R64(p) (*(const u64 *)(p))
#define W16(p, v) (*(u16 *)(p) = (u16)(v))
#define W32(p, v) (*(u32 *)(p) = (u32)(v))

/* ---- the .forge container ---- */
static HANDLE hf = INVALID_HANDLE_VALUE;
static void leeEn(u64 pos, void *b, u32 n) { LARGE_INTEGER p; DWORD r = 0; p.QuadPart = pos; if (!SetFilePointerEx(hf, p, NULL, FILE_BEGIN) || !ReadFile(hf, b, n, &r, NULL) || r != n) mal("the game file could not be read"); }
static void ponEn(u64 pos, const void *b, u32 n) { LARGE_INTEGER p; DWORD r = 0; p.QuadPart = pos; if (!SetFilePointerEx(hf, p, NULL, FILE_BEGIN) || !WriteFile(hf, b, n, &r, NULL) || r != n) mal("the game file could not be written"); }
static const u8 MAGIA[8] = { 0x33, 0xaa, 0xfb, 0x57, 0x99, 0xfa, 0x04, 0x10 };
static u32 suma(const u8 *b, u32 n) { u32 x = 0, y = 0, i, f; for (i = 0; i < n;) { f = i + 3800 < n ? i + 3800 : n; for (; i < f; i++) { x += b[i]; y += x; } x %= 65521; y %= 65521; } return y << 16 | x; }
static void lzo(const u8 *s, u32 ns, u8 *o, u32 no) { /* LZO1X, only unpacking */
  u32 i = 0, p = 0, t, n, d, est = 0, e;
#define MAS(b) { n = 0; while (i < ns && !s[i]) { n += 255; i++; } if (i >= ns) mal("bad data"); n += (b) + s[i++]; }
#define LIT(k) { u32 q_ = (k); if (i + q_ > ns || p + q_ > no) mal("bad data"); memcpy(o + p, s + i, q_); p += q_; i += q_; }
#define COPIA(D, N) { u32 d_ = (D), n_ = (N); if (d_ > p || p + n_ > no) mal("bad data"); while (n_--) { o[p] = o[p - d_]; p++; } }
  if (s[0] > 17) { t = s[0] - 17; i = 1; LIT(t); est = t < 4 ? t : 4; }
  for (;;) { if (i + 3 > ns) mal("bad data"); t = s[i++];
    if (t < 16) { if (!est) { if (!t) { MAS(15); t = n; } LIT(t + 3); est = 4; continue; } if (est < 4) { d = 1 + (t >> 2) + (s[i++] << 2); n = 2; } else { d = 2049 + (t >> 2) + (s[i++] << 2); n = 3; } COPIA(d, n); est = t & 3; LIT(est); continue; }
    if (t >= 64) { d = 1 + ((t >> 2) & 7) + (s[i++] << 3); COPIA(d, (t >> 5) + 1); est = t & 3; LIT(est); continue; }
    if (t >= 32) { n = t & 31; if (!n) MAS(31); e = R16(s + i); i += 2; COPIA(1 + (e >> 2), n + 2); est = e & 3; LIT(est); continue; }
    n = t & 7; if (!n) MAS(7); e = R16(s + i); i += 2; d = ((t & 8) << 11) + (e >> 2); if (!d) break; COPIA(d + 16384, n + 2); est = e & 3; LIT(est); }
  if (p != no) mal("bad data"); }
typedef struct { const u8 *p, *fin; int n; u32 total; } Bloque;
static Bloque bloque(const u8 *p, const u8 *tope) { Bloque b; const u8 *q; int i; b.p = p; if (p + 17 > tope || memcmp(p, MAGIA, 8)) mal("another version of the game file (1)"); b.n = R16(p + 15); q = p + 17 + b.n * 4; b.total = 0; for (i = 0; i < b.n; i++) { b.total += R16(p + 17 + i * 4); q += 4 + R16(p + 19 + i * 4); } if (q > tope) mal("another version of the game file (2)"); b.fin = q; return b; }
static u8 *suelta(Bloque b) { u8 *o = mem(b.total); u32 x = 0, u, c; const u8 *q = b.p + 17 + b.n * 4; int i; for (i = 0; i < b.n; i++) { u = R16(b.p + 17 + i * 4); c = R16(b.p + 19 + i * 4); if (suma(q + 4, c) != R32(q)) mal("bad data"); if (u == c) memcpy(o + x, q + 4, c); else lzo(q + 4, c, o + x, u); x += u; q += 4 + c; } return o; }
/* same block, with its content stored as is */
static u32 arma(Bloque b, const u8 *d, u8 *o) { u32 x = 0, i, u, z = 17 + b.n * 4; memcpy(o, b.p, 17); for (i = 0; i < (u32)b.n; i++) { u = R16(b.p + 17 + i * 4); W16(o + 17 + i * 4, u); W16(o + 19 + i * 4, u); W32(o + z, suma(d + x, u)); memcpy(o + z + 4, d + x, u); z += 4 + u; x += u; } return z; }

/* ---- drawing ---- */
#define ENT(v, a, b) ((v) < (a) ? (a) : (v) > (b) ? (b) : (v))
typedef struct { u32 col, osc; float det, a0, a1, man, tra; } Mat;
static int estilo = 1; /* 1 white Templar, 2 black and red */
static const Mat M1[] = { { 0xd9d4c8, 0x8d8478, .62f, .45f, 1.35f, .022f, .02f }, { 0x7d1519, 0x30070a, .85f, .45f, 1.35f, .05f, 0 }, { 0x8c171b, 0x3a0a0d, .8f, .45f, 1.35f, .03f, .02f }, { 0xcfc8b8, 0x8a7f70, .8f, .45f, 1.35f, .03f, .012f }, { 0xc9bfa9, 0x7f7159, .85f, .45f, 1.35f, .03f, .012f }, { 0xdcd7cc, 0x988e82, .8f, .45f, 1.35f, .02f, .02f }, { 0x3d3a3a, 0x1c1a1b, .8f, .45f, 1.35f, .03f, .02f }, { 0x3a2a22, 0x150e0b, .9f, .45f, 1.35f, .04f, 0 }, { 0x3b2620, 0x130c0a, .9f, .45f, 1.35f, .04f, 0 }, { 0x5a2f22, 0x1e0f0b, .95f, .45f, 1.35f, .04f, 0 }, { 0xa3181d, 0x4a0b0e, .2f, .6f, 1.2f, .03f, .02f }, { 0xb08a45, 0x4a3517, .95f, .35f, 1.6f, .03f, 0 }, { 0x8c171b, 0x3a0a0d, .9f, .45f, 1.35f, .03f, .012f } };
typedef struct { int a, b; u32 c; float det; } Fra;
static const Mat M2[] = {
#include "negro.h"
};
static const Fra FR1[] = { { 0, 167, 0x4b2c20, .95f }, { 167, 240, 0x8a171b, .8f }, { 240, 293, 0xb8924d, .8f }, { 293, 384, 0x8a171b, .75f }, { 384, 466, 0xd2ccbf, .7f }, { 466, 486, 0x8a171b, .6f }, { 486, 512, 0x3b2620, .6f } };
static const Fra FR2[] = {
#include "negro_d.h"
};
#define M (estilo == 2 ? M2 : M1)
#define FR (estilo == 2 ? FR2 : FR1)
#define CAN(c, j) ((float)((c) >> (16 - 8 * (j)) & 255))
static u32 largo(int w, int h) { u32 s = 0; for (;;) { int a = (w + 3) >> 2, b = (h + 3) >> 2; s += (a ? a : 1) * (b ? b : 1) * 8; if (w == 1 && h == 1) return s; w = w > 1 ? w >> 1 : 1; h = h > 1 ? h >> 1 : 1; } }
static void de565(int c, int *r) { r[0] = (c >> 11) * 255 / 31; r[1] = (c >> 5 & 63) * 255 / 63; r[2] = (c & 31) * 255 / 31; }
static float *luz(const u8 *b, int W) { float *o = mem(W * W * 4), P[4]; int x, y, u, v; for (y = 0; y < W; y += 4) for (x = 0; x < W; x += 4, b += 8) { int a = R16(b), c = R16(b + 2), q[3]; u32 k = R32(b + 4); de565(a, q); P[0] = q[0] * .299f + q[1] * .587f + q[2] * .114f; de565(c, q); P[1] = q[0] * .299f + q[1] * .587f + q[2] * .114f; if (a > c) { P[2] = (2 * P[0] + P[1]) / 3; P[3] = (P[0] + 2 * P[1]) / 3; } else { P[2] = (P[0] + P[1]) / 2; P[3] = 0; } for (v = 0; v < 4; v++) for (u = 0; u < 4; u++, k >>= 2) o[(y + v) * W + x + u] = P[k & 3]; } return o; }
static void borra(float *a, int w, int r) { static float t[512]; int k, x, y, n = 2 * r + 1; float s; for (k = 0; k < 3; k++) { for (y = 0; y < w; y++) { for (s = 0, x = -r; x <= r; x++) s += a[y * w + ENT(x, 0, w - 1)]; for (x = 0; x < w; x++) { t[x] = s / n; s += a[y * w + ENT(x + r + 1, 0, w - 1)] - a[y * w + ENT(x - r, 0, w - 1)]; } memcpy(a + y * w, t, w * 4); } for (x = 0; x < w; x++) { for (s = 0, y = -r; y <= r; y++) s += a[ENT(y, 0, w - 1) * w + x]; for (y = 0; y < w; y++) { t[y] = s / n; s += a[ENT(y + r + 1, 0, w - 1) * w + x] - a[ENT(y - r, 0, w - 1) * w + x]; } for (y = 0; y < w; y++) a[y * w + x] = t[y]; } } }
static float *suaviza(const float *l, int W) { float *o = mem(W * W * 4); int x, y, u, v; for (y = 0; y < W; y++) for (x = 0; x < W; x++) { float c = l[y * W + x], s = 0, k = 0; for (v = -2; v <= 2; v++) for (u = -2; u <= 2; u++) { float e = l[ENT(y + v, 0, W - 1) * W + ENT(x + u, 0, W - 1)], d = (e - c) / 14, q = 1 / (1 + d * d * 1.6f + (u * u + v * v) * .12f); s += e * q; k += q; } o[y * W + x] = s / k; } return o; }
static float azar(int x, int y, int s) { u32 n = (u32)x * 374761393u + (u32)y * 668265263u + (u32)s * 1274126177u; n = (n ^ n >> 13) * 1274126177u; return (n ^ n >> 16) / 4294967295.f; }
static float ruido(int x, int y, int e, int s) { float X = (float)x / e, Y = (float)y / e; int i = (int)X, j = (int)Y; float f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (azar(i, j, s) * (1 - f) + azar(i + 1, j, s) * f) * (1 - g) + (azar(i, j + 1, s) * (1 - f) + azar(i + 1, j + 1, s) * f) * g; }
static u8 *dibujo(int id, u32 n) { HRSRC r = FindResourceW(yo, MAKEINTRESOURCEW(id), (LPCWSTR)RT_RCDATA); uLongf z = n; u8 *o = mem(n); if (!r || uncompress(o, &z, LockResource(LoadResource(yo, r)), SizeofResource(yo, r)) != Z_OK || z != n) mal("the plugin file is damaged"); return o; }
/* the name on the black and red outfit: any text from the ini, drawn with a font of our own (Pirata One, OFL) on the back and on the sash */
static wchar_t nombre[40];
static void borda(u8 *c, int W, const u8 *m, const u16 *d, int w, int h, float cx, float cy, float an, float k, u32 col, u32 bor, float g) {
  float co = cosf(an), se = sinf(an), R = sqrtf((float)w * w + (float)h * h) * k / 2 + g + 2; int x, y, i, j, t; for (y = (int)(cy - R); y <= cy + R; y++) for (x = (int)(cx - R); x <= cx + R; x++) { float a = 0, b = 0, o, s; u8 *p; if (x < 0 || y < 0 || x >= W || y >= W) continue;
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { float X = x + (i + .5f) / 4 - cx, Y = -(y + (j + .5f) / 4 - cy), u = (X * co + Y * se) / k + w / 2.f, v = (-X * se + Y * co) / k + h / 2.f; if (u < 0 || v < 0 || u >= w || v >= h) continue; t = (int)v * w + (int)u; a += m[t] / 255.f; b += d[t] <= g / k * 3 ? 1 : 0; }
    a /= 16; b /= 16; if (b < a) b = a; if (b <= 0) continue; p = c + (y * W + x) * 4; s = a / b; o = b + p[3] / 255.f * (1 - b); for (t = 0; t < 3; t++) { float q = CAN(col, t) * s + CAN(bor, t) * (1 - s); p[t] = (u8)((q * b + p[t] * p[3] / 255.f * (1 - b)) / o + .5f); } p[3] = (u8)(o * 255 + .5f); } }
static void firma(u8 *c, int W) {
  HRSRC r = FindResourceW(yo, MAKEINTRESOURCEW(4), (LPCWSTR)RT_RCDATA); DWORD n = 0; HANDLE hf_; HDC dc; HFONT f; HBITMAP bm; BITMAPINFO bi; SIZE z; u8 *px = NULL, *m; u16 *d; int w, h, x, y, x0, x1, y0, y1, L = lstrlenW(nombre); float k; if (!L || !r) return;
  if (!(hf_ = AddFontMemResourceEx(LockResource(LoadResource(yo, r)), SizeofResource(yo, r), 0, &n))) return; dc = CreateCompatibleDC(NULL); f = CreateFontW(-300, 0, 0, 0, 400, 0, 0, 0, DEFAULT_CHARSET, 0, 0, ANTIALIASED_QUALITY, 0, L"Pirata One"); SelectObject(dc, f); GetTextExtentPoint32W(dc, nombre, L, &z);
  w = z.cx + 160; h = z.cy + 160; memset(&bi, 0, sizeof bi); bi.bmiHeader.biSize = sizeof bi.bmiHeader; bi.bmiHeader.biWidth = w; bi.bmiHeader.biHeight = -h; bi.bmiHeader.biPlanes = 1; bi.bmiHeader.biBitCount = 32; bm = CreateDIBSection(dc, &bi, 0, (void **)&px, NULL, 0);
  if (bm && px && w < 9000) { SelectObject(dc, bm); SetBkMode(dc, TRANSPARENT); SetTextColor(dc, 0xffffff); TextOutW(dc, 80, 80, nombre, L); GdiFlush(); x0 = w; x1 = 0; y0 = h; y1 = 0; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (px[(y * w + x) * 4 + 1] > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0 && y1 > y0) { int a = x1 - x0 + 1, b = y1 - y0 + 1, W2 = a + 80, H2 = b + 80; m = mem(W2 * H2); d = mem(W2 * H2 * 2); for (y = 0; y < b; y++) for (x = 0; x < a; x++) m[(y + 40) * W2 + x + 40] = px[((y + y0) * w + x + x0) * 4 + 1]; /* distance to the letters, in thirds of a pixel, for the edge */
#define ME(q, e) if (d[q] + (e) < d[i]) d[i] = (u16)(d[q] + (e))
      for (x = 0; x < W2 * H2; x++) d[x] = m[x] > 127 ? 0 : 30000; for (y = 1; y < H2; y++) for (x = 1; x < W2 - 1; x++) { int i = y * W2 + x; ME(i - 1, 3); ME(i - W2, 3); ME(i - W2 - 1, 4); ME(i - W2 + 1, 4); } for (y = H2 - 2; y >= 0; y--) for (x = W2 - 2; x > 0; x--) { int i = y * W2 + x; ME(i + 1, 3); ME(i + W2, 3); ME(i + W2 + 1, 4); ME(i + W2 - 1, 4); }
      k = 484.f / a; if (k * b > 150) k = 150.f / b; borda(c, W, m, d, W2, H2, 1352, 1772, 0, k, 0xd2d0d0, 0xa01218, 6); k = 226.f / a; if (k * b > 64) k = 64.f / b; borda(c, W, m, d, W2, H2, 1331, 584, 1.466f, k, 0x121113, 0xa9a9b2, 1.6f); } }
  DeleteDC(dc); DeleteObject(f); if (bm) DeleteObject(bm); RemoveFontMemResourceEx(hf_); }
static u8 *cuerpo(const u8 *bc) { enum { W = 2048, Q = 512, N = sizeof M1 / sizeof *M1 }; u8 *m = dibujo(1, W * W), *c = dibujo(estilo == 2 ? 3 : 2, W * W * 4), *o = mem(W * W * 3); float *l = (estilo == 2 ? firma(c, W) : (void)0, suaviza(luz(bc, W), W)), *med[N]; int k, x, y, j, i;
  for (k = 0; k < N; k++) { float *a = mem(Q * Q * 4), *p = mem(Q * Q * 4); for (y = 0; y < W; y++) for (x = 0; x < W; x++) if (m[y * W + x] == k + 1) { i = (y >> 2) * Q + (x >> 2); a[i] += l[y * W + x]; p[i]++; } borra(a, Q, 14); borra(p, Q, 14); for (i = 0; i < Q * Q; i++) a[i] = p[i] > 1e-3f ? a[i] / p[i] : 0; med[k] = a; }
  for (y = 0; y < W; y++) for (x = 0; x < W; x++) { const Mat *t; float fx, fy, u, v, me, q, n, r, s, al, rc, *A; int ix, iy, z; i = y * W + x; if (!(k = m[i])) continue; t = &M[k - 1]; fx = x / 4.f; fy = y / 4.f; if (fx > Q - 1.001f) fx = Q - 1.001f; if (fy > Q - 1.001f) fy = Q - 1.001f; ix = (int)fx; iy = (int)fy; u = fx - ix; v = fy - iy; A = med[k - 1]; z = iy * Q + ix; me = (A[z] * (1 - u) + A[z + 1] * u) * (1 - v) + (A[z + Q] * (1 - u) + A[z + Q + 1] * u) * v;
      q = (l[i] + 2) / (me + 2); n = (ruido(x, y, 16, 3) + .5f * ruido(x, y, 32, 5) + .3f * ruido(x, y, 64, 7) - .9f) * 5; r = powf(ENT(q, .15f, 2.2f), t->det); r = ENT(r, t->a0, t->a1) * (1 + t->man * ENT(n, -2, 2)); if (t->tra > 0) r *= 1 + t->tra * sinf(x * 1.54f + y * .7f) * sinf(y * 1.6f); s = (1 - r) * 2.2f; s = ENT(s, 0, 1);
      al = c[i * 4 + 3] / 255.f; rc = al > 0 ? powf(ENT(q, .4f, 1.4f), .65f) * (1 + .03f * sinf((x + y) * 1.1f)) : 0; for (j = 0; j < 3; j++) { float b = (CAN(t->col, j) * (1 - s) + CAN(t->osc, j) * 1.25f * s) * r; b = b * (1 - al) + c[i * 4 + j] * rc * al; o[i * 3 + j] = (u8)ENT(b, 0, 255); } } return o; }
static u8 *detalles(const u8 *bc) { enum { W = 512 }; float *l = luz(bc, W); u8 *o = mem(W * W * 3); unsigned f; int x, y, j; for (f = 0; f < sizeof FR1 / sizeof *FR1; f++) { double s = 0; for (y = 0; y < W; y++) for (x = FR[f].a; x < FR[f].b; x++) s += l[y * W + x]; s /= W * (FR[f].b - FR[f].a); for (y = 0; y < W; y++) for (x = FR[f].a; x < FR[f].b; x++) { float r = (l[y * W + x] + 2) / ((float)s + 2); r = powf(ENT(r, .25f, 1.6f), FR[f].det); for (j = 0; j < 3; j++) { float b = CAN(FR[f].c, j) * r; o[(y * W + x) * 3 + j] = (u8)ENT(b, 0, 255); } } } return o; }
static int q565(const float *m, const float *v, float d) { float r = m[0] + v[0] * d, g = m[1] + v[1] * d, b = m[2] + v[2] * d; return (int)(ENT(r, 0, 255) * 31 / 255 + .5f) << 11 | (int)(ENT(g, 0, 255) * 63 / 255 + .5f) << 5 | (int)(ENT(b, 0, 255) * 31 / 255 + .5f); }
static void bc1(u8 *a, int W, u8 *o) { /* with its smaller levels; a is used up */ int w = W, h = W, x, y, i, j, k; for (;;) {
    for (y = 0; y < h; y += 4) for (x = 0; x < w; x += 4, o += 8) { float B[16][3], m[3] = { 0 }, c[6] = { 0 }, v[3] = { 1, 1, 1 }, lo = 1e9f, hi = -1e9f, e, n; int c0, c1, A[3], C[3], D[3]; u32 z = 0; for (i = 0; i < 16; i++) { const u8 *q = a + ((y + (i >> 2) < h ? y + (i >> 2) : h - 1) * w + (x + (i & 3) < w ? x + (i & 3) : w - 1)) * 3; for (j = 0; j < 3; j++) m[j] += B[i][j] = q[j]; } for (j = 0; j < 3; j++) m[j] /= 16;
        for (i = 0; i < 16; i++) { float r = B[i][0] - m[0], g = B[i][1] - m[1], b = B[i][2] - m[2]; c[0] += r * r; c[1] += r * g; c[2] += r * b; c[3] += g * g; c[4] += g * b; c[5] += b * b; } for (k = 0; k < 5; k++) { float X = c[0] * v[0] + c[1] * v[1] + c[2] * v[2], Y = c[1] * v[0] + c[3] * v[1] + c[4] * v[2], Z = c[2] * v[0] + c[4] * v[1] + c[5] * v[2]; n = sqrtf(X * X + Y * Y + Z * Z); if (n == 0) n = 1; v[0] = X / n; v[1] = Y / n; v[2] = Z / n; }
        for (i = 0; i < 16; i++) { float d = (B[i][0] - m[0]) * v[0] + (B[i][1] - m[1]) * v[1] + (B[i][2] - m[2]) * v[2]; if (d < lo) lo = d; if (d > hi) hi = d; } e = (hi - lo) / 16; c0 = q565(m, v, hi - e); c1 = q565(m, v, lo + e); if (c0 < c1) { k = c0; c0 = c1; c1 = k; } W16(o, c0); W16(o + 2, c1); W32(o + 4, 0); if (c0 == c1) continue; de565(c0, A); de565(c1, C); for (n = 0, j = 0; j < 3; j++) { D[j] = A[j] - C[j]; n += D[j] * D[j]; }
        if (n == 0) continue; for (i = 15; i >= 0; i--) { float t = ((B[i][0] - C[0]) * D[0] + (B[i][1] - C[1]) * D[1] + (B[i][2] - C[2]) * D[2]) / n * 3; z = z << 2 | (t < .5f ? 1 : t < 1.5f ? 3 : t < 2.5f ? 2 : 0); } W32(o + 4, z); }
    if (w == 1 && h == 1) return; { int w2 = w > 1 ? w >> 1 : 1, h2 = h > 1 ? h >> 1 : 1; for (y = 0; y < h2; y++) for (x = 0; x < w2; x++) for (j = 0; j < 3; j++) { int X = x * 2 + 1 < w ? x * 2 + 1 : w - 1, Y = y * 2 + 1 < h ? y * 2 + 1 : h - 1; a[(y * w2 + x) * 3 + j] = (a[(y * 2 * w + x * 2) * 3 + j] + a[(y * 2 * w + X) * 3 + j] + a[(Y * w + x * 2) * 3 + j] + a[(Y * w + X) * 3 + j] + 2) >> 2; } w = w2; h = h2; } } }

/* ---- putting it in and taking it out ---- */
#define MARCA 0x4f525452u
typedef struct { u32 marca, n; u64 largo, nuevo; struct { u64 pos; u8 b[20]; u32 k; } f[4]; } Deshacer;
static wchar_t fDes[MAX_PATH]; static Deshacer dz;
static u32 puesto, quiere; /* the style that is on; files from 1.0 do not say it and are white */
static int leeDes(void) { FILE *f = _wfopen(fDes, L"rb"); int y = f && fread(&dz, sizeof dz, 1, f) == 1 && dz.marca == MARCA && dz.n <= 4; if (!y || fread(&puesto, 4, 1, f) != 1) puesto = 1; if (f) fclose(f); return y; }
static u64 mide(void) { LARGE_INTEGER n; if (!GetFileSizeEx(hf, &n)) mal("the game file could not be read"); return n.QuadPart; }
static void quita(void) { u32 i; LARGE_INTEGER p; for (i = 0; i < dz.n; i++) ponEn(dz.f[i].pos, dz.f[i].b, dz.f[i].k); FlushFileBuffers(hf); if (mide() == dz.nuevo) { p.QuadPart = dz.largo; if (SetFilePointerEx(hf, p, NULL, FILE_BEGIN)) SetEndOfFile(hf); } }
static void pon(void) {
  static const struct { const char *n; int w; u8 *(*f)(const u8 *); } P[] = { { "CHR_P_Shay_Assassin_Body_DiffuseMap_PC_Durango_Orbis", 2048, cuerpo }, { "CHR_P_Shay_Assassin_details_DiffuseMap_PC_Durango_Orbis", 512, detalles } };
  u8 c[0x500], *tab, *nom, *sale[2]; u32 k, i, q, ns[2], en[2]; u64 o, t, s, nm, fin; leeEn(0, c, sizeof c); if (memcmp(c, "scimitar", 8) || R32(c + 9) != 27) mal("another version of the game file (3)"); o = R64(c + 13); if (o > 0x4a0) mal("another version of the game file (4)"); k = R32(c + o); s = o + 0x2c; if (k != R32(c + s) || k > 200000) mal("another version of the game file (5)"); t = R64(c + s + 8); nm = R64(c + s + 0x20); tab = mem(k * 20); nom = mem(k * 0xc0); leeEn(t, tab, k * 20); leeEn(nm, nom, k * 0xc0);
  for (q = 0; q < 2; q++) { u8 *b, *l, *d, *r; Bloque A, D; u32 n, h, x, z, L = largo(P[q].w, P[q].w), rn; for (i = 0; i < k && strcmp((char *)nom + i * 0xc0 + 0x2c, P[q].n); i++); if (i == k) mal("Shay's outfit is not in the game file"); en[q] = i; n = R32(tab + i * 20 + 16); if (n < 100 || n > 64 << 20) mal("another version of the game file (6)"); b = mem(n); leeEn(R64(tab + i * 20), b, n); for (x = 0; x < 64 && memcmp(b + x, MAGIA, 8); x++); A = bloque(b + x, b + n); D = bloque(A.fin, b + n); l = suelta(A); d = suelta(D); rn = R32(l + 2 + 8); if (rn > D.total) mal("another version of the game file (7)");
    r = d; h = 12 + R32(r + 8); if (h > 400) mal("another version of the game file (8)"); for (z = 0; h < 500; h++) { u32 v = R32(r + h); if (v >= L && v <= rn - h - 4 && v < L + 64) { z = h + 4; break; } } if (!z) mal("another version of the game file (9)"); bc1(P[q].f(r + z), P[q].w, r + z); sale[q] = mem(n + D.total + D.n * 8 + 64); x = (u32)(D.p - b); memcpy(sale[q], b, x); ns[q] = x + arma(D, d, sale[q] + x); x = (u32)(b + n - D.fin); memcpy(sale[q] + ns[q], D.fin, x); ns[q] += x; }
  memset(&dz, 0, sizeof dz); dz.marca = MARCA; dz.largo = mide(); fin = (dz.largo + 15) & ~15ull; for (q = 0; q < 2; q++) { u64 a = t + en[q] * 20, e = nm + en[q] * 0xc0; dz.f[dz.n].pos = a; dz.f[dz.n].k = 20; leeEn(a, dz.f[dz.n++].b, 20); dz.f[dz.n].pos = e; dz.f[dz.n].k = 4; leeEn(e, dz.f[dz.n++].b, 4); } dz.nuevo = fin + ns[0] + ns[1];
  { FILE *f = _wfopen(fDes, L"wb"); if (!f || fwrite(&dz, sizeof dz, 1, f) != 1 || fwrite(&quiere, 4, 1, f) != 1 || fclose(f)) mal("the plugins folder could not be written"); } /* first the way back, then the pictures, and last the index */
  for (q = 0, o = fin; q < 2; o += ns[q++]) ponEn(o, sale[q], ns[q]); FlushFileBuffers(hf); for (q = 0, o = fin; q < 2; o += ns[q++]) { u8 e[20]; memcpy(e, dz.f[q * 2].b, 20); *(u64 *)e = o; W32(e + 16, ns[q]); ponEn(t + en[q] * 20, e, 20); ponEn(nm + en[q] * 0xc0, &ns[q], 4); } FlushFileBuffers(hf); }
/* The way back when the .undo file is gone, or was written on top of an outfit that was already on (the plugin deleted with the outfit on, and installed again).
 * Our pictures are easy to tell: the two go one after the other at a multiple of 16 and nothing in the big one is packed, which the game never does. The original data is still in the file, where no entry points now. */
static int entera(Bloque b) { int i; for (i = 0; i < b.n; i++) if (R16(b.p + 17 + i * 4) != R16(b.p + 19 + i * 4)) return 0; return b.n > 0; }
static int nuestra(u64 pos, u32 n, u32 *cola) { u8 *b; u32 x; Bloque D; if (n < 100 || n > 64u << 20) return 0; b = mem(n); leeEn(pos, b, n); for (x = 0; x < 64 && memcmp(b + x, MAGIA, 8); x++); if (x == 64) return 0; D = bloque(bloque(b + x, b + n).fin, b + n); *cola = (u32)(b + n - D.fin); return entera(D); }
typedef struct { u64 a, b; } Tramo; static int porA(const void *x, const void *y) { u64 a = ((const Tramo *)x)->a, b = ((const Tramo *)y)->a; return a < b ? -1 : a > b; }
static const char *const DOS[2] = { "CHR_P_Shay_Assassin_Body_DiffuseMap_PC_Durango_Orbis", "CHR_P_Shay_Assassin_details_DiffuseMap_PC_Durango_Orbis" };
static int sana(void) { /* fills dz and says 1 if our outfit is on and the original was found */
  u8 c[0x500], *tab, *nom, *g; u32 k, i, q, x, en[2], cola[2], no[2] = { 0 }, m; u64 o, s, t, nm, fin = 0, tope = 0, oo[2] = { 0 }, L = mide(); Tramo *v; leeEn(0, c, sizeof c); if (memcmp(c, "scimitar", 8) || R32(c + 9) != 27) return 0; o = R64(c + 13); if (o > 0x4a0) return 0; k = R32(c + o); s = o + 0x2c; if (k != R32(c + s) || k > 200000) return 0; t = R64(c + s + 8); nm = R64(c + s + 0x20); tab = mem(k * 20); nom = mem(k * 0xc0); leeEn(t, tab, k * 20); leeEn(nm, nom, k * 0xc0);
  for (q = 0; q < 2; q++) { for (i = 0; i < k && strcmp((char *)nom + i * 0xc0 + 0x2c, DOS[q]); i++); if (i == k) return 0; en[q] = i; } o = R64(tab + en[0] * 20); if (o & 15 || o + R32(tab + en[0] * 20 + 16) != R64(tab + en[1] * 20)) return 0; for (q = 0; q < 2; q++) if (!nuestra(R64(tab + en[q] * 20), R32(tab + en[q] * 20 + 16), &cola[q])) return 0;
  v = mem((k + 1) * sizeof *v); for (m = i = 0; i < k; i++) { v[m].a = R64(tab + i * 20); v[m].b = v[m].a + R32(tab + i * 20 + 16); if (i != en[0] && i != en[1] && v[m].b > tope) tope = v[m].b; m++; } v[m].a = v[m].b = L; m++; qsort(v, m, sizeof *v, porA); g = mem((8u << 20) + 64);
  for (fin = v[0].b, i = 1; i < m && !(oo[0] && oo[1]); i++) { u64 a = fin; while (v[i].a > a && v[i].a - a > 60 && !(oo[0] && oo[1])) { u32 n = v[i].a - a > 8u << 20 ? 8u << 20 : (u32)(v[i].a - a), z; leeEn(a, g, n); for (z = 8; z + 60 < n; z++) { if (g[z] != MAGIA[0] || memcmp(g + z, MAGIA, 8)) continue; for (q = 0; q < 2; q++) if (!oo[q]) for (x = z + 17; x < z + 40; x++) if (!memcmp(g + x, tab + en[q] * 20 + 8, 8)) { u8 *b; Bloque D; u32 w = R32(tab + en[q] * 20 + 16) + 65536; u64 p = a + z - 8; if (p + w > L) w = (u32)(L - p); b = mem(w); leeEn(p, b, w); D = bloque(bloque(b + 8, b + w).fin, b + w); if (q || !entera(D)) { oo[q] = p; no[q] = (u32)(D.fin - b) + cola[q]; } break; } } if (n < 8u << 20) break; a += n - 64; } if (v[i].b > fin) fin = v[i].b; }
  if (!oo[0] || !oo[1]) return 0; memset(&dz, 0, sizeof dz); dz.marca = MARCA; for (q = 0; q < 2; q++) { if (oo[q] + no[q] > tope) tope = oo[q] + no[q]; dz.f[dz.n].pos = t + en[q] * 20; dz.f[dz.n].k = 20; memcpy(dz.f[dz.n].b, tab + en[q] * 20, 20); *(u64 *)dz.f[dz.n].b = oo[q]; W32(dz.f[dz.n++].b + 16, no[q]); dz.f[dz.n].pos = nm + en[q] * 0xc0; dz.f[dz.n].k = 4; W32(dz.f[dz.n++].b, no[q]); }
  dz.nuevo = L; dz.largo = L; { u64 f = R64(tab + en[1] * 20) + R32(tab + en[1] * 20 + 16); if (f == L) dz.largo = tope; } return 1; }
static int envenenado(void) { u32 c; return dz.n == 4 && dz.f[0].k == 20 && nuestra(R64(dz.f[0].b), R32(dz.f[0].b + 16), &c); }
static void trabaja(const wchar_t *forge, const wchar_t *carpeta) {
  wchar_t p[MAX_PATH]; int si, ya; DWORD t = GetTickCount(); swprintf(p, MAX_PATH, L"%ls.ini", base); si = GetPrivateProfileIntW(L"Outfit", L"Enabled", 0, p); estilo = GetPrivateProfileIntW(L"Outfit", L"Style", 1, p); if (estilo != 2) estilo = 1; GetPrivateProfileStringW(L"Outfit", L"Name", L"", nombre, 24, p); quiere = estilo; if (estilo == 2) { u32 h = 2166136261u; wchar_t *q; for (q = nombre; *q; q++) h = (h ^ *q) * 16777619u; quiere |= (h ^ 0x51) << 8; } swprintf(fDes, MAX_PATH, L"%ls.undo", base); ya = leeDes();
  swprintf(p, MAX_PATH, L"%ls\\_latinizalo\\comunidad.json", carpeta); if (!ya) { FILE *f = _wfopen(p, L"rb"); static char z[65536]; size_t n = f ? fread(z, 1, sizeof z - 1, f) : 0; if (f) fclose(f); z[n] = 0; if (strstr(z, "\"id\":1,") || strstr(z, "\"id\": 1,")) { nota("already on, from the launcher"); return; } }
  if (__builtin_setjmp(fuera)) { nota("%s: nothing was changed", motivo); limpia(); if (hf != INVALID_HANDLE_VALUE) CloseHandle(hf); hf = INVALID_HANDLE_VALUE; return; }
  hf = CreateFileW(forge, GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_EXISTING, 0, NULL); if (hf == INVALID_HANDLE_VALUE) mal("DataPC_extra_chr.forge was not found next to the game");
  if (ya) { u8 b[20]; leeEn(dz.f[0].pos, b, 20); ya = mide() >= dz.nuevo && memcmp(b, dz.f[0].b, 20); if (ya && si && puesto == quiere) { nota("on"); CloseHandle(hf); hf = INVALID_HANDLE_VALUE; return; } if (!ya && !si) { DeleteFileW(fDes); nota("off"); CloseHandle(hf); hf = INVALID_HANDLE_VALUE; return; } }
  if ((!ya || envenenado()) && sana()) { nota("the outfit was on from before, without its way back: the original was found in the game file"); ya = 1; puesto = 0; }
  if (!ya && !si) { nota("off: the game file is as it was"); CloseHandle(hf); hf = INVALID_HANDLE_VALUE; limpia(); return; }
  CloseHandle(hf); hf = CreateFileW(forge, GENERIC_READ | GENERIC_WRITE, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL); if (hf == INVALID_HANDLE_VALUE) mal("the game folder is read-only: run the game once as administrator");
  if (si) { if (ya) quita(); /* the other style comes off first */ pon(); nota("put on in %lu ms", GetTickCount() - t); } else { quita(); DeleteFileW(fDes); nota("taken off: the game file is as it was"); } CloseHandle(hf); hf = INVALID_HANDLE_VALUE; limpia(); }
#ifdef PRUEBA
static LONG CALLBACK v(EXCEPTION_POINTERS *e) { static int n; if (n++ < 3) printf("fault %lx at %llx, %llx\n", e->ExceptionRecord->ExceptionCode, (u64)e->ContextRecord->Rip - (u64)GetModuleHandleW(NULL), e->ExceptionRecord->ExceptionInformation[1]); fflush(stdout); return EXCEPTION_CONTINUE_SEARCH; }
int wmain(int n, wchar_t **a) { if (n > 3) { FILE *f; u8 *b = malloc(4 << 20), *o; yo = GetModuleHandleW(NULL); estilo = 2; if (n > 4) wcsncpy(nombre, a[4], 24); f = _wfopen(a[1], L"rb"); fread(b, 1, 4 << 20, f); fclose(f); o = _wtoi(a[3]) ? detalles(b) : cuerpo(b); f = _wfopen(a[2], L"wb"); fwrite(o, _wtoi(a[3]) ? 512 * 512 * 3 : 2048 * 2048 * 3, 1, f); fclose(f); return 0; } AddVectoredExceptionHandler(1, v); yo = GetModuleHandleW(NULL); wcscpy(base, a[2]); trabaja(a[1], L"."); (void)n; return 0; }
#else
BOOL WINAPI DllMain(HINSTANCE h, DWORD r, void *z) { (void)z; if (r == DLL_PROCESS_ATTACH) { wchar_t e[MAX_PATH], f[MAX_PATH], *b; yo = h; DisableThreadLibraryCalls(h); GetModuleFileNameW(h, base, MAX_PATH); if ((b = wcsrchr(base, L'.'))) *b = 0; GetModuleFileNameW(NULL, e, MAX_PATH); b = wcsrchr(e, L'\\'); if (b && !_wcsicmp(b + 1, L"ACC.exe")) { *b = 0; swprintf(f, MAX_PATH, L"%ls\\DataPC_extra_chr.forge", e); trabaja(f, e); } } return TRUE; }
#endif
