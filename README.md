# Zırvanya Kurgu Video

Ses kaydını ver, bitmiş videosunu al. Kaydın yoksa konuyu söyle, metni de sesi de üretir. Kurguyu [OpenCode](https://opencode.ai) içindeki ücretsiz bir yapay zekâ yapar.

Işık, kamera, renk, hareket, geçiş ve ses efektleri **motorun** işi. Model yalnız fikri bulur: hangi sözde ne görünsün, o anda ne olsun. Küçük ve ücretsiz modeller bu yüzden düzgün film çıkarır. Örnek: `ornek/motion.mp4`.

## Kurulum

**[Zip dosyasını indir](https://github.com/Zirvanya/zirvanya-kurgu-video/archive/refs/heads/main.zip)**, sağ tıkla, "Tümünü ayıkla" de.

**Windows:** klasördeki `kur` dosyasına çift tıkla. Node.js, ffmpeg, uv ve OpenCode eksikse kurar. "Windows kişisel bilgisayarınızı korudu" yazısı çıkarsa bunun nedeni dosyanın imzasız olmasıdır. İçini Not Defteri'yle açıp okuyabilirsin. Devam etmek için "Ek bilgi", sonra "Yine de çalıştır".

**Mac:** [Homebrew](https://brew.sh) ve [OpenCode](https://opencode.ai) kur, sonra Terminal'de klasörün içinde:

```
brew install node ffmpeg uv
npm ci
node studyo.mjs kontrol
```

Chrome ya da Edge gerekir. İlk videoda konuşmayı yazıya döken model iner (yaklaşık 1,5 GB, bir kez).

## Kullanım

OpenCode'da bu klasörü aç, "video yapalım" yaz. Gerisini o sorar:

| Durak | Ne olur |
|---|---|
| Ses | Kaydını `ses` klasörüne koyarsın ya da Ahmet veya Emel okur |
| Hava | Konuşmana uyan çeşidi önerir: gezinti, veri, hikâye, sistem, tanıtım |
| Plan | Kaydın tamamı için hangi sözde ne olacağını ve nedenini gösterir |
| Pilot | İlk 20 saniyeyi çeker, beğenirsen sürer |
| Film | `videolar/<ad>/film.mp4` |

Beğenmediğin yeri aynı sohbette söyle: "8. saniyede logoyu göster, sayıyı daha geç getir." Yarım kalırsa "devam et" yaz. Uzun kaydı araç birer dakikalık bölümlere ayırır, sonunda birleştirir.

Kendi fotoğrafını ya da ekran kaydını `videolar/<ad>/` içine koyup söylersen filmde kullanır.

## Bilmen gerekenler

- **Ücretsiz model** OpenCode'un sunduğu, sınırı olan bir hizmet. Sınır dolarsa iş kaybolmaz. Model kalkarsa listeden başkasını seç ya da `opencode.json` içindeki adı değiştir.
- **Gizlilik:** ses kaydın bilgisayarından çıkmaz. Konuşmanın yazısı ve filmin kareleri modele gider. Gizli bir şey okuma.
- **Ahmet ve Emel** Microsoft Edge'in sesleridir, okunacak metin Microsoft'a gider. Resmî bir hizmet değildir, bir gün durabilir. Kazanç getiren işte resmî yolu Azure Speech'tir. Videonda sesin yapay olduğunu belirt.
- **Resimler** Wikimedia Commons, Wikipedia, Openverse ve müze arşivlerinden, serbest lisansla gelir. Sahipleri `videolar/<ad>/malzeme/KAYNAK.md` dosyasında yazar. Yayımlamadan o listeye bak, CC BY resimlerin sahibini video açıklamasına ekle.
- **Logolar ve site görüntüleri** sahiplerinindir. Yalnız o ürünü anlatırken kullan, seni destekliyormuş gibi gösterme.
- Bilgisayarın zorlanırsa klasöre `yerel.json` adıyla `{"incelik": 12}` yazan bir dosya koy, çekim hızlanır.

## Klasörler

| | |
|---|---|
| `motor` | Dünya, ışık, kamera, parçalar. Yeni çeşit `cesit.js`, yeni parça `parca2.js`, yeni fiil `eylem2.js` |
| `arac` | Ses temizleme, döküm, arama, ses efekti, çekim, denetim |
| `rehber`, `AGENTS.md` | Modelin okuduğu yönetmenlik bilgisi |
| `ornek` | Örnek film ve sahnesi |

## Lisans

Kod MIT. Kullandıkları: three.js MIT, playwright-core Apache 2.0, faster-whisper MIT, edge-tts LGPL 3.0, CLIP MIT, OWLv2 Apache 2.0, yazı tipleri OFL 1.1, harita Natural Earth (kamu malı).
