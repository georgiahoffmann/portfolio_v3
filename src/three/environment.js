// Mapa de ambiente único do site: RoomEnvironment → PMREM, gerado uma vez
// por renderer e compartilhado por todos os produtos. Não é liberado na
// troca de produto (disposeObject não alcança scene.environment).
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const cache = new WeakMap();

export function getEnvironment(renderer) {
  let tex = cache.get(renderer);
  if (tex) return tex;
  performance.mark('p3d:env-start');
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  tex = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  cache.set(renderer, tex);
  performance.mark('p3d:env-ready');
  return tex;
}
