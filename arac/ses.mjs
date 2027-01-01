// Ses: temizle, yazıya dök, tekrarları ve uzun susmaları kes.
import fs from 'node:fs'; import path from 'node:path';
import {KOK, R, YEREL, calistir, dur, ff, film, guc, oku, sade, sesOku, sesYaz, varMi, yaz} from './ortak.mjs';

const TEMIZ = 'highpass=f=75,afftdn=nr=9:nf=-48:tn=1,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=1.5,deesser=i=0.25,acompressor=threshold=-22dB:ratio=2.6:attack=8:release=140:makeup=2,alimiter=limit=0.89:level=false,loudnorm=I=-16:TP=-1.5:LRA=9';

export async function basla(ad, kayit) {
  const F = film(ad);
  if (!kayit || !fs.existsSync(kayit)) dur(`Ses kaydı bulunamadı: ${kayit ?? '(yazılmadı)'}. Kaydı "ses" klasörüne koy.`);
  fs.mkdirSync(F, {recursive: true});
  ff(['-i', kayit, '-vn', '-af', TEMIZ, '-ac', '1', '-ar', `${R}`, '-c:a', 'pcm_s16le', path.join(F, 'temiz.wav')]);
  console.log('Ses temizlendi. Yazıya dökülüyor, ilk seferde model iner ve uzun sürer.');
  const arg = [path.join(KOK, 'arac/dokum.py'), path.join(F, 'temiz.wav'), YEREL.model ?? 'medium', YEREL.modelKlasoru ?? ''];
  let c;
  if (YEREL.python) c = await calistir(YEREL.python, arg);
  else if (varMi('uv', ['--version'])) c = await calistir('uv', ['run', '--no-project', '--python', '3.12', '--with', 'faster-whisper==1.2.1', '--with', 'av==15.1.0', 'python', ...arg]);
  else c = await calistir(process.platform === 'win32' ? 'python' : 'python3', arg);
  // Whisper eki bazen ayrı kelime sayar (Ankara 'nın), birleştir.
  yaz(path.join(F, 'kelimeler.json'), JSON.parse(c).reduce((o, w) => { const e = o.at(-1); if (e && /^['’]/.test(w.k)) { e.k += w.k; e.b = w.b; } else o.push(w); return o; }, [])); duzelt(F); dokumYaz(F);
  if (!fs.existsSync(path.join(F, 'kesim.json'))) yaz(path.join(F, 'kesim.json'), '{\n  "cikar": [],\n  "enUzunSus": 0.35\n}\n');
  await kes(ad);
}

/** Whisper kelimenin başını ve sonunu bazen sessizliğe taşırır. Sınırları sesin gerçek gücüne oturtur. */
function duzelt(F) {
  const k = oku(path.join(F, 'kelimeler.json')), g = guc(sesOku(path.join(F, 'temiz.wav'))), s = [...g].sort((a, b) => a - b);
  const esik = Math.max(s[Math.floor(s.length * .1)] + 9, s[Math.floor(s.length * .9)] - 32), ses = (t) => g[Math.max(0, Math.min(g.length - 1, Math.round(t * 100)))] > esik;
  k.forEach((w, i) => {
    const alt = i ? k[i - 1].b : 0, ust = k[i + 1]?.s ?? g.length / 100;
    while (w.s < w.b - .08 && !ses(w.s)) w.s += .01;
    while (w.b > w.s + .08 && !ses(w.b)) w.b -= .01;
    for (let n = 0; n < 40 && w.b + .01 < ust && ses(w.b + .01); n++) w.b += .01;
    for (let n = 0; n < 15 && w.s - .01 > alt && ses(w.s - .01); n++) w.s -= .01;
    w.s = +w.s.toFixed(3); w.b = +w.b.toFixed(3);
  });
  yaz(path.join(F, 'kelimeler.json'), k);
}

export const satirla = (k, no) => { let o = [], c = []; k.forEach((w, i) => { c.push(no ? `${i}:${w.k}` : w.k); const son = /[.?!…]$/.test(w.k), sus = (k[i + 1]?.s ?? 1e9) - w.b; if (son || sus > .6 || c.length > 13) { const bas = k[i - c.length + 1].s; o.push(`${bas.toFixed(2).padStart(6)}-${w.b.toFixed(2).padEnd(6)} ${c.join(' ')}${sus > .6 && sus < 1e8 ? `   (${sus.toFixed(1)} sn susma)` : ''}`); c = []; } }); return o; };

/** Aynı üç kelimenin yakında bir daha söylendiği yerler: büyük ihtimalle yeniden okuma. */
export function tekrarlar(k) {
  const o = [];
  for (let i = 0; i < k.length - 3; i++) for (let j = i + 3; j < Math.min(k.length - 2, i + 45); j++) {
    let n = 0; while (i + n < j && j + n < k.length && sade(k[i + n].k) === sade(k[j + n].k)) n++;
    if (n >= 3) { o.push({ilk: [i, j - 1], ikinci: j, soz: k.slice(i, i + n).map((w) => w.k).join(' ')}); i += n; break; }
  }
  return o;
}

function dokumYaz(F) {
  const k = oku(path.join(F, 'kelimeler.json')), t = tekrarlar(k);
  yaz(path.join(F, 'dokum.txt'), ['# Ham kaydın dökümü. Her kelimenin başında numarası var, kesim.json bu numaraları kullanır.', '', ...satirla(k, true), '', '# Olası tekrarlar (yeniden okunmuş yerler)', ...(t.length ? t.map((x) => `"${x.soz}" iki kez söylenmiş. İlkini atmak için: [${x.ilk[0]}, ${x.ilk[1]}, "tekrar"]`) : ['yok'])].join('\n') + '\n');
}

export async function kes(ad) {
  const F = film(ad); if (!fs.existsSync(path.join(F, 'kelimeler.json'))) dur(`Önce: node studyo.mjs basla ${ad} ses/kayit.wav`);
  const k = oku(path.join(F, 'kelimeler.json')), x = sesOku(path.join(F, 'temiz.wav')), {cikar = [], enUzunSus = .35} = oku(path.join(F, 'kesim.json'));
  const at = new Set(); for (const [a, b] of cikar) { if (!(a >= 0 && b >= a && b < k.length)) dur(`kesim.json: [${a}, ${b}] geçersiz. Kelime numaraları 0-${k.length - 1} arasında, dokum.txt içinde.`); for (let i = a; i <= b; i++) at.add(i); }
  const kal = k.map((w, i) => ({...w, i})).filter((w) => !at.has(w.i)); if (!kal.length) dur('Bütün kelimeler çıkarılmış.');
  const p = []; // [ham baş, ham son] parçaları. Aradaki sus gerçek oda sesinden gelir.
  const YARI = enUzunSus / 2, pay = (bosluk) => Math.max(0, Math.min(bosluk / 2, YARI));
  let bas = Math.max(0, kal[0].s - .12);
  for (let i = 0; i < kal.length; i++) {
    const w = kal[i], n = kal[i + 1];
    if (!n) { const sinir = k[w.i + 1]?.s ?? x.length / R; p.push([bas, Math.min(w.b + .35, w.b + (sinir - w.b) * .8, x.length / R)]); break; }
    if (n.i === w.i + 1 && n.s - w.b <= enUzunSus) continue;
    p.push([bas, w.b + pay((k[w.i + 1]?.s ?? 1e9) - w.b)]); bas = n.s - pay(n.s - (k[n.i - 1]?.b ?? 0));
  }
  const y = [], z = [], FADE = Math.round(R * .006); let t = 0;
  for (const [a, b] of p) {
    const s = x.slice(Math.round(a * R), Math.round(b * R)); for (let i = 0; i < FADE && i < s.length; i++) { s[i] *= i / FADE; s[s.length - 1 - i] *= i / FADE; }
    for (const w of kal) if (w.s >= a - .001 && w.s < b) z.push({s: +(t + w.s - a).toFixed(3), b: +(t + Math.min(w.b, b) - a).toFixed(3), k: w.k});
    y.push(s); t += s.length / R;
  }
  const son = new Float32Array(y.reduce((n, s) => n + s.length, 0)); let o = 0; for (const s of y) { son.set(s, o); o += s.length; }
  sesYaz(path.join(F, 'konusma.wav'), son); yaz(path.join(F, 'zaman.json'), {sure: +t.toFixed(3), kelimeler: z});
  yaz(path.join(F, 'zaman.txt'), [`# Kesilmiş konuşma, ${t.toFixed(1)} sn. Sahnedeki bütün saniyeler buna göre.`, '', ...satirla(z)].join('\n') + '\n');
  const kalan = tekrarlar(z);
  console.log(`Konuşma ${(x.length / R).toFixed(1)} sn idi, ${t.toFixed(1)} sn oldu. ${cikar.length} yer çıkarıldı, ${p.length} parça.`);
  if (kalan.length) console.log('Hâlâ tekrar gibi duran yer:\n' + tekrarlar(k).filter((r) => !at.has(r.ilk[0])).map((r) => `  "${r.soz}"  ilkini atmak için kesim.json içine: [${r.ilk[0]}, ${r.ilk[1]}, "tekrar"]`).join('\n'));
  planYaz(F, ad, z);
  const B = (await import('./akis.mjs')).bolumle(ad); for (const b of B) await takimKopya(b.ad, ad);
  console.log(`Oku: videolar/${ad}/zaman.txt`);
}

/** Kaydın tamamı için boş plan: her satır bir ya da iki sahnedir. Dolu plana dokunmaz. */
function planYaz(F, ad, z) {
  const f = path.join(F, 'plan.md'), eski = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; if (/^\|[^|]*\d[^|]*\|[^|]*\|\s*[^|\s][^|]*\|/m.test(eski)) return console.log('plan.md dolu, olduğu gibi bırakıldı.');
  const C = []; let c = []; for (const w of z) { c.push(w); const s = w.b - c[0].s; if (/[.?!…]$/.test(w.k) ? s > 1.1 : s > 4.5 && /,$/.test(w.k) || s > 7) { C.push(c); c = []; } } if (c.length) C.push(c);
  const dk = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; yaz(f, ['# Plan: ' + ad, '', '- Çeşit ve nedeni: ', '- Palet ve hava: ', '- Bu ses ne anlatıyor (tek cümle): ', '- En büyük an: ', '', '| Saat | Söz | Ne görünecek | Ne olacak | Neden |', '|---|---|---|---|---|', ...C.map((q) => `| ${dk(q[0].s)} | ${q.map((w) => w.k).join(' ').replace(/\|/g, '/')} |  |  |  |`)].join('\n') + '\n'); console.log(`Doldur: videolar/${ad}/plan.md  (${C.length} satır, kaydın tamamı)`);
}
/** Bölümler yazı tiplerini ana filmden alır. */
async function takimKopya(ad, ana) { await (await import('./bul.mjs')).takim(ana); const a = path.join(film(ana), 'malzeme'), b = path.join(film(ad), 'malzeme'); if (!fs.existsSync(path.join(b, 'liste.json'))) { fs.mkdirSync(b, {recursive: true}); fs.cpSync(path.join(a, 'yazi'), path.join(b, 'yazi'), {recursive: true}); const L = oku(path.join(a, 'liste.json')); yaz(path.join(b, 'liste.json'), {yazi: L.yazi}); } }
