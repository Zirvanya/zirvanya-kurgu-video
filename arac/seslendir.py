# /// script
# requires-python = ">=3.10,<3.15"
# dependencies = ["edge-tts==7.4.3"]
# ///
# Yazıyı sese çevirir. Microsoft Edge'in sesli okuma servisini kullanır: internet ister, okunacak yazı Microsoft'a gider.
# Kullanım: seslendir.py <iş.json>  [{"metin", "ses", "hiz", "cikti"}]
import asyncio, json, sys
import edge_tts
sys.stdout.reconfigure(encoding='utf8')

async def oku(j):
    for deneme in range(3):
        try: await edge_tts.Communicate(j['metin'], j['ses'], rate=j.get('hiz', '+0%')).save(j['cikti']); return
        except Exception:
            if deneme == 2: raise
            await asyncio.sleep(2 + deneme * 3)

async def hepsi(J):
    for j in J: await oku(j)
asyncio.run(hepsi(json.load(open(sys.argv[1], encoding='utf8'))))
