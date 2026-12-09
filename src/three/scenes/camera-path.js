// Interpolação de câmera entre duas cenas.
//
// Interpolar posição em linha reta faz a câmera atravessar o produto quando
// duas cenas ficam em lados opostos (ex.: NIDO "nome" → "traseira", ~180°).
// Aqui a câmera orbita o ponto enquadrado: alvo em linha reta, distância em
// escala logarítmica (zoom com velocidade constante), azimute pelo menor
// arco e elevação linear. A orientação é "olhar para o alvo" mais o resíduo
// de cada câmera (roll, enquadramento fora do centro), interpolado com
// slerp, de modo que nas pontas a pose é exatamente a do Blender.
import { Vector3, Quaternion, Matrix4 } from 'three';

const UP = new Vector3(0, 1, 0);
const _m = new Matrix4(), _v = new Vector3(), _q = new Quaternion(), _r = new Quaternion();

/** Pose de uma cena, já enquadrada para a tela atual. */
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
  // resíduo = (olhar para o alvo)⁻¹ · orientação do Blender
  key.residual.copy(lookQuat(key.position, key.target, _q)).invert().multiply(key.quaternion);
  return key;
}

function lookQuat(pos, target, out) {
  _m.lookAt(pos, target, UP);
  return out.setFromRotationMatrix(_m);
}

/** Escreve em `camera` a pose entre as chaves a e b (t de 0 a 1). */
export function blendKeys(a, b, t, camera) {
  if (t <= 0 || a === b) return applyKey(a, camera);
  if (t >= 1) return applyKey(b, camera);
  const target = _v.copy(a.target).lerp(b.target, t);
  let dAz = b.az - a.az;
  dAz = Math.atan2(Math.sin(dAz), Math.cos(dAz)); // menor arco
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
