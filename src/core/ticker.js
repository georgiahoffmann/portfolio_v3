import { gsap } from 'gsap';

gsap.ticker.lagSmoothing(500, 33);

const MAX_DT = 0.05;

export const clock = {
  time: 0,
  dt: 0.016,
  rawDt: 0.016,
  frame: 0,
  visible: !document.hidden,
  rendered: false,
  prevRendered: false,
};

const subs = [];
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

export function onTick(fn, order = 100) {
  const sub = { fn, order };
  subs.push(sub);
  sorted = false;
  return () => {
    const i = subs.indexOf(sub);
    if (i !== -1) subs.splice(i, 1);
  };
}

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
