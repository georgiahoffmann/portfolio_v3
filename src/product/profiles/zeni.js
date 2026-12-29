export default {
  id: 'zeni',
  model: '/models/zeni.glb',

  glow: ['ZENI_mat_icone_led'],

  materials(model) {
    const icon = model.materials.get('ZENI_mat_icone_led');
    const force = icon?.userData.forca_base ?? icon?.emissiveIntensity ?? 1;
    return {
      update(p) { if (icon) icon.emissiveIntensity = force * (p.led ?? 0); },
    };
  },
};
