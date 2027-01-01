// "goster": sahnede adı geçen şeyin fotoğrafın neresinde olduğunu bulur, malzeme/yerler.json içine yazar.
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
import {film, oku, yaz} from './ortak.mjs'; import {goz} from './topla.mjs';

/** sahne.js dosyasını çizmeden çalıştırıp sahneleri listeler. */
export async function sahneler(ad) { const S = [], d = new Proxy({}, {get: (_, k) => (...a) => { if (k === 'sahne') S.push({soz: a[0], ...(a[1] ?? {})}); return d; }}), m = await import(pathToFileURL(path.join(film(ad), 'sahne.js')).href + '?' + Date.now()); await m.default?.(d); return S; }

/** Bulunanlar numaralı kutularla, kenarda yüzde cetveliyle: bak/yerler.jpg */
async function resim(ad, L) {
  const {tarayici} = await import('./cek.mjs'), b = await tarayici(), R = ['#ff5a4a', '#4ad1ff', '#ffd24a']; try {
    const p = await b.newPage({viewport: {width: 1500, height: 800}}), kutu = L.map(({dosya, B}) => { const g = fs.readFileSync(dosya); return `<div class=k><div class=f><img src="data:image/${g[0] === 0x89 ? 'png' : 'jpeg'};base64,${g.toString('base64')}">${B.flatMap(([, K], i) => [...K].sort((p, q) => p[0] + p[2] - q[0] - q[2]).map(([x0, y0, x1, y1], n) => `<i style="left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%;border-color:${R[i % 3]}"><b style="background:${R[i % 3]}">${n + 1}</b></i>`)).join('')}${[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => `<u style="left:${v}%;top:0">${v}</u><u style="top:${v}%;left:0">${v}</u>`).join('')}</div><p>${B.map(([s, K], i) => `<span style="color:${R[i % 3]}">${s.replace(/[<>&]/g, '')}: ${K.length || 'bulunamadı'}</span>`).join(' &nbsp; ')}</p></div>`; }).join('');
    await p.setContent(`<style>body{margin:12px;background:#222;font:16px sans-serif;display:flex;flex-wrap:wrap;gap:14px}.k{width:720px}.f{position:relative}.f img{width:100%;display:block}i{position:absolute;border:3px solid;box-sizing:border-box}i b{position:absolute;left:0;top:0;color:#000;padding:0 5px;font-style:normal}u{position:absolute;color:#fff;background:#000a;font-size:12px;text-decoration:none;padding:0 3px}p{margin:4px 0;font-weight:700}</style>${kutu}`); const f = path.join(film(ad), 'bak'); fs.mkdirSync(f, {recursive: true}); await p.screenshot({path: path.join(f, 'yerler.jpg'), fullPage: true, type: 'jpeg', quality: 82}); console.log(`Bulunan yerler: videolar/${ad}/bak/yerler.jpg (kac: numara, yer: [soldan %, üstten %])`);
  } finally { await b.close(); }
}

export async function goster(ad) {
  const F = film(ad), D = path.join(F, 'malzeme/yerler.json'), TD = path.join(F, 'malzeme/toplanan.json'); if (!fs.existsSync(TD) || !/\bgoster\s*:/.test(fs.readFileSync(path.join(F, 'sahne.js'), 'utf8'))) return;
  const Y = fs.existsSync(D) ? oku(D) : {}, T = oku(TD); if (!fs.existsSync(D)) yaz(D, Y); const is = new Map(); for (const s of (await sahneler(ad)).flatMap((q) => [q.parca ?? []].flat())) { const m = /^(.+?)(?:-(\d))?$/.exec(s.resim ?? ''), dosya = T[m?.[1]]?.L[(+m?.[2] || 1) - 1]?.dosya; if (!dosya) continue; for (const ne of [...[s.goster ?? []].flat().map((g) => !g.yer && g.ne)]) if (ne && !Y[`${dosya}|${ne}`]) is.set(dosya, new Set([...(is.get(dosya) ?? []), ne])); }
  if (!is.size) return; console.log('Gösterilecek şeylerin yeri bulunuyor (ilk seferde göz modeli iner, 160 MB).'); const J = [...is].map(([dosya, S]) => ({is: 'bul', dosya: path.join(F, 'malzeme', dosya), sozler: [...S]})), K = path.join(F, 'malzeme/.gecici'); fs.mkdirSync(K, {recursive: true}); const C = await goz(J, K); J.forEach((j, i) => j.sozler.forEach((s, k) => { Y[`${path.relative(path.join(F, 'malzeme'), j.dosya).replaceAll('\\', '/')}|${s}`] = C[i].yerler?.[k] ?? []; })); fs.rmSync(K, {recursive: true, force: true}); yaz(D, Y); await resim(ad, J.map((j, i) => ({dosya: j.dosya, B: j.sozler.map((s, k) => [s, C[i].yerler?.[k] ?? []])})));
}
