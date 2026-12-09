// Corte de seção (cenas com `corte`). Um THREE.Plane em
// material.clippingPlanes, com a face de dentro pintada num tom chapado
// mais escuro que o material de fora (sem tampa por stencil).
//
// Para não recompilar shaders no meio do scroll:
// - os materiais cortáveis recebem o plano desde o carregamento; com o
//   corte desligado, o plano fica longe do produto e não corta nada;
// - a cor chapada da face de dentro é ligada por uniform, não por define.
// O corte "varre" o produto: a constante do plano anda de fora até a
// posição exportada conforme `corte` vai de 0 a 1.
//
// Materiais compartilhados entre peças cortadas e não cortadas (ex.: o aço
// do corpo e do side_button do NIDO) são clonados: as peças cortadas usam o
// clone. O clone copia do original, a cada atualização, o que os estados
// animam (cor, emissão, opacidade).
import { Plane, Vector3, Sphere, DoubleSide } from 'three';

const INNER_SHADE = 0.45; // face de dentro = cor base × 0.45

/**
 * Plano de corte de uma cena, nas coordenadas do GLB, na convenção do
 * THREE.Plane (fica o lado em que n·p + c ≥ 0). Os scripts do Blender usam
 * convenções diferentes:
 * - corte_plano [nx, ny, nz, c] (NIDO, bisect com clear_inner): a normal
 *   aponta para o lado que FICA → usado direto;
 * - corte_normal + corte_distancia (Zeni, bisect com clear_outer): a normal
 *   aponta para o lado que SAI → invertido: fica n·p ≤ d.
 */
export function cutPlaneOf(data) {
  if (Array.isArray(data.corte_plano)) {
    const [x, y, z, d] = data.corte_plano;
    return new Plane(new Vector3(x, y, z), d);
  }
  if (Array.isArray(data.corte_normal)) {
    return new Plane(new Vector3().fromArray(data.corte_normal).negate(), data.corte_distancia ?? 0);
  }
  return null;
}

const nameList = v => (Array.isArray(v) ? v : String(v || '').split(',')).map(s => s.trim()).filter(Boolean);

export function createCut({ model, scenes, profile }) {
  const cutScenes = scenes.filter(s => s.data.corte);
  if (!cutScenes.length) return null;

  // Plano em coordenadas do GLB → mundo (o grupo raiz só tem escala uniforme).
  const local = cutPlaneOf(cutScenes[0].data);
  if (!local) return null;
  const plane = local.clone().applyMatrix4(model.root.matrixWorld);
  const baseConstant = plane.constant;
  const reach = model.unionBox.getBoundingSphere(new Sphere()).radius * 2.5;

  // Peças fora do corte: corte_excluir + mostrar (NIDO), ou filtro do perfil.
  const excluded = new Set();
  for (const s of cutScenes) {
    for (const n of [...nameList(s.data.corte_excluir), ...nameList(s.data.mostrar)]) {
      const o = model.node(n);
      if (o) o.traverse(c => excluded.add(c));
    }
  }
  const cuttable = mesh => !excluded.has(mesh) && (profile.cutFilter ? profile.cutFilter(mesh) : true);

  const uniforms = { uCut: { value: 0 } };
  const clones = new Map(); // original → clone
  const meshes = [];
  model.content.traverse(o => { if (o.isMesh && cuttable(o)) meshes.push(o); });

  // Material usado também por peça não cortada → clonar.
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
    /** amount: 0 = sem corte, 1 = corte na posição exportada. */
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
