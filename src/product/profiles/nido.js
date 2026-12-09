// Perfil do NIDO: só o que não dá para ler do GLB. Regras espelham
// tools/blender/nido/nido_cenas.py (pose, aplicar_luz, leds).
export default {
  id: 'nido',
  model: '/models/nido.glb',

  // Materiais com brilho (bloom no desktop, sprites no celular).
  glow: ['NIDO_alca_brilho', 'NIDO_LED*'],

  // Dobradiça → parâmetro da câmera (0 a 1) que a abre.
  hinges: { NIDO_LidHinge: 'tampa', NIDO_DoorHinge: 'porta' },

  // Deslocamento vertical de cada módulo: explosão + `separa` (todos menos a base).
  offsetY(node, p) {
    const dy = (node.userData.explode_dy ?? 0) * (p.explode ?? 0);
    return node.name === 'NIDO_Base' ? dy : dy + (p.separa ?? 0);
  },

  // Conteúdos só aparecem com a tampa/porta abrindo (menos draw calls fechado).
  visibleWhen: {
    lid_open: p => (p.tampa ?? 0) > 0.02,
    door_open: p => (p.porta ?? 0) > 0.02,
  },

  // Alça: emissão na cor base, `brilho_forca` no escuro, 0 no estúdio.
  // LEDs: `forca_base` no estúdio, `forca_escuro` no escuro.
  materials(model) {
    const handle = model.materials.get('NIDO_alca_brilho');
    const force = handle?.userData.brilho_forca ?? 1.2;
    if (handle) handle.emissive.copy(handle.color);
    const leds = [...model.materials.values()].filter(m => m.name.startsWith('NIDO_LED') && (m.userData.forca_base ?? 0) > 0);
    return {
      update(p) {
        const mix = p.mix ?? 0;
        if (handle) handle.emissiveIntensity = force * mix;
        for (const m of leds) {
          const a = m.userData.forca_base, b = m.userData.forca_escuro ?? a;
          m.emissiveIntensity = a + (b - a) * mix;
        }
      },
    };
  },
};
