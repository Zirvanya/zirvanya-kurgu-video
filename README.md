# Zırvanya Kurgu Video

Ses kaydını ver, bitmiş videosunu al. Kaydın yoksa konuyu söyle, metni de sesi de üretir. Kurguyu [OpenCode](https://opencode.ai) içindeki ücretsiz bir yapay zekâ yapar.

Işık, kamera, renk, hareket, geçiş ve ses efektleri **motorun** işi. Model yalnız fikri bulur: hangi sözde ne görünsün, o anda ne olsun. Küçük ve ücretsiz modeller bu yüzden düzgün film çıkarır.

[![Örnek filmden kareler](ornek/onizleme.jpg)](ornek/motion.mp4)

Kareler `ornek/motion.mp4` filminden. Sesi de görüntüsü de stüdyodan çıktı.

## Kurulum

**1. [Zip dosyasını indir](https://github.com/Zirvanya/zirvanya-kurgu-video/archive/refs/heads/main.zip)** ve masaüstüne çıkar (sağ tıkla, "Tümünü ayıkla"). Çıkan klasör stüdyonun kendisidir, ayrıca klasör oluşturma.

**2. Kurulum dosyasına bir kez çift tıkla.** Eksik olan her şeyi kurar: Node.js, ffmpeg, uv, OpenCode ve stüdyonun paketleri. Mac'te Homebrew ve Chrome da yoksa onları da.

| | Dosya | Uyarı çıkarsa |
|---|---|---|
| Windows | `kur` | "Ek bilgi", sonra "Yine de çalıştır" |
| Mac | `kur-mac` | Sistem Ayarları, Gizlilik ve Güvenlik, "Yine de Aç" |

Uyarının nedeni dosyanın imzasız olmasıdır. İçi düz yazıdır, açıp okuyabilirsin.

**3. Kurulum bitince OpenCode açılır. Proje olarak bu klasörü seç, "video yapalım" yaz.** Model klasördeki yönergeyi kendisi okur.

Sonraki videolarda OpenCode'u kendin aç, yalnız 3. adım var. İlk videoda konuşmayı yazıya döken model iner (yaklaşık 1,5 GB, bir kez).

## Kullanım

"Selam" yazman yeter. Zırvanya kanalının seçilmiş kişisi olarak karşılanırsın, sonra söz sende: ne anlatmak istediğini ve tarzını rahatça yaz. Hepsini tek mesajda da verebilirsin:

> ses klasöründeki kayit.wav dosyasından enerjik bir YouTube videosu yap

| Adım | Ne olur |
|---|---|
| Ses | Kaydını `ses` klasörüne koyarsın ya da Ahmet veya Emel okur |
| Tarz | Yazdığına göre çeşidi seçer: gezinti, veri, hikâye, sistem, tanıtım |
| Plan | Kaydın tamamı için hangi sözde ne olacağını ve nedenini gösterir |
| Pilot | İlk 20 saniyeyi çeker, beğenirsen sürer |
| Film | `videolar/<ad>/film.mp4` |

Beğenmediğin yeri aynı sohbette söyle: "8. saniyede logoyu göster, sayıyı daha geç getir." Yarım kalırsa "devam et" yaz. Uzun kaydı araç birer dakikalık bölümlere ayırır, sonunda birleştirir.

Kendi fotoğrafını ya da ekran kaydını `videolar/<ad>/` içine koyup söylersen filmde kullanır.

Claude Code, Codex ya da Cursor gibi klasör okuyup komut çalıştırabilen başka bir araç da kullanabilirsin, orada kendi hesabın ve limitin geçer. OpenCode dışında denenmedi.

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
