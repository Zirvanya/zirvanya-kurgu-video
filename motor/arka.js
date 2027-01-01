// Arka: sahnenin gerisindeki derinlik. Koyu ve sakin durur, ışık sahneye varınca bir kez dalgalanır, sonra yavaşça yaşar.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {karistir, renk} from './cizim.js';
import {kesme} from './eylem.js';
import {ilerleme, rast} from './zaman.js';

export const FONLAR = ['plaka', 'halka', 'sutun', 'kat', 'petek'];
const mal = (R) => new THREE.ShaderMaterial({transparent: true, toneMapped: false, uniforms: {a: {value: renk(karistir(R.fon[0], R.cizgi, .30))}, f: {value: renk(R.fon[1])}, v: {value: renk(R.vurgu)}, t: {value: 0}, d: {value: -1}, y: {value: 0}, al: {value: 1}, acik: {value: R.acik ?? 0}, bi: {value: 0}, orta: {value: new THREE.Vector3()}},
  vertexShader: `attribute float s; uniform float t, d, bi; uniform vec3 orta; varying vec3 n; varying vec2 w; varying float dl; void main(){ vec3 p = position; mat4 M = modelMatrix; float si = 0.; vec2 c = (modelMatrix * vec4(position, 1.)).xy - orta.xy;
    #ifdef USE_INSTANCING
    M = modelMatrix * instanceMatrix; si = s; c = (M * vec4(0., 0., 0., 1.)).xy - orta.xy;
    #endif
    vec4 q = M * vec4(p, 1.); float u = length(c), k = d > 0. ? exp(-pow((u - d * 15.) / 2.6, 2.)) * exp(-d * .7) : 0.; dl = k; if (bi < .5) q.z += k * 1.5 + .30 * sin(t * .5 + si * 6.28); else q.y += (p.y > 0. ? 1. : 0.) * (k * 1.6 + .55 * sin(t * .55 + si * 6.28)); w = q.xy - orta.xy; n = normalize(mat3(M) * normal); gl_Position = projectionMatrix * viewMatrix * q; }`,
  fragmentShader: `uniform vec3 a, f, v; uniform float y, al, acik; varying vec3 n; varying vec2 w; varying float dl; void main(){ vec3 N = normalize(n); float d = max(dot(N, normalize(vec3(-.5, .75, .5))), 0.), e = smoothstep(17., 6., length(w * vec2(.82, 1.15))); vec3 c = mix(f, a, .28 + .85 * d) + v * (max(N.x, 0.) * .10 + dl * (.10 + .30 * (1. - abs(N.z)))) * (.4 + .6 * y); c *= mix(.55 + .45 * y, 1., acik); gl_FragColor = vec4(c, e * al); }`});

/** tur: FONLAR'dan biri ya da simge adı. */
export async function arka(kok, tur, yer, R, no, svg, yan = no % 2 ? 1 : -1) {
  const g = new THREE.Group(), m = mal(R), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), L = []; kok.add(g); g.position.set(yer[0], yer[1], yer[2] - 5.2); m.uniforms.orta.value.set(...yer); let don = 0;
  const cok = (geo, P) => { const i = new THREE.InstancedMesh(geo, m, P.length); geo.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(P.map((_, j) => rast(j + no * 91))), 1)); P.forEach((p, j) => i.setMatrixAt(j, M.compose(new THREE.Vector3(p[0], p[1], p[2] ?? 0), Q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), p[3] ?? 0), new THREE.Vector3(1, p[4] ?? 1, 1)))); L.push(i); };
  if (tur === 'plaka') { const P = []; for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) if (rast(i * 31 + j * 7 + no * 13) > .16) P.push([i * 2.75, j * 2.75, -rast(i + j * 17 + no) * 1.6]); cok(new RoundedBoxGeometry(2.55, 2.55, .5, 3, .16), P); }
  else if (tur === 'petek') { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](Math.cos(i * Math.PI / 3) * 1.55, Math.sin(i * Math.PI / 3) * 1.55); const P = []; for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) if (rast(i * 13 + j * 29 + no * 7) > .22) P.push([i * 2.55, (j + (i & 1) / 2) * 2.95, -rast(i * 3 + j + no) * 2]); cok(new THREE.ExtrudeGeometry(s, {depth: .4, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2}), P); }
  else if (tur === 'sutun') { const P = []; for (let i = -11; i <= 11; i++) P.push([i * 1.42, -11 + rast(i + 50 + no * 9) * 6, -rast(i + 70 + no) * 2.4]); m.uniforms.bi.value = 1; cok(new RoundedBoxGeometry(1.16, 14, 1.16, 3, .14), P); }
  else if (tur === 'halka') { don = 1; for (let i = 0; i < 5; i++) { const r = 3.2 + i * 2.5, h = new THREE.Group(), T = new THREE.Mesh(new THREE.TorusGeometry(r, .10 + .05 * (i % 2), 10, 120), m); h.add(T); const n = 6 + i * 4, G = new RoundedBoxGeometry(.8, .34, .34, 2, .08); for (let j = 0; j < n; j++) if (rast(i * 40 + j + no) > .35) { const q = j / n * 6.283, b = new THREE.Mesh(G, m); b.position.set(Math.cos(q) * r, Math.sin(q) * r, 0); b.rotation.z = q + Math.PI / 2; h.add(b); } h.position.z = -i * .5; h.hiz = (i % 2 ? -1 : 1) * (.10 - i * .012); g.add(h); } }
  else if (tur === 'kat') { for (let k = 0; k < 6; k++) { const s = new THREE.Shape(), Y = (x) => 4.6 - k * 2.3 + Math.sin(x * .28 + k * 1.3 + no) * 1.1 + Math.sin(x * .13 - k + no * 2) * 1.5; s.moveTo(-20, -16); for (let x = -20; x <= 20; x += .8) s.lineTo(x, Y(x)); s.lineTo(20, -16); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: .5, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 2}), m); e.position.z = -4 + k * .8; e.faz = k; g.add(e); } }
  else { const n = kesme(await svg(tur), 9.6, 1.1, m); if (n) { n.position.set(yan * 4.6, 0, -.6); n.rotation.set(.05, no % 2 ? -.22 : .22, no % 2 ? .10 : -.10); n.simge = 1; g.add(n); } }
  for (const i of L) { i.frustumCulled = false; g.add(i); } g.traverse((q) => { if (q.isMesh) { q.renderOrder = -50; } });
  return {g, gor(t, y, var_, d) { const u = m.uniforms; u.t.value = t; u.y.value = y; u.d.value = d; u.al.value = var_; g.visible = var_ > .004; if (don) for (const h of g.children) h.rotation.z = t * h.hiz; for (const c of g.children) { if (c.faz != null) c.position.x = Math.sin(t * .22 + c.faz * 1.1) * .9; if (c.simge) c.rotation.y = (no % 2 ? -.22 : .22) + .06 * Math.sin(t * .4); } }};
}
