export default {
  id: 'nido',
  model: '/models/nido.glb',

  scenes: ['final', 'explodida', 'traseira', 'nome', 'tampa', 'escuro'],

  story: { hold: 0.14, spring: 9 },

  look: {
    environment: 'contraste',
    shadows: true,
    estudio: { background: '#C9C3BE', environment: 1.08, key: 1.7, back: 0.2, top: 0 },
    escuro: { background: '#0B0A0A', environment: 0.5, fade: 1, key: 0, back: 0.2, top: 5 },
    backdrop: {
      estudio: { top: '#9C9691', horizon: '#D3CDC9', floor: '#DBD5D2', glow: '#F6F2EF', glowForce: 0.85, shadow: 0.42 },
      escuro: { top: '#030303', horizon: '#141211', floor: '#3A3533', glow: '#1A1716', glowForce: 0.3, shadow: 0.75 },
    },
  },

  surfaces: {
    NIDO_Steel: { color: '#CAC7C3', normalScale: 0.8, roughness: 0.17, smudge: 0.06, parallax: 0.65 },
    NIDO_Meter: { color: '#45433F', roughness: 0.62, clearcoat: 0, sheen: 0, reflect: 0.45, parallax: 0.3 },
    NIDO_Needle: { color: '#A39C8F', roughness: 0.7, reflect: 0.5, parallax: 0.3 },
    NIDO_PenBeige: { roughness: 0.6, reflect: 0.6, parallax: 0.3 },
    NIDO_PenWhite: { color: '#C9C4BA', roughness: 0.6, reflect: 0.6, parallax: 0.3 },
    NIDO_PenBlack: { roughness: 0.5, reflect: 0.6, parallax: 0.3 },
    NIDO_Insert: { color: '#D2CDC5', roughness: 0.75, reflect: 0.62, parallax: 0.3 },
    '*': { parallax: 0.3 },
  },
  seams: { top_shell: 0.004 },

  hollow: { base: {}, base_inner: { shade: 0.22, all: true } },
  lightText: ['nome'],
  center: ['final', 'explodida', 'tampa', 'escuro'],
  focus: { tampa: { nodes: ['top_insert'], fill: [0.38, 0.66], fillTall: [0.9, 0.5] } },
  shift: { traseira: { deitada: [0.06, 0], emPe: [0, 0] }, nome: { deitada: [0.016, 0], emPe: [0, 0] } },

  interact: {
    toggles: {
      tampa: { param: 'tampa', label: ['OPEN LID', 'CLOSE LID'], view: [-0.22, 0.92], k: 60, d: 11 },
      porta: { param: 'porta', label: ['OPEN DOOR', 'CLOSE DOOR'], view: [-1.0, 0.22], k: 70, d: 17 },
      separa: { param: 'separa', amount: 0.34, label: ['DETACH BASE', 'DOCK BASE'], view: [-0.5, 0.12], k: 50, d: 11 },
      explode: { param: 'explode', label: ['TAKE APART', 'PUT TOGETHER'], k: 55, d: 11, clamp: false },
      luz: { param: 'mix', label: ['LIGHTS OFF', 'LIGHTS ON'], k: 30, d: 11, frame: false },
      alca: { label: ['FOLD HANDLE', 'RAISE HANDLE'], k: 45, d: 8 },
    },
    parts: [
      { nodes: ['lid', 'lid_button.002', 'NIDO_Lid'], point: 'tampa', toggle: 'tampa' },
      { nodes: ['door', 'door_button', 'NIDO_DoorHinge'], point: 'porta', toggle: 'porta' },
      { nodes: ['base', 'base_inner'], point: 'base', toggle: 'separa' },
      { nodes: ['led_0', 'led_1', 'led_2', 'led_3', 'led_4', 'led_5', 'led_bar'], point: 'indicador', label: 'DISCOVER' },
      { nodes: ['handle'], toggle: 'alca' },
    ],
    handle: { node: 'handle', toggle: 'alca', rivet: 0.1, angle: 1.72, sway: 0.8 },
    lifts: [
      ...[0, 1, 2, 3].map(i => ({ node: `pen_side_${i}`, needs: 'porta', move: [-0.58, 0.25, 0], turn: [0, 0, 1], angle: -0.78, label: 'TAKE THE PEN' })),
    ],
  },

  points: [
    { key: 'alca', node: 'handle', at: [0.5, 1, 0.5], action: 'luz', cursor: 'LIGHTS OFF', side: 'right',
      title: ['Alça', 'Handle'],
      text: ['A alça brilha durante quedas de energia, a fim de que o usuário localize o produto com rapidez em ambientes sem iluminação.', 'The handle glows during power outages so that users can quickly locate the product in the dark.'] },
    { key: 'tampa', node: 'top_shell', at: [0.62, 0.8, 1], normal: [0, 0, 1], action: 'tampa', side: 'right', close: true, cursor: 'OPEN LID',
      title: ['Compartimento superior', 'Upper compartment'],
      text: ['Estojo interno pensado para itens que não necessitam de refrigeramento e são de uso diário, a exemplo da caneta em uso, glicosímetro e agulhas.', 'Inner case designed for daily-use items that do not require refrigeration, such as the pen in use, the glucose meter and the needles.'] },
    { key: 'indicador', node: 'led_bar', at: [0, 0.5, 1.3], normal: [-1, 0, 0], view: [-0.95, 0.06], cursor: 'DISCOVER', side: 'left',
      title: ['Indicador', 'Indicator'],
      text: ['Os LEDs informam, através da cor, o nível de bateria do produto. Assim, o usuário sabe quando acoplar o corpo à base para recarregar.', 'The LEDs use color to show the product’s battery level. This way, users know when to dock the body to the base to recharge.'] },
    { key: 'porta', node: 'door', at: [0, 0.22, 0.78], normal: [-1, 0, 0], action: 'porta', cursor: 'OPEN DOOR', side: 'left',
      title: ['Porta lateral', 'Side door'],
      text: ['Dá acesso à insulina reserva, conservada entre 2 °C e 8 °C. Priorizamos a abertura lateral para reduzir a entrada de ar. Além disso, descartamos divisórias internas dado que as canetas distribuídas pelo SUS variam de tamanho.', 'Gives access to the spare insulin, kept between 2 °C and 8 °C. We prioritized a side opening to reduce air intake. We also ruled out internal dividers, given that the pens distributed by Brazil’s public health system vary in size.'] },
    { key: 'paredes', node: 'mid_body', at: [0.32, 0.72, 1], normal: [0, 0, 1], action: 'explode', cursor: 'TAKE APART', side: 'right',
      title: ['Paredes', 'Walls'],
      text: ['As paredes contêm PCM, material que absorve calor ao mudar de fase. Com isso, a parte portátil conserva a temperatura sem motor e sem depender da rede elétrica.', 'The walls contain PCM, a material that absorbs heat as it changes phase. This allows the portable part to hold its temperature with no motor and without relying on the power grid.'] },
    { key: 'nome', node: 'mid_body', at: [0.72, 0.36, 1], normal: [0, 0, 1], view: [-0.12, 0.06], scenes: ['nome'], cursor: 'DISCOVER', side: 'right',
      title: ['Nome', 'Name'],
      text: ['Nido significa ninho em italiano e em espanhol, em referência à função de proteger a insulina.', 'Nido means nest in Italian and Spanish, a reference to its role of protecting insulin.'] },
    { key: 'base', node: 'base', at: [0.5, 0.5, 1], normal: [0, 0, 1], action: 'separa', cursor: 'DETACH BASE', side: 'right',
      title: ['Base', 'Base'],
      text: ['Para reduzir o peso total do produto durante o transporte, a base permanece em casa. A parte portátil (corpo) do produto carrega a insulina e a mantém conservada por um tempo estimado de até 20h.', 'To reduce the product’s total weight during transport, the base stays at home. The portable part (body) carries the insulin and keeps it preserved for an estimated time of up to 20 hours.'] },
    { key: 'ventilacao', node: 'base', at: [0.95, 0.5, 0], normal: [0, 0, -1], view: [2.85, 0.02], scenes: ['traseira'], cursor: 'DISCOVER', side: 'left',
      title: ['Ventilação', 'Ventilation'],
      text: ['As aberturas dissipam o calor gerado pelo resfriamento. A ventoinha é acionada por um sensor de temperatura e funciona em ciclos.', 'The openings release the heat generated by the cooling system. The fan is triggered by a temperature sensor and runs in cycles.'] },
    { key: 'usbc', node: 'base', at: [0.08, 0.5, 0], normal: [0, 0, -1], view: [2.85, 0.02], scenes: ['traseira'], cursor: 'DISCOVER', side: 'right',
      title: ['USB-C', 'USB-C'],
      text: ['Alimenta a base e carrega a bateria interna. Em quedas de energia, a bateria assume sem exigir ação do usuário e, com o corpo acoplado, estende a proteção por um período estimado de 24 a 36 horas.', 'Powers the base and charges the internal battery. During outages, the battery takes over with no action required and, while the body is docked, extends protection for an estimated 24 to 36 hours.'] },
  ],

  glow: ['NIDO_alca_brilho', 'NIDO_LED*'],
  bloom: { strength: 0.42, radius: 0, factors: [1, 0.2, 0.02, 0, 0], sprite: 0.55, minRatio: 1, halo: { NIDO_LED: 0.22 } },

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
    const pcm = model.node('mid_glass');
    const force = handle?.userData.brilho_forca ?? 1.2;
    if (handle) handle.emissive.copy(handle.color);
    const leds = [...model.materials.values()].filter(m => m.name.startsWith('NIDO_LED') && (m.userData.forca_base ?? 0) > 0);
    return {
      update(p) {
        const mix = p.mix ?? 0;
        if (pcm) pcm.visible = (p.explode ?? 0) > 0.005;
        if (handle) handle.emissiveIntensity = force * 0.55 * mix;
        for (const m of leds) {
          const a = m.userData.forca_base * 0.6, b = (m.userData.forca_escuro ?? a) * 0.5;
          m.emissiveIntensity = a + (b - a) * mix;
        }
      },
    };
  },
};
