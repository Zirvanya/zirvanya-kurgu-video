// "kelime" sözünün söylendiği saniyeyi bulur. Bütün türler bunu kullanır.
export const sade = (s) => String(s).toLocaleLowerCase('tr').replace(/['’].*$/, '').replace(/[^\p{L}\p{N}]/gu, '').replace(/[âîû]/g, (c) => ({â: 'a', î: 'i', û: 'u'})[c]);
const benzer = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && a.startsWith(b.slice(0, Math.max(4, b.length - 3))) && Math.abs(a.length - b.length) < 5);
export function soz(zaman, k, {sonra = 0, once = 1e9, bos = false} = {}) {
  const A = String(k).split(/\s+/).map(sade).filter(Boolean), Z = zaman.kelimeler; if (A.length) for (const uy of [(a, b) => a === b, benzer]) for (let i = 0; i + A.length <= Z.length; i++) if (Z[i].s >= sonra - .001 && Z[i].s < once && A.every((a, j) => uy(sade(Z[i + j].k), a))) return Z[i].s; if (bos) return null;
  const son = Z.filter((w) => w.s >= sonra && w.s < once); throw new Error(`"${k}" sözü ${once < 1e9 ? `${sonra.toFixed(1)}-${once.toFixed(1)} saniye arasında` : sonra > 0 ? `${sonra.toFixed(1)} saniyeden sonra` : 'konuşmada'} yok. Oradaki sözler: ${son.slice(0, 24).map((w) => w.k).join(' ')}`);
}
