#!/usr/bin/env node
// Bütün işler buradan: node studyo.mjs <iş> <video adı> ...
import fs from 'node:fs'; import path from 'node:path';
import {FFMPEG, Hata, KOK, YEREL, film, varMi} from './arac/ortak.mjs';

const [is, ad, ...kalan] = process.argv.slice(2), KUR = {win32: ['winget install Gyan.FFmpeg', 'winget install astral-sh.uv'], darwin: ['brew install ffmpeg', 'brew install uv'], linux: ['sudo apt install ffmpeg', 'curl -LsSf https://astral.sh/uv/install.sh | sh']}[process.platform] ?? ['ffmpeg kur', 'uv kur'];
const YARDIM = `node studyo.mjs kontrol                       eksik program var mı
node studyo.mjs tanit                         örnek filmi ve çeşitleri tarayıcıda gösterir
node studyo.mjs sesler                        hazır sesleri dinletir
node studyo.mjs seslendir <ad> ahmet          metin.txt dosyasını okur, ses/<ad>.wav yapar
node studyo.mjs basla <ad> ses/kayit.wav      sesi temizler, yazıya döker
node studyo.mjs kes <ad>                      kesim.json'a göre keser
node studyo.mjs bul <ad> simge:clock resim:"old radio"   serbest lisanslı simge ve resim arar
node studyo.mjs indir <ad> simge:kimlik ...    seçtiklerini indirir
node studyo.mjs topla <ad> [adlar]            malzeme.json içindekileri arar, indirir
node studyo.mjs bak <ad> [1,2.5,4]            o saniyelerin resmi
node studyo.mjs denet <ad>                    ölçülebilir hataları söyler
node studyo.mjs cek <ad> [0-10]               film.mp4 (ya da yalnız o aralık: parca.mp4)
node studyo.mjs birlestir <ad>                uzun kaydın bölümlerini tek film yapar
node studyo.mjs izle <ad>                     tarayıcıda sesiyle oynatır`;
const takim = async () => (await import('./arac/bul.mjs')).takim(ad).catch((e) => console.log('Yazı tipi inmedi, sonra yeniden dene: node studyo.mjs kes ' + ad + '\n  ' + e.message));
try {
  if (is === 'kontrol') {
    const v = [['Node 20 ve üstü', +process.versions.node.split('.')[0] >= 20 && process.version, 'https://nodejs.org'], ['Paketler', fs.existsSync(path.join(KOK, 'node_modules/three')) && fs.existsSync(path.join(KOK, 'node_modules/playwright-core')) && 'kurulu', 'npm install'], ['ffmpeg', varMi(FFMPEG), KUR[0]], ['Yazıya dökme (uv ya da Python)', YEREL.python ? varMi(YEREL.python, ['--version']) : varMi('uv', ['--version']), KUR[1]]];
    let t = null; if (v[1][1]) { const {tarayici} = await import('./arac/cek.mjs'); t = await tarayici().then(async (b) => { const s = b.version(); await b.close(); return s; }).catch(() => null); } v.push(['Chrome ya da Edge', t, 'https://www.google.com/chrome']);
    for (const [n, d, k] of v) console.log(d ? `tamam  ${n}: ${d}` : `EKSİK  ${n}. Kurmak için: ${k}`); if (v.some((x) => !x[1])) process.exitCode = 1; else console.log('\nHer şey hazır.');
  } else if (is === 'basla') { await (await import('./arac/ses.mjs')).basla(ad, kalan[0]); await takim(); }
  else if (is === 'kes') { await (await import('./arac/ses.mjs')).kes(ad); await takim(); }
  else if (is === 'bul') await (await import('./arac/bul.mjs')).bul(ad, kalan);
  else if (is === 'indir') await (await import('./arac/bul.mjs')).indir(ad, kalan);
  else if (['tanit', 'sesler', 'seslendir', 'birlestir'].includes(is)) { const A = await import('./arac/akis.mjs'); await (is === 'tanit' ? A.tanit() : is === 'sesler' ? A.sesler() : is === 'birlestir' ? A.birlestir(ad) : A.seslendir(ad, ...kalan)); }
  else if (is === 'topla') await (await import('./arac/topla.mjs')).topla(ad, kalan);
  else if (is === 'bak') await (await import('./arac/cek.mjs')).bak(ad, kalan.join(',').split(',').filter(Boolean).map(Number));
  else if (is === 'cek') await (await import('./arac/cek.mjs')).cek(ad, kalan[0]);
  else if (is === 'denet') await (await import('./arac/cek.mjs')).denet(ad);
  else if (is === 'izle') { film(ad); const s = await (await import('./arac/cek.mjs')).sunucu(4173); console.log(`Tarayıcıda aç: http://127.0.0.1:${s.address().port}/motor/sayfa.html?ad=${ad}&izle\nKapatmak için Ctrl+C`); }
  else { console.log(YARDIM); if (is) process.exitCode = 1; }
} catch (e) { if (!(e instanceof Hata)) throw e; console.error('HATA: ' + e.message); process.exitCode = 1; }
