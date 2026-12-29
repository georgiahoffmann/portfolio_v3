export default {
  id: 'nido',
  model: '/models/nido.glb',

  scenes: ['final', 'explodida', 'traseira', 'nome', 'tampa', 'escuro'],

  story: { hold: 0.14, spring: 9 },

  look: {
    environment: 'contraste',
    shadows: true,
    estudio: { background: '#C9C3BE', environment: 1.0, key: 1.15, back: 0.2, top: 0 },
    escuro: { background: '#0B0A0A', environment: 0.5, fade: 1, key: 0, back: 0.2, top: 5 },
    backdrop: {
      estudio: { top: '#9C9691', horizon: '#D3CDC9', floor: '#DBD5D2', glow: '#F6F2EF', glowForce: 0.85, shadow: 0.42 },
      escuro: { top: '#030303', horizon: '#141211', floor: '#3A3533', glow: '#1A1716', glowForce: 0.3, shadow: 0.75 },
    },
  },

  surfaces: {
    NIDO_Steel: { color: '#CBC7C1', roughness: 0.2, normalScale: 0.4, smudge: 0.08, parallax: 0.5 },
    NIDO_Orange: { roughness: 0.42, grain: 300, bump: 0.16, smudge: 0.08, parallax: 0.3 },
    NIDO_alca_brilho: { roughness: 0.5, grain: 320, bump: 0.16, smudge: 0.08, parallax: 0.3 },
    NIDO_Insert: { roughness: 0.72, grain: 260, bump: 0.12, parallax: 0.3 },
    NIDO_Glass: { parallax: 0.3 },
    '*': { parallax: 0.3 },
  },

  hollow: { base: {}, base_inner: { shade: 0.22, all: true } },
  lightText: ['nome'],

  interact: {
    toggles: {
      tampa: { param: 'tampa', label: ['OPEN LID', 'CLOSE LID'], view: [-0.5, 0.75], k: 60, d: 11 },
      porta: { param: 'porta', label: ['OPEN DOOR', 'CLOSE DOOR'], view: [-1.0, 0.22], k: 70, d: 11 },
      explode: { param: 'explode', label: ['TAKE APART', 'PUT TOGETHER'], k: 55, d: 11, clamp: false },
      luz: { param: 'mix', label: ['LIGHTS OFF', 'LIGHTS ON'], k: 30, d: 11, frame: false },
      alca: { label: ['FOLD HANDLE', 'RAISE HANDLE'], k: 45, d: 8 },
    },
    parts: [
      { nodes: ['lid', 'lid_button.002', 'NIDO_Lid'], toggle: 'tampa' },
      { nodes: ['door', 'door_button', 'NIDO_DoorHinge'], toggle: 'porta' },
      { nodes: ['base', 'base_inner'], toggle: 'explode' },
      { nodes: ['led_0', 'led_1', 'led_2', 'led_3', 'led_4', 'led_5', 'led_bar'], toggle: 'luz' },
      { nodes: ['handle'], toggle: 'alca' },
    ],
    handle: { node: 'handle', toggle: 'alca', rivet: 0.1, angle: 1.72 },
    lifts: [
      { node: 'pen_top', needs: 'tampa', move: [0, 0.75, 0], turn: [1, 0, 0], angle: 0.6, label: 'TAKE THE PEN' },
      { node: 'glucose_meter', needs: 'tampa', move: [0, 0.6, 0.1], turn: [1, 0, 0], angle: 0.7, label: 'TAKE THE METER' },
      { node: 'needles', needs: 'tampa', move: [0, 0.5, 0.1], label: 'TAKE THE NEEDLES' },
      ...[0, 1, 2, 3].map(i => ({ node: `pen_side_${i}`, needs: 'porta', move: [-0.6, 0, 0], label: 'TAKE THE PEN' })),
    ],
  },

  glow: ['NIDO_alca_brilho', 'NIDO_LED*'],

  hinges: { NIDO_LidHinge: 'tampa', NIDO_DoorHinge: 'porta' },

  offsetY(node, p) {
    const dy = (node.userData.explode_dy ?? 0) * (p.explode ?? 0);
    return node.name === 'NIDO_Base' ? dy : dy + (p.separa ?? 0);
  },

  visibleWhen: {
    lid_open: p => (p.tampa ?? 0) > 0.02,
    door_open: p => (p.porta ?? 0) > 0.02,
  },

  materials(model) {
    const handle = model.materials.get('NIDO_alca_brilho');
    const force = handle?.userData.brilho_forca ?? 1.2;
    if (handle) handle.emissive.copy(handle.color);
    const leds = [...model.materials.values()].filter(m => m.name.startsWith('NIDO_LED') && (m.userData.forca_base ?? 0) > 0);
    return {
      update(p) {
        const mix = p.mix ?? 0;
        if (handle) handle.emissiveIntensity = force * 0.55 * mix;
        for (const m of leds) {
          const a = m.userData.forca_base * 0.6, b = (m.userData.forca_escuro ?? a) * 0.5;
          m.emissiveIntensity = a + (b - a) * mix;
        }
      },
    };
  },
};
