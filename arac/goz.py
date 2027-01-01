# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["onnxruntime", "tokenizers==0.21.4", "pillow", "numpy"]
# ///
# Aracın gözü: inen resimleri aranan söze uygunluğuna göre sıralar, içindeki şeyin yerini bulur.
# Girdi: iş dosyası (json). Her satır: {"is": "sirala", "ara": "...", "dosyalar": [...]} ya da {"is": "bul", "dosya": "...", "sozler": [...]}
import json, os, re, sys, urllib.request
sys.stderr.reconfigure(encoding='utf8')
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = 120_000_000
YUVA = os.path.join(os.path.expanduser('~'), '.cache', 'zirvanya-kurgu-video')
CLIP = 'https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/main/'

OWL = 'https://huggingface.co/onnx-community/owlv2-base-patch16-ensemble-ONNX/resolve/main/'

def model(ad, ev=CLIP, on=''):
    f = os.path.join(YUVA, on + os.path.basename(ad).replace('model_', ''if on else 'model_'))
    if not os.path.exists(f):
        os.makedirs(YUVA, exist_ok=True); print('  göz modeli iniyor (ilk seferde):', os.path.basename(ad), file=sys.stderr, flush=True)
        urllib.request.urlretrieve(ev + ad, f + '.yarim'); os.replace(f + '.yarim', f)
    return f

class Goz:
    def __init__(s):
        import onnxruntime as ort; from tokenizers import Tokenizer
        s.r = ort.InferenceSession(model('onnx/vision_model_quantized.onnx'), providers=['CPUExecutionProvider'])
        s.y = ort.InferenceSession(model('onnx/text_model_quantized.onnx'), providers=['CPUExecutionProvider'])
        s.t = Tokenizer.from_file(model('tokenizer.json'))
    def resim(s, f):
        im = Image.open(f).convert('RGB'); k = 224 / min(im.size); im = im.resize((max(224, round(im.width * k)), max(224, round(im.height * k))), Image.BICUBIC)
        # Uzun resimde özne kenarda kalabilir: kısa kenarı doldurmak yerine tamamını kareye sığdırıp ortalamasını al.
        a, b = (im.width - 224) // 2, (im.height - 224) // 2; o = []
        for x in (im.crop((a, b, a + 224, b + 224)), Image.open(f).convert('RGB').resize((224, 224), Image.BICUBIC)):
            v = (np.asarray(x, np.float32) / 255 - [.48145466, .4578275, .40821073]) / [.26862954, .26130258, .27577711]; o.append(v.transpose(2, 0, 1))
        e = s.r.run(None, {'pixel_values': np.stack(o).astype(np.float32)})[0]; e = (e / np.linalg.norm(e, axis=1, keepdims=True)).mean(0); return e / np.linalg.norm(e)
    def yazi(s, L):
        o = []
        for x in L: e = s.y.run(None, {'input_ids': np.array([s.t.encode(x).ids[:77]], np.int64)})[0][0]; o.append(e / np.linalg.norm(e))
        return np.stack(o)

class Bulucu:
    """Yazıyla söylenen şeyin resimdeki yerini bulur: 'ship', 'clock', 'man with hat'."""
    def __init__(s):
        import onnxruntime as ort; from tokenizers import Tokenizer
        s.m = ort.InferenceSession(model('onnx/model_quantized.onnx', OWL, 'owlv2_'), providers=['CPUExecutionProvider']); s.t = Tokenizer.from_file(model('tokenizer.json', OWL, 'owlv2_')); s.t.no_padding()
    def bul(s, f, sozler):
        im = Image.open(f).convert('RGB'); S = s.tara(im, sozler); W, H = im.size
        zor = [i for i, q in enumerate(S) if not q or q[0][4] < .3] # küçük şeyler: resim büyütülüp parça parça bakılır
        if zor and max(W, H) > 500:
            en, boy = round(W * .56), round(H * .7) if W > H * 1.3 else H
            en = en if W >= H * .8 else W; boy = boy if W >= H * .8 else round(H * .56)
            for x0 in sorted({0, W - en}):
                for y0 in sorted({0, H - boy}):
                    for i, q in zip(zor, s.tara(im.crop((x0, y0, x0 + en, y0 + boy)), [sozler[i] for i in zor])):
                        for a, b, c, d, p in q:
                            if (a < .01 and x0) or (c > .99 and x0 + en < W) or (b < .01 and y0) or (d > .99 and y0 + boy < H): continue
                            S[i].append([round((x0 + a * en) / W, 4), round((y0 + b * boy) / H, 4), round((x0 + c * en) / W, 4), round((y0 + d * boy) / H, 4), p])
            for i in zor: S[i] = s.ayikla(S[i])
        return {'yerler': S}
    def ayikla(s, Q):
        Q = sorted(Q, key=lambda q: -q[4]); al = lambda q: max(0, q[2] - q[0]) * max(0, q[3] - q[1]); S = []
        for b in Q:
            if b[4] >= Q[0][4] * .35 and al(b) > 1e-5 and not any(al([max(b[0], q[0]), max(b[1], q[1]), min(b[2], q[2]), min(b[3], q[3])]) > .62 * min(al(b), al(q)) for q in S): S.append(b)
        return S[:8]
    def tara(s, im, sozler):
        n = max(im.size); k = Image.new('RGB', (n, n), (128, 128, 128)); k.paste(im, (0, 0)); x = (np.asarray(k.resize((960, 960), Image.BICUBIC), np.float32) / 255 - [.48145466, .4578275, .40821073]) / [.26862954, .26130258, .27577711]
        I = np.zeros((len(sozler), 16), np.int64); A = I.copy()
        for i, q in enumerate(sozler): e = s.t.encode('a photo of a ' + q).ids[:16]; I[i, :len(e)] = e; A[i, :len(e)] = 1
        C = dict(zip([o.name for o in s.m.get_outputs()], s.m.run(None, {'input_ids': I, 'attention_mask': A, 'pixel_values': x[None].transpose(0, 3, 1, 2).astype(np.float32)}))); L = 1 / (1 + np.exp(-C['logits'][0])); B = C['pred_boxes'][0] * n; son = []
        for i in range(len(sozler)):
            S = []
            for j in np.argsort(-L[:, i])[:60]:
                p = float(L[j, i])
                if p < .1: break
                c = B[j]; b = [float(np.clip(v / w, 0, 1)) for v, w in zip((c[0] - c[2] / 2, c[1] - c[3] / 2, c[0] + c[2] / 2, c[1] + c[3] / 2), [im.width, im.height] * 2)]; S.append([round(v, 4) for v in b] + [round(p, 3)])
            son.append(s.ayikla(S))
        return son

# Açık arşivlerde çıplaklık ve ağır hastalık fotoğrafı da var. Onlara benzeyen hiç önerilmez.
AYIP = ['a photo of a naked person, nudity', 'a nude painting or sculpture', 'a wound, disease, corpse, surgery, medical photo', 'a photo of a person wearing clothes', 'a photo of an object', 'a landscape or building photo', 'an animal']
J = json.load(open(sys.argv[1], encoding='utf8')); goz = None; bulucu = None; C = []
for i, j in enumerate(J):
    try:
        if j['is'] == 'sirala':
            goz = goz or Goz(); E = []
            for f in j['dosyalar']:
                try: E.append(goz.resim(f))
                except Exception: E.append(None)
            K = goz.yazi(AYIP); A = [None if e is None else K @ e for e in E]; tip = re.search(r'brain|anatom|skelet|skull|medic|heart|organ|surg|disease', j['ara'], re.I)
            E = [None if e is None or (max(k[0], k[1]) - k[3:].max() > .01 and max(k[0], k[1]) > .235) or (not tip and k[2] - k[3:].max() > .025) else e for e, k in zip(E, A)]
            T = goz.yazi([x for x in (j['ara'], j.get('tarif') or 'a photo of ' + j['ara'], 'a page of text, a book page, a document scan', 'a blurry bad photo, a logo, a screenshot with text')]); C.append({'not': [None if e is None else round(float(max(e @ T[0], e @ T[1]) - .35 * max(0, e @ T[2] - .2) - .2 * max(0, e @ T[3] - .2)), 4) for e in E]})
        elif j['is'] == 'bul': bulucu = bulucu or Bulucu(); C.append(bulucu.bul(j['dosya'], j['sozler']))
    except Exception as e: C.append({'hata': str(e)[:200], 'not': 0})
json.dump(C, open(sys.argv[1] + '.sonuc', 'w', encoding='utf8'))
