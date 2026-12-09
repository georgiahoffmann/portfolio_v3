// Relógio único do site. gsap.ticker é a ÚNICA fonte de tempo e o único rAF:
// render do three.js, Lenis (desktop), qualidade e stats assinam aqui.
// Nada no site deve chamar requestAnimationFrame por conta própria.
import { gsap } from 'gsap';

// Se a aba ficar travada, o GSAP "perdoa" o salto em vez de acumular tempo.
gsap.ticker.lagSmoothing(500, 33);

const MAX_DT = 0.05; // s — clamp para o movimento não explodir após um engasgo

export const clock = {
  time: 0, // s desde o início (tempo de animação, já com clamp)
  dt: 0.016, // s do último frame, sempre com clamp
  rawDt: 0.016, // s do último frame, sem clamp (para medir performance)
  frame: 0,
  visible: !document.hidden,
  // O stage marca `rendered` quando desenhou neste frame. O custo de um
  // render aparece no dt do frame SEGUINTE, por isso a qualidade olha
  // `prevRendered` para medir só frames em que a GPU trabalhou.
  rendered: false,
  prevRendered: false,
};

const subs = []; // { fn, order }
let sorted = true;
let last = -1;

function tick(timeSec) {
  const raw = last < 0 ? 0.016 : timeSec - last;
  last = timeSec;
  clock.rawDt = raw;
  clock.dt = Math.min(raw, MAX_DT);
  clock.time += clock.dt;
  clock.frame++;
  clock.prevRendered = clock.rendered;
  clock.rendered = false;
  if (!sorted) {
    subs.sort((a, b) => a.order - b.order);
    sorted = true;
  }
  for (let i = 0; i < subs.length; i++) subs[i].fn(clock);
}
gsap.ticker.add(tick);

/**
 * Assina o loop. `order` menor roda antes (ex.: scroll 0, animação 100,
 * render 900, stats 1000). Retorna a função de cancelar.
 */
export function onTick(fn, order = 100) {
  const sub = { fn, order };
  subs.push(sub);
  sorted = false;
  return () => {
    const i = subs.indexOf(sub);
    if (i !== -1) subs.splice(i, 1);
  };
}

// Aba oculta: o navegador já pausa o rAF; aqui só avisamos quem quiser parar
// áudio/timers e zeramos a referência de tempo para não haver salto na volta.
const visListeners = new Set();
export function onVisibility(fn) {
  visListeners.add(fn);
  return () => visListeners.delete(fn);
}
document.addEventListener('visibilitychange', () => {
  clock.visible = !document.hidden;
  if (clock.visible) last = -1;
  visListeners.forEach(fn => fn(clock.visible));
});
