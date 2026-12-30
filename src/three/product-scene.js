import { PCFShadowMap } from 'three';
import { isTouch } from '../core/quality.js';
import { applySurfaces, closeSeam, darkenInterior } from './surface.js';
import { getStage } from './stage.js';
import { getEnvironment } from './environment.js';
import { createLighting } from './lighting.js';
import { parseModel } from './loader.js';
import { createSceneController } from './scenes/controller.js';
import { createGlow } from './glow.js';
import { createPoints } from '../product/points.js';
import { createStory } from '../product/story.js';

export async function bootProduct({ canvas, section, profile, buffer }) {
  const stage = getStage(canvas);
  const { renderer, scene } = stage;

  scene.environment = getEnvironment(renderer, profile.look?.environment);
  const look = profile.look && { ...profile.look, shadows: profile.look.shadows && !isTouch };
  if (look?.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; }
  const lighting = createLighting(stage, look);

  const model = await parseModel(await buffer);
  scene.add(model.root);
  for (const [n, drop] of Object.entries(profile.seams ?? {})) closeSeam(model.node(n), drop);
  if (profile.surfaces) applySurfaces(model, profile.surfaces);
  for (const [n, o] of Object.entries(profile.hollow ?? {})) darkenInterior(model.node(n), o);
  if (look?.shadows) model.content.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });

  const controller = createSceneController({ stage, model, lighting, profile, section });
  const glow = createGlow({ stage, model, profile, lighting });
  const story = createStory({ section, controller, profile });

  const points = profile.points && createPoints({ stage, model, section, controller, points: profile.points });

  performance.mark('p3d:compile-start');
  await stage.compile();
  performance.mark('p3d:compile-ready');
  stage.start();
  if (controller.touch) setTimeout(() => { if (scrollY < innerHeight * 0.3) controller.touch.invite(); }, 1100);

  if (window.__site) window.__site.product = { id: profile.id, model, lighting, controller, story, glow, points };
  return { stage, model, lighting, controller, story };
}
