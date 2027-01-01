// Kullanıcının kendi videosu (ekran kaydı, telefon çekimi): sahnede oynayacak kısmını karelere ayırır.
import fs from 'node:fs'; import path from 'node:path';
import {FFMPEG, calistir, dur, film, oku, yaz} from './ortak.mjs'; import {sahneler} from './goster.mjs';
const FPS = 12, EN_COK = 10;
export async function videolar(ad) {
  const F = film(ad); if (!/\bvideo\s*:/.test(fs.readFileSync(path.join(F, 'sahne.js'), 'utf8'))) return; const D = path.join(F, 'malzeme/video.json'), V = fs.existsSync(D) ? oku(D) : {};
  for (const s of await sahneler(ad)) for (const p of [s.parca ?? []].flat()) { if (!p.video) continue; const bas = p.basla ?? 0, k = `${p.video}|${bas}`, f = path.resolve(F, p.video); if (!f.startsWith(path.resolve(F) + path.sep) || !fs.existsSync(f)) dur(`video "${p.video}" yok. Dosyayı videolar/${ad}/ içine koy, adını yaz.`); const z = fs.statSync(f).mtimeMs; if (V[k]?.z === z) continue;
    const yol = `video/${p.video.replace(/[^\w-]/g, '_')}-${String(bas).replace('.', '_')}`, dz = path.join(F, 'malzeme', yol); fs.rmSync(dz, {recursive: true, force: true}); fs.mkdirSync(dz, {recursive: true}); await calistir(FFMPEG, ['-v', 'error', '-y', '-ss', String(bas), '-i', f, '-t', String(EN_COK), '-an', '-vf', `fps=${FPS},scale='min(1100,iw)':-2`, '-q:v', '3', path.join(dz, '%03d.jpg')]); const n = fs.readdirSync(dz).length; if (!n) dur(`video "${p.video}" ${bas}. saniyeden sonra boş.`); V[k] = {yol, n, fps: FPS, z}; yaz(D, V); }
}
