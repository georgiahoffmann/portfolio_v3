// Contrato de dados de cada GLB, como combinado com a Georgia.
// Corte (todos os produtos): corte_plano = [nx, ny, nz, d] em coordenadas do
// three.js, convenção do THREE.Plane — a normal aponta para o lado que FICA.
// corte_excluir lista as peças que não levam o plano.
// O Blender é a fonte da verdade: quando a checagem falha, o caminho é
// ajustar o script de exportação e reexportar, nunca editar o GLB.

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
    // Limites de abertura combinados (graus); fora disso, aviso.
    hingeDeg: { NIDO_LidHinge: 105, NIDO_DoorHinge: 40 },
  },

  pielli: {
    root: 'Pielli_Patch',
    scenes: ['heroi', 'explodida', 'liner', 'botao', 'agulhas', 'gel', 'pronto'],
    cameraFields: ['cena', 'titulo', 'ordem', 'explode', 'liner_dy', 'liner_visivel', 'press', 'status', 'status_cor',
      'status_antes', 'status_antes_cor', 'interacao', 'luz', 'alvo'],
    luz: ['estudio'],
    forbidden: ['corte', 'corte_normal', 'corte_plano'], // o Pielli não tem corte
    childrenNeed: ['explode_dy'], // toda filha de Pielli_Patch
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
    forbidden: ['corte_normal', 'corte_distancia'], // formato antigo
    nodes: {
      ZENI_corpo: [], // casca; ZENI_produto é Empty para a quantização não criar nó extra
      ZENI_botao: [],
      ZENI_botao_icone: [],
      ZENI_botao_tampa: [],
    },
    materials: {
      ZENI_mat_icone_led: ['forca_base'],
    },
  },
};

// Orçamento por produto, depois da otimização (alvo de celular).
export const BUDGET = { mb: 1.5, tris: 120000, drawCalls: 80, textureMax: 1024 };
