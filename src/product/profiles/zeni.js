// Perfil do Zeni: só o que não dá para ler do GLB. Regras espelham
// tools/blender/zeni/zeni_cenas.py.
export default {
  id: 'zeni',
  model: '/models/zeni.glb',

  // O corte só atravessa a carcaça e o botão (EXTERNO no zeni_cenas.py);
  // a eletrônica (extras.zeni_eletronica) fica inteira. O GLB não traz essa
  // lista: aqui ela é inferida pela marcação zeni_eletronica.
  cutFilter(mesh) {
    for (let o = mesh; o; o = o.parent) if (o.userData.zeni_eletronica) return false;
    return true;
  },

  // Ícone do botão (dead front): acende até a força exportada com led = 1.
  materials(model) {
    const icon = model.materials.get('ZENI_mat_icone_led');
    const force = icon?.userData.forca_base ?? icon?.emissiveIntensity ?? 1;
    return {
      update(p) { if (icon) icon.emissiveIntensity = force * (p.led ?? 0); },
    };
  },
};
