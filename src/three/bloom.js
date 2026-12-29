// Bloom seletivo (só desktop, nível alto). Carregado sob demanda por
// glow.js: o celular nem baixa este código.
//
// Só a EMISSÃO das peças marcadas no perfil brilha: numa passada extra, em
// meia resolução, essas peças viram emissive × emissiveIntensity puro, as
// outras opacas viram preto (mantêm a oclusão) e as transparentes somem.
// Assim reflexos fortes no metal não "estouram". O resultado é somado à
// imagem normal antes do tone mapping.
import { WebGLRenderTarget, HalfFloatType, Vector2, MeshBasicMaterial, Color, ShaderMaterial } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export const BLOOM = { strength: 0.9, radius: 0.2, threshold: 0.05 };

export function createBloom(stage, isGlow) {
  const { renderer, scene, camera } = stage;

  // ---- passada de brilho ----
  const glowRT = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  const glowComposer = new EffectComposer(renderer, glowRT);
  glowComposer.renderToScreen = false;
  glowComposer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  // Menos peso nos níveis mais borrados: halo junto da peça, sem tingir a tela.
  bloom.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.55, 0.14, 0.02, 0.0];
  glowComposer.addPass(bloom);

  // ---- imagem final ----
  // O produto é renderizado SEM fundo (alfa 0) em HDR; o passo final faz o
  // tone mapping (Neutral, como o render direto) só do produto + brilho e
  // compõe sobre a cor de fundo exata. Passar o fundo pelo tone mapping
  // mudaria o #F2F1EE / #0B0C0E em relação ao poster e ao render sem bloom.
  const baseRT = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }); // MSAA no alvo intermediário
  const composer = new EffectComposer(renderer, baseRT);
  composer.addPass(new RenderPass(scene, camera, null, new Color(0x000000), 0));
  const bgOut = new Color();
  const mix = new ShaderPass(new ShaderMaterial({
    toneMapped: false,
    uniforms: { tDiffuse: { value: null }, tGlow: { value: bloom.renderTargetsHorizontal[0].texture } /* só o halo, sem a superfície */, uBg: { value: bgOut } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform sampler2D tGlow; uniform vec3 uBg; varying vec2 vUv;
      vec3 neutral(vec3 color) { // NeutralToneMapping do three (exposição 1)
        const float S = 0.76; const float D = 0.15;
        float x = min(color.r, min(color.g, color.b));
        float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
        color -= offset;
        float peak = max(color.r, max(color.g, color.b));
        if (peak < S) return color;
        float d = 1.0 - S;
        float newPeak = 1.0 - d * d / (peak + d - S);
        color *= newPeak / peak;
        float g = 1.0 - 1.0 / (D * (peak - newPeak) + 1.0);
        return mix(color, vec3(newPeak), g);
      }
      vec3 srgb(vec3 c) { return mix(c * 12.92, pow(max(c, 0.0), vec3(0.41666)) * 1.055 - 0.055, step(0.0031308, c)); }
      void main() {
        vec4 base = texture2D(tDiffuse, vUv); // rgb pré-multiplicado pelo alfa
        vec3 glow = texture2D(tGlow, vUv).rgb;
        float a = clamp(base.a, 0.0, 1.0);
        vec3 fg = a > 0.0 ? srgb(neutral(base.rgb / a + glow)) * a : vec3(0.0);
        gl_FragColor = vec4(uBg * (1.0 - a) + fg + srgb(neutral(glow)) * (1.0 - a), 1.0);
      }`,
  }), 'tDiffuse');
  composer.addPass(mix);

  // ---- troca de materiais da passada de brilho ----
  const blacks = new Map(), emissions = new Map(), saved = new Map(), hidden = [];
  const keyOf = m => `${m.side}|${m.clippingPlanes?.[0]?.uuid ?? ''}`;
  const planeIds = new WeakMap();
  const black = m => {
    const planes = m.clippingPlanes;
    if (planes?.[0] && !planeIds.has(planes[0])) planeIds.set(planes[0], planeIds.size + 1);
    const k = `${m.side}|${planes?.[0] ? planeIds.get(planes[0]) : ''}`;
    let b = blacks.get(k);
    if (!b) { b = new MeshBasicMaterial({ color: 0x000000, side: m.side, clippingPlanes: planes ?? null }); blacks.set(k, b); }
    return b;
  };
  const _c = new Color();
  const emission = m => {
    let e = emissions.get(m);
    if (!e) { e = new MeshBasicMaterial({ toneMapped: false, side: m.side, clippingPlanes: m.clippingPlanes ?? null }); emissions.set(m, e); }
    e.color.copy(_c.copy(m.emissive).multiplyScalar(m.emissiveIntensity));
    return e;
  };
  const swap = m => (isGlow(m) ? emission(m) : m.transparent ? null : black(m));

  function swapIn() {
    scene.traverse(o => {
      if (!o.isMesh || !o.visible) return;
      saved.set(o, o.material);
      if (Array.isArray(o.material)) {
        o.material = o.material.map(m => swap(m) ?? black(m)); // multi-material: sem esconder a malha inteira
        return;
      }
      const next = swap(o.material);
      if (next) o.material = next;
      else { o.visible = false; hidden.push(o); }
    });
  }
  function swapOut() {
    for (const [o, m] of saved) o.material = m;
    for (const o of hidden) o.visible = true;
    saved.clear(); hidden.length = 0;
  }

  const offResize = stage.onResize((w, h) => {
    const d = renderer.getPixelRatio();
    glowComposer.setPixelRatio(d * 0.5);
    glowComposer.setSize(w, h);
    composer.setPixelRatio(d);
    composer.setSize(w, h);
  });

  stage.setPipeline(() => {
    const bg = scene.background;
    // Brilho é discreto no claro e forte no escuro (segue a luz da cena).
    const lum = bg?.isColor ? 0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b : 0;
    bloom.strength = BLOOM.strength * (1 - 0.65 * Math.min(1, lum / 0.85));
    scene.background = null; // sem fundo: preto no brilho, alfa 0 no produto
    // O RenderPass limpa a tela antes de o three trocar a cor de limpeza: sem
    // isto, o 1º frame depois de um render direto usa o fundo claro como
    // "brilho" e a imagem sai lavada.
    renderer.setClearColor(0x000000, 0);
    swapIn();
    glowComposer.render();
    swapOut();
    // Fundo no espaço de saída, igual ao clear do render direto.
    if (bg?.isColor) bgOut.copy(bg).convertLinearToSRGB(); else bgOut.setRGB(0, 0, 0);
    composer.render();
    scene.background = bg;
  });

  return {
    bloom,
    dispose() {
      stage.setPipeline(null);
      offResize();
      bloom.dispose();
      glowComposer.dispose(); composer.dispose();
      glowRT.dispose(); baseRT.dispose();
      mix.material.dispose();
      blacks.forEach(m => m.dispose()); emissions.forEach(m => m.dispose());
    },
  };
}
