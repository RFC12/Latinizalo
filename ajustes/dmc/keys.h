/* Is a name inside an Unreal Engine 3 package? Reads plain and LZO1X-compressed packages. Own LZO1X reader, bounds checked. MIT License. */
static int lzo1x(const unsigned char *s, unsigned n, unsigned char *d, unsigned max) {
  const unsigned char *e = s + n; unsigned o = 0, st = 0, len, dist, c, lit;
#define NEED(k) if ((unsigned)(e - s) < (unsigned)(k)) return -1
#define LONG(base) { len = 0; for (;;) { NEED(1); if (*s) break; len += 255; s++; if (len > max) return -1; } len += (base) + *s++; }
  NEED(1); if (*s > 17) { lit = *s++ - 17; NEED(lit); if (o + lit > max) return -1; memcpy(d + o, s, lit); o += lit; s += lit; st = lit < 4 ? lit : 4; }
  for (;;) { NEED(1); c = *s++;
    if (c < 16) {
      if (!st) { if (c) len = c + 3; else LONG(18) NEED(len); if (o + len > max) return -1; memcpy(d + o, s, len); o += len; s += len; st = 4; continue; }
      NEED(1); if (st == 4) { len = 3; dist = (c >> 2) + (*s++ << 2) + 2049; } else { len = 2; dist = (c >> 2) + (*s++ << 2) + 1; } lit = c & 3;
    } else if (c >= 64) { NEED(1); len = (c >> 5) + 1; dist = ((c >> 2) & 7) + (*s++ << 3) + 1; lit = c & 3;
    } else if (c >= 32) { len = c & 31; if (len) len += 2; else LONG(33) NEED(2); dist = ((s[0] | s[1] << 8) >> 2) + 1; lit = s[0] & 3; s += 2;
    } else { unsigned hi = (c & 8) << 11; len = c & 7; if (len) len += 2; else LONG(9) NEED(2); dist = hi + ((s[0] | s[1] << 8) >> 2); lit = s[0] & 3; s += 2; if (!dist) return (int)o; dist += 16384; }
    if (dist > o || o + len > max) return -1; while (len--) { d[o] = d[o - dist]; o++; }
    NEED(lit); if (o + lit > max) return -1; memcpy(d + o, s, lit); o += lit; s += lit; st = lit; }
#undef NEED
#undef LONG
}
static int in_mem(const unsigned char *b, unsigned n, const char *w) { unsigned k = (unsigned)strlen(w) + 1, i; for (i = 0; i + k <= n; i++) if (b[i] == (unsigned char)*w && !memcmp(b + i, w, k)) return 1; return 0; }
/* 1 yes, 0 no, -1 there's no such package or it can't be read */
static int pkg_mem(const unsigned char *b, unsigned n, const char *w) {
  unsigned i, j, u, bs, us, nb, p, blocks = 0, tot = 0; unsigned char *d; int r = 0;
#define U(x) (b[x] | b[(x) + 1] << 8 | b[(x) + 2] << 16 | (unsigned)b[(x) + 3] << 24)
  if (n < 64 || U(0) != 0x9E2A83C1) return -1; if (in_mem(b, n, w)) return 1;
  if (!(d = malloc(1 << 20))) return -1; /* room to keep the end of one block next to the start of the next one */
  for (i = 4; i + 16 < n; i++) { if (U(i) != 0x9E2A83C1) continue; bs = U(i + 4); us = U(i + 12); if (bs < 1024 || bs > 1 << 19 || !us || us > 1 << 26) continue; nb = (us + bs - 1) / bs; p = i + 16 + 8 * nb; if (p > n) continue;
    for (j = 0; j < nb; j++) { unsigned c = U(i + 16 + 8 * j); int g; u = U(i + 20 + 8 * j); if (c > n - p || u > bs) { r = -1; goto end; } g = lzo1x(b + p, c, d + tot, bs); if (g != (int)u) { r = -1; goto end; } blocks++;
      if (in_mem(d, tot + u, w)) { r = 1; goto end; } { unsigned t = tot + u, q = t < 64 ? t : 64; memmove(d, d + t - q, q); tot = q; } p += c; }
    i = p - 1; }
  if (!blocks) r = -1;
end: free(d); return r;
#undef U
}
static int pkg_has(const wchar_t *path, const char *w) { FILE *f = _wfopen(path, L"rb"); unsigned char *b; long n; int r = -1; if (!f) return -1; fseek(f, 0, SEEK_END); n = ftell(f); rewind(f);
  if (n > 0 && n < 1 << 26 && (b = malloc(n))) { if ((long)fread(b, 1, n, f) == n) r = pkg_mem(b, n, w); free(b); } fclose(f); return r; }
