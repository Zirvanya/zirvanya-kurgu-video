// Akış: tanıtım sayfası, sentetik ses, uzun kaydı bölümlere ayırma ve bitince birleştirme.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawn} from 'node:child_process';
import {KOK, R, calistir, dur, ff, film, oku, sesOku, sesYaz, varMi, yaz} from './ortak.mjs';
import {satirla} from './ses.mjs';

const SES = {ahmet: ['tr-TR-AhmetNeural', 'Ahmet, erkek'], emel: ['tr-TR-EmelNeural', 'Emel, kadın']};
export const ac = (f) => { const [k, a] = process.platform === 'win32' ? ['explorer.exe', [f]] : process.platform === 'darwin' ? ['open', [f]] : ['xdg-open', [f]]; spawn(k, a, {detached: true, stdio: 'ignore'}).on('error', () => {}).unref(); };
/** Örnek film ve çeşitler tarayıcıda açılır. */
export function tanit() { const f = path.join(KOK, 'ornek', 'cesitler.html'); ac(f); console.log('Tarayıcıda açıldı: ornek/cesitler.html\nAçılmadıysa kullanıcı bu dosyaya çift tıklasın.'); }
async function soyle(L) {
  const f = path.join(os.tmpdir(), `zirvanya-kurgu-video-ses-${process.pid}.json`), M = L.map((x) => ({...x, cikti: x.cikti.replace(/\.wav$/, '.gecici.mp3')})); if (!varMi('uv', ['--version'])) dur('Seslendirme için uv gerekli. "node studyo.mjs kontrol" nasıl kurulacağını söyler.'); yaz(f, M); console.log('Seslendiriliyor (internet gerekir).');
  try { await calistir('uv', ['run', '--quiet', '--no-project', '--script', path.join(KOK, 'arac/seslendir.py'), f]); L.forEach((x, i) => ff(['-i', M[i].cikti, '-ar', '48000', '-ac', '1', x.cikti])); } catch (e) { dur('Ses üretilemedi. İnternetini kontrol et, birkaç dakika sonra yeniden dene.\n' + String(e.message).trim().split('\n').slice(-2).join('\n')); } finally { fs.rmSync(f, {force: true}); for (const x of M) fs.rmSync(x.cikti, {force: true}); }
}
const sesAdi = (s) => { const k = String(s).toLowerCase(); if (SES[k]) return SES[k][0]; if (/^[a-z]{2,3}-[A-Za-z-]+Neural$/.test(s)) return s; dur(`"${s}" diye bir ses yok. Sesler: ${Object.keys(SES).join(', ')}. Başka dil için sesin tam adını yaz: en-US-AndrewNeural`); };
/** Hazır sesleri dinletir. */
export async function sesler() {
  const M = 'Merhaba, ben bu videonun sesi olabilirim. Bin dokuz yüz on iki yılında, dünyanın en büyük gemisi yola çıktı. Gazeteler ona batmaz diyordu.', D = path.join(KOK, 'ses', 'ornek'); fs.mkdirSync(D, {recursive: true});
  const L = Object.entries(SES).map(([k, [s]]) => ({metin: M, ses: s, cikti: path.join(D, k + '.wav')})); if (L.some((x) => !fs.existsSync(x.cikti))) await soyle(L);
  yaz(path.join(D, 'dinle.html'), `<!doctype html><meta charset="utf-8"><title>Sesler</title><style>body{background:#14181b;color:#f3eee1;font:20px system-ui;max-width:640px;margin:60px auto}div{display:flex;align-items:center;gap:20px;margin:16px 0}b{width:150px}audio{flex:1}</style><h1>Hangi ses?</h1>${Object.entries(SES).map(([k, v]) => `<div><b>${v[1]}</b><audio controls src="${k}.wav"></audio></div>`).join('')}`); ac(path.join(D, 'dinle.html')); console.log(`Tarayıcıda açıldı: ses/ornek/dinle.html\nSesler: ${Object.keys(SES).join(', ')}`);
}
/** videolar/<ad>/metin.txt dosyasını okutur: ses/<ad>.wav */
export async function seslendir(ad, ses = 'ahmet') {
  const F = film(ad), m = path.join(F, 'metin.txt'); if (!fs.existsSync(m)) dur(`Okunacak yazıyı şuraya koy: videolar/${ad}/metin.txt`); const q = sesAdi(ses), s = fs.readFileSync(m, 'utf8').replace(/^#.*$/gm, '').trim(); if (!s) dur('metin.txt boş.');
  const c = path.join(KOK, 'ses', ad + '.wav'); await soyle([{metin: s, ses: q, cikti: c}]); console.log(`Ses hazır: ses/${ad}.wav\nSırada: node studyo.mjs basla ${ad} ses/${ad}.wav`);
}

const UZUN = 80, PARCA = 60;
/** Uzun konuşma yaklaşık birer dakikalık bölümlere ayrılır: her bölüm kendi başına küçük bir filmdir. */
export function bolumle(ad) {
  const F = film(ad), z = oku(path.join(F, 'zaman.json')), B = path.join(F, 'bolumler.json'); if (z.sure <= UZUN) { fs.rmSync(B, {force: true}); return []; }
  const n = Math.round(z.sure / PARCA), K = z.kelimeler, kes = [0]; for (let i = 1; i < n; i++) { const h = z.sure * i / n; let en = null, p = -1e9; for (let j = 0; j < K.length - 1; j++) { const t = (K[j].b + K[j + 1].s) / 2; if (Math.abs(t - h) > 14) continue; const q = (/[.?!…]$/.test(K[j].k) ? 6 : 0) + Math.min(1, K[j + 1].s - K[j].b) * 4 - Math.abs(t - h) * .4; if (q > p) { p = q; en = t; } } if (en && en > kes.at(-1) + 15) kes.push(Math.round(en * 30) / 30); } kes.push(z.sure);
  const x = sesOku(path.join(F, 'konusma.wav')), L = []; for (let i = 0; i < kes.length - 1; i++) { const [a, b] = [kes[i], kes[i + 1]], no = `${ad}-${i + 1}`, G = film(no), W = K.filter((w) => w.s >= a - .01 && w.s < b - .01).map((w) => ({s: +(w.s - a).toFixed(3), b: +(Math.min(w.b, b) - a).toFixed(3), k: w.k})); fs.mkdirSync(G, {recursive: true}); sesYaz(path.join(G, 'konusma.wav'), x.slice(Math.round(a * R), Math.round(b * R))); yaz(path.join(G, 'zaman.json'), {sure: +(b - a).toFixed(3), kelimeler: W}); yaz(path.join(G, 'zaman.txt'), [`# ${i + 1}. bölüm, ${(b - a).toFixed(1)} sn. Sahnedeki bütün saniyeler buna göre.`, '', ...satirla(W)].join('\n') + '\n'); L.push({ad: no, bas: a, son: b}); }
  yaz(B, L); console.log(`Uzun kayıt: ${L.length} bölüme ayrıldı (${L[0].ad} ... ${L.at(-1).ad}). Plan tek: videolar/${ad}/plan.md. Her bölümün sahnesi ayrı yazılır, sonunda: node studyo.mjs birlestir ${ad}`); return L;
}
export function birlestir(ad) {
  const F = film(ad), B = path.join(F, 'bolumler.json'); if (!fs.existsSync(B)) dur('Bu film bölümlere ayrılmamış, film.mp4 zaten tek parça.'); const L = oku(B), yok = L.filter((x) => !fs.existsSync(path.join(film(x.ad), 'film.mp4'))); if (yok.length) dur(`Önce şu bölümleri çek: ${yok.map((x) => x.ad).join(', ')}`);
  const K = path.join(F, 'sesler.wav'), P = L.map((x) => sesOku(path.join(film(x.ad), 'malzeme/ses.wav'))), T = new Float32Array(P.reduce((a, p) => a + p.length, 0)); let n = 0; for (const p of P) { T.set(p, n); n += p.length; } sesYaz(K, T); // efektli ses bölümlerden gelir
  const l = path.join(F, 'sira.txt'), c = path.join(F, 'film.mp4'); yaz(l, L.map((x) => `file '../${x.ad}/film.mp4'`).join('\n') + '\n'); ff(['-f', 'concat', '-safe', '0', '-i', l, '-i', K, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', c]); fs.rmSync(l); fs.rmSync(K); const k = L.map((x) => path.join(film(x.ad), 'malzeme/KAYNAK.md')).filter((f) => fs.existsSync(f)).flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').filter((s) => s.startsWith('- '))); fs.mkdirSync(path.join(F, 'malzeme'), {recursive: true}); yaz(path.join(F, 'malzeme/KAYNAK.md'), '# Kullanılan malzeme\n\n' + [...new Set(k)].join('\n') + '\n'); console.log(`Bitti: videolar/${ad}/film.mp4  (${L.length} bölüm, ${oku(path.join(F, 'zaman.json')).sure.toFixed(0)} sn)`);
}
