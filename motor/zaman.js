// Zaman: yumuşamalar, tohumlu sayı ve anahtar kareli değerler. Her şey yalnız t saniyesinden hesaplanır.
export const sinir = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), kar = (a, b, u) => a + (b - a) * u;
export const YUMUSA = {
  dogru: (u) => u,
  akis: (u) => u * u * (3 - 2 * u) * .5 + u * .5,                    // baştan sona akar, sert başlamaz
  otur: (u) => 1 - (1 - u) ** 4,                                   // hızlı çıkar, yumuşak oturur
  gec: (u) => (u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2),   // yavaş başlar, hızlanır, oturur
  yay: (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2,         // azıcık taşar, geri gelir
  dus2: (u) => u * u,                                              // ağırlığıyla hızlanır, sekmez
  dus: (u) => { const q = u / .72; return u < .72 ? q * q : 1 - .09 * Math.sin(Math.PI * (u - .72) / .28); }, // düşer, seker
};
export const ilerleme = (t, bas, sure, y = 'otur') => YUMUSA[y](sinir((t - bas) / Math.max(1e-4, sure)));
export const rast = (n) => { let x = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

/** Anahtar kareler. Yeni hareket, eskisi bitmeden başlarsa oradan yumuşakça devralır. */
export class Iz {
  constructor(v) { this.ilk = v; this.k = []; }
  ekle(t, v, sure = .7, y = 'otur') { this.k.push({t, v, sure, y}); this.k.sort((a, b) => a.t - b.t); return this; }
  al(t) {
    let s = this.ilk;
    for (const k of this.k) { if (t < k.t) break; const u = ilerleme(t, k.t, k.sure, k.y); s = Array.isArray(s) ? s.map((a, i) => kar(a, k.v[i], u)) : kar(s, k.v, u); }
    return s;
  }
}
