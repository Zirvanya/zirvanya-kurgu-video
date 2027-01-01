// Motion çeşitleri. Yeni çeşit eklemek için buraya bir satır yaz: dünya, ışık ve parçalar aynı kalır, düzen değişir.
// ton: karisik | koyu | acik. dizilis: gezinti | serit | merdiven | inis | sarmal. fon, giris ve gecis listelerini motor sırayla kullanır.
export const CESIT = {
  gezinti: {ton: 'karisik', dizilis: 'gezinti'},
  veri: {ton: 'acik', dizilis: 'merdiven', fon: ['sutun', 'kat', 'plaka'], giris: ['yuksel', 'birles', 'yuksel', 'uyan'], gecis: ['duz', 'tepe', 'duz', 'alttan']},
  hikaye: {ton: 'karisik', dizilis: 'sarmal', fon: ['kat', 'petek', 'halka'], giris: ['uyan', 'dus', 'birles', 'cevir'], gecis: ['dal', 'savrul', 'tepe', 'dal']},
  sistem: {ton: 'koyu', dizilis: 'serit', fon: ['plaka', 'petek'], giris: ['uyan', 'birles', 'uyan', 'yuksel'], gecis: ['duz', 'duz', 'dal']},
  tanitim: {ton: 'koyu', dizilis: 'inis', fon: ['halka', 'sutun', 'halka'], giris: ['yakin', 'cevir', 'dus', 'yakin'], gecis: ['savrul', 'dal', 'savrul', 'tepe']},
};
/** Sahnelerin dünyadaki yeri. Komşular ya 25 yana ya 16 yukarı aşağı durur, ışık yolu buna göre çizilir. */
export const DIZILIS = {
  gezinti: null,
  serit: (i) => [(Math.floor(i / 6) % 2 ? 5 - i % 6 : i % 6) * 25, -Math.floor(i / 6) * 16],
  merdiven: (i) => [Math.ceil(i / 2) * 25, Math.floor(i / 2) * 16],
  inis: (i) => [Math.ceil(i / 2) * 25, -Math.floor(i / 2) * 16],
  sarmal: (n) => { let x = 0, y = 0, a = 1, b = 0; for (let i = 0, kol = 1, kal = 1, dn = 0; i < n; i++) { x += a; y += b; if (!--kal) { [a, b] = [-b, a]; if (++dn % 2 === 0) kol++; kal = kol; } } return [x * 25, y * 16]; },
};
const TON = ['karisik', 'koyu', 'acik'];
/** cesit: bir ad ya da {temel: 'veri', dizilis: 'inis', ...}: hazır çeşidi değiştirip kendi düzenini kurar. */
export function cesitSec(c = 'gezinti', L) {
  const o = typeof c === 'string' ? {temel: c} : c, {temel = 'gezinti', ...q} = o, bak = (k, v, A) => { if (!A.includes(v)) throw new Error(`film: cesit içinde ${k} "${v}" yok. Olanlar: ${A.join(', ')}`); };
  bak('temel', temel, Object.keys(CESIT)); for (const k in q) bak('ayar', k, ['ton', 'dizilis', 'fon', 'giris', 'gecis']); const r = {...CESIT[temel], ...q}; bak('ton', r.ton, TON); bak('dizilis', r.dizilis, Object.keys(DIZILIS));
  for (const k of ['fon', 'giris', 'gecis']) if (r[k]) { if (!Array.isArray(r[k]) || !r[k].length) throw new Error(`film: cesit.${k} bir liste olur: ['${L[k][0]}', '${L[k][1]}']`); for (const v of r[k]) bak(k, v, L[k]); }
  return r;
}
