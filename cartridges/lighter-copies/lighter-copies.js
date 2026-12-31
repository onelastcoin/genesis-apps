// Cartridge part: lighter-copies 0.1.0. Draws a model with fewer triangles when it is small on screen, and always for its shadow. three.js (WebGLRenderer), no other library.
// The copies come from Genesis: skills/create-3d-character/scripts/lighter.mjs. A model without them is drawn as always.

/** Once per loaded file, before it is cloned: puts the lighter lists of triangles beside the full one. */
export async function addLighterCopies(gltf) {
  const jobs = [];
  gltf.scene.traverse((o) => {
    const g = o.geometry, copies = g?.userData?.lighter;
    if (!copies?.length || !g.index || g.userData.lists) return;
    g.userData.lists = [[0, g.index.count]];
    jobs.push(Promise.all(copies.map((i) => gltf.parser.getDependency('accessor', i))).then((more) => {
      const all = [g.index, ...more], total = all.reduce((s, a) => s + a.count, 0);
      const list = new (all.some((a) => a.array.BYTES_PER_ELEMENT > 2) ? Uint32Array : Uint16Array)(total);
      let at = 0;
      g.userData.lists = all.map((a) => { list.set(a.array.subarray(0, a.count), at); at += a.count; return [at - a.count, a.count]; });
      g.index = new g.index.constructor(list, 1);
      g.setDrawRange(...g.userData.lists[0]); // whoever does not know about the copies sees only the full model
    }));
  });
  await Promise.all(jobs);
  return gltf;
}

/**
 * On every model put in the scene (after cloning it).
 * tall: under this height on screen, in real pixels of the picture, the first copy is drawn. Each further copy waits for half the height of the one before.
 * shadow: which list the shadow uses; -1 is the lightest. last: the lightest list the picture may use, 1 is the first copy.
 */
export function useLighterCopies(root, { tall = 130, shadow = -1, last = 1 } = {}) {
  root.traverse((o) => {
    const g = o.geometry, lists = g?.userData?.lists;
    if (!lists || lists.length < 2) return;
    if (!g.boundingBox) g.computeBoundingBox();
    const height = g.boundingBox.max.y - g.boundingBox.min.y, end = Math.min(last, lists.length - 1);
    let now = 0;
    o.onBeforeRender = (renderer, scene, camera) => {
      const e = o.matrixWorld.elements, v = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements;
      const away = -(v[2] * e[12] + v[6] * e[13] + v[10] * e[14] + v[14]);
      const target = renderer.getRenderTarget(), screen = target ? target.height : renderer.domElement.height;
      const px = height * Math.hypot(e[4], e[5], e[6]) * p[5] / (p[15] ? 1 : Math.max(away, 1e-3)) * screen / 2;
      let want = 0;
      while (want < end && px < tall / 2 ** want * (now > want ? 1.1 : 1)) want++; // 10% slack, so it does not flicker at the limit
      now = want;
      g.setDrawRange(...lists[now]);
    };
    o.onBeforeShadow = () => g.setDrawRange(...lists.at(shadow));
    o.onAfterRender = o.onAfterShadow = () => g.setDrawRange(...lists[0]);
    o.userData.lighter = () => now; // for tests
  });
  return root;
}
