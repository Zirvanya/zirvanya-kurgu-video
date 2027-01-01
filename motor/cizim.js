// Çizim takımı: renk düzenleri, yazı ölçme, simge, insan silueti. Hepsi levhaların yüzüne basılan resimleri üretir.
import * as THREE from 'three';

export const PX = 180; // bir birim kaç piksel çizilir
export const YAZI = 'bk-yazi', KODY = 'bk-kod';
const ORT = {krem: '#f3eee1', murek: '#12181c', iyi: '#8be06a', kotu: '#ff4a46', akis: '#ffb648'};
/** fon: arkadaki duvarın aydınlık ve koyu yeri, panel: pencere zemini, vurgu: filmin ışığı */
export const PALET = {
  amber: {fon: ['#1d2a30', '#0b1114'], panel: '#131c21', panel2: '#223038', cizgi: '#41535c', soluk: '#93a3a9', vurgu: '#ffb43c'},
  turkuaz: {fon: ['#123037', '#071316'], panel: '#0e2227', panel2: '#1a373e', cizgi: '#37606a', soluk: '#8fb0b5', vurgu: '#46e3cc'},
  mavi: {fon: ['#1a2642', '#090e1b'], panel: '#111a30', panel2: '#1f2c4b', cizgi: '#3c4f7c', soluk: '#93a2c6', vurgu: '#6aa8ff'},
  mor: {fon: ['#271f42', '#0e0b1a'], panel: '#1a1530', panel2: '#2c244b', cizgi: '#54477f', soluk: '#a79dc8', vurgu: '#b594ff'},
  mercan: {fon: ['#33212a', '#130c10'], panel: '#21161c', panel2: '#37252d', cizgi: '#664750', soluk: '#bfa1a6', vurgu: '#ff8462'},
  yesil: {fon: ['#1b2c22', '#0a120d'], panel: '#111d16', panel2: '#1f3226', cizgi: '#3f5f49', soluk: '#97b09d', vurgu: '#a6ee5e'},
  pembe: {fon: ['#352038', '#130b15'], panel: '#221526', panel2: '#38243d', cizgi: '#674670', soluk: '#c0a2c4', vurgu: '#ff94dc'},
  buz: {fon: ['#17303f', '#081119'], panel: '#10212c', panel2: '#1c3646', cizgi: '#3c6078', soluk: '#94b2c4', vurgu: '#7cdcff'},
  indigo: {fon: ['#1f2247', '#0b0c1c'], panel: '#151734', panel2: '#252850', cizgi: '#474c88', soluk: '#9ca0cb', vurgu: '#939bff'},
  limon: {fon: ['#2a2d1c', '#10110a'], panel: '#1c1e13', panel2: '#303321', cizgi: '#5c6042', soluk: '#adb096', vurgu: '#e9e35c'},
};
for (const p of Object.values(PALET)) for (const k in ORT) p[k] ??= ORT[k];
export const renk = (s) => new THREE.Color(s);
/** Sahne tonu: aynı paletin komşu renkleri. Işık az, arka plan biraz daha çok kayar. Kırmızıya yaklaşmaz, o renk kötü haberindir. */
/** Açık dünya. Yazı ve nesne koyu, duvar krem, ışık aynı rengin derin hali. */
export const ACIK = {krem: ['#dfd6c5', '#d2c5ae'], beyaz: ['#d9d8d2', '#c3c3bd'], nane: ['#c6dbcf', '#a6c4b6'], gok: ['#c5d5e2', '#a4bbcf'], lila: ['#d5cde3', '#b9aed0'], seftali: ['#e2cbba', '#d1b198']};
export function aydinlat(R, ad) {
  const f = ACIK[ad], h = renk(R.vurgu).getHSL({}, THREE.SRGBColorSpace), c = (l, s) => '#' + renk('#fff').setHSL(h.h, Math.min(1, h.s * s), l, THREE.SRGBColorSpace).getHexString(), b = renk(f[0]);
  return {...R, acik: 1, fon: f, panel: karistir(f[0], '#ffffff', .80), panel2: karistir(f[0], '#ffffff', .42), cizgi: karistir(f[1], '#3a3226', .28), soluk: karistir(f[1], '#1c2326', .62), krem: karistir('#1b2226', R.vurgu, .05), murek: '#fbf7ee', vurgu: h.h > .64 && h.h < .85 ? c(.56, .62) : c(h.h > .12 && h.h < .5 ? .34 : .48, .80), iyi: '#2c9a45', kotu: '#df322d', akis: '#e07b12', uyku: '#' + b.lerp(renk(f[1]), .55).getHexString()};
}
/** Filmin renk yürüyüşü: ana palet, yanına iki yoldaş, arada açık sahneler. Aynı hava üst üste gelmez. */
const YOLDAS = {amber: ['turkuaz', 'indigo'], turkuaz: ['mor', 'amber'], mavi: ['turkuaz', 'amber'], mor: ['amber', 'mavi'], mercan: ['indigo', 'amber'], yesil: ['turkuaz', 'amber'], pembe: ['indigo', 'amber'], buz: ['mor', 'amber'], indigo: ['pembe', 'turkuaz'], limon: ['turkuaz', 'indigo']}, DUVAR = {amber: 'krem', turkuaz: 'nane', mavi: 'gok', mor: 'lila', mercan: 'seftali', yesil: 'nane', pembe: 'lila', buz: 'gok', indigo: 'gok', limon: 'krem'};
const YURUYUS = [[0, 0], [0, 0], [0, 'krem'], [1, 0], [2, 1], [0, 0], [0, 1], [2, 0], [0, 'beyaz'], [1, 0]];
/** palet: filmin paleti, no: sahne sırası, o: {palet, acik} sahnede elle seçilen, koyu: bu sahne karanlık ister */
export function sahneRengi(palet, no, {palet: p, acik} = {}, koyu = false) {
  const [y, a] = YURUYUS[no % YURUYUS.length], ad = p ?? (y ? YOLDAS[palet][y - 1] : palet), R = p || y ? PALET[ad] : ton(PALET[palet], no); if (!R) throw new Error(`palet "${ad}" yok. Olanlar: ${Object.keys(PALET).join(', ')}`);
  if (typeof acik === 'string' && !ACIK[acik]) throw new Error(`acik "${acik}" yok. Olanlar: ${Object.keys(ACIK).join(', ')}`);
  const d = acik === true ? 1 : acik ?? (koyu ? 0 : a); return d ? aydinlat(R, d === 1 ? DUVAR[ad] : d) : R;
}
/** Işık eklemek krem üstünde görünmez: açık sahnede ışıma boya gibi örter, uyuyan nesne siyaha değil duvara karışır. */
export function acikYap(kok, R, uy) { kok.traverse((m) => { const a = m.material; if (!a?.isShaderMaterial || a.acildi) return; a.acildi = 1; if (a.uniforms.uy) { if (uy) a.uniforms.uy.value = uy; else a.uniforms.uy.value.set(R.uyku); } if (a.uniforms.sfk) a.uniforms.sfk.value = .32; if (a.golge) a.uniforms.g.value *= .5; const f = a.fragmentShader, i = f.lastIndexOf('}'); a.fragmentShader = f.slice(0, i) + ' gl_FragColor.a = max(gl_FragColor.a, min(1., max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)))); }'; a.needsUpdate = true; }); }
const TON = [0, 12, -11, 18, -5, -16, 8], don = (s, a) => { const c = renk(s), h = c.getHSL({}, THREE.SRGBColorSpace); return '#' + c.setHSL((h.h + a / 360 + 1) % 1, h.s, h.l, THREE.SRGBColorSpace).getHexString(); };
export function ton(R, no) {
  const h = renk(R.vurgu).getHSL({}, THREE.SRGBColorSpace).h * 360, uz = (x) => Math.abs(((x - 358 + 540) % 360) - 180); let a = TON[no % TON.length]; if (uz(h + a * 1.5) < Math.min(32, uz(h))) a = -a; if (!a) return R;
  return {...R, fon: R.fon.map((f) => don(f, a * 1.4)), ...Object.fromEntries(['panel', 'panel2', 'cizgi', 'soluk'].map((k) => [k, don(R[k], a * 1.2)])), vurgu: don(R.vurgu, a)};
}

const olcer = document.createElement('canvas').getContext('2d');
export const F = (px, ag = 800, a = YAZI) => `${ag} ${px}px "${a}", sans-serif`;
export const olc = (s, px, ag = 800, a = YAZI) => { olcer.font = F(px, ag, a); return olcer.measureText(s).width; };
/** Metni ene sığacak satırlara böler. */
export function bol(s, en, px, ag, a) { const O = []; for (const p of String(s).split('\n')) { let c = ''; for (const k of p.split(/\s+/)) { const y = c ? c + ' ' + k : k; if (c && olc(y, px, ag, a) > en) { O.push(c); c = k; } else c = y; } O.push(c); } return O; }
/** Ene ve satır sayısına sığan en büyük yazı boyu. */
export function sigdir(s, en, enCok, satir = 1, ag, a) { let px = enCok; while (px > 14) { const L = bol(s, en, px, ag, a); if (L.length <= satir && L.every((x) => olc(x, px, ag, a) <= en)) return {px, L}; px *= .94; } return {px, L: bol(s, en, px, ag, a)}; }

export function doku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); const x = c.getContext('2d'); ciz(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.x = x; return t;
}
export const kutu = (x, a, b, w, h, r, dolu, cizgi, kal = 3) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (dolu) { x.fillStyle = dolu; x.fill(); } if (cizgi) { x.strokeStyle = cizgi; x.lineWidth = kal; x.stroke(); } };
export const yaz = (x, s, a, b, px, r, {ag = 800, hiza = 'left', aile = YAZI} = {}) => { x.font = F(px, ag, aile); x.fillStyle = r; x.textAlign = hiza; x.textBaseline = 'alphabetic'; x.fillText(s, a, b); };
/** Pencerenin üst çubuğu. */
export const cubuk = (x, w, u, R, baslik) => { x.fillStyle = R.panel2; x.fillRect(0, 0, w, u); ['#ff6b5e', '#ffc04d', '#79cf62'].forEach((c, i) => { x.fillStyle = c; x.globalAlpha = .85; x.beginPath(); x.arc(u * (.55 + i * .42), u / 2, u * .12, 0, 7); x.fill(); }); x.globalAlpha = 1; if (baslik) yaz(x, baslik, w / 2, u * .66, u * .42, R.soluk, {ag: 600, hiza: 'center'}); };

const RESIM = new Map();
/** svg yazısını istenen renkte resme çevirir. */
export async function simgeResmi(svg, r, px = 700) {
  const k = r + px + svg; if (RESIM.has(k)) return RESIM.get(k); const s = svg.replace(/currentColor/g, r).replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${px}" height="${px}"${/<svg[^>]*\sfill=/.test(svg) ? '' : ` fill="${r}"`}`), im = new Image();
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); RESIM.set(k, im); return im;
}

// ---- insan silueti: arkadan gelen ışık saçın ve omzun kenarını yakar, yüz gölgede kalır
const SAC = [
  (x) => { x.moveTo(-31, -8); x.bezierCurveTo(-40, -46, -16, -62, 4, -58); x.bezierCurveTo(30, -60, 40, -36, 32, -6); x.lineTo(27, -20); x.bezierCurveTo(12, -30, -10, -32, -27, -18); },
  (x) => { x.moveTo(-34, 30); x.bezierCurveTo(-46, -20, -36, -60, 0, -60); x.bezierCurveTo(36, -60, 46, -20, 34, 30); x.bezierCurveTo(30, 40, 24, 36, 25, 26); x.lineTo(26, -14); x.bezierCurveTo(8, -20, -8, -34, -14, -34); x.bezierCurveTo(-20, -20, -26, -14, -27, -8); x.lineTo(-25, 26); x.bezierCurveTo(-24, 38, -31, 40, -34, 30); },
  (x) => { for (let i = 0; i <= 11; i++) { const a = Math.PI * (1.08 - i / 11 * 1.16), b = Math.PI * (1.08 - (i + .5) / 11 * 1.16); if (!i) x.moveTo(Math.cos(a) * 34, -18 - Math.sin(a) * 34); else x.quadraticCurveTo(Math.cos(b + .16) * 50, -18 - Math.sin(b + .16) * 47, Math.cos(a) * 36, -18 - Math.sin(a) * 36); } x.lineTo(26, -14); x.lineTo(-26, -14); },
  (x) => { x.moveTo(-33, -4); x.bezierCurveTo(-38, -38, -26, -56, 0, -56); x.bezierCurveTo(26, -56, 38, -38, 33, -4); x.lineTo(28, -22); x.lineTo(-28, -22); x.closePath(); x.moveTo(15, -62); x.arc(0, -62, 15, 0, 7); },
  (x) => { x.moveTo(-46, 52); x.bezierCurveTo(-52, -10, -40, -66, 0, -68); x.bezierCurveTo(40, -66, 52, -10, 46, 52); x.lineTo(24, 40); x.bezierCurveTo(32, 0, 26, -40, 0, -42); x.bezierCurveTo(-26, -40, -32, 0, -24, 40); },
  (x) => { x.moveTo(-32, -12); x.bezierCurveTo(-36, -52, 34, -56, 33, -12); x.lineTo(50, -10); x.quadraticCurveTo(52, -20, 34, -24); x.lineTo(-31, -24); },
];
export function insan(x, cx, cy, s, no, isikR) {
  x.save(); x.translate(cx, cy); x.scale(s, s); const koyu = '#0c1114', govde = () => { x.beginPath(); x.moveTo(-112, 176); x.bezierCurveTo(-110, 92, -78, 70, -34, 58); x.bezierCurveTo(-20, 54, -17, 44, -16, 30); x.lineTo(16, 30); x.bezierCurveTo(17, 44, 20, 54, 34, 58); x.bezierCurveTo(78, 70, 110, 92, 112, 176); x.closePath(); }, bas = () => { x.beginPath(); x.moveTo(-28, -18); x.bezierCurveTo(-30, -56, 30, -56, 28, -18); x.bezierCurveTo(28, 12, 16, 38, 0, 38); x.bezierCurveTo(-16, 38, -28, 12, -28, -18); x.closePath(); }, sac = () => { x.beginPath(); SAC[no % SAC.length](x); x.closePath(); };
  x.shadowColor = isikR; x.lineJoin = 'round'; for (const f of [govde, bas, sac]) { x.shadowBlur = 26 * s; x.strokeStyle = isikR; x.lineWidth = 6; f(); x.stroke(); } x.shadowBlur = 0; for (const f of [govde, bas, sac]) { x.fillStyle = koyu; f(); x.fill(); }
  const g = x.createLinearGradient(0, 40, 0, 180); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); govde(); x.fillStyle = g; x.fill(); // yaka
  x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-26, 60); x.quadraticCurveTo(0, 96, 26, 60); x.stroke();
  x.restore();
}
/** İçinde biri oturan, arkadan ışıklı oda. */
export function oda(x, w, h, no, R) {
  const g = x.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .46, Math.max(w, h) * .72); g.addColorStop(0, R.vurgu); g.addColorStop(.42, karistir(R.vurgu, R.panel, .52)); g.addColorStop(1, karistir(R.vurgu, R.panel, .86)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(8,12,14,.30)'; const u = h / 10, sol = no % 2; for (let i = 0; i < 2; i++) { const y = h * (.20 + i * .19), a = sol ? w * .04 : w * .72; x.fillRect(a, y, w * .24, u * .13); for (let j = 0; j < 5; j++) { const b = u * (.7 + .5 * ((no * 7 + j * 3 + i) % 4) / 4); x.fillRect(a + w * (.015 + j * .043), y - b, w * .034, b); } }
  insan(x, w / 2, h * .50, Math.min(w / 205, h / 250), no, R.krem);
}
export function karistir(a, b, u) { const p = renk(a), q = renk(b); return '#' + p.lerp(q, u).getHexString(); }
