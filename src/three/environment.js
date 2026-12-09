// Mapa de ambiente único do site, gerado uma vez por renderer (PMREM) e
// compartilhado por todos os produtos. Não é liberado na troca de produto
// (disposeObject não alcança scene.environment).
//
// Em vez do RoomEnvironment (sala de paredes escuras, que deixa o aço
// cinza-chumbo), usamos um "estúdio" que imita o world dos renders do
// Blender: sala uniforme no tom do fundo (#F2F1EE, força ~0.9) e dois
// softboxes para dar o brilho de borda no metal. Assim o 3D bate com o
// poster renderizado no Blender.
import {
  PMREMGenerator, Scene, Mesh, BoxGeometry, PlaneGeometry, MeshBasicMaterial, Color, BackSide,
} from 'three';

const cache = new WeakMap();

function studioScene() {
  const scene = new Scene();
  const geos = [], mats = [];
  const add = (geo, color, intensity, setup) => {
    const mat = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: BackSide });
    const mesh = new Mesh(geo, mat);
    setup?.(mesh);
    geos.push(geo); mats.push(mat);
    scene.add(mesh);
    return mesh;
  };
  // Sala no tom do fundo do site; chão mais escuro para dar contraste de
  // baixo para cima nas faces de metal.
  add(new BoxGeometry(20, 20, 20), '#F2F1EE', 0.8);
  add(new PlaneGeometry(20, 20), '#F2F1EE', 0.3, m => { m.position.y = -9.9; m.rotation.x = -Math.PI / 2; m.material.side = 2; });
  // Softboxes grandes como as luzes de área do Blender (principal em cima à
  // esquerda, preenchimento na frente, recorte atrás à direita).
  const panel = (w, h, k, x, y, z) => add(new PlaneGeometry(w, h), '#FFFFFF', k, m => { m.position.set(x, y, z); m.lookAt(0, 0, 0); m.material.side = 2; });
  panel(10, 8, 3.0, -5, 8, 4);
  panel(8, 6, 1.4, -2, 1, 9);
  panel(4, 8, 2.2, 7, 3, -6);
  return { scene, dispose() { geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); } };
}

export function getEnvironment(renderer) {
  let tex = cache.get(renderer);
  if (tex) return tex;
  performance.mark('p3d:env-start');
  const pmrem = new PMREMGenerator(renderer);
  const studio = studioScene();
  tex = pmrem.fromScene(studio.scene, 0.04).texture;
  studio.dispose();
  pmrem.dispose();
  cache.set(renderer, tex);
  performance.mark('p3d:env-ready');
  return tex;
}
