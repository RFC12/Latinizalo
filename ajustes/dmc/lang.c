/*
 * DmC Devil May Cry (PC, Steam): makes the game follow the language chosen in Steam.
 *
 * The current executable only knows "english": any other Steam language ends up in Japanese. This plugin reads the
 * language from Steam's own manifest and uses the text, voices and subtitles the game already ships for it.
 * The base language stays INT because its fonts live there; the text files are redirected when the game opens them.
 * .asi plugin for Ultimate ASI Loader. It only patches memory: no game file is modified or included. MIT License.
 */
#include <windows.h>
#include <stdio.h>
#include <wchar.h>
#include <string.h>
#include <stdlib.h>

static wchar_t dir[MAX_PATH], code[4]; static FILE *lg; static LONG shown;
static void say(const char *f, ...) { va_list a; if (!lg) return; va_start(a, f); vfprintf(lg, f, a); va_end(a); fputc('\n', lg); fflush(lg); }

static const struct { const char *steam; const wchar_t *code; } L[] = {
  { "spanish", L"ESN" }, { "latam", L"ESN" }, { "french", L"FRA" }, { "german", L"DEU" }, { "italian", L"ITA" }, { "japanese", L"JPN" }, { "english", L"INT" } };

/* <library>\steamapps\common\DmC Devil May Cry\Binaries\Win32 -> <library>\steamapps\appmanifest_220440.acf */
static int from_steam(void) {
  wchar_t p[MAX_PATH]; char *b, *q, *e; FILE *f; long n; int i, up, hit = 0;
  GetModuleFileNameW(NULL, p, MAX_PATH); for (up = 0; up < 5; up++) { wchar_t *s = wcsrchr(p, L'\\'); if (!s) return 0; *s = 0; }
  if (wcslen(p) + 32 > MAX_PATH) return 0; wcscat(p, L"\\appmanifest_220440.acf");
  if (!(f = _wfopen(p, L"rb"))) { say("Steam manifest not found: %ls", p); return 0; }
  fseek(f, 0, SEEK_END); n = ftell(f); rewind(f); if (n <= 0 || n > 1 << 20 || !(b = malloc(n + 1))) { fclose(f); return 0; }
  n = (long)fread(b, 1, n, f); b[n] = 0; fclose(f);
  q = strstr(b, "\"UserConfig\""); if (q && (q = strstr(q, "\"language\"")) && (q = strchr(q + 10, '"')) && (e = strchr(q + 1, '"'))) {
    *e = 0; say("Steam language: %s", q + 1); for (i = 0; i < (int)(sizeof L / sizeof *L); i++) if (!_stricmp(q + 1, L[i].steam)) { wcscpy(code, L[i].code); hit = 1; } if (!hit) { wcscpy(code, L"INT"); hit = 1; } }
  free(b); return hit;
}

/* ...\Localization\INT\Name.int -> ...\Localization\ESN\Name.esn, only if that file exists */
static const wchar_t *swap(const wchar_t *in, wchar_t *out) {
  size_t n = in ? wcslen(in) : 0, i; wchar_t *p = NULL; if (n < 22 || n >= MAX_PATH || _wcsicmp(in + n - 4, L".int")) return in;
  wcscpy(out, in); for (i = 0; i + 18 < n; i++) if (!_wcsnicmp(in + i, L"Localization", 12) && (in[i + 12] == L'\\' || in[i + 12] == L'/') && !_wcsnicmp(in + i + 13, L"INT", 3) && (in[i + 16] == L'\\' || in[i + 16] == L'/')) p = out + i + 13;
  if (!p) return in; memcpy(p, code, 6); memcpy(out + n - 3, code, 6); CharLowerBuffW(out + n - 3, 3);
  if (GetFileAttributesW(out) == INVALID_FILE_ATTRIBUTES) return in; if (InterlockedIncrement(&shown) <= 40) say("Text: %ls", out); return out;
}
static HANDLE (WINAPI *oCW)(LPCWSTR, DWORD, DWORD, LPSECURITY_ATTRIBUTES, DWORD, DWORD, HANDLE);
static BOOL (WINAPI *oAX)(LPCWSTR, GET_FILEEX_INFO_LEVELS, LPVOID);
static HANDLE (WINAPI *oFF)(LPCWSTR, LPWIN32_FIND_DATAW);
static HANDLE WINAPI hCW(LPCWSTR p, DWORD a, DWORD s, LPSECURITY_ATTRIBUTES q, DWORD c, DWORD f, HANDLE t) { wchar_t b[MAX_PATH]; return oCW(a & GENERIC_WRITE ? p : swap(p, b), a, s, q, c, f, t); }
static BOOL WINAPI hAX(LPCWSTR p, GET_FILEEX_INFO_LEVELS l, LPVOID d) { wchar_t b[MAX_PATH]; return oAX(swap(p, b), l, d); }
static HANDLE WINAPI hFF(LPCWSTR p, LPWIN32_FIND_DATAW d) { wchar_t b[MAX_PATH]; return oFF(p && wcspbrk(p, L"*?") ? p : swap(p, b), d); }

static int iat(const char *fn, void *neu, void *old) {
  BYTE *base = (BYTE *)GetModuleHandleW(NULL); IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew); int hit = 0;
  DWORD v = nt->OptionalHeader.DataDirectory[1].VirtualAddress; IMAGE_IMPORT_DESCRIPTOR *d = (IMAGE_IMPORT_DESCRIPTOR *)(base + v); if (!v) return 0;
  for (; d->Name; d++) { IMAGE_THUNK_DATA *n, *t = (IMAGE_THUNK_DATA *)(base + d->FirstThunk); if (_stricmp((char *)base + d->Name, "KERNEL32.dll") || !d->OriginalFirstThunk) continue;
    for (n = (IMAGE_THUNK_DATA *)(base + d->OriginalFirstThunk); n->u1.AddressOfData; n++, t++) { DWORD o; if (IMAGE_SNAP_BY_ORDINAL(n->u1.Ordinal) || strcmp((char *)((IMAGE_IMPORT_BY_NAME *)(base + n->u1.AddressOfData))->Name, fn)) continue;
      if (!VirtualProtect(&t->u1.Function, 4, PAGE_READWRITE, &o)) continue; *(DWORD *)old = t->u1.Function; t->u1.Function = (DWORD)neu; VirtualProtect(&t->u1.Function, 4, o, &o); hit = 1; } }
  return hit;
}

typedef struct { wchar_t *s; int num, max; } FStr; typedef FStr *(*GetLang)(FStr *); typedef void (*SetLang)(const wchar_t *); static GetLang oGet; static SetLang oSet;
static FStr *hGet(FStr *out) { oGet(out); if (out->s && out->num == 4) memcpy(out->s, code, 6); return out; }
static void hSet(const wchar_t *l) { (void)l; oSet(wcscmp(code, L"JPN") ? L"INT" : L"JPN"); }
static int is_call(BYTE *p, void *t) { return *p == 0xE8 && p + 5 + *(int *)(p + 1) == (BYTE *)t; }
static void redirect(BYTE *p, void *t) { DWORD o; if (!VirtualProtect(p, 5, PAGE_EXECUTE_READWRITE, &o)) return; *(int *)(p + 1) = (int)((BYTE *)t - (p + 5)); VirtualProtect(p, 5, o, &o); FlushInstructionCache(GetCurrentProcess(), p, 5); }

BOOL WINAPI DllMain(HINSTANCE h, DWORD why, LPVOID r) {
  (void)r;
  if (why == DLL_PROCESS_ATTACH) {
    BYTE *b = (BYTE *)GetModuleHandleW(NULL); IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(b + ((IMAGE_DOS_HEADER *)b)->e_lfanew); wchar_t f[MAX_PATH], v[16], *s;
    DisableThreadLibraryCalls(h); GetModuleFileNameW(h, dir, MAX_PATH); s = wcsrchr(dir, L'.'); if (s) *s = 0; _snwprintf(f, MAX_PATH, L"%ls.log", dir); lg = _wfopen(f, L"w"); say("DmC Steam Language Fix 1.0");
    _snwprintf(f, MAX_PATH, L"%ls.ini", dir); GetPrivateProfileStringW(L"Language", L"Use", L"auto", v, 16, f);
    if (wcslen(v) == 3) { wcscpy(code, _wcsupr(v)); say("Language from the .ini: %ls", code); } else if (!from_steam()) { say("Nothing changed."); return TRUE; }
    if (nt->OptionalHeader.SizeOfImage < 0x1900000) { say("Unknown executable, nothing changed."); return TRUE; }
    oGet = (GetLang)(b + 0xeb9a0); oSet = (SetLang)(b + 0xe8c70);
    if (!is_call(b + 0xa3e712, oGet) || !is_call(b + 0x1889fc, oGet) || !is_call(b + 0xb6a75, oSet)) { say("Unknown game version, nothing changed."); return TRUE; }
    redirect(b + 0xb6a75, hSet); redirect(b + 0xa3e712, hGet); redirect(b + 0x1889fc, hGet); say("Voices and movies: %ls", code);
    if (wcscmp(code, L"INT") && wcscmp(code, L"JPN")) say("Text: %d%d%d", iat("CreateFileW", hCW, &oCW), iat("GetFileAttributesExW", hAX, &oAX), iat("FindFirstFileW", hFF, &oFF));
  }
  return TRUE;
}
