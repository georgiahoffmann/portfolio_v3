// Enquadramento: copia a pose de uma câmera do GLB para a câmera do stage
// e adapta a telas mais estreitas que 16:9 (as câmeras foram enquadradas
// em 16:9).
//
// Em tela estreita (celular em pé) a câmera recua ao longo da própria
// direção de visão, mantendo o ponto enquadrado. O recuo é o MENOR entre:
//  - o necessário para caber a largura do quadro 16:9 original (preserva
//    close-ups como a cena "nome", que cortam o produto de propósito);
//  - o necessário para caber a largura do produto (evita que planos
//    abertos fiquem minúsculos: recuar o quadro 16:9 inteiro numa tela
//    9:19,5 deixaria o produto ~4x menor).
import { Vector3, Quaternion, Sphere } from 'three';

const AUTHORED_ASPECT = 16 / 9;
const MARGIN = 0.92; // fração da largura útil ocupada pelo produto

const _pos = new Vector3(), _quat = new Quaternion(), _fwd = new Vector3();
const _inv = new Quaternion(), _p = new Vector3(), _sphere = new Sphere();

/**
 * Escreve em `out` ({ position, quaternion, fov }) a pose final.
 * `box` é a caixa do produto no mundo, no estado atual.
 */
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

  // 1) recuo que mantém a largura do quadro 16:9 no ponto enquadrado
  const dist = target ? _p.copy(target).sub(_pos).dot(_fwd) : box.getBoundingSphere(_sphere).center.sub(_pos).dot(_fwd);
  const backFrame = Math.max(0, dist * (AUTHORED_ASPECT / aspect - 1));

  // 2) recuo que faz a largura do produto caber (cantos da caixa no espaço da câmera)
  _inv.copy(_quat).invert();
  let backProduct = 0;
  for (let i = 0; i < 8; i++) {
    _p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      .sub(_pos).applyQuaternion(_inv);
    // ponto em x, profundidade -z; precisa |x| <= (-z + d) * tanH * MARGIN
    backProduct = Math.max(backProduct, Math.abs(_p.x) / (tanH * MARGIN) + _p.z);
  }
  const back = Math.min(backFrame, Math.max(0, backProduct));
  out.position.addScaledVector(_fwd, -back);
  return out;
}

/** near/far justos ao produto: precisão de profundidade máxima, sem z-fighting. */
export function fitClipping(camera, box) {
  box.getBoundingSphere(_sphere);
  const d = camera.position.distanceTo(_sphere.center);
  const r = _sphere.radius * 1.05;
  camera.near = Math.max(d - r, r * 0.01);
  camera.far = d + r;
  camera.updateProjectionMatrix();
}
