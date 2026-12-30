import {
  PMREMGenerator, Scene, Mesh, BoxGeometry, PlaneGeometry, SphereGeometry, MeshBasicMaterial, ShaderMaterial, Color, BackSide,
} from 'three';

const cache = new WeakMap();

function studioScene() {
  const scene = new Scene();
  const geos = [], mats = [];
  const add = (geo, color, intensity, setup) => {
    const mat = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: BackSide });
    const mesh = new Mesh(geo, mat);
    setup?.(mesh);
    geos.push(geo); mats.push(mat);
    scene.add(mesh);
    return mesh;
  };
  add(new BoxGeometry(20, 20, 20), '#F2F1EE', 0.8);
  add(new PlaneGeometry(20, 20), '#F2F1EE', 0.3, m => { m.position.y = -9.9; m.rotation.x = -Math.PI / 2; m.material.side = 2; });
  const panel = (w, h, k, x, y, z) => add(new PlaneGeometry(w, h), '#FFFFFF', k, m => { m.position.set(x, y, z); m.lookAt(0, 0, 0); m.material.side = 2; });
  panel(10, 8, 3.0, -5, 8, 4);
  panel(8, 6, 1.4, -2, 1, 9);
  panel(4, 8, 2.2, 7, 3, -6);
  return { scene, dispose() { geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); } };
}

function contrastScene() {
  const scene = new Scene();
  const geo = new SphereGeometry(10, 96, 64);
  const mat = new ShaderMaterial({
    side: BackSide, toneMapped: false,
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 d;
      float spot(vec3 n, vec3 c, float w) { return exp(-(1.0 - dot(n, normalize(c))) / (w * w)); }
      void main() {
        vec3 n = normalize(d);
        vec3 wall = vec3(0.080, 0.074, 0.069);
        vec3 c = mix(vec3(0.60, 0.575, 0.555), wall, smoothstep(-0.55, 0.05, n.y));
        c += vec3(1.0, 0.98, 0.96) * 3.2 * smoothstep(0.74, 0.97, n.y);
        c += vec3(1.0, 0.98, 0.96) * 2.7 * spot(n, vec3(0.98, 0.62, 0.42), 0.23);
        c += vec3(1.0, 0.98, 0.96) * 2.0 * spot(n, vec3(-0.46, 0.62, -0.75), 0.22);
        c += vec3(1.0, 0.98, 0.96) * 1.5 * spot(n, vec3(-0.55, 0.62, 0.75), 0.20);
        c += vec3(1.0, 0.98, 0.96) * 1.3 * spot(n, vec3(0.45, 0.45, -1.0), 0.28);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  scene.add(new Mesh(geo, mat));
  return { scene, dispose() { geo.dispose(); mat.dispose(); } };
}

export function getEnvironment(renderer, kind = 'uniforme') {
  let tex = cache.get(renderer);
  if (tex) return tex;
  performance.mark('p3d:env-start');
  const pmrem = new PMREMGenerator(renderer);
  const studio = kind === 'contraste' ? contrastScene() : studioScene();
  tex = pmrem.fromScene(studio.scene, 0.04).texture;
  studio.dispose();
  pmrem.dispose();
  cache.set(renderer, tex);
  performance.mark('p3d:env-ready');
  return tex;
}
