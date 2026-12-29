import { ShaderChunk, Float32BufferAttribute, Vector3 } from 'three';

export const envFade = { value: 0 };

const NOISE = `
  varying vec3 vSiteW; varying vec3 vSiteO;
  uniform vec4 uSite;
  uniform float uFade;
  float siteFade() { float k = smoothstep(0.25, 1.75, vSiteW.y); return mix(1.0, k * k, uFade); }
  float siteHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float siteNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(siteHash(i), siteHash(i + vec3(1,0,0)), f.x), mix(siteHash(i + vec3(0,1,0)), siteHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(siteHash(i + vec3(0,0,1)), siteHash(i + vec3(1,0,1)), f.x), mix(siteHash(i + vec3(0,1,1)), siteHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

export function applySurfaces(model, surfaces) {
  for (const m of model.materials.values()) {
    const s = surfaces[m.name] ?? surfaces['*'];
    if (!s) continue;
    if (s.color) m.color.set(s.color);
    if (s.roughness !== undefined) m.roughness = s.roughness;
    if (s.normalScale !== undefined) m.normalScale?.setScalar(s.normalScale);
    if (m.normalMap) { m.normalMap.anisotropy = 8; m.normalMap.needsUpdate = true; }
    const site = { value: [s.grain ?? 0, s.bump ?? 0, s.smudge ?? 0, s.parallax ?? 0] };
    const hasBump = !!(s.grain && s.bump);
    m.onBeforeCompile = sh => {
      sh.uniforms.uSite = site;
      sh.uniforms.uFade = envFade;
      sh.vertexShader = 'varying vec3 vSiteW; varying vec3 vSiteO;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vSiteW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSiteO = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));`);
      let f = NOISE + '\n' + sh.fragmentShader;
      f = f.replace('#include <envmap_physical_pars_fragment>', ShaderChunk.envmap_physical_pars_fragment.replace(
        'envMapRotation * reflectVec, roughnessToMip', 'envMapRotation * normalize( reflectVec + vSiteW * uSite.w ), roughnessToMip')
        .replaceAll('envMapColor.rgb * envMapIntensity', 'envMapColor.rgb * envMapIntensity * siteFade()'));
      f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (uSite.z > 0.0) roughnessFactor = clamp(roughnessFactor + uSite.z * (siteNoise(vSiteO * 3.1) * 0.65 + siteNoise(vSiteO * vec3(9.0, 23.0, 9.0)) * 0.35 - 0.5), 0.04, 1.0);`);
      if (hasBump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 q = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * vSiteO * uSite.x, qx = dFdx(q), qy = dFdy(q);
          float px = max(length(qx), length(qy));
          float keep = 1.0 - smoothstep(0.35, 0.95, px);
          if (keep > 0.0) {
            float h = siteNoise(q), k = uSite.y / uSite.x * keep;
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
            vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
            float det = dot(sx, r1);
            vec3 g = sign(det) * ((siteNoise(q + qx) - h) * k * r1 + (siteNoise(q + qy) - h) * k * r2);
            normal = normalize(abs(det) * normal - g);
          }
        }`);
      sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => `superficie${hasBump ? 1 : 0}`;
    m.needsUpdate = true;
  }
}

export function darkenInterior(mesh, { shade = 0.13, all = false } = {}) {
  if (!mesh?.isMesh) return;
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal;
  g.computeBoundingBox();
  const mid = g.boundingBox.getCenter(new Vector3()), top = g.boundingBox.max.y;
  const c = new Float32Array(pos.count * 3).fill(1);
  const p = new Vector3(), n = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).sub(mid); n.fromBufferAttribute(nor, i);
    const inward = Math.abs(n.x) > Math.abs(n.z) ? n.x * p.x < 0 : n.z * p.z < 0;
    const floor = n.y > 0.5 && p.y + mid.y < top - 0.05;
    if (all || floor || (Math.abs(n.y) < 0.7 && inward)) c.fill(shade, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new Float32BufferAttribute(c, 3));
  const m = mesh.material.clone();
  m.onBeforeCompile = mesh.material.onBeforeCompile;
  m.customProgramCacheKey = mesh.material.customProgramCacheKey;
  m.vertexColors = true;
  mesh.material = m;
}
