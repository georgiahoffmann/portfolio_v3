import { Plane, Vector3, Sphere, DoubleSide } from 'three';

const INNER_SHADE = 0.45;

export function cutPlaneOf(data) {
  if (!Array.isArray(data.corte_plano)) return null;
  const [x, y, z, d] = data.corte_plano;
  return new Plane(new Vector3(x, y, z), d);
}

const nameList = v => (Array.isArray(v) ? v : String(v || '').split(',')).map(s => s.trim()).filter(Boolean);

export function createCut({ model, scenes, profile }) {
  if (profile.cut === false) return null;
  const cutScenes = scenes.filter(s => s.data.corte);
  if (!cutScenes.length) return null;

  const local = cutPlaneOf(cutScenes[0].data);
  if (!local) return null;
  const plane = local.clone().applyMatrix4(model.root.matrixWorld);
  const baseConstant = plane.constant;
  const reach = model.unionBox.getBoundingSphere(new Sphere()).radius * 2.5;

  const excluded = new Set();
  for (const s of cutScenes) {
    for (const n of [...nameList(s.data.corte_excluir), ...nameList(s.data.mostrar)]) {
      const o = model.node(n);
      if (o) o.traverse(c => excluded.add(c));
    }
  }
  const cuttable = mesh => !excluded.has(mesh);

  const uniforms = { uCut: { value: 0 } };
  const clones = new Map();
  const meshes = [];
  model.content.traverse(o => { if (o.isMesh && cuttable(o)) meshes.push(o); });

  const usedOutside = new Set();
  model.content.traverse(o => {
    if (o.isMesh && !meshes.includes(o)) for (const m of [].concat(o.material)) usedOutside.add(m);
  });

  function prepare(m) {
    let c = clones.get(m);
    if (c) return c;
    c = usedOutside.has(m) ? m.clone() : m;
    c.clippingPlanes = [plane];
    c.side = DoubleSide;
    c.onBeforeCompile = shader => {
      shader.uniforms.uCut = uniforms.uCut;
      shader.fragmentShader = 'uniform float uCut;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        if (uCut > 0.5 && !gl_FrontFacing) gl_FragColor.rgb = diffuseColor.rgb * ${INNER_SHADE.toFixed(2)};`,
      );
    };
    c.customProgramCacheKey = () => 'corte';
    clones.set(m, c);
    return c;
  }
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(prepare) : prepare(mesh.material);
  }
  const synced = [...clones].filter(([o, c]) => o !== c);

  return {
    plane,
    meshes,
    update(amount) {
      plane.constant = baseConstant + (1 - amount) * reach;
      uniforms.uCut.value = amount > 0.001 ? 1 : 0;
      for (const [o, c] of synced) {
        c.color.copy(o.color);
        c.opacity = o.opacity;
        c.visible = o.visible;
        if (o.emissive) { c.emissive.copy(o.emissive); c.emissiveIntensity = o.emissiveIntensity; }
      }
    },
  };
}
