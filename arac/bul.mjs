// Malzeme bulma ve indirme. Yalnız serbest lisanslı kaynaklar: her inen dosyanın sahibi ve lisansı KAYNAK.md dosyasına yazılır.
import fs from 'node:fs'; import path from 'node:path'; 
import {KOK, dur, film, oku, yaz} from './ortak.mjs';

const BASLIK = {'user-agent': 'zirvanya-kurgu-video/0.3'}, SERBEST = /^(MIT|ISC|Apache-2\.0|CC0-1\.0|CC-BY-4\.0|OFL-1\.1|Unlicense|MPL-2\.0|BSD-3-Clause)$/;
const EVLER = new Set(['api.iconify.design', 'api.fontsource.org', 'cdn.jsdelivr.net', 'api.openverse.org', 'upload.wikimedia.org']);
export const TURLER = {simge: 'dolu simge (Iconify, MIT ve benzeri)', resim: 'telifsiz fotoğraf ve eski belge (Openverse, CC0 ve kamu malı)'};
async function getir(u, bicim = 'json', enCok = 90e6) {
  const h = new URL(u); if (h.protocol !== 'https:' || !EVLER.has(h.hostname)) dur(`Bu adresten indirilmez: ${h.hostname}`);
  for (let i = 0; ; i++) try { const r = await fetch(u, {headers: BASLIK, signal: AbortSignal.timeout(90000)}); if (!r.ok) throw new Error(`${r.status}`); if (!EVLER.has(new URL(r.url).hostname)) dur('Kaynak başka bir siteye yönlendirdi, alınmadı.'); if (+(r.headers.get('content-length') ?? 0) > enCok) dur('Dosya çok büyük, 1k dene.'); return bicim === 'json' ? await r.json() : Buffer.from(await r.arrayBuffer()); } catch (e) { if (e.constructor.name === 'Hata' || i > 1) dur(e.constructor.name === 'Hata' ? e.message : `İnternetten alınamadı (${h.hostname}): ${e.message}`); await new Promise((c) => setTimeout(c, 800 * (i + 1))); }
}
const temiz = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
const ARA = {
  async simge(s, n) { const r = await getir(`https://api.iconify.design/search?query=${encodeURIComponent(s)}&limit=60`); return r.icons.filter((i) => SERBEST.test(r.collections[i.split(':')[0]]?.license?.spdx ?? '') && !r.collections[i.split(':')[0]].palette).slice(0, n).map((id) => ({id, ad: id, not: r.collections[id.split(':')[0]].license.spdx, kucuk: `https://api.iconify.design/${id.replace(':', '/')}.svg?color=%23ffffff&height=200`})); },
  async resim(s, n) { const r = await getir(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(s)}&license=cc0,pdm&mature=false&page_size=${Math.min(20, n * 2)}`); return r.results.map((x) => ({id: x.id, resim: 1, ad: temiz(x.title), not: `${x.license}, ${x.width}x${x.height}`, kucuk: resimYolu(x, 500)})); },
};
const ayir = (L) => { if (!L.length) dur('Ne arandığını yaz. Örnek: simge:brain resim:"old computer"'); return L.map((x) => { const i = x.indexOf(':'), t = x.slice(0, i), s = x.slice(i + 1).trim(); if ((!TURLER[t] && t !== 'yazi') || !s) dur(`"${x}" anlaşılmadı. Böyle yaz: tür:söz. Türler:\n` + Object.entries(TURLER).map(([k, v]) => `  ${k}: ${v}`).join('\n')); return [t, s]; }); };

/** Arar ve küçük resimlerini tek levhada gösterir. Aramalar İngilizce yapılır. */
/** Wikimedia resimleri Openverse üzerinden sık sık açılmıyor, onlar doğrudan kendi yerinden alınır. */
const viki = (u, px, en = 1e9) => { const m = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/([^/]+\.(?:jpe?g|png))$/i.exec(u ?? ''); return !m ? null : en > px ? `${m[1]}/thumb/${m[2]}/${m[3]}/${px}px-${m[3]}` : u; };
const resimYolu = (x, px) => viki(x.url, px, x.width) ?? `https://api.openverse.org/v1/images/${x.id}/thumb/${px > 600 ? '?full_size=true&compressed=false' : ''}`;
export async function bul(ad, L) {
  const F = film(ad), S = ayir(L), n = S.length > 4 ? 5 : S.length > 2 ? 7 : 12, R = []; for (const [t, s] of S) R.push({t, s, L: await ARA[t](s, n)});
  const KUCUK = new Map(); for (const r of R) if (r.t === 'resim') { const G = await Promise.all(r.L.map((x) => getir(x.kucuk, 'ham').catch(() => null))); r.L = r.L.filter((x, i) => G[i] && KUCUK.set(x.kucuk, G[i])).slice(0, n); }
  for (const r of R) console.log(`${r.t}: ${r.s}\n` + (r.L.map((x) => `  ${r.t}:${x.id}   ${x.ad === x.id ? '' : x.ad + '  '}(${x.not})`).join('\n') || '  bulunamadı, başka İngilizce söz dene'));
  const {tarayici} = await import('./cek.mjs'), b = await tarayici(); try { const p = await b.newPage({viewport: {width: 1440, height: 900}}), k = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), V = async (u) => { try { const g = KUCUK.get(u) ?? await getir(u, 'ham'); return `data:${g[0] === 0x89 ? 'image/png' : g[0] === 0xff ? 'image/jpeg' : g.subarray(0, 4).toString() === 'RIFF' ? 'image/webp' : g.subarray(0, 4).toString() === 'wOF2' ? 'font/woff2' : 'image/svg+xml'};base64,${g.toString('base64')}`; } catch { return ''; } };
    let css = '', h = ''; for (const [i, r] of R.entries()) { const Q = await Promise.all(r.L.map(async (x, j) => { if (x.yazi) { const [a, c] = await Promise.all([V(x.yazi), V(x.yazi2)]); css += `@font-face{font-family:f${i}_${j};src:url(${a});unicode-range:U+100-2BA}@font-face{font-family:f${i}_${j};src:url(${c});unicode-range:U+0-FF}`; return `<div><b style="font:44px f${i}_${j};height:120px;display:flex;align-items:center;color:#fff">IŞIĞI GÖR 16</b><i>${k(x.id)}</i></div>`; } return `<div><img src="${await V(x.kucuk)}"><i>${k(x.id.slice(0, 36))}</i></div>`; })); h += `<h2>${k(r.t)}: ${k(r.s)}</h2><section>${Q.join('')}</section>`; }
    await p.setContent(`<style>${css}body{margin:14px;background:#5b5650;font:14px sans-serif;color:#fff}h2{margin:8px 0;font-size:19px}section{display:flex;flex-wrap:wrap;gap:8px}div{width:226px;background:#7d776f;padding:4px;overflow:hidden}img{width:226px;height:150px;object-fit:contain;display:block}i{font-style:normal;font-size:13px;word-break:break-all}</style>${h}`); await p.waitForTimeout(400); fs.mkdirSync(path.join(F, 'bak'), {recursive: true}); await p.screenshot({path: path.join(F, 'bak/bul.jpg'), type: 'jpeg', quality: 82, fullPage: true}); } finally { await b.close(); }
  console.log(`\nResme bak: videolar/${ad}/bak/bul.jpg\nSeçtiklerini indir: node studyo.mjs indir ${ad} ${R[0].t}:${R[0].L[0]?.id ?? 'ad'} ...`);
}

/** Seçilenleri videonun malzeme klasörüne indirir. */
export async function indir(ad, L) {
  const F = path.join(film(ad), 'malzeme'), D = path.join(F, 'liste.json'); fs.mkdirSync(F, {recursive: true}); const coz = L.find((x) => /^[124]k$/.test(x)) ?? '2k', S = ayir(L.filter((x) => !/^[124]k$/.test(x))), Y = fs.existsSync(D) ? oku(D) : {}; let boyut = 0;
  const koy = (yol, b) => { const f = path.join(F, yol); if (!path.resolve(f).startsWith(path.resolve(F) + path.sep)) dur('Dosya yolu güvenli değil, alınmadı.'); fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, b); boyut += b.length; return yol; };
  const al = async ([t, id]) => {
    if (!/^[\w:.-]+$/.test(id)) dur(`"${id}" bir kimlik değil. Önce ara: node studyo.mjs bul ${ad} ${t}:"${id}"`); Y[t] ??= {}; if (Y[t][id] && (!Y[t][id].yol || fs.existsSync(path.join(F, Y[t][id].yol)))) { console.log(`zaten var  ${t}:${id}`); return; }
    if (t === 'simge') { const [k, n] = id.split(':'); if (!n) dur('Simge şöyle yazılır: simge:tabler:brain'); const c = (await getir(`https://api.iconify.design/collections?prefixes=${k}`))[k]; if (!SERBEST.test(c?.license?.spdx ?? '')) dur(`simge:${id} serbest lisanslı değil, başkasını seç.`); const s = (await getir(`https://api.iconify.design/${k}/${n}.svg`, 'ham')).toString(); if (!/^<svg/.test(s) || /<script|on\w+=|href=/i.test(s)) dur(`simge:${id} alınamadı.`); Y.simge[id] = {yol: koy(`simge/${k}-${n}.svg`, Buffer.from(s)), ad: id, sahip: c.author?.name, lisans: c.license.spdx, kaynak: `https://icon-sets.iconify.design/${k}/`}; }
    else if (t === 'yazi') { const f = await getir(`https://api.fontsource.org/v1/fonts/${id}`), VAR = f.weights.filter((a) => f.variants?.[a]?.normal?.latin), W = [...new Set([400, 600, 800, VAR.at(-1)].map((a) => VAR.reduce((o, x) => (Math.abs(x - a) < Math.abs(o - a) ? x : o))))], L2 = []; if (!f.unicodeRange?.['latin-ext']) dur(`yazi:${id} Türkçe harfleri taşımıyor, başkasını seç.`); for (const a of W) for (const s of ['latin', 'latin-ext']) { const u = f.variants[a].normal[s]?.url?.ttf ?? `https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/${s}-${a}-normal.ttf`; L2.push({yol: koy(`yazi/${id}-${a}-${s}.ttf`, await getir(u, 'ham')), agirlik: a, aralik: f.unicodeRange[s]}); } Y.yazi[id] = {dosyalar: L2, ad: f.family, sahip: 'Google Fonts', lisans: f.license, kaynak: f.source ?? `https://fontsource.org/fonts/${id}`}; }
    else if (t === 'resim') { const x = await getir(`https://api.openverse.org/v1/images/${id}/`); if (!['cc0', 'pdm'].includes(x.license)) dur(`resim:${id} telifsiz değil, alınmadı.`); const b = await getir(resimYolu(x, 1280), 'ham').catch(() => getir(resimYolu(x, 500), 'ham')), uz = b[0] === 0x89 ? 'png' : b[0] === 0xff ? 'jpg' : b.subarray(0, 4).toString() === 'RIFF' ? 'webp' : dur('Resim açılamadı.'); Y.resim[id] = {yol: koy(`resim/${id}.${uz}`, b), ad: temiz(x.title), sahip: temiz(x.creator), lisans: x.license === 'cc0' ? 'CC0' : 'Kamu malı', kaynak: x.foreign_landing_url}; }
    console.log(`indi  ${t}:${id}  (${Y[t][id].lisans})`); yaz(D, Y);
  };
  const E = (await Promise.allSettled(S.map(al))).filter((r) => r.status === 'rejected').map((r) => r.reason.message);
  yaz(path.join(F, 'KAYNAK.md'), '# Kullanılan malzeme\n\n' + Object.entries(Y).filter(([t]) => t !== 'yer').flatMap(([t, o]) => Object.entries(o).map(([id, x]) => `- ${t} · ${x.ad ?? id} · ${x.sahip ?? '?'} · ${x.lisans} · ${x.kaynak}`)).join('\n') + '\n'); console.log(`Toplam ${(boyut / 1e6).toFixed(1)} MB. Sahipleri: videolar/${ad}/malzeme/KAYNAK.md`); if (E.length) dur('Bazıları inmedi:\n  ' + E.join('\n  '));
}

/** Her filmde gereken yazı tipleri. */
export async function takim(ad) { const D = path.join(film(ad), 'malzeme/liste.json'), Y = fs.existsSync(D) ? oku(D) : {}, G = ['jetbrains-mono', 'inter-tight'].filter((i) => !Y.yazi?.[i]).map((x) => 'yazi:' + x); if (G.length) await indir(ad, G); }

/** sahne.js içinde adı geçen simgeleri kendisi bulup indirir. "robot" yazmak yeter. */
export async function simgeler(ad) {
  const F = film(ad), D = path.join(F, 'malzeme/liste.json'), Y = fs.existsSync(D) ? oku(D) : {}, S = [...new Set([...fs.readFileSync(path.join(F, 'sahne.js'), 'utf8').matchAll(/simge['"]?\s*:\s*(['"`])([^'"`]+)\1/g)].map((m) => m[2]).concat([...fs.readFileSync(path.join(F, 'sahne.js'), 'utf8').matchAll(/\b(?:nesne|sol|sag|golge|on|fon)['"]?\s*:\s*['"`]([a-z][a-z0-9:-]*)['"`]/g)].map((m) => m[1])).concat([...fs.readFileSync(path.join(F, 'sahne.js'), 'utf8').matchAll(/\bne\s*:\s*\{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/:\s*['"`]([a-z][a-z0-9:-]*)/g)].map((q) => q[1])).filter((q) => q !== 'kutu' && !/^logo:/.test(q))))].filter((s) => !/^logo:/.test(s) && (!Y.simge?.[s] || !fs.existsSync(path.join(F, 'malzeme', Y.simge[s].yol))));
  for (const s of S) {
    let id = s.includes(':') ? s : null; const n = s.toLowerCase().trim().replace(/[\s_]+/g, '-'); if (!/^[a-z0-9:-]+$/.test(n)) dur(`simge "${s}": simge adı İngilizce ve küçük harf olur. Örnek: robot, money, clock, user`);
    if (!id) for (const [k, a] of [['ph', n + '-fill'], ['tabler', n + '-filled'], ['mdi', n], ['ph', n], ['tabler', n], ['simple-icons', n], ['lucide', n]]) { const r = await getir(`https://api.iconify.design/${k}.json?icons=${a}`).catch(() => null); if (r?.icons?.[a] || r?.aliases?.[a]) { id = `${k}:${a}`; break; } }
    id ??= (await ARA.simge(n.replace(/-/g, ' '), 1))[0]?.id; if (!id) dur(`simge "${s}" bulunamadı. Daha yaygın bir İngilizce ad yaz (robot, chart-line, warning) ya da ara: node studyo.mjs bul ${ad} simge:${n}`);
    await indir(ad, ['simge:' + id]); const L = oku(D); L.simge[s] = L.simge[id]; yaz(D, L);
  }
}
