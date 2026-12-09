// Monta a cena 3D de um produto no canvas da página.
// Entra por import dinâmico (mount.js), então nada daqui pesa no
// carregamento inicial. Nesta etapa: carrega, normaliza, ilumina e mostra
// a primeira câmera. O controlador de cenas (scroll) entra na próxima.
import { getStage } from './stage.js';
import { getEnvironment } from './environment.js';
import { createLighting } from './lighting.js';
import { parseModel } from './loader.js';
import { framePose, fitClipping } from './framing.js';

export async function bootProduct({ canvas, profile, buffer }) {
  const stage = getStage(canvas);
  const { renderer, scene, camera } = stage;

  scene.environment = getEnvironment(renderer);
  const lighting = createLighting(stage);

  const model = await parseModel(await buffer);
  scene.add(model.root);

  const cam = model.cameras[0];
  if (!cam) throw new Error(`${profile.id}: GLB sem câmeras`);
  const pose = { position: camera.position, quaternion: camera.quaternion, fov: 0 };
  const applyCamera = () => {
    framePose(cam, model.target(cam), model.box, camera.aspect, pose);
    camera.fov = pose.fov;
    fitClipping(camera, model.box);
    stage.invalidate();
  };
  stage.onResize(applyCamera);
  stage.stats.scene = cam.userData.cena ?? cam.name;

  performance.mark('p3d:compile-start');
  await stage.compile();
  performance.mark('p3d:compile-ready');
  stage.start();

  if (window.__site) window.__site.product = { id: profile.id, model, lighting };
  return { stage, model, lighting };
}
