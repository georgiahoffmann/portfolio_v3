// Brilho das peças emissivas (LEDs, alça, ícones).
// - Desktop, nível alto: bloom (pós-processamento, ver bloom.js).
// - Celular e níveis abaixo: "sprites" — um THREE.Points aditivo por peça,
//   filho da malha (acompanha explosão, prensa etc.), com intensidade e cor
//   seguindo emissive × emissiveIntensity do material. Uma draw call por peça.
// Os materiais que brilham vêm do perfil (`glow`, aceita prefixo com *).
import {
  Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture,
  AdditiveBlending, SRGBColorSpace, Vector3,
} from 'three';
import { quality, onQualityChange } from '../core/quality.js';

const MAX_POINTS = 64; // por peça
const PULL = 0.06; // unidades do produto normalizado (maior lado = 2)
let gradient = null;

function glowTexture() {
  if (gradient) return gradient;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,.45)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  gradient = new CanvasTexture(c);
  gradient.colorSpace = SRGBColorSpace;
  return gradient;
}

const matches = (name, patterns) => patterns.some(p => (p.endsWith('*') ? name.startsWith(p.slice(0, -1)) : name === p));

export function createGlow({ stage, model, profile }) {
  const patterns = profile.glow ?? [];
  if (!patterns.length) return null;
  const meshes = [];
  model.content.traverse(o => {
    if (o.isMesh && [].concat(o.material).some(m => matches(m.name, patterns))) meshes.push(o);
  });
  if (!meshes.length) return null;

  let mode = null, bloom = null, sprites = null, loading = null;
  const wantBloom = () => quality.tier.postprocessing && !quality.reducedMotion;

  function buildSprites() {
    const out = [];
    const _s = new Vector3();
    model.root.updateMatrixWorld(true);
    for (const mesh of meshes) {
      const src = [].concat(mesh.material).find(m => matches(m.name, patterns));
      const geo = mesh.geometry;
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      const worldR = geo.boundingSphere.radius * mesh.getWorldScale(_s).x;
      const pos = geo.attributes.position;
      const pts = [];
      const small = worldR < 0.06;
      if (small) pts.push(...geo.boundingSphere.center.toArray());
      else {
        // Grade sobre os vértices: pontos espalhados pela peça inteira (por
        // índice eles se amontoam onde a malha é mais densa).
        const cell = geo.boundingSphere.radius / 9, seen = new Set();
        for (let i = 0; i < pos.count && pts.length < MAX_POINTS * 3; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const k = `${Math.round(x / cell)},${Math.round(y / cell)},${Math.round(z / cell)}`;
          if (seen.has(k)) continue;
          seen.add(k);
          pts.push(x, y, z);
        }
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(pts, 3));
      const mat = new PointsMaterial({
        map: glowTexture(), transparent: true, depthWrite: false, blending: AdditiveBlending,
        size: small ? Math.min(0.12, Math.max(0.035, worldR * 6)) : Math.min(0.3, Math.max(0.06, worldR * 0.3)),
        sizeAttenuation: true, toneMapped: false,
      });
      // O ponto fica na superfície (ou dentro) da peça: puxa em direção à
      // câmera para o halo não sumir no próprio LED. Peças atrás do corpo
      // continuam escondidas (o corpo é bem mais grosso que o PULL).
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\n\tmvPosition.xyz += normalize(-mvPosition.xyz) * ' + PULL.toFixed(3) + ';\n\tgl_Position = projectionMatrix * mvPosition;')
          // size em unidades do mundo de verdade: o PointsMaterial ignora o
          // FOV (com 23° o halo sairia ~5× menor).
          .replace('#include <logdepthbuf_vertex>', 'gl_PointSize *= projectionMatrix[1][1];\n#include <logdepthbuf_vertex>');
      };
      const p = new Points(g, mat);
      p.name = mesh.name + '__brilho';
      p.renderOrder = 10;
      p.raycast = () => {}; // não interfere nos cliques
      mesh.add(p);
      out.push({ p, mat, src });
    }
    return out;
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;
    if (mode === 'bloom') {
      sprites?.forEach(s => (s.p.visible = false));
      loading ??= import('./bloom.js').then(({ createBloom }) => {
        loading = null;
        if (mode === 'bloom') bloom = createBloom(stage, m => matches(m.name, patterns));
      });
    } else {
      bloom?.dispose(); bloom = null;
      sprites ??= buildSprites();
      sprites.forEach(s => (s.p.visible = true));
    }
    stage.invalidate();
  }
  setMode(wantBloom() ? 'bloom' : 'sprites');
  const offQuality = onQualityChange(() => setMode(wantBloom() ? 'bloom' : 'sprites'));

  // Depois dos estados da cena (o controlador registrou o hook antes).
  const offHook = stage.onBeforeRender(() => {
    if (mode !== 'sprites') return;
    for (const s of sprites) {
      const k = s.src.emissiveIntensity * Math.max(s.src.emissive.r, s.src.emissive.g, s.src.emissive.b);
      const a = (1 - Math.exp(-k * 0.8)) * (s.p.geometry.attributes.position.count > 1 ? 0.35 : 1);
      s.p.visible = a > 0.01;
      s.mat.color.copy(s.src.emissive);
      s.mat.opacity = a;
    }
  });

  return {
    get mode() { return mode; },
    dispose() { offQuality(); offHook(); bloom?.dispose(); sprites?.forEach(s => { s.p.geometry.dispose(); s.mat.dispose(); s.p.removeFromParent(); }); },
  };
}
