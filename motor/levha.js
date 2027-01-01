// Levha: kalın, yuvarlak köşeli panel. Uykuda soluk durur; ışık gelince çerçevesi dolanarak yanar, sonra içi aydınlanır.
import * as THREE from 'three';
import {PX, doku, renk} from './cizim.js';
import {rast, sinir} from './zaman.js';

const KARIS = {transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, toneMapped: false};
const SDF = 'float sd(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }';
const HALE = 2.4;

/** Üçgenleri ayrı düzlem: kırılınca parçalar dağılır. */
function kirikDuzlem(w, h) {
  const g = new THREE.PlaneGeometry(w + HALE * 2, h + HALE * 2, Math.max(4, Math.round(w * 1.6)), Math.max(4, Math.round(h * 1.6))).toNonIndexed(), p = g.attributes.position, m = new Float32Array(p.count * 3), r = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i += 3) { const a = [0, 1, 2].reduce((s, j) => [s[0] + p.getX(i + j) / 3, s[1] + p.getY(i + j) / 3], [0, 0]); for (let j = 0; j < 3; j++) { m.set([a[0], a[1], 0], (i + j) * 3); r.set([rast(i), rast(i + 1), rast(i + 2), rast(i * 7 + 5)], (i + j) * 4); } }
  g.setAttribute('orta', new THREE.BufferAttribute(m, 3)); g.setAttribute('sans', new THREE.BufferAttribute(r, 4)); return g;
}
const kose = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; r = Math.min(r, a, b); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };

export class Levha {
  /** ciz(x, w, h): yüzün resmi. golge: arkasına düşen yumuşak gölge. kesik: boş yuva çizgisi */
  constructor(ata, w, h, ciz, {r = .22, kal = .16, zemin = '#223', cizgi = '#456', yanik = '#fff', golge = 1, kesik = 0, kenar = .035, px = PX, yay = 1, ic = 0} = {}) {
    Object.assign(this, {en: w, boy: h}); this.g = new THREE.Group(); ata.add(this.g); this.dk = ciz ? doku(w * px, h * px, ciz) : null; this.px = px; this.r0 = renk(yanik);
    const u = this.u = {uy: {value: new THREE.Color(0)}, dk: {value: this.dk}, var_: {value: ciz ? 1 : 0}, yari: {value: new THREE.Vector2(w / 2, h / 2)}, r: {value: Math.min(r, w / 2, h / 2)}, al: {value: 1}, isik: {value: 1}, gri: {value: 0}, il: {value: 1}, sfk: {value: 0}, bas: {value: new THREE.Vector2(-w / 2, 0)}, hale: {value: 0}, kr: {value: this.r0.clone()}, cz: {value: renk(cizgi)}, kal: {value: kenar}, kir: {value: 0}, boya: {value: 0}, kesik: {value: kesik}, tara: {value: -9}, par: {value: 0}, yay: {value: yay}};
    this.on = new THREE.Mesh(kirikDuzlem(w, h), new THREE.ShaderMaterial({...KARIS, depthWrite: false, side: THREE.FrontSide, uniforms: u, vertexShader: `attribute vec3 orta; attribute vec4 sans; uniform float kir; varying vec2 p; varying float vk;
      void main(){ p = position.xy; vk = kir; vec3 q = position; if (kir > 0.) { float t = kir * (.6 + .8 * sans.x); vec3 e = position - orta; float a = t * 7. * (sans.y - .5), b = t * 6. * (sans.z - .5); e.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * e.xz; e.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * e.yz; q = orta + e + vec3(orta.x * 1.1 * t + (sans.y - .5) * 2.4 * t, orta.y * .7 * t + 1.6 * t * sans.z - 5. * t * t, 3.4 * t * sans.w); } gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
      fragmentShader: `uniform sampler2D dk; uniform vec2 yari, bas; uniform float sfk, yay, var_, r, al, isik, gri, il, hale, kal, boya, kesik, tara, par; uniform vec3 kr, cz, uy; varying vec2 p; varying float vk; ${SDF}
      float cevre(vec2 q){ vec2 a = q / yari; float W = yari.x * 2., H = yari.y * 2.; vec2 o = yari - abs(q); if (o.y < o.x) return a.y > 0. ? q.x + yari.x : W + H + yari.x - q.x; return a.x > 0. ? W + yari.y - q.y : 2. * W + H + q.y + yari.y; }
      void main(){ float d = sd(p, yari, r), aa = max(fwidth(d), .0005), ic = 1. - smoothstep(-aa, 0., d), P = 4. * (yari.x + yari.y), c0 = cevre(p), f = abs(c0 - cevre(bas)); f = min(f, P - f) / (P * .5);
        float yn = il >= 1. ? 1. : 1. - smoothstep(il - .015, il, f), bs = il > 0. && il < 1. ? exp(-pow((f - il) * P * .5 / .55, 2.)) : 0.;
        vec3 c = cz * .5; if (var_ > .5) c = texture2D(dk, p / (yari * 2.) + .5).rgb; float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, vec3(l), gri); c = mix(c, kr * (l * 1.25 + .02), boya); c = mix(uy, c, mix(min(isik, 1.), 1., sfk)) * max(isik, 1.); c += kr * .55 * exp(-pow((p.y - tara) / .32, 2.)); c += c * par;
        float ce = smoothstep(-kal - aa, -kal, d) * ic, a = ic * var_; if (kesik > 0.) ce *= step(.42, fract(c0 / kesik));
        c = mix(c, cz * (.35 + .65 * isik), ce * (1. - min(1., hale) * yn)); c = mix(c, kr * 1.55, ce * min(1., hale) * yn); a = max(a, ce * (kesik > 0. ? .8 : 1.)); c += kr * bs * 3. * smoothstep(.22, 0., abs(d)) * step(d, 0.) * min(1., hale);
        float s = 1. / 2.4, y = max(d, 0.), sol = smoothstep(${HALE.toFixed(1)}, ${(HALE * .4).toFixed(2)}, y); vec3 e = kr * hale * (1. - ic) * sol * (.34 * exp(-y * 10.) + .095 * exp(-y * 2.6)) * yay * yn + kr * bs * 1.6 * exp(-y * y * 9.) * (1. - ic) * min(1., hale); float o = al * (1. - smoothstep(.55, 1., vk)); if (vk > 0. && d > 0.) discard; gl_FragColor = vec4((c * a + e) * o, a * o); }`}));
    this.on.position.z = .004; this.on.renderOrder = 3 + ic * 3; this.g.add(this.on); this.on.frustumCulled = true;
    if (kal && ciz) {
      const e = new THREE.ExtrudeGeometry(kose(w - .012, h - .012, r), {depth: kal, bevelEnabled: false, curveSegments: 10}); e.translate(0, 0, -kal);
      this.gv = new THREE.Mesh(e, new THREE.ShaderMaterial({...KARIS, uniforms: {uy: u.uy, z: {value: renk(zemin)}, kr: u.kr, isik: u.isik, al: u.al, hale: u.hale}, vertexShader: 'varying vec3 n; varying float z0; void main(){ n = normalize(normalMatrix * normal); z0 = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 z, kr, uy; uniform float isik, al, hale; varying vec3 n; varying float z0; void main(){ if (al < .02) discard; vec3 c = mix(uy * .8, z, isik) * (.55 + .55 * max(n.y, 0.) + .35 * max(n.x, 0.)) + kr * min(1., hale) * .30 * smoothstep(-.5, 0., z0) * (1. - abs(n.z)); gl_FragColor = vec4(c * al, al); }`})); this.gv.renderOrder = 2 + ic * 3; this.g.add(this.gv);
    }
    if (golge) { this.gl = new THREE.Mesh(new THREE.PlaneGeometry(w + 3.4, h + 3.4), new THREE.ShaderMaterial({...KARIS, depthWrite: false, uniforms: {yari: u.yari, r: u.r, al: u.al, g: {value: golge}}, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec2 yari; uniform float r, al, g; varying vec2 p; ${SDF} void main(){ float d = sd(p, yari, r + .2); gl_FragColor = vec4(0., 0., 0., .62 * al * g * pow(1. - smoothstep(-.9, 1.5, d), 1.6)); }`})); this.gl.material.golge = 1; this.gl.position.set(ic ? .06 : .16, ic ? -.16 : -.42, -kal - .34); this.gl.renderOrder = 1 + ic * 3; if (ic) this.gl.material.depthTest = false; this.g.add(this.gl); }
  }
  /** Yüzü yeniden çizer (yalnız içerik değişince). */
  ciz(anahtar, f) { if (this.son === anahtar) return; this.son = anahtar; const x = this.dk.x, {width: w, height: h} = x.canvas; x.clearRect(0, 0, w, h); f(x, w, h); this.dk.needsUpdate = true; }
  /** uyan: 0 uykuda, 1 yanık. sondu: işi bitmiş, soluk ama okunur. */
  durum(uyan, {hale = 1, taban = .2, il = uyan} = {}) { this.u.isik.value = taban + (1 - taban) * sinir(uyan * 1.6 - .6); this.u.gri.value = .55 * (1 - uyan); this.u.il.value = il; this.u.hale.value = hale * sinir(uyan * 3); }
  set al(v) { this.u.al.value = v; this.g.visible = v > .004; }
  kir(k) { this.u.kir.value = k; if (this.gv) this.gv.visible = k <= 0; if (this.gl) this.gl.visible = k <= 0; if (k >= 1) this.g.visible = false; }
}

/** Tek renk yazı: zeminsiz, ışıyabilir. */
export class Harf {
  constructor(ata, s, boy, r, {ag = 800, aile, satir = 1.12, hiza = 'center', parlak = 1} = {}) {
    this.g = new THREE.Group(); ata.add(this.g); this.boy0 = boy; this.o = {ag, aile, satir, hiza}; const u = this.u = {dk: {value: null}, r: {value: renk(r)}, al: {value: 1}, par: {value: parlak}, sil: {value: 1}};
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({...KARIS, depthWrite: false, uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D dk; uniform vec3 r; uniform float al, par, sil; varying vec2 v; void main(){ float a = texture2D(dk, v).a * al * smoothstep(sil + .02, sil - .02, v.x); gl_FragColor = vec4(r * par * a, a); }'})); this.m.renderOrder = 8; this.g.add(this.m); this.metin(s);
  }
  metin(s) {
    if (this.s === s) return; this.s = s; const px = 200, {ag, aile, satir, hiza} = this.o, L = String(s).split('\n'), x0 = document.createElement('canvas').getContext('2d'); x0.font = `${ag} ${px}px "${aile ?? 'bk-yazi'}", sans-serif`; const W = Math.max(...L.map((a) => x0.measureText(a).width)), w = W + 60, h = px * (1.5 + (L.length - 1) * satir), k = this.boy0 / (px * .72);
    this.u.dk.value?.dispose(); this.u.dk.value = doku(w, h, (x) => { x.font = x0.font; x.fillStyle = '#fff'; x.textAlign = hiza; L.forEach((a, i) => x.fillText(a, hiza === 'center' ? w / 2 : hiza === 'left' ? 30 : w - 30, px * (1.08 + i * satir))); }); this.m.scale.set(w * k, h * k, 1); this.en = W * k; this.boy = (px * .72 + (L.length - 1) * satir * px) * k; this.m.position.set(hiza === 'left' ? this.en / 2 : hiza === 'right' ? -this.en / 2 : 0, -.03 * px * k, 0);
  }
  set al(v) { this.u.al.value = v; this.g.visible = v > .004; }
}

/** Işık yolu: ucu parlayarak uzar, geçince soluk iz kalır. */
export class Yol {
  constructor(ata, N, r, kal = .035, {r0 = r, uclar = [0, 0]} = {}) {
    this.e = new THREE.CatmullRomCurve3(N.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); const u = this.u = {r: {value: renk(r)}, r0: {value: renk(r0)}, il: {value: 0}, guc: {value: 1}, nb: {value: -1}, boy: {value: this.e.getLength()}};
    this.m = new THREE.Mesh(new THREE.TubeGeometry(this.e, 90, kal, 8), new THREE.ShaderMaterial({...KARIS, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 r, r0; uniform float il, guc, nb, boy; varying vec2 v; void main(){ if (v.x > il) discard; vec3 c = mix(r0, r, v.x); float b = (il - v.x) * boy, k = exp(-b / 1.6) * step(il, .999), n = exp(-pow((v.x - nb) * boy / .7, 2.)); gl_FragColor = vec4(c * (.95 * guc + 2.4 * k + 2.4 * n), max(guc, max(k, n))); }'})); ata.add(this.m);
    this.uc = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.ShaderMaterial({...KARIS, depthWrite: false, uniforms: {r: u.r, g: {value: 0}}, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = projectionMatrix * (c + vec4(position.xy, 0., 0.)); }', fragmentShader: 'uniform vec3 r; uniform float g; varying vec2 v; void main(){ float d = length(v) * 2.; gl_FragColor = vec4((r * (.8 * exp(-d * d * 26.) + .28 * exp(-d * 5.)) + vec3(1.6) * exp(-d * d * 260.)) * g * smoothstep(1., .7, d), 0.); }'})); ata.add(this.uc);
    // Kutuya değmeyen uç havada bitmez: orada bir nokta durur
    this.nk = uclar.map((var_, i) => { if (!var_) return null; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({...KARIS, depthWrite: false, uniforms: {r: i ? u.r : u.r0, g: {value: 0}, b: {value: 0}, p: {value: 0}}, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = projectionMatrix * (c + vec4(position.xy, 0., 0.)); }', fragmentShader: 'uniform vec3 r; uniform float g, b, p; varying vec2 v; void main(){ float d = length(v) / max(b, .01), w = fwidth(d), i = 1. - smoothstep(.17 - w, .17 + w, d), h = (1. - smoothstep(.035, .035 + w * 1.5, abs(d - .34))) * .8, e = (1. - smoothstep(.03, .03 + w * 2., abs(length(v) - .34 - .6 * p))) * (1. - p) * step(.001, p); float k = max(i, h); gl_FragColor = vec4(r * g * (k * 1.15 + e + .35 * exp(-d * d * 5.) * smoothstep(1., .6, length(v))), k * g); }'})); m.position.set(...N.at(i ? -1 : 0)); m.renderOrder = 6; ata.add(m); return m; });
  }
  /** Uç noktaları: g ışık, b0 ve b1 boy, p varış halkası (0-1) */
  nokta(g, b0, b1, p) { [b0, b1].forEach((b, i) => { const m = this.nk[i]; if (!m) return; m.visible = b > .01 && g > .01; const u = m.material.uniforms; u.g.value = g; u.b.value = b; u.p.value = i ? p : 0; }); }
  /** il: 0-1 uzama, guc: kalan iz, nabiz: yol üstünde giden ışık (-1 yok) */
  ayar(il, guc, nabiz = -1) { this.m.visible = il > .001 && (guc > .01 || il < 1 || nabiz >= 0); this.u.il.value = il; this.u.guc.value = guc; this.u.nb.value = nabiz; const q = il > .001 && il < .999 ? il : nabiz > 0 && nabiz < 1 ? nabiz : -1; this.uc.visible = q >= 0; if (q >= 0) { this.e.getPointAt(q, this.uc.position); this.uc.material.uniforms.g.value = 1; } }
}

/** Gerçek hacim: kule, düğme, küp. Üstten ışık, kenardan filmin rengi. */
export const hacim = (r, kenarR, {parlak = 0, pencere = 0} = {}) => new THREE.ShaderMaterial({...KARIS, uniforms: {uy: {value: new THREE.Color(0)}, r: {value: renk(r)}, k: {value: renk(kenarR)}, isik: {value: 1}, al: {value: 1}, par: {value: parlak}, pn: {value: pencere}, dol: {value: 1}},
  vertexShader: 'varying vec3 n, g, o, m; varying vec2 v; void main(){ v = uv; o = position; m = normal; n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); g = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
  fragmentShader: `uniform vec3 r, k, uy; uniform float isik, al, par, pn; varying vec3 n, g, o, m; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
    void main(){ vec3 N = normalize(n), L = normalize(vec3(-.35, .8, .55)); float d = max(dot(N, L), 0.), s = pow(max(dot(reflect(-L, N), g), 0.), 40.), f = pow(1. - max(dot(N, g), 0.), 3.); vec3 c = r * (.30 + .85 * d) + vec3(.30) * s + k * f * .55 + r * par;
      if (pn > 0. && abs(m.y) < .5) { vec2 q = vec2((abs(m.x) > .5 ? o.z : o.x) * 5.2, o.y * pn); vec2 e = abs(fract(q) - .5); float w = step(e.x, .30) * step(e.y, .30); c = mix(c * .55, r * (.35 + 1.5 * step(.30, h(floor(q) + floor(m.xz * 3.)))), w); } gl_FragColor = vec4(mix(uy, c, isik) * al, al); }`});
