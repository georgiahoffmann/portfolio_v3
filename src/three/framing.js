import { Vector3, Quaternion, Sphere } from 'three';

const AUTHORED_ASPECT = 16 / 9;
const MARGIN = 0.92;

const _pos = new Vector3(), _quat = new Quaternion(), _fwd = new Vector3();
const _inv = new Quaternion(), _p = new Vector3(), _sphere = new Sphere();

export function framePose(srcCam, target, box, aspect, out) {
  srcCam.updateWorldMatrix(true, false);
  srcCam.getWorldPosition(_pos);
  srcCam.getWorldQuaternion(_quat);
  out.position.copy(_pos);
  out.quaternion.copy(_quat);
  out.fov = srcCam.fov;
  if (aspect >= AUTHORED_ASPECT) return out;

  _fwd.set(0, 0, -1).applyQuaternion(_quat);
  const tanH = Math.tan((out.fov * Math.PI) / 360) * aspect;

  const dist = target ? _p.copy(target).sub(_pos).dot(_fwd) : box.getBoundingSphere(_sphere).center.sub(_pos).dot(_fwd);
  const backFrame = Math.max(0, dist * (AUTHORED_ASPECT / aspect - 1));

  _inv.copy(_quat).invert();
  let backProduct = 0;
  for (let i = 0; i < 8; i++) {
    _p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      .sub(_pos).applyQuaternion(_inv);
    backProduct = Math.max(backProduct, Math.abs(_p.x) / (tanH * MARGIN) + _p.z);
  }
  const back = Math.min(backFrame, Math.max(0, backProduct));
  out.position.addScaledVector(_fwd, -back);
  return out;
}

export function fitClipping(camera, box) {
  box.getBoundingSphere(_sphere);
  const d = camera.position.distanceTo(_sphere.center);
  const r = _sphere.radius * 1.05;
  camera.near = Math.max(d - r, r * 0.01);
  camera.far = d + r;
  camera.updateProjectionMatrix();
}
