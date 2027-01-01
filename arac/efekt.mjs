// Ses efektleri: hepsi burada hesapla üretilir, hazır kayıt yok. Filmin anlarına (d.sesler) düşer, konuşmanın altında kalır.
import {R, guc} from './ortak.mjs';

const PI2 = Math.PI * 2, N = (s) => Math.round(s * R);
const gurultu = (t) => { let x = (t * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 2147483648 - 1; }; };
/** Merkezi kayan bant süzgeci: esinti, sürtünme, patlama hep bundan çıkar. */
const ruzgar = (sure, f0, f1, q, zarf, no = 1) => { const o = new Float32Array(N(sure)), g = gurultu(no); let a = 0, b = 0; for (let i = 0; i < o.length; i++) { const u = i / o.length, f = 2 * Math.sin(Math.PI * Math.min(.24, f0 * (f1 / f0) ** u / R)); a += f * b; const h = g() - a - q * b; b += f * h; o[i] = b * zarf(u); } return o; };
const tini = (sure, f, soner, {f1 = f, ust = []} = {}) => { const o = new Float32Array(N(sure)); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / R, u = i / o.length; p += PI2 * (f * (f1 / f) ** u) / R; let v = Math.sin(p); for (const [k, g, s] of ust) v += g * Math.sin(p * k) * Math.exp(-t * s); o[i] = v * Math.exp(-t * soner) * Math.min(1, t / .002) * Math.min(1, (o.length - i) / 200); } return o; };
const topla = (...L) => { const o = new Float32Array(Math.max(...L.map(([x, , b = 0]) => x.length + N(b)))); for (const [x, g, b = 0] of L) { const k = N(b); for (let i = 0; i < x.length; i++) o[i + k] += x[i] * g; } return o; };
const canta = (u) => Math.sin(Math.PI * Math.min(1, u)) ** 2, son = (k) => (u) => Math.exp(-u * k) * Math.min(1, u * 60);
const tik = (f = 2400) => topla([tini(.05, f, 110), .5], [ruzgar(.02, 3000, 2200, .7, son(6), 7), .5]);

/** [ses, güç (konuşmaya göre), sesin vuruş anından önce başlama süresi] */
const SES = {
  gecis: () => [ruzgar(.55, 350, 1500, .8, canta, 3), .26, .26],
  savrul: () => [topla([ruzgar(.75, 220, 2600, .6, (u) => canta(u ** .8), 5), 1], [ruzgar(.75, 120, 400, .9, canta, 6), .6]), .36, .36],
  belir: () => [topla([tini(.14, 420, 26, {f1: 720}), .8], [tik(1800), .4]), .28, 0],
  mesaj: () => [topla([tini(.16, 620, 24, {f1: 940}), .8], [tini(.16, 940, 26), .4, .05]), .30, 0],
  tik: () => [tik(), .26, 0],
  tus: () => [topla([tik(1500), 1], [tini(.07, 190, 50), .9], [tik(2300), .5, .085]), .42, 0],
  gonder: () => [topla([tik(1900), .6], [ruzgar(.35, 600, 3200, .6, canta, 9), .9, .01]), .32, 0],
  vurus: () => [topla([tini(.45, 120, 9, {f1: 42}), 1.1], [ruzgar(.10, 900, 250, .8, son(7), 11), .7]), .60, 0],
  cekic: () => [topla([tini(.25, 2100, 24, {ust: [[2.7, .5, 30], [4.1, .25, 45]]}), .35], [tini(.2, 170, 22, {f1: 80}), .9], [ruzgar(.05, 2600, 900, .8, son(7), 13), .6]), .46, 0],
  kup: () => [topla([tini(.16, 260, 28, {f1: 150}), 1], [ruzgar(.05, 1400, 700, .8, son(7), 15), .5]), .36, 0],
  kilit: () => [topla([tik(1300), .9], [tini(.3, 1250, 20, {ust: [[2.3, .4, 30]]}), .22], [tini(.1, 150, 34), .8]), .40, 0],
  kirik: () => [topla([ruzgar(.5, 3800, 900, .5, son(6), 17), .9], [ruzgar(.25, 5200, 2600, .4, son(5), 19), .5, .07], [tini(.35, 110, 11, {f1: 45}), .9]), .50, 0],
  onay: () => [topla([tini(.5, 660, 8, {ust: [[2, .25, 14]]}), .6], [tini(.6, 990, 7, {ust: [[2, .25, 14]]}), .7, .09]), .24, 0],
  ret: () => [topla([tini(.2, 196, 12, {ust: [[2, .5, 14], [3, .3, 18]]}), .7], [tini(.34, 147, 9, {ust: [[2, .5, 12], [3, .3, 16]]}), .9, .12]), .32, 0],
  isilti: () => [topla(...[1046, 1318, 1568, 2093].map((f, i) => [tini(.9, f, 6), .34 - i * .05, i * .045])), .17, 0],
  yuksel: () => [topla([tini(.55, 180, 3.5, {f1: 420}), .6], [ruzgar(.55, 300, 1400, .8, canta, 21), .5]), .26, .05],
  say: () => [topla(...Array.from({length: 11}, (_, i) => [tik(2000 + i * 70), .5 + i * .05, .8 * (1 - (1 - i / 10) ** .5)])), .20, 0],
  sonus: () => [topla([tini(.5, 420, 6, {f1: 130}), .8], [ruzgar(.4, 900, 250, .9, son(5), 23), .4]), .32, 0],
  igne: () => [topla([tini(.12, 520, 30, {f1: 340}), .9], [tik(1700), .6]), .34, -.34],
  firlat: () => [topla([ruzgar(2.1, 160, 900, .9, (u) => Math.min(1, u * 5) * (1 - u) ** 1.2, 25), 1.2], [ruzgar(2.1, 70, 260, .9, (u) => Math.min(1, u * 6) * (1 - u), 27), 1]), .55, .45],
  yayil: () => [topla([ruzgar(.9, 200, 3000, .7, (u) => u ** 2 * (1 - u) * 5, 29), .8], [tini(.9, 90, 5, {f1: 45}), 1, .55], ...[523, 784, 1046, 1568].map((f, i) => [tini(1.4, f, 3.5), .16, .58 + i * .05])), .55, .58],
};
const bellek = {};
const hazir = (tur) => (bellek[tur] ??= (() => { const [x, g, o] = SES[tur](); let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); return {x: x.map((v) => v / m), g, o}; })());

/** Konuşma + efektler. Efektin gücü konuşmanın kendi gücünden ölçülür: fısıldayana da bağırana da uyar. */
export function karistir(ses, L, oran = 1) {
  const G = [...guc(ses)].filter((v) => v > -50).sort((a, b) => a - b), ort = 10 ** ((G[Math.floor(G.length * .7)] ?? -22) / 20), o = new Float32Array(ses); let n = 0;
  for (const {t, tur, g} of L) { if (!SES[tur]) continue; const h = hazir(tur), b = N(t - h.o), k = ort * 1.5 * h.g * g * oran * (.88 + .12 * Math.sin(t * 37)); for (let i = Math.max(0, -b); i < h.x.length && b + i < o.length; i++) o[b + i] += h.x[i] * k; n++; }
  let tepe = 0; for (const v of o) tepe = Math.max(tepe, Math.abs(v)); if (tepe > .98) for (let i = 0; i < o.length; i++) o[i] *= .98 / tepe; return {x: o, n};
}
export const TURLER = Object.keys(SES);
