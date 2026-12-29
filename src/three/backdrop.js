import { Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, Color } from 'three';

export const BACKDROP_GLSL = `
  uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uFloor; uniform vec4 uGlow;
  uniform vec4 uShadow;
  uniform float uAspect;
  vec3 backdrop(vec2 uv) {
    vec3 c = mix(uFloor, uHorizon, smoothstep(0.0, 0.32, uv.y));
    c = mix(c, uTop, smoothstep(0.32, 1.02, uv.y));
    vec2 g = (uv - vec2(0.5, 0.42)) * vec2(min(uAspect, 1.4), 1.0) / vec2(0.62, 0.36);
    c = mix(c, uGlow.rgb, uGlow.a * exp(-dot(g, g) * 1.6));
    vec2 s = (uv - uShadow.xy) / vec2(max(uShadow.z, 0.001) * 1.12, max(uShadow.z, 0.001) * uAspect * 0.13);
    c *= 1.0 - uShadow.w * exp(-dot(s, s) * 1.5);
    float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    return c + (n - 0.5) / 255.0;
  }`;

const srgb = hex => { const c = new Color(hex).convertLinearToSRGB(); return new Vector3(c.r, c.g, c.b); };

export function createBackdrop(stage, looks) {
  const a = parse(looks.estudio), b = parse(looks.escuro);
  const uniforms = {
    uTop: { value: new Vector3() }, uHorizon: { value: new Vector3() }, uFloor: { value: new Vector3() },
    uGlow: { value: new Vector4() }, uShadow: { value: new Vector4(0.5, 0, 0.1, 0) }, uAspect: { value: 16 / 9 },
  };
  let shadow = 0;

  const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms, toneMapped: false, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `varying vec2 vUv; ${BACKDROP_GLSL} void main() { gl_FragColor = vec4(backdrop(vUv), 1.0); }`,
  }));
  mesh.name = '__fundo';
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  stage.scene.add(mesh);
  const offResize = stage.onResize((w, h) => { uniforms.uAspect.value = w / h; });

  return {
    mesh, uniforms,
    setMix(m) {
      uniforms.uTop.value.lerpVectors(a.top, b.top, m);
      uniforms.uHorizon.value.lerpVectors(a.horizon, b.horizon, m);
      uniforms.uFloor.value.lerpVectors(a.floor, b.floor, m);
      uniforms.uGlow.value.lerpVectors(a.glow, b.glow, m);
      shadow = a.shadow + (b.shadow - a.shadow) * m;
      uniforms.uShadow.value.w = shadow;
    },
    setShadow(x, y, half) { uniforms.uShadow.value.set(x, y, half, shadow); },
    get level() { const h = uniforms.uHorizon.value; return Math.pow(0.2126 * h.x + 0.7152 * h.y + 0.0722 * h.z, 2.2); },
    dispose() { offResize(); mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}

function parse(l) {
  const g = srgb(l.glow);
  return { top: srgb(l.top), horizon: srgb(l.horizon), floor: srgb(l.floor), glow: new Vector4(g.x, g.y, g.z, l.glowForce), shadow: l.shadow };
}
