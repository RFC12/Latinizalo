/* Sharper textures for Direct3D 11 games (MIT, RFC12).
 * Every trilinear or anisotropic sampler that tiles (world textures) becomes 16x anisotropic with a small negative LOD bias.
 * Clamped, point and comparison samplers (post effects, shadows, HUD) are left alone. Memory only, no game file is changed. */
#define COBJMACROS
#define INITGUID
#include <windows.h>
#include <d3d11.h>
#include <stdio.h>
typedef HRESULT (STDMETHODCALLTYPE *Crea)(ID3D11Device *, const D3D11_SAMPLER_DESC *, ID3D11SamplerState **);
typedef HRESULT (WINAPI *Dev)(IDXGIAdapter *, D3D_DRIVER_TYPE, HMODULE, UINT, const D3D_FEATURE_LEVEL *, UINT, UINT, ID3D11Device **, D3D_FEATURE_LEVEL *, ID3D11DeviceContext **);
static Crea viejo; static int aniso = 16; static float sesgo = -0.5f; static LONG vistos, cambiados; static wchar_t base[MAX_PATH]; static CRITICAL_SECTION cs;
static void di(const char *f, ...) { wchar_t p[MAX_PATH]; swprintf(p, MAX_PATH, L"%ls.log", base); EnterCriticalSection(&cs); FILE *h = _wfopen(p, L"a"); if (h) { va_list a; va_start(a, f); vfprintf(h, f, a); va_end(a); fputc('\n', h); fclose(h); } LeaveCriticalSection(&cs); }
static HRESULT STDMETHODCALLTYPE nuevo(ID3D11Device *d, const D3D11_SAMPLER_DESC *s, ID3D11SamplerState **o) {
  if (!s) return viejo(d, s, o);
  InterlockedIncrement(&vistos); D3D11_SAMPLER_DESC n = *s;
  int mundo = (s->Filter == D3D11_FILTER_MIN_MAG_MIP_LINEAR || s->Filter == D3D11_FILTER_ANISOTROPIC || s->Filter == D3D11_FILTER_MIN_MAG_LINEAR_MIP_POINT) && s->MaxLOD > 0.5f && (s->AddressU == D3D11_TEXTURE_ADDRESS_WRAP || s->AddressU == D3D11_TEXTURE_ADDRESS_MIRROR);
  if (mundo) { n.Filter = D3D11_FILTER_ANISOTROPIC; if (n.MaxAnisotropy < (UINT)aniso) n.MaxAnisotropy = aniso; n.MipLODBias = s->MipLODBias + sesgo; if (n.MipLODBias < -3) n.MipLODBias = -3; HRESULT r = viejo(d, &n, o); if (SUCCEEDED(r)) { LONG c = InterlockedIncrement(&cambiados); if (c <= 12) di("sampler %ld of %ld: filter 0x%x x%u bias %.2f -> x%u bias %.2f", c, vistos, s->Filter, s->MaxAnisotropy, s->MipLODBias, n.MaxAnisotropy, n.MipLODBias); return r; } }
  return viejo(d, s, o);
}
static DWORD WINAPI hilo(void *x) {
  (void)x; HMODULE m = NULL; for (int i = 0; i < 1200 && !(m = GetModuleHandleW(L"d3d11.dll")); i++) Sleep(25);
  if (!m) { di("d3d11.dll not loaded"); return 0; } Dev c = (Dev)(void *)GetProcAddress(m, "D3D11CreateDevice"); ID3D11Device *d = NULL; ID3D11DeviceContext *k = NULL; D3D_FEATURE_LEVEL l;
  HRESULT r = c ? c(NULL, D3D_DRIVER_TYPE_HARDWARE, NULL, 0, NULL, 0, D3D11_SDK_VERSION, &d, &l, &k) : E_FAIL; if (FAILED(r)) { di("no device: 0x%lx", (unsigned long)r); return 0; }
  void **v = (void **)d->lpVtbl; void **p = &v[offsetof(ID3D11DeviceVtbl, CreateSamplerState) / sizeof(void *)]; DWORD o;
  if (VirtualProtect(p, sizeof *p, PAGE_READWRITE, &o)) { viejo = (Crea)*p; InterlockedExchangePointer(p, (void *)nuevo); VirtualProtect(p, sizeof *p, o, &o); di("ready: anisotropy x%d, LOD bias %.2f", aniso, sesgo); }
  ID3D11DeviceContext_Release(k); /* the device is kept: its table must stay loaded */ return 0;
}
BOOL WINAPI DllMain(HINSTANCE h, DWORD r, LPVOID x) {
  (void)x; if (r != DLL_PROCESS_ATTACH) return TRUE; DisableThreadLibraryCalls(h); InitializeCriticalSection(&cs); GetModuleFileNameW(h, base, MAX_PATH); wchar_t *e = wcsrchr(base, L'.'); if (e) *e = 0;
  wchar_t i[MAX_PATH], t[32]; swprintf(i, MAX_PATH, L"%ls.ini", base); if (!GetPrivateProfileIntW(L"Textures", L"Enabled", 1, i)) return TRUE; aniso = GetPrivateProfileIntW(L"Textures", L"Anisotropy", 16, i); if (aniso < 1) aniso = 1; if (aniso > 16) aniso = 16;
  GetPrivateProfileStringW(L"Textures", L"LodBias", L"-0.5", t, 32, i); sesgo = (float)_wtof(t); if (!(sesgo >= -2 && sesgo <= 0)) sesgo = -0.5f;
  wchar_t g[MAX_PATH]; swprintf(g, MAX_PATH, L"%ls.log", base); DeleteFileW(g); CloseHandle(CreateThread(NULL, 0, hilo, NULL, 0, NULL)); return TRUE;
}
