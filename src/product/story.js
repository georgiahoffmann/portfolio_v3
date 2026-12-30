import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HOLD = 0.4;

export function createStory({ section, controller, profile = {} }) {
  const hold = profile.story?.hold ?? HOLD;
  const scenes = controller.scenes;
  const n = scenes.length;
  section.style.setProperty('--scenes', n);

  const steps = new Map([...section.querySelectorAll('[data-steps] [data-cena]')].map(el => [el.dataset.cena, el]));
  const missing = scenes.filter(s => !steps.has(s.key)).map(s => s.key);
  if (steps.size && missing.length && import.meta.env.DEV) console.warn('[história] cenas sem texto no HTML:', missing.join(', '));
  const counter = section.querySelector('[data-step-count]');

  const toProgress = u => {
    const x = u * (n - 1);
    const i = Math.min(n - 2, Math.floor(x));
    if (n < 2) return 0;
    const f = x - i;
    const k = Math.min(1, Math.max(0, (f - hold / 2) / (1 - hold)));
    return i + k * k * (3 - 2 * k);
  };

  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: self => controller.setProgress(toProgress(self.progress)),
    onRefresh: self => controller.jumpTo(toProgress(self.progress)),
  });

  const show = scene => {
    steps.forEach((el, key) => el.classList.toggle('is-active', key === scene.key));
    if (counter) counter.textContent = `${String(scene.index + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  };
  show(scenes[0]);
  const off = controller.onSceneChange(show);

  return { trigger, dispose() { off(); trigger.kill(); } };
}
