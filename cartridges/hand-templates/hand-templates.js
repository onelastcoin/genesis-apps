// Cartridge part: hand-templates 0.1.0. Block hands made in code: no model file to load, one draw call each. Needs three.js, no other library.
// From a block hand reference Guilherme sent on 2026-12-31. Measures and poses: hands.data.js, the same numbers New Challenger (Genesis) builds characters with.
import * as THREE from 'three';
import DATA from './hands.data.js';

export const POSES = Object.keys(DATA.poses), GLOVES = Object.keys(DATA.gloves);
const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
const BOX = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];

/** The solids of a left hand, each in the space of its own joint. Joint 0 is the hand, 1 to 12 the finger blocks from the index, 13 and 14 the thumb. */
function solids(wrist) {
  const { palm, fingers: F, thumb: T } = DATA, out = [], n = palm.outline.length;
  const block = (part, joint, [h, w], [h2, w2], long) => out.push({ part, joint, faces: BOX, points: [[-.012, h, w], [-long + .004, h2, w2]].flatMap(([y, a, b]) => [V(-a, y, -b), V(a, y, -b), V(a, y, b), V(-a, y, b)]) });
  if (wrist) { const { from, to, half: [a, b] } = DATA.wrist; out.push({ part: 'wrist', joint: 0, faces: BOX, points: [from, to].flatMap((y) => [V(-a, y, -b), V(a, y, -b), V(a, y, b), V(-a, y, b)]) }); }
  const cz = palm.outline.reduce((s, p) => s + p[0], 0) / n, cy = palm.outline.reduce((s, p) => s + p[1], 0) / n, [top, k] = palm.top, ring = [...Array(n).keys()];
  out.push({ part: 'palm', joint: 0,
    points: [...palm.outline.map(([z, y]) => V(palm.belly, y, z)), ...palm.outline.map(([z, y]) => V(palm.back, y, z)), ...palm.outline.map(([z, y]) => V(top, cy + (y - cy) * k, cz + (z - cz) * k))],
    faces: [ring, ring.map((i) => i + 2 * n), ...[0, 1].flatMap((r) => ring.map((i) => [r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i]))] });
  F.at.forEach(([, long], f) => { let h = F.half; F.blocks.forEach((size, b) => { const h2 = [h[0] * F.taper[0], h[1] * F.taper[1]]; block('finger' + (b + 1), 1 + f * 3 + b, h, h2, size * long); h = h2; }); });
  T.blocks.forEach((size, b) => block('thumb' + (b + 1), 13 + b, T.half[b], T.half[b].map((x) => x * T.taper), size));
  return out;
}

/** Flat faces, facing out. With soft edges, every edge and corner gets a narrow face of its own. */
function skin({ points: P, faces }, soft) {
  const mid = P.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(P.length);
  const out = (poly) => { const c = poly.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(poly.length), n = V(0, 0, 0); for (let i = 1; i < poly.length - 1; i++) n.add(poly[i].clone().sub(poly[0]).cross(poly[i + 1].clone().sub(poly[0]))); return n.dot(c.sub(mid)) > 0 ? poly : poly.reverse(); };
  if (!soft) return faces.map((f) => out(f.map((i) => P[i].clone())));
  const at = new Map(), edges = new Map(), polys = faces.map((f, k) => out(f.map((v, i) => {
    const a = P[f[(i + 1) % f.length]].clone().sub(P[v]).normalize(), b = P[f.at(i - 1)].clone().sub(P[v]).normalize(), p = P[v].clone().add(a.add(b).multiplyScalar(soft));
    at.set(k + ':' + v, p); const w = f[(i + 1) % f.length], e = Math.min(v, w) + ':' + Math.max(v, w); edges.set(e, [...(edges.get(e) || []), k]); return p.clone();
  })));
  for (const [e, [f, g]] of edges) { const [v, w] = e.split(':'); polys.push(out([at.get(f + ':' + v), at.get(f + ':' + w), at.get(g + ':' + w), at.get(g + ':' + v)].map((p) => p.clone()))); }
  P.forEach((v, i) => { const ps = faces.flatMap((f, k) => f.includes(i) ? [at.get(k + ':' + i).clone()] : []), n = v.clone().sub(mid).normalize(), x = ps[0].clone().sub(v).projectOnPlane(n).normalize(), y = n.clone().cross(x), angle = (p) => Math.atan2(p.clone().sub(v).dot(y), p.clone().sub(v).dot(x)); polys.push(out(ps.sort((a, b) => angle(a) - angle(b)))); });
  return polys;
}

/** Where every joint is for a pose, as 15 matrices for a left hand. */
function joints({ curl, thumb }) {
  const { fingers: F, thumb: T } = DATA, list = [new THREE.Matrix4()], add = (p, d, u) => list.push(new THREE.Matrix4().makeBasis(u, d.clone().negate(), d.clone().cross(u)).setPosition(p));
  F.at.forEach(([z, long], f) => { const p = V(...F.knuckle, z); let a = 0; F.blocks.forEach((size, b) => { a += rad(curl[f][b]); const d = V(-Math.sin(a), -Math.cos(a), 0); add(p, d, V(Math.cos(a), -Math.sin(a), 0)); p.addScaledVector(d, size * long); }); });
  const p = V(...T.root);
  T.blocks.forEach((size, b) => { const [wide, across] = thumb[b].map(rad), d = V(-Math.sin(across), -Math.cos(wide) * Math.cos(across), Math.sin(wide) * Math.cos(across)), u = V(1, 0, 0); u.addScaledVector(d, -u.dot(d)).normalize(); add(p, d, u); p.addScaledVector(d, size); });
  return list;
}
const FLIP = new THREE.Matrix4().makeScale(-1, 1, 1), mirrored = (m, left) => left ? m : FLIP.clone().multiply(m).multiply(FLIP);
const poseOf = (p) => { const v = typeof p === 'string' ? DATA.poses[p] : p; if (!v) throw Error(`hand-templates: no pose "${p}". There is ${POSES.join(', ')}`); return { curl: Array.isArray(v.curl[0]) ? v.curl : Array(4).fill(v.curl), thumb: v.thumb }; };

function build({ side = 'left', edges = 'sharp', glove = 'bare', skin: flesh = '#e0a070', cloth = '#3a3f4a', wrist = true }, matrices) {
  const left = side === 'left', pos = [], nor = [], col = [], bone = [], worn = DATA.gloves[glove]?.cloth; if (!worn) throw Error(`hand-templates: no glove "${glove}". There is ${GLOVES.join(', ')}`);
  for (const s of solids(wrist)) for (const poly of skin(s, edges === 'soft' ? DATA.soft : 0)) {
    let p = poly; if (!left) p = p.map((v) => V(-v.x, v.y, v.z)).reverse();
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(), c = new THREE.Color(worn.includes(s.part) ? cloth : flesh);
    if (s.part.startsWith('finger')) c.multiplyScalar(1 - .34 * Math.abs(n.z)); // darker between the fingers, so they stay apart from far away
    if (matrices) { p = p.map((v) => v.clone().applyMatrix4(matrices[s.joint])); n.transformDirection(matrices[s.joint]); }
    for (let i = 1; i < p.length - 1; i++) for (const v of [p[0], p[i], p[i + 1]]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); bone.push(s.joint, 0, 0, 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (!matrices) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(bone, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(bone.map((_, i) => i % 4 ? 0 : 1), 4)); }
  return g;
}

/** A hand that does not move: plain geometry in one pose, to merge into a character or a prop. */
export function handGeometry(options = {}) { const left = (options.side ?? 'left') === 'left'; return build(options, joints(poseOf(options.pose ?? 'relaxed')).map((m) => mirrored(m, left))); }

/**
 * A hand that changes pose. side: 'left' or 'right'. pose: a name in POSES, or { curl, thumb } in degrees. edges: 'sharp' (218 triangles) or 'soft' (796).
 * glove: a name in GLOVES. skin, cloth: colours. wrist: the block that goes into the sleeve. material: your own, with vertexColors on.
 * hand.pose(name, seconds) changes the pose, hand.tick(seconds) moves it on each frame, hand.grip is where a held item goes: its y runs along the handle, towards the index finger.
 */
export function makeHand(options = {}) {
  const left = (options.side ?? 'left') === 'left', mesh = new THREE.SkinnedMesh(build(options), options.material ?? new THREE.MeshLambertMaterial({ vertexColors: true }));
  const bones = Array.from({ length: 15 }, () => new THREE.Bone()); mesh.add(...bones);
  mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4()); mesh.boundingSphere = new THREE.Sphere(V(0, -.5, 0), 1);
  let from, to = poseOf(options.pose ?? 'relaxed'), now = to, t = 1, long = 0;
  const show = () => joints(now).forEach((m, i) => mirrored(m, left).decompose(bones[i].position, bones[i].quaternion, bones[i].scale));
  mesh.pose = (p, seconds = 0) => { from = now; to = poseOf(p); long = seconds; t = seconds > 0 ? 0 : 1; if (t) { now = to; show(); } return mesh; };
  mesh.tick = (seconds) => { if (t >= 1) return; t = Math.min(1, t + seconds / long); const k = t * t * (3 - 2 * t), mix = (a, b) => a + (b - a) * k; now = { curl: from.curl.map((f, i) => f.map((v, j) => mix(v, to.curl[i][j]))), thumb: from.thumb.map((f, i) => f.map((v, j) => mix(v, to.thumb[i][j]))) }; show(); };
  mesh.grip = new THREE.Object3D(); mesh.grip.position.set(left ? -.22 : .22, -.56, 0); mesh.grip.rotation.x = Math.PI / 2; mesh.add(mesh.grip);
  show(); return mesh;
}
