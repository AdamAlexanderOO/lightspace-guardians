#!/usr/bin/env node
/**
 * Guardian Lab fix24 — re-bind a game-ready Guardian GLB to its own v16 skeleton.
 *
 * Root causes fixed:
 *  1. The TRELLIS / creator-v17 meshes face +Z while the v16 Hero/Lumina rig faces -Z, so the
 *     skeleton walked "through" the mesh backwards (knees bending the wrong way, toes at the heel).
 *  2. The v16 rig is a T-pose with narrow feet; the meshes are A-pose with wider, forward feet, so the
 *     k-NN weight copy from the v16 body put arms / shins / feet on Hips/Spine and tore them off.
 *  3. Hard per-bone weights tore seams (Hips<->UpLeg, Spine<->Arm).
 *
 * What this does (geometry, UVs, textures and clips are kept):
 *  - turns the mesh 180° about the vertical axis through the hips (via the inverse bind matrices),
 *  - fits the v16 skeleton's legs (feet / knees) and arms (A-pose direction, length) to the mesh,
 *    and makes that the bind + rest pose,
 *  - computes capsule-envelope weights to the fitted bones (loose coat outside a limb capsule stays on
 *    Hips/Spine), welds UV seams and smooths the weights so joints bend instead of tearing,
 *  - drops per-bone translation tracks (except Root/Hips) so the clips keep the fitted proportions.
 * Usage: node rebind.mjs in.glb out.glb [--smooth=10]
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import * as THREE from 'three';

const [, , inp, outp, ...rest] = process.argv;
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const SMOOTH = +(opt.smooth ?? 10);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
const root = doc.getRoot();
const skin = root.listSkins()[0];
const joints = skin.listJoints();
const meshNode = root.listNodes().find((n) => n.getSkin() === skin);
const prim = meshNode.getMesh().listPrimitives()[0];
const J = Object.fromEntries(joints.map((j, i) => [j.getName(), i]));
const V = (a) => new THREE.Vector3().fromArray(a);

// ---- rest world matrices
const parentOf = new Map();
for (const n of root.listNodes()) for (const c of n.listChildren()) parentOf.set(c, n);
const localM = (n) => new THREE.Matrix4().compose(V(n.getTranslation()), new THREE.Quaternion().fromArray(n.getRotation()), V(n.getScale()));
const worldM = (n) => { const m = localM(n); let p = parentOf.get(n); while (p) { m.premultiply(localM(p)); p = parentOf.get(p); } return m; };
const Wr = joints.map(worldM);
const ibmAcc = skin.getInverseBindMatrices();
const IBM = joints.map((_, i) => new THREE.Matrix4().fromArray(ibmAcc.getElement(i, [])));
const M = Wr[J.Hips].clone().multiply(IBM[J.Hips]); // geometry -> world at bind
{ const M2 = Wr[J.LeftHand].clone().multiply(IBM[J.LeftHand]); const d = M.elements.reduce((s, x, k) => Math.max(s, Math.abs(x - M2.elements[k])), 0); if (d > 1e-3) console.warn('warn: bind not rigid-consistent', d); }

// ---- 1. facing: toes stick out in front of the shins. Turn the mesh 180° about the vertical through the hips
//         if it faces the other way from the rig (TRELLIS/v17 meshes mostly face +Z, the v16 rig faces -Z).
const hipsW = new THREE.Vector3().setFromMatrixPosition(Wr[J.Hips]);
const pos = prim.getAttribute('POSITION'); const N = pos.getCount();
const Pw = new Float32Array(N * 3); { const v = new THREE.Vector3(), e = [0, 0, 0]; for (let i = 0; i < N; i++) { pos.getElement(i, e); v.fromArray(e).applyMatrix4(M); Pw[i * 3] = v.x; Pw[i * 3 + 1] = v.y; Pw[i * 3 + 2] = v.z; } }
const medF = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
let facing = 0; {
  let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < N; i++) { y0 = Math.min(y0, Pw[i * 3 + 1]); y1 = Math.max(y1, Pw[i * 3 + 1]); } const h = y1 - y0;
  for (const sg of [-1, 1]) {
    const sole = [], shin = []; for (let i = 0; i < N; i++) { const x = Pw[i * 3], y = Pw[i * 3 + 1]; if (y < y0 + 0.03 * h && x * sg > 0.02 * h) sole.push(i); }
    if (sole.length < 10) continue; const sx = medF(sole.map((i) => Pw[i * 3]));
    for (let i = 0; i < N; i++) { const y = Pw[i * 3 + 1]; if (y > y0 + 0.10 * h && y < y0 + 0.16 * h && Math.abs(Pw[i * 3] - sx) < 0.05 * h) shin.push(i); }
    if (shin.length < 10) continue; facing += medF(sole.map((i) => Pw[i * 3 + 2])) - medF(shin.map((i) => Pw[i * 3 + 2]));
  }
}
const rigToe = new THREE.Vector3().setFromMatrixPosition(Wr[J.LeftToeBase]).z - new THREE.Vector3().setFromMatrixPosition(Wr[J.LeftFoot]).z;
const doTurn = opt.turn !== undefined ? opt.turn === '1' : Math.sign(facing) !== Math.sign(rigToe);
const turn = doTurn ? new THREE.Matrix4().makeTranslation(hipsW.x, 0, hipsW.z).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeTranslation(-hipsW.x, 0, -hipsW.z)) : new THREE.Matrix4();
const Mb = turn.clone().multiply(M);
const P = new Float32Array(N * 3); { const v = new THREE.Vector3(); for (let i = 0; i < N; i++) { v.fromArray(Pw, i * 3).applyMatrix4(turn); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; } }
let mnY = Infinity, mxY = -Infinity; for (let i = 0; i < N; i++) { mnY = Math.min(mnY, P[i * 3 + 1]); mxY = Math.max(mxY, P[i * 3 + 1]); }
const H = mxY - mnY, k = H / 1.788;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };

// ---- 2. fit skeleton (world positions + world rotations, rest rotations are identity)
const Wp = joints.map((_, i) => new THREE.Vector3().setFromMatrixPosition(Wr[i]));
const Wq = joints.map(() => new THREE.Quaternion());
const kids = (name) => joints.map((j, i) => i).filter((i) => { let p = parentOf.get(joints[i]); while (p) { if (p === joints[J[name]]) return true; p = parentOf.get(p); } return false; });
const report = {};
for (const [S, s, sg] of [['Left', 'L', Math.sign(Wp[J.LeftUpLeg].x) || -1], ['Right', 'R', Math.sign(Wp[J.RightUpLeg].x) || 1]]) {
  // legs: lowest vertices on this side below the knee = foot (works for a raised / bent-back foot too)
  const cand = [];
  for (let i = 0; i < N; i++) { const y = P[i * 3 + 1], x = P[i * 3]; if (y < mnY + 0.32 * H && x * sg > 0.02 * k) cand.push(i); }
  cand.sort((a, b) => P[a * 3 + 1] - P[b * 3 + 1]);
  const low = cand.slice(0, Math.max(40, Math.round(cand.length * 0.06)));
  const U = Wp[J[S + 'UpLeg']].clone(), K = Wp[J[S + 'Leg']].clone(), F = Wp[J[S + 'Foot']].clone(), T = Wp[J[S + 'ToeBase']].clone();
  if (low.length > 20) {
    const fc = F.clone().add(T).multiplyScalar(0.5);
    const soleY = P[low[0] * 3 + 1];
    const delta = new THREE.Vector3(med(low.map((i) => P[i * 3])) - fc.x, Math.max(0, soleY - mnY), med(low.map((i) => P[i * 3 + 2])) - fc.z);
    if (delta.length() > 0.45 * k) delta.setLength(0.45 * k);
    const F2 = F.clone().add(delta);
    // two-bone IK, knee bends forward (-Z), bone lengths kept
    const a = K.distanceTo(U), b = F.distanceTo(K), dv = F2.clone().sub(U), d = Math.min(dv.length(), a + b - 1e-4);
    const dir = dv.clone().normalize(); const fwd = new THREE.Vector3(0, 0, -1); fwd.addScaledVector(dir, -fwd.dot(dir)).normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    const K2 = U.clone().addScaledVector(dir, x).addScaledVector(fwd, h);
    F2.copy(U).addScaledVector(dir, d);
    const fdelta = F2.clone().sub(F);
    const qUp = new THREE.Quaternion().setFromUnitVectors(K.clone().sub(U).normalize(), K2.clone().sub(U).normalize());
    const qLeg = new THREE.Quaternion().setFromUnitVectors(F.clone().sub(K).normalize(), F2.clone().sub(K2).normalize());
    Wq[J[S + 'UpLeg']].copy(qUp); Wq[J[S + 'Leg']].copy(qLeg);
    Wp[J[S + 'Leg']].copy(K2);
    for (const i of [J[S + 'Foot'], ...kids(S + 'Foot')]) Wp[i].add(fdelta); // foot + toes translate, stay level
    report[S + 'Foot'] = fdelta.toArray().map((x) => +x.toFixed(3));
  }
  // arms: outermost point in the arm band = finger tip (A-pose)
  const A = Wp[J[S + 'Arm']].clone(), E = Wp[J['J_Bip_' + s + '_Middle3_end']].clone();
  let best = -1, bx = 0;
  for (let i = 0; i < N; i++) { const y = P[i * 3 + 1], x = P[i * 3]; if (y > mnY + 0.46 * H && y < A.y - 0.02 * k && x * sg > bx) { bx = x * sg; best = i; } }
  if (best >= 0) {
    const tip = new THREE.Vector3(P[best * 3], P[best * 3 + 1], P[best * 3 + 2]);
    const u = tip.clone().sub(A).normalize();
    const oldDir = E.clone().sub(A).normalize();
    const ang = THREE.MathUtils.radToDeg(oldDir.angleTo(u));
    if (u.y < 0.1 && Math.abs(u.x) > 0.1 && ang < 88) {
      const scl = THREE.MathUtils.clamp(tip.distanceTo(A) / E.distanceTo(A), 0.8, 1.2);
      const q = new THREE.Quaternion().setFromUnitVectors(oldDir, u);
      for (const i of [J[S + 'Arm'], ...kids(S + 'Arm')]) { if (i !== J[S + 'Arm']) Wp[i].sub(A).applyQuaternion(q).multiplyScalar(scl).add(A); Wq[i].copy(q); }
      report[S + 'Arm'] = { deg: +ang.toFixed(1), scale: +scl.toFixed(2) };
    } else report[S + 'Arm'] = { skipped: +ang.toFixed(1) };
  }
  // keep the foot level: its world rotation stays identity (already default)
}
const Wb = joints.map((_, i) => new THREE.Matrix4().compose(Wp[i], Wq[i], new THREE.Vector3(1, 1, 1)));

// write node rest TRS (= bind) and IBMs
for (let i = 0; i < joints.length; i++) {
  const p = parentOf.get(joints[i]); const pi = joints.indexOf(p);
  const pw = pi >= 0 ? Wb[pi] : worldM(p);
  const l = pw.clone().invert().multiply(Wb[i]);
  const t = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); l.decompose(t, q, sc);
  joints[i].setTranslation(t.toArray()).setRotation(q.toArray()).setScale([1, 1, 1]);
}
const ibmArr = new Float32Array(joints.length * 16);
for (let i = 0; i < joints.length; i++) ibmArr.set(Wb[i].clone().invert().multiply(Mb).elements, i * 16);
skin.setInverseBindMatrices(doc.createAccessor('ibm_fix24').setType('MAT4').setArray(ibmArr).setBuffer(ibmAcc.getBuffer()));

// ---- 3. capsule-envelope weights
const up = new THREE.Vector3(0, 1, 0);
const segs = [];
const seg = (name, a, b, r, lateral, depth) => segs.push({ j: J[name], a, b, r, lateral, depth });
const W = (n) => Wp[J[n]];
seg('Hips', W('Hips'), W('Spine')); seg('Spine', W('Spine'), W('Spine01')); seg('Spine01', W('Spine01'), W('Spine02'));
seg('Spine02', W('Spine02'), W('neck')); seg('neck', W('neck'), W('Head')); seg('Head', W('Head'), W('Head').clone().addScaledVector(up, 0.22 * k));
const LEG = (+opt.legr || 0.15) * k, ARM = (+opt.armr || 0.095) * k;
for (const [S, s] of [['Left', 'L'], ['Right', 'R']]) {
  const ax = Math.abs(W(S + 'Arm').x) * 0.8;
  seg(S + 'Shoulder', W(S + 'Shoulder'), W(S + 'Arm'), ARM * 1.3);
  seg(S + 'Arm', W(S + 'Arm'), W(S + 'ForeArm'), ARM, ax, ARM * 0.6); seg(S + 'ForeArm', W(S + 'ForeArm'), W(S + 'Hand'), ARM * 0.95, ax, ARM * 0.6);
  seg(S + 'Hand', W(S + 'Hand'), W('J_Bip_' + s + '_Middle3_end'), ARM, ax, ARM * 0.7);
  seg(S + 'UpLeg', W(S + 'UpLeg'), W(S + 'Leg'), LEG); seg(S + 'Leg', W(S + 'Leg'), W(S + 'Foot'), LEG * 0.85);
  seg(S + 'Foot', W(S + 'Foot'), W(S + 'ToeBase'), LEG * 0.85); seg(S + 'ToeBase', W(S + 'ToeBase'), W('J_Bip_' + s + '_ToeBase_end'), LEG * 0.75);
}
const C = segs.length; let Wt = new Float32Array(N * C);
{
  const v = new THREE.Vector3(), ab = new THREE.Vector3(), c = new THREE.Vector3(), eps = 0.02 * k;
  for (let i = 0; i < N; i++) {
    v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); let s = 0;
    for (let q = 0; q < C; q++) {
      const g = segs[q]; ab.subVectors(g.b, g.a); const t = THREE.MathUtils.clamp(v.clone().sub(g.a).dot(ab) / Math.max(ab.lengthSq(), 1e-9), 0, 1);
      c.copy(g.a).addScaledVector(ab, t); const d = v.distanceTo(c);
      if (g.r && d > g.r) continue; if (g.lateral && Math.abs(v.x) < g.lateral) continue; if (g.depth && Math.abs(v.z - c.z) > g.depth) continue;
      const w = 1 / (d + eps) ** 4; Wt[i * C + q] = w; s += w;
    }
    for (let q = 0; q < C; q++) Wt[i * C + q] /= s || 1;
  }
}
// weld seams + smooth
{
  const q = H / 4000, map = new Map(), wid = new Int32Array(N); let Mw = 0;
  for (let i = 0; i < N; i++) { const key = Math.round(P[i * 3] / q) + ',' + Math.round(P[i * 3 + 1] / q) + ',' + Math.round(P[i * 3 + 2] / q); let id = map.get(key); if (id === undefined) { id = Mw++; map.set(key, id); } wid[i] = id; }
  let A = new Float32Array(Mw * C), cnt = new Float32Array(Mw);
  for (let i = 0; i < N; i++) { const w = wid[i]; cnt[w]++; for (let c = 0; c < C; c++) A[w * C + c] += Wt[i * C + c]; }
  for (let w = 0; w < Mw; w++) for (let c = 0; c < C; c++) A[w * C + c] /= cnt[w];
  const idx = prim.getIndices(); const T = idx.getCount(); const deg = new Int32Array(Mw + 1);
  const edge = (cb) => { for (let t = 0; t < T; t += 3) for (let e = 0; e < 3; e++) { const a = wid[idx.getScalar(t + e)], b = wid[idx.getScalar(t + (e + 1) % 3)]; if (a !== b) cb(a, b); } };
  edge((a, b) => { deg[a + 1]++; deg[b + 1]++; }); for (let i = 0; i < Mw; i++) deg[i + 1] += deg[i];
  const adj = new Int32Array(deg[Mw]), fill = deg.slice(0, Mw); edge((a, b) => { adj[fill[a]++] = b; adj[fill[b]++] = a; });
  let B = new Float32Array(Mw * C);
  for (let it = 0; it < SMOOTH; it++) {
    for (let v = 0; v < Mw; v++) { const s = deg[v], e = deg[v + 1], n = e - s, o = v * C; for (let c = 0; c < C; c++) { if (!n) { B[o + c] = A[o + c]; continue; } let acc = 0; for (let p = s; p < e; p++) acc += A[adj[p] * C + c]; B[o + c] = 0.5 * A[o + c] + 0.5 * acc / n; } }
    [A, B] = [B, A];
  }
  for (let i = 0; i < N; i++) for (let c = 0; c < C; c++) Wt[i * C + c] = A[wid[i] * C + c];
}
const jo = new Uint8Array(N * 4), wo = new Float32Array(N * 4);
const dom = {};
for (let i = 0; i < N; i++) {
  const top = []; for (let c = 0; c < C; c++) { const w = Wt[i * C + c]; if (w > 0.01) top.push([segs[c].j, w]); }
  top.sort((a, b) => b[1] - a[1]); top.length = Math.min(4, top.length); const s = top.reduce((a, b) => a + b[1], 0) || 1;
  top.forEach(([j, w], n) => { jo[i * 4 + n] = j; wo[i * 4 + n] = w / s; });
  if (!top.length) { jo[i * 4] = J.Hips; wo[i * 4] = 1; }
  const dn = joints[jo[i * 4]].getName(); dom[dn] = (dom[dn] || 0) + 1;
}
prim.setAttribute('JOINTS_0', doc.createAccessor('j_fix24').setType('VEC4').setArray(jo).setBuffer(pos.getBuffer()));
prim.setAttribute('WEIGHTS_0', doc.createAccessor('w_fix24').setType('VEC4').setArray(wo).setBuffer(pos.getBuffer()));

// ---- 4. clips: keep rotations, drop per-bone translations except Root/Hips
let dropped = 0;
for (const a of root.listAnimations()) for (const ch of a.listChannels()) {
  const n = ch.getTargetNode().getName();
  if (ch.getTargetPath() === 'translation' && n !== 'Hips' && n !== 'Root') { const s = ch.getSampler(); ch.dispose(); if (s && !s.listParents().some((p) => p.propertyType === 'AnimationChannel')) s.dispose(); dropped++; }
}
await io.write(outp, doc);
console.log(JSON.stringify({ in: inp.split('/').pop(), turned: doTurn, facing: +facing.toFixed(3), verts: N, H: +H.toFixed(3), fit: report, dominant: Object.entries(dom).sort((a, b) => b[1] - a[1]).slice(0, 10), droppedTranslationTracks: dropped }));
