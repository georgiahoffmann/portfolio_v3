// Perfil do Zeni: só o que não dá para ler do GLB. Regras espelham
// tools/blender/zeni/zeni_cenas.py.
export default {
  id: 'zeni',
  model: '/models/zeni.glb',

  // Materiais com brilho (bloom no desktop, sprites no celular).
  glow: ['ZENI_mat_icone_led'],

  // Ícone do botão (dead front): acende até a força exportada com led = 1.
  materials(model) {
    const icon = model.materials.get('ZENI_mat_icone_led');
    const force = icon?.userData.forca_base ?? icon?.emissiveIntensity ?? 1;
    return {
      update(p) { if (icon) icon.emissiveIntensity = force * (p.led ?? 0); },
    };
  },
};
