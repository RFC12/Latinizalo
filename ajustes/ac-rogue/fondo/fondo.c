/* Animated menu background for Assassin's Creed Rogue, PC (MIT, RFC12).
 * Replaces the backdrop of the menus with your own picture, animated live: camera sway with depth, waving cloth, fog and snow.
 * Memory only. The picture is AC-Rogue-Menu-Background.png or .jpg, next to this file; without a picture nothing changes. */
#define COBJMACROS
#define INITGUID
#include <windows.h>
#include <d3d11.h>
#include <stdio.h>
#include <stdint.h>
#include "sombra.h"
static const GUID HUELLA = {0x7c1f0d52, 0x3a11, 0x4b7e, {0x9a, 0x44, 0x12, 0x52, 0x46, 0x43, 0x31, 0x32}};
typedef ID3D11DeviceContext C; typedef uint32_t u32; typedef uint8_t u8;
typedef HRESULT (STDMETHODCALLTYPE *FPS)(ID3D11Device *, const void *, SIZE_T, ID3D11ClassLinkage *, ID3D11PixelShader **);
typedef void (STDMETHODCALLTYPE *FSET)(C *, ID3D11PixelShader *, ID3D11ClassInstance *const *, UINT);
typedef void (STDMETHODCALLTYPE *FDI)(C *, UINT, UINT, INT); typedef void (STDMETHODCALLTYPE *FD)(C *, UINT, UINT);
typedef void (STDMETHODCALLTYPE *FDII)(C *, UINT, UINT, UINT, INT, UINT); typedef void (STDMETHODCALLTYPE *FDN)(C *, UINT, UINT, UINT, UINT);
typedef HRESULT (WINAPI *Dev)(IDXGIAdapter *, D3D_DRIVER_TYPE, HMODULE, UINT, const D3D_FEATURE_LEVEL *, UINT, UINT, ID3D11Device **, D3D_FEATURE_LEVEL *, ID3D11DeviceContext **);
typedef HRESULT (WINAPI *Comp)(LPCVOID, SIZE_T, LPCSTR, const void *, void *, LPCSTR, LPCSTR, UINT, UINT, ID3D10Blob **, ID3D10Blob **);
static struct { void **v; FSET set; FDI di; FD d; FDII dii; FDN dn; } T[2]; static FPS creaPS; static wchar_t base[MAX_PATH], ini[MAX_PATH]; static CRITICAL_SECTION cs;
static u32 cambia[8], quita[16]; static int nC, nQ, activo = 1, volcar, volcado, estado; static LONG quedan, total; static float P[8] = {.62f, 1, 1, 1, 1, .18f, 0, 0}; static DWORD leido; static LARGE_INTEGER f0, fq, ultimo;
static __thread struct { C *c; u32 h; } act;
static void di(const char *f, ...) { wchar_t p[MAX_PATH]; swprintf(p, MAX_PATH, L"%ls.log", base); EnterCriticalSection(&cs); FILE *h = _wfopen(p, L"a"); if (h) { va_list a; va_start(a, f); vfprintf(h, f, a); va_end(a); fputc('\n', h); fclose(h); } LeaveCriticalSection(&cs); }
static float num(const wchar_t *k, float d) { wchar_t t[32]; GetPrivateProfileStringW(L"Background", k, L"", t, 32, ini); return *t ? (float)_wtof(t) : d; }
static int lista(const wchar_t *k, u32 *o, int m) { wchar_t t[256]; int n = 0; GetPrivateProfileStringW(L"Game", k, L"", t, 256, ini); for (wchar_t *p = t; *p && n < m;) { wchar_t *e; u32 v = wcstoul(p, &e, 16); if (e == p) { p++; continue; } o[n++] = v; p = e; } return n; }
static void lee(void) {
  DWORD t = GetTickCount(); if (t - leido < 700) return; leido = t; activo = GetPrivateProfileIntW(L"Background", L"Enabled", 1, ini); P[0] = num(L"Brightness", .62f); P[1] = num(L"Motion", 1); P[2] = num(L"Snow", 1); P[3] = num(L"Fog", 1); P[4] = num(L"Cloth", 1); P[5] = num(L"FocusY", .18f); P[6] = num(L"Gamma", 1);
  nQ = lista(L"Hide", quita, 16); nC = lista(L"Replace", cambia, 8); int v = GetPrivateProfileIntW(L"Game", L"Dump", 0, ini); if (v != volcado) { volcado = v; if (v) { total = 0; quedan = 2600; } }
}
/* ---- recursos propios ---- */
static ID3D11ShaderResourceView *img; static ID3D11VertexShader *vs; static ID3D11PixelShader *ps; static ID3D11SamplerState *mu; static ID3D11Buffer *cb; static ID3D11BlendState *bl; static ID3D11DepthStencilState *ds; static ID3D11RasterizerState *ra; static float ia = 1.7778f; static ID3D11Texture2D *tx; static int mips;
typedef struct { UINT v; void *a, *b; BOOL c, d; } GSI; typedef struct { UINT w, h; INT s, f; void *p; UINT_PTR r; } BD;
static u32 *abre(int *w, int *h) {
  HMODULE g = LoadLibraryW(L"gdiplus.dll"); if (!g) return NULL;
#define F(n, ...) int (WINAPI *n)(__VA_ARGS__) = (void *)GetProcAddress(g, #n)
  F(GdiplusStartup, ULONG_PTR *, GSI *, void *); F(GdipCreateBitmapFromFile, const wchar_t *, void **); F(GdipGetImageWidth, void *, UINT *); F(GdipGetImageHeight, void *, UINT *); F(GdipBitmapLockBits, void *, const INT *, UINT, INT, BD *); F(GdipBitmapUnlockBits, void *, BD *); F(GdipDisposeImage, void *);
  ULONG_PTR k; GSI s = {1, 0, 0, 0, 0}; if (GdiplusStartup(&k, &s, NULL)) return NULL; void *b = NULL; const wchar_t *E[] = {L"png", L"jpg", L"jpeg", L"bmp"}; wchar_t p[MAX_PATH];
  for (int i = 0; i < 4 && !b; i++) { swprintf(p, MAX_PATH, L"%ls.%ls", base, E[i]); if (GetFileAttributesW(p) != INVALID_FILE_ATTRIBUTES && GdipCreateBitmapFromFile(p, &b)) b = NULL; } if (!b) return NULL;
  UINT W, H; GdipGetImageWidth(b, &W); GdipGetImageHeight(b, &H); BD d; INT r[4] = {0, 0, (INT)W, (INT)H}; u32 *o = NULL; if (W <= 8192 && H <= 8192 && !GdipBitmapLockBits(b, r, 1, 0x26200A, &d)) { o = malloc((size_t)W * H * 4); for (UINT y = 0; o && y < H; y++) memcpy(o + (size_t)y * W, (u8 *)d.p + (ptrdiff_t)y * d.s, W * 4); GdipBitmapUnlockBits(b, &d); } GdipDisposeImage(b); *w = W; *h = H; return o;
}
static ID3D10Blob *compila(const char *e, const char *t) { static Comp c; if (!c) { HMODULE m = LoadLibraryW(L"d3dcompiler_47.dll"); c = m ? (Comp)(void *)GetProcAddress(m, "D3DCompile") : NULL; } if (!c) { di("d3dcompiler_47.dll missing"); return NULL; } ID3D10Blob *b = NULL, *x = NULL; if (FAILED(c(SOMBRA, sizeof SOMBRA - 1, "f", NULL, NULL, e, t, 1 << 15, 0, &b, &x))) { di("shader %s: %s", e, x ? (char *)ID3D10Blob_GetBufferPointer(x) : "?"); return NULL; } return b; }
static u8 *fuente; static int iw, ih; static ID3D10Blob *bv, *bp;
static int prepara(ID3D11Device *d) {
  D3D11_TEXTURE2D_DESC t = {iw, ih, 0, 1, DXGI_FORMAT_B8G8R8A8_UNORM, {1, 0}, D3D11_USAGE_DEFAULT, D3D11_BIND_SHADER_RESOURCE | D3D11_BIND_RENDER_TARGET, 0, D3D11_RESOURCE_MISC_GENERATE_MIPS}; if (FAILED(ID3D11Device_CreateTexture2D(d, &t, NULL, &tx)) || FAILED(ID3D11Device_CreateShaderResourceView(d, (ID3D11Resource *)tx, NULL, &img))) return 0;
  ID3D11Device_CreateVertexShader(d, ID3D10Blob_GetBufferPointer(bv), ID3D10Blob_GetBufferSize(bv), NULL, &vs); ID3D11Device_CreatePixelShader(d, ID3D10Blob_GetBufferPointer(bp), ID3D10Blob_GetBufferSize(bp), NULL, &ps);
  D3D11_SAMPLER_DESC s = {D3D11_FILTER_ANISOTROPIC, D3D11_TEXTURE_ADDRESS_CLAMP, D3D11_TEXTURE_ADDRESS_CLAMP, D3D11_TEXTURE_ADDRESS_CLAMP, 0, 8, D3D11_COMPARISON_NEVER, {0}, 0, D3D11_FLOAT32_MAX}; ID3D11Device_CreateSamplerState(d, &s, &mu);
  D3D11_BUFFER_DESC b = {64, D3D11_USAGE_DYNAMIC, D3D11_BIND_CONSTANT_BUFFER, D3D11_CPU_ACCESS_WRITE, 0, 0}; ID3D11Device_CreateBuffer(d, &b, NULL, &cb); D3D11_BLEND_DESC l = {0}; l.RenderTarget[0].RenderTargetWriteMask = 15; ID3D11Device_CreateBlendState(d, &l, &bl);
  D3D11_DEPTH_STENCIL_DESC z = {0}; ID3D11Device_CreateDepthStencilState(d, &z, &ds); D3D11_RASTERIZER_DESC r = {D3D11_FILL_SOLID, D3D11_CULL_NONE}; r.DepthClipEnable = FALSE; ID3D11Device_CreateRasterizerState(d, &r, &ra); ia = (float)iw / ih; return vs && ps && mu && cb && bl && ds && ra;
}
static int indice(C *c) { return (void **)c->lpVtbl == T[1].v; }
static void pinta(C *c) {
  if (!estado) { ID3D11Device *d; ID3D11DeviceContext_GetDevice(c, &d); EnterCriticalSection(&cs); int e = estado; LeaveCriticalSection(&cs); if (!e) { e = prepara(d) ? 1 : -1; estado = e; di(e > 0 ? "picture %dx%d ready" : "could not create the picture", iw, ih); } ID3D11Device_Release(d); } if (estado < 0) return;
  if (!mips) { mips = 1; ID3D11DeviceContext_UpdateSubresource(c, (ID3D11Resource *)tx, 0, NULL, fuente, iw * 4, 0); ID3D11DeviceContext_GenerateMips(c, img); }
  D3D11_VIEWPORT vp[16]; UINT nv = 16; ID3D11DeviceContext_RSGetViewports(c, &nv, vp); ID3D11RenderTargetView *rt = NULL; ID3D11DeviceContext_OMGetRenderTargets(c, 1, &rt, NULL); if (!rt) return; ID3D11Resource *re; ID3D11RenderTargetView_GetResource(rt, &re); D3D11_TEXTURE2D_DESC td = {0}; ID3D11Texture2D *t2 = NULL; ID3D11Resource_QueryInterface(re, &IID_ID3D11Texture2D, (void **)&t2); if (t2) { ID3D11Texture2D_GetDesc(t2, &td); ID3D11Texture2D_Release(t2); } ID3D11Resource_Release(re); ID3D11RenderTargetView_Release(rt); if (!td.Width) return;
  ID3D11VertexShader *ov; ID3D11PixelShader *op; ID3D11GeometryShader *og; ID3D11HullShader *oh; ID3D11DomainShader *od; ID3D11ShaderResourceView *os; ID3D11SamplerState *om; ID3D11Buffer *oc; ID3D11BlendState *ob; float bf[4]; UINT sm, sr; ID3D11DepthStencilState *oz; ID3D11RasterizerState *orr; ID3D11InputLayout *ol; D3D11_PRIMITIVE_TOPOLOGY to; ID3D11ClassInstance *ci[1]; UINT q;
  q = 0; ID3D11DeviceContext_VSGetShader(c, &ov, NULL, &q); q = 0; ID3D11DeviceContext_PSGetShader(c, &op, NULL, &q); q = 0; ID3D11DeviceContext_GSGetShader(c, &og, NULL, &q); q = 0; ID3D11DeviceContext_HSGetShader(c, &oh, NULL, &q); q = 0; ID3D11DeviceContext_DSGetShader(c, &od, NULL, &q); (void)ci;
  ID3D11DeviceContext_PSGetShaderResources(c, 0, 1, &os); ID3D11DeviceContext_PSGetSamplers(c, 0, 1, &om); ID3D11DeviceContext_PSGetConstantBuffers(c, 0, 1, &oc); ID3D11DeviceContext_OMGetBlendState(c, &ob, bf, &sm); ID3D11DeviceContext_OMGetDepthStencilState(c, &oz, &sr); ID3D11DeviceContext_RSGetState(c, &orr); ID3D11DeviceContext_IAGetInputLayout(c, &ol); ID3D11DeviceContext_IAGetPrimitiveTopology(c, &to);
  LARGE_INTEGER n; QueryPerformanceCounter(&n); D3D11_MAPPED_SUBRESOURCE mp; if (SUCCEEDED(ID3D11DeviceContext_Map(c, (ID3D11Resource *)cb, 0, D3D11_MAP_WRITE_DISCARD, 0, &mp))) { float v[16] = {(float)((double)(n.QuadPart - f0.QuadPart) / fq.QuadPart), (float)td.Width / td.Height, ia, (float)td.Height, P[0], P[1], P[2], P[3], P[4], P[5], P[6], 0}; memcpy(mp.pData, v, 64); ID3D11DeviceContext_Unmap(c, (ID3D11Resource *)cb, 0); }
  D3D11_VIEWPORT w = {0, 0, (float)td.Width, (float)td.Height, 0, 1}; FSET set = T[indice(c)].set; ID3D11DeviceContext_RSSetViewports(c, 1, &w); ID3D11DeviceContext_VSSetShader(c, vs, NULL, 0); set(c, ps, NULL, 0); ID3D11DeviceContext_GSSetShader(c, NULL, NULL, 0); ID3D11DeviceContext_HSSetShader(c, NULL, NULL, 0); ID3D11DeviceContext_DSSetShader(c, NULL, NULL, 0); ID3D11DeviceContext_PSSetShaderResources(c, 0, 1, &img); ID3D11DeviceContext_PSSetSamplers(c, 0, 1, &mu); ID3D11DeviceContext_PSSetConstantBuffers(c, 0, 1, &cb); ID3D11DeviceContext_OMSetBlendState(c, bl, bf, ~0u); ID3D11DeviceContext_OMSetDepthStencilState(c, ds, 0); ID3D11DeviceContext_RSSetState(c, ra); ID3D11DeviceContext_IASetInputLayout(c, NULL); ID3D11DeviceContext_IASetPrimitiveTopology(c, D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST); T[indice(c)].d(c, 3, 0);
  ID3D11DeviceContext_RSSetViewports(c, nv, vp); ID3D11DeviceContext_VSSetShader(c, ov, NULL, 0); set(c, op, NULL, 0); ID3D11DeviceContext_GSSetShader(c, og, NULL, 0); ID3D11DeviceContext_HSSetShader(c, oh, NULL, 0); ID3D11DeviceContext_DSSetShader(c, od, NULL, 0); ID3D11DeviceContext_PSSetShaderResources(c, 0, 1, &os); ID3D11DeviceContext_PSSetSamplers(c, 0, 1, &om); ID3D11DeviceContext_PSSetConstantBuffers(c, 0, 1, &oc); ID3D11DeviceContext_OMSetBlendState(c, ob, bf, sm); ID3D11DeviceContext_OMSetDepthStencilState(c, oz, sr); ID3D11DeviceContext_RSSetState(c, orr); ID3D11DeviceContext_IASetInputLayout(c, ol); ID3D11DeviceContext_IASetPrimitiveTopology(c, to);
  IUnknown *S[] = {(IUnknown *)ov, (IUnknown *)op, (IUnknown *)og, (IUnknown *)oh, (IUnknown *)od, (IUnknown *)os, (IUnknown *)om, (IUnknown *)oc, (IUnknown *)ob, (IUnknown *)oz, (IUnknown *)orr, (IUnknown *)ol}; for (int i = 0; i < 12; i++) if (S[i]) IUnknown_Release(S[i]);
}
static void anota(C *c, char k, UINT n, u32 h) {
  ID3D11RenderTargetView *rt = NULL; ID3D11DepthStencilView *dv = NULL; ID3D11DeviceContext_OMGetRenderTargets(c, 1, &rt, &dv); D3D11_TEXTURE2D_DESC a = {0}, b = {0}; ID3D11Resource *r; ID3D11Texture2D *t; void *rp = NULL;
  if (rt) { ID3D11RenderTargetView_GetResource(rt, &r); rp = r; if (SUCCEEDED(ID3D11Resource_QueryInterface(r, &IID_ID3D11Texture2D, (void **)&t))) { ID3D11Texture2D_GetDesc(t, &a); ID3D11Texture2D_Release(t); } ID3D11Resource_Release(r); ID3D11RenderTargetView_Release(rt); }
  ID3D11ShaderResourceView *s = NULL; ID3D11DeviceContext_PSGetShaderResources(c, 0, 1, &s); if (s) { ID3D11ShaderResourceView_GetResource(s, &r); if (SUCCEEDED(ID3D11Resource_QueryInterface(r, &IID_ID3D11Texture2D, (void **)&t))) { ID3D11Texture2D_GetDesc(t, &b); ID3D11Texture2D_Release(t); } ID3D11Resource_Release(r); ID3D11ShaderResourceView_Release(s); }
  ID3D11BlendState *bs = NULL; float f[4]; UINT m; ID3D11DeviceContext_OMGetBlendState(c, &bs, f, &m); int be = 0; if (bs) { D3D11_BLEND_DESC d; ID3D11BlendState_GetDesc(bs, &d); be = d.RenderTarget[0].BlendEnable ? 1 + d.RenderTarget[0].DestBlend : 0; ID3D11BlendState_Release(bs); } D3D11_VIEWPORT v[16]; UINT nv = 16; ID3D11DeviceContext_RSGetViewports(c, &nv, v);
  di("%4ld t%04lx %c%u ps=%08x rt=%p %ux%u f%u z%d vp=%.0f,%.0f,%.0f,%.0f tex=%ux%u f%u mezcla=%d", InterlockedIncrement(&total), GetCurrentThreadId() & 0xffff, k, n, h, rp, a.Width, a.Height, a.Format, dv != NULL, nv ? v[0].TopLeftX : 0, nv ? v[0].TopLeftY : 0, nv ? v[0].Width : 0, nv ? v[0].Height : 0, b.Width, b.Height, b.Format, be); if (dv) ID3D11DepthStencilView_Release(dv);
}
/* 1: no dibujar lo del juego */
static int antes(C *c, char k, UINT n) {
  u32 h = act.c == c ? act.h : 0; lee(); if (quedan > 0) { InterlockedDecrement(&quedan); anota(c, k, n, h); } if (!activo || !h || !fuente) return 0;
  for (int i = 0; i < nC; i++) if (cambia[i] == h) { LARGE_INTEGER t; QueryPerformanceCounter(&t); if ((t.QuadPart - ultimo.QuadPart) * 1000 / fq.QuadPart >= 3) { pinta(c); QueryPerformanceCounter(&ultimo); } return 1; }
  for (int i = 0; i < nQ; i++) if (quita[i] == h) return 1; return 0;
}
static HRESULT STDMETHODCALLTYPE hPS(ID3D11Device *d, const void *b, SIZE_T n, ID3D11ClassLinkage *l, ID3D11PixelShader **o) { HRESULT r = creaPS(d, b, n, l, o); if (SUCCEEDED(r) && o && *o) { u32 h = 2166136261u; for (SIZE_T i = 0; i < n; i++) h = (h ^ ((const u8 *)b)[i]) * 16777619u; ID3D11PixelShader_SetPrivateData(*o, &HUELLA, 4, &h); } return r; }
static void STDMETHODCALLTYPE hSet(C *c, ID3D11PixelShader *p, ID3D11ClassInstance *const *i, UINT n) { u32 h = 0; UINT z = 4; if (p) ID3D11PixelShader_GetPrivateData(p, &HUELLA, &z, &h); act.c = c; act.h = h; T[indice(c)].set(c, p, i, n); }
static void STDMETHODCALLTYPE hDI(C *c, UINT n, UINT a, INT b) { if (!antes(c, 'i', n)) T[indice(c)].di(c, n, a, b); }
static void STDMETHODCALLTYPE hD(C *c, UINT n, UINT a) { if (!antes(c, 'd', n)) T[indice(c)].d(c, n, a); }
static void STDMETHODCALLTYPE hDII(C *c, UINT n, UINT i, UINT a, INT b, UINT e) { if (!antes(c, 'I', n * i)) T[indice(c)].dii(c, n, i, a, b, e); }
static void STDMETHODCALLTYPE hDN(C *c, UINT n, UINT i, UINT a, UINT e) { if (!antes(c, 'D', n * i)) T[indice(c)].dn(c, n, i, a, e); }
static void *cambiaV(void **v, int s, void *n) { DWORD o; void *a = v[s]; if (VirtualProtect(v + s, 8, PAGE_READWRITE, &o)) { InterlockedExchangePointer(v + s, n); VirtualProtect(v + s, 8, o, &o); } return a; }
#define SLOT(T, m) (int)(offsetof(T##Vtbl, m) / sizeof(void *))
static void tabla(int i, C *k) { void **v = (void **)k->lpVtbl; T[i].v = v; T[i].set = v[SLOT(ID3D11DeviceContext, PSSetShader)]; T[i].di = v[SLOT(ID3D11DeviceContext, DrawIndexed)]; T[i].d = v[SLOT(ID3D11DeviceContext, Draw)]; T[i].dii = v[SLOT(ID3D11DeviceContext, DrawIndexedInstanced)]; T[i].dn = v[SLOT(ID3D11DeviceContext, DrawInstanced)]; MemoryBarrier();
  cambiaV(v, SLOT(ID3D11DeviceContext, PSSetShader), (void *)hSet); cambiaV(v, SLOT(ID3D11DeviceContext, DrawIndexed), (void *)hDI); cambiaV(v, SLOT(ID3D11DeviceContext, Draw), (void *)hD); cambiaV(v, SLOT(ID3D11DeviceContext, DrawIndexedInstanced), (void *)hDII); cambiaV(v, SLOT(ID3D11DeviceContext, DrawInstanced), (void *)hDN); }
static DWORD WINAPI hilo(void *x) {
  (void)x; HMODULE m = NULL; for (int i = 0; i < 1200 && !(m = GetModuleHandleW(L"d3d11.dll")); i++) Sleep(10); if (!m) return 0; Dev c = (Dev)(void *)GetProcAddress(m, "D3D11CreateDevice"); ID3D11Device *d = NULL; C *k = NULL, *f = NULL; D3D_FEATURE_LEVEL l; if (!c || FAILED(c(NULL, D3D_DRIVER_TYPE_HARDWARE, NULL, 0, NULL, 0, D3D11_SDK_VERSION, &d, &l, &k))) { di("no device"); return 0; }
  creaPS = cambiaV((void **)d->lpVtbl, SLOT(ID3D11Device, CreatePixelShader), (void *)hPS); tabla(0, k); ID3D11Device_CreateDeferredContext(d, 0, &f); int otra = f && (void **)f->lpVtbl != T[0].v; if (otra) tabla(1, f);
  bv = compila("V", "vs_5_0"); bp = compila("F", "ps_5_0"); if (bv && bp) fuente = (u8 *)abre(&iw, &ih); di("ready: picture %s %dx%d, tables %d", fuente ? "found" : "not found", iw, ih, otra ? 2 : 1); return 0;
}
BOOL WINAPI DllMain(HINSTANCE h, DWORD r, LPVOID x) { (void)x; if (r != DLL_PROCESS_ATTACH) return TRUE; InitializeCriticalSection(&cs); QueryPerformanceFrequency(&fq); QueryPerformanceCounter(&f0); GetModuleFileNameW(h, base, MAX_PATH); wchar_t *e = wcsrchr(base, L'.'); if (e) *e = 0; swprintf(ini, MAX_PATH, L"%ls.ini", base); wchar_t g[MAX_PATH]; swprintf(g, MAX_PATH, L"%ls.log", base); DeleteFileW(g); CloseHandle(CreateThread(NULL, 0, hilo, NULL, 0, NULL)); return TRUE; }
