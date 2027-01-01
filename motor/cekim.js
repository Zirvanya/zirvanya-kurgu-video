// Çekim: her kare çok sayıda ince bakışın ortalamasıdır. Hareket izi, yumuşak kenar ve uzak buğu buradan çıkar. Üstüne ışıma eklenir.
import * as THREE from 'three';

export const W = 1920, H = 1080;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const gec = (f, u) => new THREE.ShaderMaterial({vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v;\n' + f, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, {value: x}])), depthTest: false, depthWrite: false, toneMapped: false});

export class Cekim {
  constructor(dunya) {
    this.d = dunya;
    const r = this.r = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    r.setPixelRatio(1); r.setSize(W, H, false); r.autoClear = false; r.toneMapping = THREE.NoToneMapping; document.body.append(r.domElement);
    const rt = (k, o = {}) => new THREE.WebGLRenderTarget(Math.round(W / k), Math.round(H / k), {type: THREE.HalfFloatType, ...o});
    this.tek = rt(1); this.top = rt(1, {type: THREE.FloatType, depthBuffer: false}); this.y = [2, 2, 4, 4, 10, 10].map((k) => rt(k, {depthBuffer: false}));
    this.dort = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.ds = new THREE.Scene().add(this.dort); this.dk = new THREE.Camera();
    this.ekle = gec('uniform sampler2D s; uniform float k; void main(){ gl_FragColor = vec4(min(texture2D(s, v).rgb, vec3(12.)) * k, 1.); }', {s: null, k: 1});
    Object.assign(this.ekle, {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true});
    this.bul = gec('uniform sampler2D s; uniform vec2 y; void main(){ vec3 c = vec3(0.); float n = 0.; for(int i = -8; i <= 8; i++){ float g = exp(-float(i * i) / 22.); c += texture2D(s, v + y * float(i)).rgb * g; n += g; } gl_FragColor = vec4(c / n, 1.); }', {s: null, y: new THREE.Vector2()});
    this.sec = gec('uniform sampler2D s; void main(){ vec3 c = texture2D(s, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.95, 1.9, l), 1.); }', {s: null});
    this.bit = gec(`uniform sampler2D s, b1, b2, b3; uniform float t, vg;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t * 7.13) * 43758.5453); }
      void main(){ vec3 c = texture2D(s, v).rgb + texture2D(b1, v).rgb * .28 + texture2D(b2, v).rgb * .34 + texture2D(b3, v).rgb * .30;
        vec2 q = v - .5; c *= 1. - vg * smoothstep(.30, .92, length(q * vec2(1.15, 1.)));
        float p = max(c.r, max(c.g, c.b)); if (p > .8) { float n = .8 + .2 * (1. - exp(-(p - .8) / .5)); c = mix(c * n / p, vec3(n), .35 * smoothstep(1.2, 4., p)); }
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h(gl_FragCoord.xy) - .5) * .014; gl_FragColor = vec4(c, 1.); }`, {s: null, b1: null, b2: null, b3: null, t: 0, vg: .34});
  }
  yap(m, h) { this.dort.material = m; this.r.setRenderTarget(h); this.r.render(this.ds, this.dk); }
  bulanik(kaynak, a, b, k) { const u = this.bul.uniforms; u.s.value = kaynak; u.y.value.set(k / W, 0); this.yap(this.bul, a); u.s.value = a.texture; u.y.value.set(0, k / H); this.yap(this.bul, b); return b.texture; }
  /** Kamera hızlı uçarken iz basamak basamak görünmesin: ekran ne kadar kayıyorsa o kadar çok bakış. */
  yeter(t, N, fps) {
    if (N < 8) return N; const {d} = this, a = d.poz(t - .25 / fps), b = d.poz(t + .25 / fps), px = Math.hypot((b[0] - a[0]) / a[3] * W, (b[1] - a[1]) / a[3] * W, (b[3] - a[3]) / a[3] * W * .5);
    return Math.round(Math.max(N, Math.min(N * 3, px / 4)));
  }
  kare(t, N = 6, fps = 30) {
    const {r, d} = this, K = d.kam; N = this.yeter(t, N, fps); r.setRenderTarget(this.top); r.setClearColor(0, 1); r.clear();
    const sag = new THREE.Vector3(), ust = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      d.gor(Math.max(0, Math.min(d.son, t + (N > 1 ? (i + .5) / N - .5 : 0) * .5 / fps)));
      if (N > 1) {
        const a = halton(i + 1, 2) * 6.283, R = Math.sqrt(halton(i + 1, 3)) * d.delik, dx = Math.cos(a) * R, dy = Math.sin(a) * R, E = K.projectionMatrix.elements;
        sag.setFromMatrixColumn(K.matrixWorld, 0); ust.setFromMatrixColumn(K.matrixWorld, 1); K.position.addScaledVector(sag, dx).addScaledVector(ust, dy); K.updateMatrixWorld();
        E[8] -= E[0] * dx / d.uzak + (halton(i + 1, 5) - .5) * 2 / W; E[9] -= E[5] * dy / d.uzak + (halton(i + 1, 7) - .5) * 2 / H; K.projectionMatrixInverse.copy(K.projectionMatrix).invert();
      }
      r.setRenderTarget(this.tek); r.setClearColor(0, 1); r.clear(); r.render(d.sahneler3, K);
      this.ekle.uniforms.s.value = this.tek.texture; this.ekle.uniforms.k.value = 1 / N; this.yap(this.ekle, this.top);
    }
    const s = this.top.texture, f = this.bit.uniforms, y = this.y; this.sec.uniforms.s.value = s; this.yap(this.sec, y[0]);
    f.b1.value = this.bulanik(y[0].texture, y[1], y[0], 3); f.b2.value = this.bulanik(y[0].texture, y[2], y[3], 9); f.b3.value = this.bulanik(y[3].texture, y[4], y[5], 26);
    f.vg.value = .34 - .22 * (d.aciklik ?? 0); f.s.value = s; f.t.value = Math.round(t * fps) % 97; this.yap(this.bit, null);
  }
}
