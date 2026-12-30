import { Quaternion, Vector3, Box3 } from 'three';

const RAD_PER_PX = 0.0085;
const CLICK_SLOP = 6;
const PITCH_MAX = 1.15;
const RETURN_AT = 0.035;
const RIGHT = new Vector3(), UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);
const _a = new Quaternion(), _b = new Quaternion(), _v = new Vector3(), _c = new Vector3();

const spring = (k, d) => ({ x: 0, v: 0, goal: 0, k, d });
function stepSpring(s, dt, instant) {
  if (instant) { s.x = s.goal; s.v = 0; return false; }
  const n = Math.ceil(dt / 0.009), h = dt / n;
  for (let i = 0; i < n; i++) { s.v += (s.k * (s.goal - s.x) - s.d * s.v) * h; s.x += s.v * h; }
  if (Math.abs(s.goal - s.x) < 5e-4 && Math.abs(s.v) < 5e-3) { s.x = s.goal; s.v = 0; return false; }
  return true;
}

export function createInteraction({ stage, model, section, config, focus, pick, reduced }) {
  const { canvas, camera } = stage;
  const buttons = [...section.querySelectorAll('[data-toque]')];

  const channels = {};
  for (const [key, c] of Object.entries(config.toggles)) channels[key] = { ...c, key, on: false, target: 1, s: spring(c.k ?? 90, c.d ?? 15) };
  const lifts = (config.lifts ?? []).map(l => ({ ...l, node: model.node(l.node), s: spring(80, 13) })).filter(l => l.node);

  const hooks = {};
  const actions = new Map();
  for (const p of config.parts) for (const n of p.nodes) { const o = model.node(n); if (o) actions.set(o, { toggle: p.toggle, point: p.point, label: p.label }); }
  for (const l of lifts) actions.set(l.node, { lift: l });

  const handle = config.handle && model.node(config.handle.node);
  const hinge = new Vector3();
  if (handle) {
    const inv = handle.parent.matrixWorld.clone().invert();
    const box = new Box3().setFromObject(handle).applyMatrix4(inv);
    hinge.set(0, box.min.y + config.handle.rivet, (box.min.z + box.max.z) / 2);
  }
  const sway = spring(70, 5);

  const yaw = spring(38, 11), pitch = spring(38, 11);
  const free = spring(40, 12.6), raised = spring(40, 12.6), shrunk = spring(40, 12.6);
  const pivot = new Vector3();
  let closeness = 0;
  const closeups = Object.entries(focus ?? {}).map(([param, f]) => {
    const box = new Box3();
    for (const n of f.nodes) box.union(new Box3().setFromObject(model.node(n)));
    return { param, f, center: box.getCenter(new Vector3()), size: box.getSize(new Vector3()), view: config.toggles[param]?.view ?? [0, 0], dist: 0 };
  });
  let mode = 'solto';
  let drag = null, anchor = 0, progress = 0, sceneIndex = 0, sceneParams = {}, pointer = null, last = null, wasOn = false, dirty = false, touched = false;

  const reset = () => {
    hooks.reset?.();
    mode = 'mola';
    yaw.goal = Math.round(yaw.x / (Math.PI * 2)) * Math.PI * 2;
    pitch.goal = 0;
    for (const c of Object.values(channels)) c.on = false;
    for (const l of lifts) l.s.goal = 0;
    free.goal = 0;
    touched = false;
    sync();
  };

  function toggle(key, on = !channels[key]?.on) {
    const c = channels[key];
    if (!c) return;
    c.on = on;
    if (c.on) c.target = (sceneParams[c.param] ?? 0) > 0.5 ? 0 : c.amount ?? 1;
    if (c.on && c.target > 0 && c.view) lookFrom(c.view);
    if (c.on && c.frame !== false) free.goal = 1;
    if (!c.on) for (const l of lifts) if (l.needs === key) l.s.goal = 0;
    touched = true;
    sync();
  }
  function toggleLift(l) { l.s.goal = l.s.goal ? 0 : 1; touched = true; sync(); }

  function lookFrom([az, el]) {
    _v.set(0, 0, 1).applyQuaternion(camera.quaternion);
    const camAz = Math.atan2(_v.x, _v.z), camEl = Math.asin(_v.y);
    const y = camAz - az;
    mode = 'mola';
    yaw.goal = y + Math.round((yaw.x - y) / (Math.PI * 2)) * Math.PI * 2;
    pitch.goal = el - camEl;
  }

  function sync() {
    dirty = true;
    for (const b of buttons) {
      const c = channels[b.dataset.toque];
      if (c) b.setAttribute('aria-pressed', String(isOn(c)));
      else b.hidden = !touched;
    }
    stage.invalidate();
  }
  const isOn = c => (c.on ? c.target > 0 : (sceneParams[c.param] ?? 0) > 0.5);

  function actionAt(e) {
    const hit = pick(e);
    for (let o = hit?.object; o; o = o.parent) if (actions.has(o)) return actions.get(o);
    return hit ? { body: true } : null;
  }
  const label = a => {
    if (!a) return 'DRAG TO ROTATE';
    if (a.label) return a.label;
    if (a.toggle) { const c = channels[a.toggle]; return c.label[isOn(c) ? 1 : 0]; }
    if (a.lift) return a.lift.s.goal ? 'PUT BACK' : a.lift.label;
    return 'DRAG TO ROTATE';
  };
  canvas.dataset.cursor = 'DRAG TO ROTATE';

  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) { if (e.pointerType === 'mouse') pointer = last = e; return; }
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < CLICK_SLOP) return;
      drag.moved = true;
      canvas.setPointerCapture(e.pointerId);
      canvas.dataset.cursor = 'ROTATING';
      mode = 'solto';
      yaw.v = pitch.v = 0;
      anchor = progress;
      touched = true;
      sync();
    }
    const dx = (e.clientX - drag.x) * RAD_PER_PX, dy = (e.clientY - drag.y) * RAD_PER_PX;
    const dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000);
    drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
    yaw.x += dx;
    const over = Math.max(0, (pitch.x * Math.sign(dy)) / PITCH_MAX);
    pitch.x += dy * Math.max(0, 1 - over * over);
    yaw.v += (dx / dt - yaw.v) * 0.35;
    pitch.v += (dy / dt - pitch.v) * 0.35;
    sway.v -= dy * 5;
    if (Math.abs(yaw.x) + Math.abs(pitch.x) > 0.3) free.goal = 1;
    dirty = true;
    stage.invalidate();
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      if (e.timeStamp - d.t > 80 || reduced()) yaw.v = pitch.v = 0;
      yaw.v = Math.max(-9, Math.min(9, yaw.v));
      pitch.v = Math.max(-5, Math.min(5, pitch.v));
      anchor = progress;
      canvas.dataset.cursor = 'DRAG TO ROTATE';
    } else if (e.type === 'pointerup') {
      const a = actionAt(e);
      anchor = progress;
      if (a?.point) hooks.point?.(a.point);
      else if (a?.toggle) toggle(a.toggle);
      else if (a?.lift) toggleLift(a.lift);
      else hooks.away?.();
      canvas.dataset.cursor = label(a);
    }
    stage.invalidate();
  };
  canvas.addEventListener('pointerleave', () => { last = pointer = null; });
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('dblclick', e => { const a = actionAt(e); if (!a || a.body) reset(); });
  for (const b of buttons) b.addEventListener('click', () => {
    anchor = progress;
    if (b.dataset.toque in channels) toggle(b.dataset.toque); else reset();
  });

  return {
    get freed() { return free.x; },
    get closeness() { return closeness; },
    frame(home, aspect, nav, fillOf) {
      const tan = Math.tan(home.fov * Math.PI / 360);
      for (const c of closeups) {
        const [az, el] = c.view, fill = fillOf(c.f), { x, y, z } = c.size;
        const w = x * Math.abs(Math.cos(az)) + z * Math.abs(Math.sin(az));
        const d = z * Math.abs(Math.cos(az)) + x * Math.abs(Math.sin(az));
        const h = d * Math.sin(el) + y * Math.cos(el);
        c.dist = Math.max(w / (2 * tan * aspect * fill[0]), h / (2 * tan * fill[1] * (1 - nav))) + d * Math.cos(el) / 2;
      }
    },
    get raised() { return raised.x; },
    get zoom() { return 1 - shrunk.x; },
    raise(v, zoom = 1) { raised.goal = v; shrunk.goal = 1 - zoom; stage.invalidate(); },
    channels, reset, toggle, hooks,
    set(key, on) { anchor = progress; toggle(key, on); },
    look(view) { anchor = progress; lookFrom(view); free.goal = 1; touched = true; sync(); },

    step(dt, p, scene, scrolling = false) {
      progress = p;
      if (scene.index !== sceneIndex) { sceneIndex = scene.index; sceneParams = scene.params; sync(); }
      else sceneParams = scene.params;
      if (touched && !drag && Math.abs(p - anchor) > RETURN_AT) reset();

      const still = reduced();
      let on = dirty;
      dirty = false;
      if (!drag?.moved) {
        if (mode === 'mola') {
          const a = stepSpring(yaw, dt, still), b = stepSpring(pitch, dt, still);
          if (a || b) on = true;
        } else if (yaw.v || pitch.v) {
          yaw.x += yaw.v * dt; pitch.x += pitch.v * dt;
          pitch.x = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, pitch.x));
          const f = Math.exp(-2.6 * dt);
          yaw.v *= f; pitch.v *= f;
          if (Math.abs(yaw.v) + Math.abs(pitch.v) < 0.01) yaw.v = pitch.v = 0;
          on = true;
        }
      }
      for (const c of Object.values(channels)) { c.s.goal = c.on ? 1 : 0; if (stepSpring(c.s, dt, still)) on = true; }
      for (const l of lifts) if (stepSpring(l.s, dt, still)) on = true;
      if (stepSpring(free, dt, still)) on = true;
      if (stepSpring(raised, dt, still)) on = true;
      if (stepSpring(shrunk, dt, still)) on = true;
      if (!still && stepSpring(sway, dt)) on = true;

      if (!(on || scrolling) && wasOn) pointer ??= last;
      wasOn = on || scrolling;
      if (pointer && !drag) {
        const a = actionAt(pointer);
        pointer = null;
        const text = label(a);
        if (canvas.dataset.cursor !== text) canvas.dataset.cursor = text;
      }
      return on || !!drag?.moved;
    },

    params(out) {
      for (const c of Object.values(channels)) {
        if (!c.param) continue;
        const v = out[c.param] ?? 0;
        const x = v + (c.target - v) * c.s.x;
        out[c.param] = c.clamp === false ? x : Math.min(1.04, Math.max(0, x));
      }
      return out;
    },

    parts() {
      for (const l of lifts) {
        const b = l.node.userData.base, k = l.s.x;
        l.node.position.copy(b.position).addScaledVector(_v.fromArray(l.move), k);
        l.node.quaternion.copy(b.quaternion);
        if (l.turn) l.node.quaternion.premultiply(_a.setFromAxisAngle(_v.fromArray(l.turn).normalize(), l.angle * k));
      }
      if (handle) {
        const b = handle.userData.base;
        const fold = channels[config.handle.toggle]?.s.x ?? 0;
        _a.setFromAxisAngle(X, config.handle.angle * fold + Math.max(-0.35, Math.min(0.35, sway.x)) * (config.handle.sway ?? 1) * (1 - Math.min(1, Math.max(0, fold))));
        handle.quaternion.copy(b.quaternion).premultiply(_a);
        handle.position.copy(b.position).sub(hinge).applyQuaternion(_a).add(hinge);
      }
    },

    neutral() { model.root.quaternion.identity(); model.root.position.set(0, 0, 0); model.root.updateMatrixWorld(true); },

    pose(home, p) {
      pivot.copy(home.target);
      _a.setFromAxisAngle(UP, yaw.x);
      RIGHT.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
      _b.setFromAxisAngle(RIGHT, pitch.x).multiply(_a);
      closeness = 0;
      const f = Math.min(1, Math.max(0, free.x));
      if (f > 0) {
        const open = Math.max(p.tampa ?? 0, 0) * 0.22 + (p.explode ?? 0) * 0.3 + (p.porta ?? 0) * 0.04 + (p.separa ?? 0) * 0.35;
        let dist = home.position.distanceTo(home.target) * (1 + open);
        _c.copy(pivot).addScaledVector(UP, (p.explode ?? 0) * 0.17 + (p.tampa ?? 0) * 0.08 + (p.separa ?? 0) * 0.5);
        for (const c of closeups) {
          const k = Math.min(1, Math.max(0, p[c.param] ?? 0));
          if (!k) continue;
          closeness = k;
          _c.lerp(_v.copy(c.center).sub(pivot).applyQuaternion(_b).add(pivot), k);
          dist += (c.dist - dist) * k;
        }
        _v.set(0, 0, -1).applyQuaternion(camera.quaternion);
        camera.position.lerp(_c.addScaledVector(_v, -dist), f);
        camera.fov += (home.fov - camera.fov) * f;
      }
      model.root.quaternion.copy(_b);
      model.root.position.copy(pivot).sub(_v.copy(pivot).applyQuaternion(_b));
    },

    invite() { if (reduced() || touched) return; mode = 'mola'; yaw.goal = 0; yaw.v = 2.1; stage.invalidate(); dirty = true; },
  };
}
