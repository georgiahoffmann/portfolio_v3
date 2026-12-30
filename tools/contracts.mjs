export const CONTRACTS = {
  nido: {
    root: 'NIDO',
    scenes: ['heroi', 'escuro', 'tampa', 'nome', 'traseira', 'explodida', 'final'],
    cameraFields: ['cena', 'titulo', 'ordem', 'explode', 'tampa', 'porta', 'separa', 'corte', 'luz', 'alvo'],
    whenCut: ['corte_plano', 'corte_excluir', 'mostrar', 'ocultar'],
    luz: ['estudio', 'escuro'],
    nodes: {
      NIDO_Base: ['explode_dy'],
      NIDO_Mid: ['explode_dy'],
      NIDO_Top: ['explode_dy'],
      NIDO_TopInsert: ['explode_dy'],
      NIDO_Lid: ['explode_dy'],
      NIDO_LidHinge: ['open_axis', 'open_angle'],
      NIDO_DoorHinge: ['open_axis', 'open_angle'],
      handle: [],
    },
    materials: {
      NIDO_alca_brilho: ['brilho_forca'],
      NIDO_LED0: ['forca_base', 'forca_escuro'],
    },
    hingeDeg: { NIDO_LidHinge: 105, NIDO_DoorHinge: 45 },
  },

  pielli: {
    root: 'Pielli_Patch',
    scenes: ['heroi', 'explodida', 'liner', 'botao', 'agulhas', 'gel', 'pronto'],
    cameraFields: ['cena', 'titulo', 'ordem', 'explode', 'liner_dy', 'liner_visivel', 'press', 'status', 'status_cor',
      'status_antes', 'status_antes_cor', 'interacao', 'luz', 'alvo'],
    luz: ['estudio'],
    forbidden: ['corte', 'corte_normal', 'corte_plano'],
    childrenNeed: ['explode_dy'],
    groupNeeds: { prensa: ['press_dy'] },
    status: ['apagado', 'pareando', 'aplicar', 'medindo', 'pronto', 'atencao'],
    nodes: {},
    materials: {
      PieliHW_Icone_Luz: [],
      PieliHW_LED_Centro: [],
    },
  },

  zeni: {
    root: 'ZENI_produto',
    scenes: ['heroi', 'corte', 'energia', 'controle', 'chave', 'botao', 'final'],
    cameraFields: ['cena', 'titulo', 'ordem', 'corte', 'led', 'ocultar', 'alvo'],
    whenCut: ['corte_plano', 'corte_excluir'],
    forbidden: ['corte_normal', 'corte_distancia'],
    nodes: {
      ZENI_corpo: [],
      ZENI_botao: [],
      ZENI_botao_icone: [],
      ZENI_botao_tampa: [],
    },
    materials: {
      ZENI_mat_icone_led: ['forca_base'],
    },
  },
};

export const BUDGET = { mb: 1.5, tris: 120000, drawCalls: 80, textureMax: 1024 };
