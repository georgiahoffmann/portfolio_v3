// História no scroll: a seção [data-product-story] é alta; dentro dela o
// palco (canvas) fica preso com position: sticky (CSS, sem pin do
// ScrollTrigger, que "pula" no celular quando a barra de endereço some).
// O ScrollTrigger só entrega o progresso 0..1, convertido em progresso de
// cena com uma pausa em cada câmera (HOLD), e roda no gsap.ticker como o
// resto do site.
//
// Os títulos das cenas são HTML (PT e EN) em [data-steps] > [data-cena];
// a cena ativa ganha .is-active. Na cena escura o texto inverte de cor.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HOLD = 0.4; // fração de cada trecho em que a câmera fica parada (metade em cada ponta); perfil: story.hold

export function createStory({ section, controller, profile = {} }) {
  const hold = profile.story?.hold ?? HOLD;
  const scenes = controller.scenes;
  const n = scenes.length;
  section.style.setProperty('--scenes', n);

  const steps = new Map([...section.querySelectorAll('[data-steps] [data-cena]')].map(el => [el.dataset.cena, el]));
  const missing = scenes.filter(s => !steps.has(s.key)).map(s => s.key);
  if (missing.length && import.meta.env.DEV) console.warn('[história] cenas sem texto no HTML:', missing.join(', '));
  const counter = section.querySelector('[data-step-count]');

  const toProgress = u => {
    const x = u * (n - 1);
    const i = Math.min(n - 2, Math.floor(x));
    if (n < 2) return 0;
    const f = x - i;
    const k = Math.min(1, Math.max(0, (f - hold / 2) / (1 - hold)));
    return i + k * k * (3 - 2 * k); // smoothstep entre as pausas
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
    section.dataset.tone = scene.params.mix > 0.5 ? 'escuro' : 'claro';
    if (counter) counter.textContent = `${String(scene.index + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  };
  show(scenes[0]);
  const off = controller.onSceneChange(show);

  return { trigger, dispose() { off(); trigger.kill(); } };
}
