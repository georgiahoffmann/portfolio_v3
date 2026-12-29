import { Vector3, Quaternion, Matrix4 } from 'three';

const UP = new Vector3(0, 1, 0);
const _m = new Matrix4(), _v = new Vector3(), _q = new Quaternion(), _r = new Quaternion();

export function makeKey(position, quaternion, fov, target) {
  const offset = _v.copy(position).sub(target);
  const r = offset.length();
  const key = {
    position: position.clone(),
    quaternion: quaternion.clone(),
    fov,
    target: target.clone(),
    logR: Math.log(r),
    az: Math.atan2(offset.x, offset.z),
    el: Math.asin(Math.min(1, Math.max(-1, offset.y / r))),
    residual: new Quaternion(),
  };
  key.residual.copy(lookQuat(key.position, key.target, _q)).invert().multiply(key.quaternion);
  return key;
}

function lookQuat(pos, target, out) {
  _m.lookAt(pos, target, UP);
  return out.setFromRotationMatrix(_m);
}

export function blendKeys(a, b, t, camera) {
  if (t <= 0 || a === b) return applyKey(a, camera);
  if (t >= 1) return applyKey(b, camera);
  const target = _v.copy(a.target).lerp(b.target, t);
  let dAz = b.az - a.az;
  dAz = Math.atan2(Math.sin(dAz), Math.cos(dAz));
  const az = a.az + dAz * t;
  const el = a.el + (b.el - a.el) * t;
  const r = Math.exp(a.logR + (b.logR - a.logR) * t);
  camera.position.set(
    target.x + r * Math.cos(el) * Math.sin(az),
    target.y + r * Math.sin(el),
    target.z + r * Math.cos(el) * Math.cos(az),
  );
  lookQuat(camera.position, target, camera.quaternion);
  camera.quaternion.multiply(_r.copy(a.residual).slerp(b.residual, t));
  camera.fov = a.fov + (b.fov - a.fov) * t;
}

function applyKey(k, camera) {
  camera.position.copy(k.position);
  camera.quaternion.copy(k.quaternion);
  camera.fov = k.fov;
}
