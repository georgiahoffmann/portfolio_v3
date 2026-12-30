import { Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const NORMAL_SIZE = 2;

let loader = null;
function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  return loader;
}

export async function parseModel(buffer) {
  const gltf = await getLoader().parseAsync(buffer, '');
  performance.mark('p3d:parse-ready');

  const content = gltf.scene;
  const root = new Group();
  root.name = '__produto';
  root.add(content);

  const raw = new Box3().setFromObject(content);
  const size = raw.getSize(new Vector3());
  const scale = NORMAL_SIZE / Math.max(size.x, size.y, size.z);
  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);

  const nodes = new Map();
  const materials = new Map();
  let triangles = 0;
  content.traverse(o => {
    o.userData.base = {
      position: o.position.clone(),
      quaternion: o.quaternion.clone(),
      scale: o.scale.clone(),
      visible: o.visible,
    };
    const own = gltf.parser.associations.get(o)?.nodes !== undefined;
    if (o.name && (own || !nodes.has(o.name))) nodes.set(o.name, o);
    if (o.isMesh) {
      for (const m of [].concat(o.material)) materials.set(m.name, m);
      const g = o.geometry;
      triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    }
  });

  const cameras = gltf.cameras.slice().sort((a, b) => (a.userData.ordem ?? 0) - (b.userData.ordem ?? 0));

  return {
    gltf,
    root,
    content,
    scale,
    box: new Box3().setFromObject(content),
    nodes,
    materials,
    cameras,
    triangles: Math.round(triangles),
    node(name) { return nodes.get(name) ?? nodes.get(sanitize(name)); },
    target(cam, out = new Vector3()) {
      const a = cam.userData.alvo;
      return a ? out.fromArray(a).applyMatrix4(root.matrixWorld) : null;
    },
  };
}

function sanitize(name) {
  return String(name).replace(/\s/g, '_').replace(/[[\]\.:\/]/g, '');
}
