// Monta a cena 3D de um produto no canvas da página.
// Entra por import dinâmico (mount.js), então nada daqui pesa no
// carregamento inicial: three.js, GSAP ScrollTrigger e o controlador
// chegam juntos neste chunk.
import { getStage } from './stage.js';
import { getEnvironment } from './environment.js';
import { createLighting } from './lighting.js';
import { parseModel } from './loader.js';
import { createSceneController } from './scenes/controller.js';
import { createGlow } from './glow.js';
import { createStory } from '../product/story.js';

export async function bootProduct({ canvas, section, profile, buffer }) {
  const stage = getStage(canvas);
  const { renderer, scene } = stage;

  scene.environment = getEnvironment(renderer);
  const lighting = createLighting(stage);

  const model = await parseModel(await buffer);
  scene.add(model.root);

  const controller = createSceneController({ stage, model, lighting, profile, section });
  const glow = createGlow({ stage, model, profile });
  const story = createStory({ section, controller, profile });

  performance.mark('p3d:compile-start');
  await stage.compile();
  performance.mark('p3d:compile-ready');
  stage.start();

  if (window.__site) window.__site.product = { id: profile.id, model, lighting, controller, story, glow };
  return { stage, model, lighting, controller, story };
}
