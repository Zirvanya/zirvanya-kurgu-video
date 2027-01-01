# Motion: fikri hareketle anlat

Film tek bir dünyadır: bazı sahneleri koyu, bazıları krem, açık mavi, nane gibi açık tonda. Sahneler o dünyada yan yana durur. Bir ışık birinden ötekine gider, vardığı yer yanar, kamera onu izler. Yer, boy, ışık, kamera ve geçiş **motorun işi**. Sen yalnız şunu yazarsın: hangi sözde ne görünsün.

```js
export default function (d) {
  d.film({tur: 'motion', cesit: 'hikaye', palet: 'turkuaz'});
  d.sahne('Bir sabah', {yazi: 'HER [SABAH]', parca: {simge: 'alarm', ad: '06.00'}});
  d.sahne('telefona', {parca: {uyari: 'Bir kere daha ertele?', dugmeler: ['KALK', 'ERTELE'], an: 'bastım'}});
  d.sahne('Sonuç', {parca: {kart: 'GEÇ KALDIM', renk: 'kotu', olay: [['kaldım', 'sars']]}});
}
```

- İlk değer o sahnenin **başladığı söz**: `zaman.txt` içinde yazdığı gibi, bir ile üç kelime. Sahneler konuşma sırasıyla gider, biri ötekine kadar sürer.
- `an: 'söz'` "bu söylenince" demektir. Sözü **o sahnenin içinden** seç. Hiçbir yere saniye yazma.
- Tek palet: `amber` hikâye, anı · `turkuaz` teknoloji, para · `mavi` bilgi, haber · `mor` gizem, yapay zekâ · `mercan` duygu, insan · `yesil` sağlık, doğa · `pembe` eğlence, ilişki · `buz` bilim, uzay · `indigo` gece, düşünce · `limon` enerji, spor. Motor bu rengin yanına uyan iki renk daha ekler, koyu ve açık sahneleri kendisi sıralar. Ayrıca renk ayarı yazma. Kullanıcı isterse: `d.film({palet: 'mavi', acik: false})` hepsi koyu, `acik: true` hepsi açık; tek sahnede `acik: 'krem'` (`krem beyaz nane gok lila seftali`) ya da `acik: false`.

## Çeşidi seç

Aynı parçalar farklı düzenle bambaşka film olur. Konuşmanın **ne yaptığına** bak, `cesit` yaz:

| cesit | Dünya nasıl durur | Neden | Konuşma | Başrol parçalar |
|---|---|---|---|---|
| `gezinti` | koyu açık karışık, kamera dolaşır | tek bir konu yok, göz hep yeni yere gider | günlük sohbet, yorum | hepsi |
| `veri` | aydınlık, sahneler basamak basamak yükselir | sayı açık zeminde okunur, yükseliş "nereye vardık" duygusu verir | rakam, karşılaştırma, para | kuleler, tablo, grafik, sayi, yillar |
| `hikaye` | koyu açık karışık, sahneler merkezin çevresinde sarılır | her sahne başa yakın kalır, sonda başa dönmek kolaydır | anı, olay, "başıma şu geldi" | oyun, eylem, kisi, sohbet, geri |
| `sistem` | koyu, sahneler düz bir hatta dizilir, ışık hattan akar | bir şey ötekine bağlanır, sıra karışmaz | nasıl çalışır, adım adım, teknoloji | akis, istem, kod, belge, yukleme |
| `tanitim` | koyu ve parlak, kamera aşağı dalar, hızlı girişler | enerji ve merak | ürün, duyuru, kanal tanıtımı | logo, resim, video, kart, kısa yazı |

### Yeni çeşit kur

Kullanıcı "biraz daha sakin", "daha teknik", "başka bir şey olsun" derse hazır çeşidi değiştir. Adı yerine bir düzen yaz:

```js
d.film({tur: 'motion', palet: 'buz', cesit: {temel: 'sistem', dizilis: 'merdiven', ton: 'acik', fon: ['petek', 'kat'], giris: ['uyan', 'yuksel'], gecis: ['duz', 'tepe']}});
```

| Ayar | Değerler ve verdikleri duygu |
|---|---|
| `dizilis` | `gezinti` serbest · `serit` sıra, akış · `merdiven` ilerleme, büyüme · `inis` derine inme, çöküş, merak · `sarmal` bir merkeze bağlı kalma |
| `ton` | `koyu` odak, gizem, ışıma · `acik` ferah, okunur, güven · `karisik` canlı, değişken |
| `fon` | `plaka` düzen, teknoloji · `petek` ağ, topluluk · `sutun` şehir, ölçü · `kat` doğa, sakinlik · `halka` odak, sinyal |
| `giris` | `uyan` ışık yanar · `birles` parçalar toplanır · `dus` ağırlık · `cevir` sürpriz · `yuksel` büyüme · `yakin` heyecan |
| `gecis` | `duz` sakin · `tepe` genişleme · `savrul` hız · `dal` içine girme · `alttan` merak |

Listeler sırayla döner, ikiden az yazma. Ayarı **bir nedenle** değiştir ve kullanıcıya söyle: "Konu çöküş olduğu için sahneler aşağı iniyor."

## Gerçek şeyi göster

Konuşmada gerçek bir ürün, şirket, program, kişi ya da yer geçiyorsa simgesini değil **kendisini** getir. `malzeme.json` yaz, `node studyo.mjs topla <ad>`, sonra `{resim: 'editor', baslik: 'VS Code'}`:

```json
{"editor": "site: code.visualstudio.com", "sirket": "logo: Microsoft", "okul": "arka: Massachusetts Institute of Technology", "ekran": "dosya: ekran.png"}
```

`site` sayfanın bugünkü görüntüsü · `logo` beyaz karoda gerçek logo, `{logo: 'sirket'}` ile göster · `arka` fotoğraf (İngilizce Wikipedia başlığı) · `dosya` kullanıcının `videolar/<ad>/` içine koyduğu resim. İkinci seçenek `'sirket-2'`. `bak/topla.jpg` resmine bakmadan kullanma.

**Tanıtarak göster.** Resimde bir şeyi anlatıyorsan halka ve etiketle işaretle, kamera oraya yaklaşır:

```js
{resim: 'okul', baslik: 'Amerika', goster: {ne: 'dome', yazi: 'MIT', an: 'okuyan'}}
```

`ne` resimde aranacak şeyin İngilizce adı, araç yerini kendisi bulur. Bulduğu yerler `bak/yerler.jpg` resminde numaralıdır: yanlışsa `kac: 2` ile başka numarayı seç ya da yerini elle yaz, `yer: [50, 32]` (soldan ve üstten yüzde). Altına ince açıklama: `alt: '1916'`. En çok 3 tane, her birine ayrı `an`.

**Kullanıcının kendi videosu** (ekran kaydı, telefon çekimi) `videolar/<ad>/` içindeyse pencerede oynar: `{video: 'kayit.mp4', basla: 3, baslik: 'deneme'}`. Kullanıcı bir programı ya da kendi işini anlatıyorsa sor: "Ekran kaydın var mı?"

## Her sahnenin bir nedeni olsun

Planın her satırında dört şey yazar. "Neden" kutusunu dolduramıyorsan fikir zayıftır, değiştir:

| Söz | Ne görünecek | Ne olacak | Neden |
|---|---|---|---|
| Ama rakamlar uydurmaydı | rapor sayfası | "uydurma" derken cümle kâğıttan kalkar, kızarır | seyirci hatayı anlatıcıyla aynı anda fark etsin |
| Şirketi Microsoft aldı | iki kutu, biri logo | büyük kutu kapanır, küçük olan içinde kalır | satın almak = içine almak |
| Üç ay sürdü | yükleme çubuğu | yüzde 99'da bekler | beklemenin sıkıntısı sayıdan iyi anlatır |

Kullanıcı bir sahneyi beğenmezse hareketi rastgele değiştirme. Önce **neyin anlaşılmadığını** sor ya da söyle, sonra nedeni aynı kalan başka bir hareket öner.

## Önce fikir

Cümlenin **fiilini** bul ve onu oynat. Sözü resimleme, **ne olduğunu göster**.

| Söz | Zayıf | Güçlü |
|---|---|---|
| Yapay zekâya sordum | robot simgesi | `sohbet`: soru yazılır, cevap harf harf gelir |
| Kimse okumadı | kitap simgesi | `uyari`: "ŞARTLARI OKUDUN MU?", imleç hemen EVET'e basar |
| Fiyat uçmuş | yukarı ok | `grafik: 'patla'`, AL işareti en tepeye konur: geç kalmış |
| Çok bekledim | saat | `yukleme` yüzde 99'da takılır, kızarır |
| Aklıma kazındı | beyin simgesi | `eylem: 'cak'`, çekiç üstünde AKLIM yazan bloğa çiviyi çakar |
| Sevmiyor gibiydi ama seviyordu | kalp simgesi | `golge: 'heart'`, önde kızgın yüz durur, gölgesi kalbe döner |
| Hayır dediler, sonra oldu | iki kart | `kart: 'HAYIR'`, `arka: 'EVET'`, sözünde döner |
| Yarısından fazlası | büyük yazı | `kuleler`: tablo yatar, kuleler yükselir |
| Aslında yokmuş | boş ekran | `bos`: kesik çizgili boş yer, dolmaz |

## Fiili oynat

`parca: {eylem: 'cak', nesne: 'FİKİR', an: 'kazındı'}`. Üç boyutlu nesne işi yapar, vuruş tam `an` sözüne düşer. **Her üç dört sahnede bir** kullan, aynısını iki kez kullanma.

| eylem | Ne olur | Hangi fiil |
|---|---|---|
| cak | çekiç çiviyi çakar | kazındı, yerleşti, ısrar etti, bitirdi |
| kur | harfli küpler düşüp `nesne` sözünü kurar (en çok 9 harf) | kurdu, yaptı, başladı, adını koydu |
| kopar | gerilen zincir kopar | ayrıldı, bıraktı, kurtuldu, dayanamadı |
| kilitle / ac | asma kilit kapanır / açılır | yasakladı, engelledi / izin verdi, çözdü |
| kapi | kapı açılır, ışık taşar, içeride `nesne` | fırsat, girdi, keşfetti, yeni dönem |
| domino | taşlar sırayla devrilir | yol açtı, peş peşe, zincirleme, çöktü |
| tart | `sol: 'PARA', sag: 'heart', agir: 'sag'` ağır olan iner | değer mi, seçti, karşılaştırdı, tercih |
| ara | büyüteç gezer, `nesne`yi bulur | aradı, buldu, fark etti, inceledi |
| calis / takil | dişliler döner / sıkışır | çalıştı, yürüdü / bozuldu, durdu |
| ez | pres `nesne`yi ezer | yıktı, baskı yaptı, yendi, mahvetti |
| cek | mıknatıs `nesne`leri toplar | çekti, topladı, kazandı, ilgi gördü |
| dus | zemin açılır, `nesne` düşer | kandırıldı, kaybetti, battı, tuzak |
| tirman | `nesne` basamakları çıkar | yükseldi, öğrendi, başardı, büyüdü |
| yak / sondur | ampul yanar / söner | anladı, aklına geldi / vazgeçti, bitti |
| bagla | fiş `nesne`ye takılır, ışık gelir | bağladı, entegre etti, çalıştırdı |
| doldur | kavanoz dolar, `nesne` etiketi, `kadar: 14` az dolar | birikti, doldu / yetmedi, az kaldı |
| sil | silgi `nesne` sözünü siler | sildi, unuttu, iptal etti |
| yut | büyük `sag`, küçük `nesne`yi yutar | satın aldı, yuttu, içine kattı |
| firlat | roket kalkar, üstünde `nesne` | çıktı, yayınladı, patladı, hızlandı |
| cogal | bir `nesne` 2, 4, 8, 16 olur | çoğaldı, yayıldı, kopyaladı |
| kum | kum saati, son tane `an` sözünde düşer | bekledi, sürdü, zaman doldu |

`nesne`, `sol`, `sag`: küçük harfli İngilizce ad simge olur (`'rocket'`), BÜYÜK HARF yazı olur (`'PARA'`), toplanan logo `'logo:sirket'` diye yazılır.

**Gölge doğruyu söyler:** `parca: {golge: 'heart', on: 'smiley-angry', an: 'seviyordu'}`. Önde `on` durur, duvarda kendi gölgesi vardır. `an` sözünde gölge başka bir şeye döner. Söylenen ile gerçek ayrıysa bunu kullan: gülüyor ama üzgün (`on: 'smiley', golge: 'smiley-sad'`), dost görünüyor ama değil (`on: 'user', golge: 'skull'`). Filmde bir kez.

`kur` ile film konusunu anlatan bir ad kur (`'2022'`, `'MARKA'`), "şey", "bir", "çok" gibi boş söz kurma. `an` sahnenin son sözü olmasın, yoksa vuruş görülmeden sahne geçer.

Uyan fiil yoksa zorlama, aşağıdaki parçalardan seç ya da kendi oyununu kur.

## Oyun kur

Hazır fiil yetmezse kendin kur. Sahnenin asıl öğesi yine **panodur** (kart, istem, grafik, belge...). `oyun` panonun içine yazılır, panonun üstünde ya da önünde **küçük nesneler** oynar. Boyu ve yeri motor ayarlar.

```js
d.sahne('Ama', {parca: {kart: 'KOCAMAN SORUN', renk: 'kotu', oyun: {
  yer: 'su',
  ne: {gemi: 'sailboat', dag: 'mdi:image-filter-hdr celik'},
  olan: [['gemi carp dag', 'kocaman'], ['gemi bat', 'var']],
}}});
```

Üç soru sor: **Nerede?** `yer`. **Kim var?** `ne`, en çok 3 nesne. **Ne oluyor?** `olan`, sırayla, her biri konuşmada geçen bir söze bağlı.

| yer | Nasıl görünür |
|---|---|
| zemin | panonun üst kenarı raf olur, nesneler üstünde durur |
| ucurum | aynı raf, sağdan düşen aşağıdaki basamağa iner |
| su | panonun önünden deniz geçer |
| yol | panonun önünden yol geçer |
| gok | nesne panonun sağ üst köşesinde uçar |

**ne:** `takma ad: 'simge'`. Simge İngilizce ad (`'robot'`), `'BÜYÜK HARF'` yazılı blok, `'kutu'` kapaklı kutu. Yanına renk (`vurgu krem kotu iyi celik koyu`), boy (`buyuk kucuk`) ya da `ters` (sola bakar) yazılabilir: `'car-profile kotu buyuk'`.

| Hareket | Ne olur |
|---|---|
| `a git b` · `a gel` · `a kac` | b'nin yanına gider · dışarıdan gelir · kadrajdan çıkar |
| `a carp b` · `a gec b` · `a birles b` | çarpar · sollar · yan yana kenetlenir |
| `a gir kutu` · `kutu kapan` | içine atlar · kapağı kapanır |
| `a dus` · `a zipla` · `a yuksel` | düşer · zıplar · havalanır |
| `a bat` · `a yat` · `a don` | suya batar · devrilir · kendi çevresinde döner |
| `a buyu` · `a kucul` · `a eri` · `a titre` | büyür · küçülür · erir · titrer |
| `a dagil` · `a patla` | parçalanır · patlar |

`kutu` yerine kutuya verdiğin takma adı yaz.

| Söz | Oyun |
|---|---|
| Rakibi geçti | yol: `'biz gec rakip'` |
| Parayı batırdım | su: `'para bat'` |
| Saklandı, kimse görmedi | zemin: `'ben gir kasa'`, sonra `'kasa kapan'` |
| İki şirket birleşti | zemin: `'a birles b'` |
| Bütçe eridi | zemin: `'butce eri'`, nesne `'BÜTÇE'` |
| Duvara tosladık | zemin: `'biz carp duvar'`, sonra `'biz dagil'` |
| Satışlar uçtu | gok: `'roket yuksel'` |

Kurallar:

- Filmde **bir iki kez**, en akılda kalacak cümlede. Her panoya koyarsan göz yorulur.
- Nesneleri bu konuşmadan çıkar. Tablodaki ve örnekteki oyunları olduğu gibi kopyalama, her film kendi oyununu kursun.
- Bir oyunda en çok 3 hareket. İlk hareketi sahnenin ilk iki sözüne bağlama, nesne önce görünsün. Son hareketi de sahnenin son sözüne bağlama, sonucu görülsün.
- Aynı sahnede `eylem` ya da `golge` varsa `oyun` koyma.

## Parçalar

Bir sahnede bir parça çoğu zaman yeter. İki parça ilişki anlatır: `parca: [{...}, {...}]`, ışık birinciden ikinciye gider. En çok dört.

| Parça | Yazılışı |
|---|---|
| simge | `{simge: 'robot'}` İngilizce ad, kendisi iner: robot, brain, money, clock, warning, lightbulb, gear, lock, device-mobile (cep telefonu), video-camera, rocket, trophy, house, heart... |
| adet | `{adet: 4, simge: 'rocket'}` sayarak yanar, en çok 60 |
| kisi | `{kisi: 1}` ya da `{kisi: 4, adlar: ['ALİ', 'SEN']}` ışıklı odada siluet |
| kart | `{kart: 'HAYIR', alt: 'kısa açıklama'}` büyük sözlü kart |
| dugme | `{dugme: 'BAŞLAT', an: 'bastım'}` o sözde basılır |
| sohbet | `{sohbet: [['ben', 'bot yap'], ['o', 'yaptım bile', 'söz']], baslik: 'yapay zeka'}` en çok 4 kısa mesaj |
| istem | `{istem: 'bana bir oyun yap', an: 'dedim'}` harf harf yazılır, o sözde gönderilir |
| uyari | `{uyari: 'Her şey silinsin mi?', dugmeler: ['HAYIR', 'EVET'], an: 'bastım'}` imleç **son** düğmeye basar. Kötüyse `kotu: true` |
| kod | `{kod: ['if (para) {', '  al()', '}'], vurgu: 2, an: 'baktım'}` 2. satır öne kalkar |
| belge | `{belge: 'KULLANIM ŞARTLARI', cumle: 'Verileriniz satılabilir.', an: 'satılabilir'}` cümle kâğıttan kalkar |
| liste | `{liste: [['ucuz', true, 'ucuz'], ['iyi', false, 'iyi']], baslik: 'sonuç'}` tik ve çarpı, sözü gelen satır yanar |
| sayi | `{sayi: 86, once: '%', alt: 'yeni alanlar', an: 'seksen'}` sayarak gelir, yıl da olur |
| tablo | `{tablo: [['', 'ESKİ', 'YENİ'], ['HIZ', 12, 40], ['FİYAT', 5, 9]], yak: [['HIZ', 'YENİ', 'hızlı'], ['FİYAT', 'YENİ', 'pahalı', 'kotu']]}` sözü gelen hücre öne çıkar |
| kuleler | `{kuleler: [['ESKİ', 39], ['YENİ', 61, 'yeni']], birim: '%'}` karşılaştırma |
| grafik | `{grafik: 'patla', isaret: 'AL', an: 'al'}` yönler: yukari, asagi, dalgali, patla |
| kesisim | `{kesisim: ['KISA', 'UZUN'], an: 'kesişince'}` iki çizgi kesişir |
| yukleme | `{yukleme: 'HAZIRLANIYOR', kadar: 99, an: 'takıldı'}` |
| resim | `{resim: 'editor', baslik: 'VS Code'}` toplanan gerçek görüntü, logo ya da kullanıcının resmi |
| bos | `{bos: 'UYGULAMA'}` olması gereken ama olmayan şey |
| logo | `{logo: 'sirket'}` toplanan gerçek logo |
| video | `{video: 'kayit.mp4', basla: 3, baslik: 'deneme'}` kullanıcının videosu |
| telefon | `{telefon: [['Annem', 'Neredesin?', 'mesaj'], ['Banka', 'Kartın kapandı', 'banka']]}` bildirimler düşer, en çok 3 |
| akis | `{akis: [{ad: 'SES', simge: 'microphone', an: 'ses'}, {ad: 'FİLM', simge: 'film-strip', an: 'film'}]}` adımlar sırayla bağlanır, 2 ile 5 arası |
| yillar | `{yillar: [['2019', 'kuruldu', 'kurdu'], ['2024', 'satıldı', 'sattı']]}` ışık yıldan yıla gider |
| harita | `{harita: ['İstanbul', {yer: 'Boston', an: 'Amerika'}]}` gerçek harita, yerler arasına yol çizilir |

Hepsinde: `ad: 'KISA ETİKET'` altına ad yazar. İkinci parçada `an: 'söz'` o parçayı o sözde getirir. `simge`, `adet`, `kart`, `dugme` için `renk`: `krem vurgu koyu kotu iyi`.

## Olay

`olay: [['söz', 'iş']]` parçanın içine yazılır. Filmi canlı yapan budur, sahnelerin yarısında olsun.

`onay` yeşil tik · `carpi` kırmızı çarpı · `kizar` kötüye döner · `sars` titrer · `parla` ışır · `son` söner, işi biter · `dagil` kırılıp dağılır · `don` arkasını döner (`arka: 'EVET'` ister. Ekranda arkası kalır, akılda kalacak sözü arkaya yaz) · `yaklas` kamera içine girer

## Sahne ayarları

| Ayar | Ne |
|---|---|
| `yazi` | `'ÇOK [GELİŞMİŞ]'` En çok 3-4 kelime. `[ ]` içi renkli kutu olur. Kelimeler söylendikçe yanar, o yüzden sahnede **geçen** kelimeleri seç |
| `arasi` | `arasi: 'VS'` iki parçanın arasına yazılır |
| `yayil` | `yayil: 'herkes'` o sözde ışık dağılır, çevredeki onlarca pencere tek tek yanar. Büyüme, yayılma, "çok" için. Filmde **bir kez** |
| `ad`, `geri` | Bir sahneye `ad: 'bot'` ver, sonra `d.sahne('Meğer', {geri: 'bot', yazi: 'HEPSİ BU', olay: [['bu', 'son']]})` ile oraya dön. Baştaki şeyin değişmiş dönmesi güçlü bir sondur |

Arka plan, beliriş ve kamera geçişi her sahnede **kendiliğinden değişir**, bunlar için bir şey yazma. Yalnız bir sahnenin arkasında konuyla ilgili dev bir nesne istiyorsan `fon: 'skull'` gibi simge adı ver, filmde bir iki kez. Arkada bir fiil de oynayabilir: `fon: {eylem: 'calis', an: 'söz'}` öndeki simgenin arkasında dev çarklar döndürür. Filmde bir kez, önünde `eylem` olmayan sahnede.

**Ses efektleri** harekete göre kendiliğinden gelir (geçiş, tık, vuruş, mesaj), konuşmanın altında kalır. Bir şey yazma. Kullanıcı istemezse: `d.film({efekt: false})`.

40 saniyeden uzun filmin sonunda `d.harita('Sonuçta', {yazi: 'HEPSİ [BAĞLI]'})` bütün yolu yukarıdan gösterir.

## Ritim

- Sahne 2 ile 4 saniye. Uzun cümleyi anlamın döndüğü sözden ("ama", "sonra", "meğer") böl. 1,2 saniyeden kısa cümleyi yanındaki sahneye kat.
- Karta ve yazıya dolgu söz yazma ("biliyor musunuz", "hani", "böyle"). Cümlenin bilgisini taşıyan adı ya da sayıyı yaz.
- **Az yazı.** Sahnelerin yarısında `yazi` olmasın, parça kendi anlatsın. Yazı yalnız önemli sözde.
- Art arda aynı parçayı kullanma. En çok kullanılan simge bile filmin üçte birini geçmesin.
- İlk sahne iki saniyede konuyu söylesin. En büyük an bir tane: `yayil`, `dagil` ya da `don` ona saklansın.
- "Enerjik" denirse sahneleri kısalt (1,5-2,5 sn). "Sakin" denirse uzat (3-4 sn), `belge`, `kisi`, `resim` kullan.

## Resme bakınca sor

1. Sesi kapatsam bu sahne ne olduğunu anlatıyor mu? Anlatmıyorsa parçayı değiştir. Duran bir simge yerine fiili oynatan bir `eylem` ya da `oyun` olur mu?
2. Ekranda konuşmada olmayan bir sayı ya da iddia var mı? Varsa sil.
3. Art arda iki sahne birbirine benziyor mu?
4. Kırmızı yalnız kötü şeyde, yeşil yalnız iyi şeyde mi?
5. Büyük an ötekilerden farklı mı?
