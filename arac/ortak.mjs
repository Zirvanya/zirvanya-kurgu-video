// Bütün araçların ortak işleri: yollar, ffmpeg, ses okuma yazma.
import fs from 'node:fs'; import path from 'node:path'; import {spawn, spawnSync} from 'node:child_process';

export const KOK = path.dirname(import.meta.dirname);
// yerel.json yalnız bu bilgisayara özel ayarlar içindir ve paylaşılmaz: {"python": "...", "ffmpeg": "...", "tarayici": "...", "modelKlasoru": "...", "model": "medium"}
const y = path.join(KOK, 'yerel.json');
export const YEREL = fs.existsSync(y) ? JSON.parse(fs.readFileSync(y, 'utf8')) : {};
export const FFMPEG = YEREL.ffmpeg ?? 'ffmpeg', R = 48000;

export class Hata extends Error {}
export const dur = (m) => { throw new Hata(m); };
export const oku = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const yaz = (f, v) => fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v, null, 1));
export const film = (ad) => {
  if (!/^[a-z0-9-]+$/.test(ad ?? '')) dur('Video adı yalnız küçük harf, rakam ve tire olsun. Örnek: ilk-video');
  return path.join(KOK, 'videolar', ad);
};
export const varMi = (komut, arg = ['-version']) => { const r = spawnSync(komut, arg, {encoding: 'utf8'}); return r.status === 0 ? (r.stdout || r.stderr).split('\n')[0].trim() : null; };
export const ff = (arg) => {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-y', ...arg], {encoding: 'utf8', maxBuffer: 1 << 28});
  if (r.error) dur('ffmpeg bulunamadı. "node studyo.mjs kontrol" nasıl kurulacağını söyler.');
  if (r.status) dur('ffmpeg hata verdi:\n' + r.stderr.split('\n').slice(-6).join('\n'));
  return r.stderr;
};
/** Programı çalıştırır, ekrana yazdığını geri verir. İlerlemesi olduğu gibi görünür. */
export const calistir = (komut, arg) => new Promise((coz, hata) => {
  const p = spawn(komut, arg, {stdio: ['ignore', 'pipe', 'inherit']}), o = []; p.stdout.on('data', (b) => o.push(b));
  p.on('error', () => hata(new Hata(`${komut} çalışmadı. "node studyo.mjs kontrol" ne eksik söyler.`)));
  p.on('close', (k) => (k ? hata(new Hata(`${path.basename(komut)} hata verdi (${k}).`)) : coz(Buffer.concat(o).toString('utf8'))));
});

/** Sesi 48 kHz tek kanal Float32Array olarak okur. */
export const sesOku = (f) => {
  const r = spawnSync(FFMPEG, ['-v', 'error', '-i', f, '-ac', '1', '-ar', `${R}`, '-f', 'f32le', '-'], {maxBuffer: 1 << 30});
  if (r.status) dur(`Ses okunamadı: ${f}`);
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
};
export const sesYaz = (f, x) => {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(f, b);
};
/** 10 ms'lik ses gücü, dB. */
export const guc = (x) => { const n = R / 100, o = new Float32Array(Math.ceil(x.length / n)); for (let i = 0; i < o.length; i++) { let s = 0; for (let k = i * n; k < Math.min(x.length, (i + 1) * n); k++) s += x[k] * x[k]; o[i] = 10 * Math.log10(s / n + 1e-10); } return o; };
export const sade = (s) => s.toLocaleLowerCase('tr').replace(/['’].*$/, '').replace(/[^\p{L}\p{N}]/gu, '').replace(/[âîû]/g, (c) => ({â: 'a', î: 'i', û: 'u'})[c]);
