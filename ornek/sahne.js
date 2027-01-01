// Örnek ses: "Her gün üç saat rapor yazıyordum. Sonra bir yapay zekâya sordum: bunu sen yapabilir misin? Tabii dedi.
// İlk hafta harikaydı, bütün ekip kullanmaya başladı. Ama bir gün rakamlara baktım, hepsi uydurma. Raporun yarısı yanlışmış.
// Şimdi yazıyı o yazıyor, rakamları ben kontrol ediyorum. Üç saat yarım saate indi."
export default function (d) {
  d.film({tur: 'motion', cesit: 'hikaye', palet: 'turkuaz'});
  d.sahne('Her gün', {yazi: '[3 SAAT] RAPOR', parca: {eylem: 'kum', an: 'yazıyordum'}});
  d.sahne('sonra', {parca: {sohbet: [['ben', 'Raporu sen yazar mısın?', 'sordum'], ['o', 'Tabii.', 'Tabi']], baslik: 'yapay zeka'}});
  d.sahne('ilk hafta', {ad: 'rapor', yazi: '[HARİKAYDI]', yayil: 'ekip', parca: {simge: 'file-text', ad: 'RAPOR', olay: [['harikaydı', 'onay']]}});
  d.sahne('Ama', {parca: {belge: 'HAFTALIK RAPOR', cumle: 'Rakamlar: hepsi uydurma.', an: 'uydurma', olay: [['uydurma', 'kizar']], oyun: {yer: 'zemin', ne: {kupa: 'trophy'}, olan: [['kupa titre', 'baktım'], ['kupa dagil', 'hepsi']]}}});
  d.sahne('Raporun', {geri: 'rapor', yazi: 'YARISI YANLIŞMIŞ', olay: [['yanlışmış', 'carpi']]});
  d.sahne('Şimdi', {parca: {akis: [{ad: 'YAZIYI O', simge: 'robot', an: 'yazıyı'}, {ad: 'KONTROL BEN', simge: 'user', an: 'rakamları'}, {ad: 'RAPOR', simge: 'file-text', an: 'kontrol'}]}});
  d.sahne('3 saat', {parca: {kuleler: [['ESKİDEN', 180], ['ŞİMDİ', 30, 'yarım']], birim: 'dk'}});
}
