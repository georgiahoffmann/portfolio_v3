import { ShaderChunk, Float32BufferAttribute, Vector3 } from 'three';

export const envFade = { value: 0 };

const NOISE = `
  varying vec3 vSiteW; varying vec3 vSiteO;
  uniform vec3 uSite;
  uniform float uFade;
  float siteFade() { float k = smoothstep(0.25, 1.75, vSiteW.y); return mix(1.0, k * k, uFade) * uSite.z; }
  float siteHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float siteNoise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(siteHash(i), siteHash(i + vec3(1,0,0)), f.x), mix(siteHash(i + vec3(0,1,0)), siteHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(siteHash(i + vec3(0,0,1)), siteHash(i + vec3(1,0,1)), f.x), mix(siteHash(i + vec3(0,1,1)), siteHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

export function applySurfaces(model, surfaces) {
  const v = new Vector3();
  model.root.updateMatrixWorld(true);
  model.content.traverse(o => {
    if (!o.isMesh || o.geometry.attributes.site) return;
    const pos = o.geometry.attributes.position, site = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).toArray(site, i * 3);
    o.geometry.setAttribute('site', new Float32BufferAttribute(site, 3));
  });
  for (const m of model.materials.values()) {
    const s = surfaces[m.name] ?? surfaces['*'];
    if (!s) continue;
    if (s.color) m.color.set(s.color);
    if (s.roughness !== undefined) m.roughness = s.roughness;
    if (s.clearcoat !== undefined) m.clearcoat = s.clearcoat;
    if (s.sheen !== undefined) m.sheen = s.sheen;
    if (s.normalScale !== undefined) m.normalScale?.setScalar(s.normalScale);
    if (m.normalMap) { m.normalMap.anisotropy = 8; m.normalMap.needsUpdate = true; }
    const site = { value: [s.smudge ?? 0, s.parallax ?? 0, s.reflect ?? 1] };
    m.onBeforeCompile = sh => {
      sh.uniforms.uSite = site;
      sh.uniforms.uFade = envFade;
      sh.vertexShader = 'attribute vec3 site; varying vec3 vSiteW; varying vec3 vSiteO;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vSiteW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSiteO = site;`);
      let f = NOISE + '\n' + sh.fragmentShader;
      f = f.replace('#include <envmap_physical_pars_fragment>', ShaderChunk.envmap_physical_pars_fragment.replace(
        'envMapRotation * reflectVec, roughnessToMip', 'envMapRotation * normalize( reflectVec + (vSiteW - vec3(0.0, 0.35, 0.0)) * uSite.y ), roughnessToMip')
        .replaceAll('envMapColor.rgb * envMapIntensity', 'envMapColor.rgb * envMapIntensity * siteFade()'));
      f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (uSite.x > 0.0) roughnessFactor = clamp(roughnessFactor + uSite.x * (siteNoise(vSiteO * 3.1) * 0.65 + siteNoise(vSiteO * vec3(9.0, 23.0, 9.0)) * 0.35 - 0.5), 0.04, 1.0);`);
      f = f.replace('#include <normal_fragment_maps>', ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'texture2D( normalMap, vNormalMapUv, 1.1 )') + `
        #ifdef USE_NORMALMAP_TANGENTSPACE
          float siteLen = length(texture2D(normalMap, vNormalMapUv, 1.1).xyz * 2.0 - 1.0);
          roughnessFactor = sqrt(roughnessFactor * roughnessFactor + clamp(1.0 - siteLen, 0.0, 0.3) * 0.1 * normalScale.x);
        #endif`);
      sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'superficie';
    m.needsUpdate = true;
  }
}

export function darkenInterior(mesh, { shade = 0.13, all = false } = {}) {
  if (!mesh?.isMesh) return;
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal;
  g.computeBoundingBox();
  const mid = g.boundingBox.getCenter(new Vector3()), top = g.boundingBox.max.y, bottom = g.boundingBox.min.y;
  const c = new Float32Array(pos.count * 3).fill(1);
  const p = new Vector3(), n = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).sub(mid); n.fromBufferAttribute(nor, i);
    const inward = Math.abs(n.x) > Math.abs(n.z) ? n.x * p.x < 0 : n.z * p.z < 0;
    const floor = n.y > 0.5 && p.y + mid.y < top - 0.05;
    if (all || floor || (Math.abs(n.y) < 0.7 && inward) || (n.y < -0.7 && p.y + mid.y > bottom + 0.06)) c.fill(shade, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new Float32BufferAttribute(c, 3));
  const m = mesh.material.clone();
  m.onBeforeCompile = mesh.material.onBeforeCompile;
  m.customProgramCacheKey = mesh.material.customProgramCacheKey;
  m.vertexColors = true;
  mesh.material = m;
}

export function closeSeam(mesh, drop) {
  if (!mesh?.isMesh) return;
  const g = mesh.geometry, src = g.attributes.position;
  const out = new Float32Array(src.count * 3), v = new Vector3();
  let low = Infinity;
  for (let i = 0; i < src.count; i++) low = Math.min(low, src.getY(i));
  for (let i = 0; i < src.count; i++) {
    v.fromBufferAttribute(src, i);
    if (v.y - low < 1e-3) v.y -= drop;
    v.toArray(out, i * 3);
  }
  g.setAttribute('position', new Float32BufferAttribute(out, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
}
