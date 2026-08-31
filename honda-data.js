// Generated from Honda Case Prototype.dc.html — trimmed Honda case copy and translations.
const T = {
  en: { scroll: 'Scroll to read', lead: '[Overview]', talk: "Let's talk!", back: '← Home' },
  pt: { scroll: 'Role para ler', lead: '[Visão geral]', talk: 'Bora conversar!', back: '← Home' }
};

const KICKER = { en: 'AI-ASSISTED COMPLIANCE · ENTERPRISE · MULTI-ACCESS · PRODUCT DESIGNER', pt: 'COMPLIANCE ASSISTIDO POR IA · ENTERPRISE · MULTIACESSO · PRODUCT DESIGNER' };
const TITLE = { en: 'Honda Compliance: A New Ecosystem for Risk Mitigation', pt: 'Honda Compliance: Novo ecossistema para mitigação de riscos' };
const READ = { en: '7 min read', pt: '7 min de leitura' };
const INTRO = {
  en: 'Architectural design of an internal compliance ecosystem for a Japanese automotive multinational — replacing a workflow sustained by decentralized spreadsheets across multiple layers of hierarchy with a single digital hub with reliable audit trails.',
  pt: 'Desenho de um ecossistema interno de compliance corporativo para uma multinacional japonesa do setor automotivo — substituindo um fluxo sustentado por planilhas descentralizadas em múltiplas camadas hierárquicas por um hub digital único, com trilhas de auditoria confiáveis.'
};
const META = {
  en: [{ k: 'Team', v: '3 Product Designers, 1 Product Manager, 1 QA' }, { k: 'Year', v: '2026' }, { k: 'Sector', v: 'Automotive' }, { k: 'Scope', v: 'One quarter' }],
  pt: [{ k: 'Equipe', v: '3 Product Designers, 1 Product Manager e 1 QA' }, { k: 'Ano', v: '2026' }, { k: 'Setor', v: 'Automotivo' }, { k: 'Escopo', v: 'Um trimestre' }]
};

const FIG = {
  f1: { src: 'uploads/1_Oy3Rwi4jwgAqzZqu1Ec96w.webp', cap: { en: 'Master grid: consolidated answers across divisions and departments.', pt: 'Grid master: respostas consolidadas por divisões e departamentos.' } },
  f2: { src: 'uploads/2_n2qo4cggHHQNIV1LVrZfxg.webp', ratio: 1.019, cap: { en: 'Information architecture for the Master Admin (SME) profile.', pt: 'Arquitetura da informação do perfil Master Admin (SME).' } },
  f3: { src: 'uploads/3_n9k4q6g9F9bnYVg8emRo2g.webp', ratio: 2.491, cap: { en: 'Information architecture for the Departmental Manager profile.', pt: 'Arquitetura da informação do perfil Gestor Departamental.' } },
  f4: { src: 'uploads/4_0XqrKDZb7tU7rFeJ2F71CQ.webp', ratio: 2.002, cap: { en: 'Master Admin landing console: compliance cycle overview.', pt: 'Console inicial do Master Admin: visão geral do ciclo de conformidade.' } },
  f5: { src: 'uploads/5_2Cl6Q2reoYpsc1DYFPcNVQ.webp', ratio: 2.006, cap: { en: 'Departmental Manager landing console: assigned checklists.', pt: 'Console inicial do Gestor Departamental: checklists atribuídos.' } },
  f6: { src: 'uploads/6_fDpN2R6OSgm_9EBw69cpaw.webp', ratio: 7.143, cap: { en: 'Approval chain with the Secretariat split into Division and Corporate.', pt: 'Cadeia de aprovação com a Secretaria bifurcada em Divisão e Corporativa.' } },
  f7: { src: 'uploads/7_dOH6f5Mde5SUwLog1ZDxtw.webp', ratio: 5.49, cap: { en: 'Original chain, before the Secretariat bifurcation.', pt: 'Cadeia original, antes da bifurcação da Secretaria.' } },
  f8: { src: 'uploads/8_Prl6VDKdRd0jCif6c-DcZA.webp', cap: { en: 'Checklist administration table with status and traceability chips.', pt: 'Tabela de administração de checklists com chips de status e rastreabilidade.' } },
  f9: { src: 'uploads/9_Dny_l-wtI8AHNncHenpNig.webp', cap: { en: 'Departmental answering flow and the tier console side by side.', pt: 'Fluxo de resposta departamental e o console do nível, lado a lado.' } },
  f10: { src: 'uploads/10_Ae-EvJa7OdxcLfZIXlVxDQ.webp', cap: { en: 'Secretariat review and the consolidated multi-division grid.', pt: 'Revisão da Secretaria e o grid consolidado entre divisões.' } },
  f11: { src: 'uploads/11_DJ0loiFeD6yMRFlpZ0IK1Q.webp', ratio: 1.924, cap: { en: 'Master grid component: single answer column.', pt: 'Componente de grid master: coluna única de resposta.' } },
  f12: { src: 'uploads/12_wvmmKa3Wg6qkwUH1LEYllg.webp', ratio: 2.076, cap: { en: 'Same component with cross-permission columns.', pt: 'Mesmo componente com colunas entre permissões.' } },
  f13: { src: 'uploads/AI-Assisted%20Interface.png', ratio: 2.205, cap: { en: 'Departmental checklist: answer, evidence upload and document mentions.', pt: 'Checklist departamental: resposta, anexo de evidências e menção a documentos.' } },
  f14: { src: 'uploads/table-component-web.png', cap: { en: 'Consolidated grid across divisions.', pt: 'Grid consolidado entre divisões.' } }
};

const SEQ = {
  '01': ['uploads/cover-risk.avif', 'uploads/8_Prl6VDKdRd0jCif6c-DcZA.webp', 'uploads/table-component-web.png'],
  '02': ['uploads/cover-safety.avif', 'uploads/10_FkMfA_2fGJVpYx0NhEClqQ.webp', 'uploads/14-Audio%20Recorder%20Flow%20in%20Light%20Mode.png'],
  '03': ['uploads/cover-analytics.avif', 'uploads/7-OKR%20Cards%20Component%20-%20Market%20and%20Clients%20tab.png', 'uploads/2-monthlyacquisition.png']
};

// CURSOR_PT (cursor-label PT translations) lives in effects.js — bindCursor
// needs it and both files load on this page, so it's declared once there.

const CARDS = [
  { num: '01', img: SEQ['01'][0], href: 'Honda%20Case%20Prototype.dc.html',
    tag: { en: 'Honda · Compliance Platform', pt: 'Honda · Plataforma de Compliance' },
    title: { en: 'Honda Compliance: A New Ecosystem for Risk Mitigation', pt: 'Honda Compliance: Novo ecossistema para mitigação de riscos' } },
  { num: '02', img: SEQ['02'][0], href: 'Portfolio.dc.html#w2',
    tag: { en: 'Dgt · Women’s Safety App', pt: 'Dgt · App de Segurança para a Mulher' },
    title: { en: "Women's Safety App (DGT): Invisible Design for High-Risk Situations", pt: 'App Mulher Segura (DGT): Design invisível para situações de risco' } },
  { num: '03', img: SEQ['03'][0], href: 'Portfolio.dc.html#w3',
    tag: { en: 'Faz Capital · Fintech Platform', pt: 'Faz Capital · Plataforma Fintech' },
    title: { en: 'Faz Capital Redesign: Scaling Internal Platform Efficiency', pt: 'Redesign Faz Capital: Escalando eficiência de plataforma interna' } }
];

const SECTIONS = [
  {
    n: '01', h: { en: 'Context', pt: 'Contexto' },
    ps: [
      { keep: false, t: {
        en: 'This project involved the architectural design of an internal corporate compliance ecosystem for a Japanese multinational in the automotive industry. Over the course of a quarter, the platform was conceived to replace an existing workflow sustained by decentralized spreadsheets distributed across multiple layers of hierarchy.',
        pt: 'Este projeto consistiu no desenho de um ecossistema interno de compliance corporativo para uma multinacional japonesa do setor automotivo. Ao longo de um trimestre, a plataforma foi concebida para substituir um fluxo já existente e sustentado por planilhas descentralizadas, distribuídas por múltiplas camadas hierárquicas.' } },
      { keep: true, t: {
        en: 'The need for change became clear as operational friction increased and data fragmented across global subsidiaries, undermining traceability and consistency. The core goal was to reduce decision-making latency and strengthen governance — transforming a manual, error-prone process into a single digital hub with reliable audit trails.',
        pt: 'A necessidade de mudança ficou evidente à medida que o atrito operacional aumentava e os dados se fragmentavam entre subsidiárias globais, comprometendo a rastreabilidade e a consistência das informações. O objetivo central foi reduzir a latência na tomada de decisão e fortalecer a governança, transformando um processo manual e suscetível a erros em um hub digital único, com trilhas de auditoria confiáveis.' } },
      { keep: true, t: {
        en: "As Lead Product Designer in an Agile environment, I orchestrated the design strategy in direct alignment with product leadership (Founder/Product Manager), two Product Designers and the QA team. Direct stakeholder engagement was maintained with the platform's System Administrator (SME) to ensure the information architecture and validation flows met audit requirements.",
        pt: 'Atuei como Lead Product Designer em um contexto Agile, conduzindo a estratégia de design em alinhamento direto com a liderança de produto (Founder/Product Manager), duas Product Designers e o time de QA. Mantivemos comunicação contínua com o System Administrator (SME) da plataforma para garantir que a arquitetura da informação e os fluxos de validação atendessem às exigências de auditoria.' } }
    ]
  },
  {
    n: '02', h: { en: 'Problem', pt: 'Problema' },
    ps: [
      { keep: true, t: {
        en: 'The discovery phase was dedicated to mapping extensive business rules and defining a scalable Information Architecture. In collaboration with the Product Manager and key stakeholders, we identified the fundamental systemic bottlenecks.',
        pt: 'As etapas de discovery foram dedicadas a mapear regras de negócio extensas e a definir uma Arquitetura da Informação escalável. Em colaboração com o Product Manager e stakeholders-chave, consolidamos os principais gargalos sistêmicos.' } }
    ],
    bullets: [
      { keep: true, k: { en: 'What', pt: 'O quê' }, t: {
        en: 'High cognitive friction and operational inefficiency driven by manual, decentralized tracking. The absence of a unified system amplified data fragmentation and prevented a single source of truth for global audits.',
        pt: 'Alto atrito cognitivo e ineficiência operacional decorrentes de um acompanhamento manual e descentralizado. A ausência de um sistema unificado amplificava a fragmentação de dados e impedia uma single source of truth para auditoria global.' } },
      { keep: true, k: { en: 'Who', pt: 'Quem' }, t: {
        en: 'Stakeholders distributed across six access levels, impacted to varying degrees by workflow blockers and data-entry fatigue.',
        pt: 'Stakeholders distribuídos em seis níveis de acesso, impactados em diferentes graus por bloqueios no fluxo de trabalho e fadiga de entrada de dados.' } },
      { keep: false, k: { en: 'Where', pt: 'Onde' }, t: {
        en: 'Global subsidiaries of the organization; product: an internal compliance ecosystem.',
        pt: 'Subsidiárias globais da organização; produto: ecossistema interno de compliance.' } },
      { keep: true, k: { en: 'Why', pt: 'Por quê' }, t: {
        en: 'Reliance on manual spreadsheets increased the risk of inconsistencies and added latency to audits.',
        pt: 'A dependência de planilhas manuais elevava o risco de inconsistências e aumentava a latência das auditorias.' } },
      { keep: false, k: { en: 'When', pt: 'Quando' }, t: {
        en: 'Recurring cycles, annual or semiannual, with effort increasing as checklists grew more complex and inputs required consolidation across teams.',
        pt: 'Em ciclos recorrentes, anuais ou semestrais, cujo esforço cresce conforme a complexidade dos checklists e a necessidade de consolidação de inputs.' } }
    ]
  },
  {
    n: '03', h: { en: 'Problem statement', pt: 'Definição do problema' }, statement: true,
    ps: [
      { keep: false, t: {
        en: 'Global stakeholders faced audit latency and cognitive overload when synthesizing compliance data across multiple hierarchical tiers. This inefficiency was driven by a heavy reliance on asynchronous manual inputs, which compromised data integrity and hindered real-time risk assessment during recurring operational cycles.',
        pt: 'Stakeholders globais enfrentavam latência em auditorias e sobrecarga cognitiva ao sintetizar dados de compliance em múltiplas camadas hierárquicas. A dependência de inputs manuais e assíncronos comprometia a integridade dos dados e dificultava a leitura de risco em tempo hábil.' } },
      { keep: true, t: {
        en: 'How might we architect a scalable compliance ecosystem that automates global data consolidation and turns fragmented audit trails into actionable intelligence for different decision-making levels?',
        pt: 'Como arquitetar um ecossistema de compliance escalável que automatize a consolidação global de dados e converta trilhas de auditoria fragmentadas em inteligência acionável para diferentes níveis de tomada de decisão?' } }
    ]
  },
  {
    n: '04', h: { en: 'Process', pt: 'Processo' },
    ps: [
      { keep: false, t: {
        en: 'Capitalizing on our established synergy with the organization, we integrated proven interface patterns and visual standards as a strategic foundation. The initial wireframes inherited the logic of a legacy PPC system (Production Planning and Control), ensuring cross-platform consistency and early alignment with the brand identity.',
        pt: 'Aproveitamos a sinergia já estabelecida com a organização para adotar padrões de interface e standards visuais existentes como base. Com isso, os wireframes iniciais herdaram a lógica de um sistema legado de PPC (planejamento e controle de produção), garantindo consistência cross-platform e aderência à identidade da marca desde o início.' } },
      { keep: true, t: {
        en: 'During discovery I mapped the operational landscape and identified a defining characteristic: compliance workflows are cyclical and low-frequency — once or twice a year. This demanded an interface with high learnability and fast re-immersion: a self-explanatory UI that minimizes the need for recurring training.',
        pt: 'Durante o discovery, mapeei o cenário operacional e identifiquei uma característica decisiva: os fluxos de compliance são cíclicos e de baixa frequência, uma ou duas vezes ao ano. Esse contexto exigia uma interface com alta aprendibilidade e rápida reimersão — uma UI autoexplicativa, que minimizasse a necessidade de treinamentos recorrentes.' } },
      { keep: true, t: {
        en: 'Each cycle consists of multiple checklists covering distinct operational dimensions, organized into two primary levels: Departmental and Corporate. Corporate checklists averaged around 50 questions, while departmental ones often exceeded 200. Beyond volume, the platform had to accommodate rule variations and a non-fixed number of checklists per cycle, requiring a flexible IA capable of absorbing diverse data structures without losing consistency in navigation, validation and governance.',
        pt: 'Cada ciclo é composto por diversos checklists que cobrem dimensões operacionais distintas, organizados em dois níveis: Departamental e Corporativo. Checklists corporativos tinham, em média, 50 perguntas; os departamentais frequentemente ultrapassavam 200. Além da volumetria, a plataforma precisava acomodar variações de regras e um número não fixo de checklists por ciclo, o que demandou uma AI flexível, capaz de absorver estruturas de dados diversas sem perder consistência de navegação, validação e governança.' } }
    ]
  },
  {
    n: '05', h: { en: 'Blueprint', pt: 'Blueprint' },
    ps: [
      { keep: false, t: {
        en: "In global governance systems, Information Architecture works as the product's nervous system. My approach focused on translating requirements into functional logic that could be stress-tested and validated before moving into high-fidelity screen design.",
        pt: 'Em produtos de governança global, a Arquitetura da Informação funciona como sistema nervoso do produto. Minha abordagem se concentrou em converter requisitos em uma lógica funcional passível de stress-test e validação antes da produção de telas de alta fidelidade.' } },
      { keep: true, t: {
        en: 'The project began with a rigorous mapping of legacy rules. Building on that foundation, I led the shift from static flowcharts to an AI-driven prototyping model. By feeding the validated logic into a pipeline orchestrated with Gemini and Lovable, we turned Excel-based rules into a functional, observable environment.',
        pt: 'O projeto começou com um mapeamento rigoroso das regras legadas. A partir desse alicerce, liderei a transição de fluxogramas estáticos para um modelo de prototipação orientado por IA. Ao alimentar a lógica validada em uma pipeline orquestrada com Gemini e Lovable, transformamos regras baseadas em Excel em um ambiente funcional e observável.' } },
      { keep: true, t: {
        en: "This step raised the bar in our stakeholder conversations: instead of debating only the visual layer, we started discussing the system's truth — constraints, permissions and exceptions — with concrete evidence.",
        pt: 'Esse passo elevou a qualidade das conversas com stakeholders: em vez de discutir apenas a camada visual, passamos a discutir a verdade do sistema — restrições, permissões e exceções — com evidência concreta.' } }
    ],
    bleed: 'f1'
  },
  {
    n: '06', h: { en: 'Contrast', pt: 'Contraste' },
    ps: [
      { keep: true, t: {
        en: "While the platform's security model governs seven distinct access levels, two polar-opposite profiles illustrate the architectural depth and the Time-to-Truth achieved during functional validation.",
        pt: 'Embora o modelo de segurança contemplasse sete níveis de acesso, dois perfis nos extremos evidenciam as decisões de arquitetura e o ganho de time-to-truth nas validações funcionais.' } }
    ],
    bullets: [
      { keep: true, k: { en: 'Master Admin', pt: 'Master Admin' }, t: {
        en: 'AI-assisted validation revealed this level needed to work less as a form repository and more as a cycle-management console: dynamic entity aggregation, audit timelines and scheduling controls, and comparative synthesis across subsidiaries.',
        pt: 'A validação assistida por IA mostrou que esse nível precisava operar menos como repositório de formulários e mais como um console de gestão de ciclos: agregação dinâmica de entidades, controle temporal de auditorias e síntese comparativa entre subsidiárias.' } },
      { keep: true, k: { en: 'Dept. Manager', pt: 'Gestor Depart.' }, t: {
        en: 'At the departmental level the functional prototype exposed a productivity bottleneck. With checklists often exceeding 200 items, the architecture evolved to support bulk actions and a flatter navigation pattern — preserving speed without compromising evidence-based data entry.',
        pt: 'No nível departamental, o protótipo funcional expôs um gargalo de produtividade. Com checklists frequentemente acima de 200 itens, a arquitetura evoluiu para suportar ações em lote e uma navegação mais flat, preservando velocidade sem comprometer a integridade da entrada de dados baseada em evidências.' } }
    ],
    rows: [['f2', 'f4'], ['f3', 'f5']]
  },
  {
    n: '07', h: { en: 'Bifurcation', pt: 'Bifurcação' },
    ps: [
      { keep: true, t: {
        en: 'During mid-fidelity testing a critical requirement emerged that directly impacted the governance and security model. Initial sessions pointed toward a five-tier structure; an internal audit on long-term sustainability highlighted a key discrepancy: departmental and corporate checklists follow fundamentally different validation paths.',
        pt: 'Durante a validação em média fidelidade emergiu um requisito com impacto direto no modelo de segurança e governança. As primeiras sessões sugeriam uma estrutura de cinco níveis, mas uma auditoria interna sobre sustentabilidade de longo prazo evidenciou uma discrepância: checklists departamentais e corporativos seguem trajetórias de validação diferentes.' } },
      { keep: true, t: {
        en: 'To accommodate this divergence, the Secretariat role was split into two profiles. Departmental evaluations require concurrent review across both tiers to ensure source accuracy, while corporate audits are reviewed exclusively by the Corporate Secretariat, streamlining high-level governance.',
        pt: 'Para acomodar essa divergência, o papel de Secretaria foi bifurcado em dois perfis. Avaliações departamentais exigem apreciação concorrente em ambos os níveis para garantir acurácia na origem; auditorias corporativas são verificadas exclusivamente pela Secretaria Corporativa, simplificando a governança em alto nível.' } },
      { keep: false, t: {
        en: 'From a UX perspective, this bifurcation reduced cognitive clutter and information noise: each profile now operates on a curated dataset, preventing the Master role from becoming a bottleneck and maintaining an efficient validation cycle.',
        pt: 'Do ponto de vista de UX, a bifurcação reduziu ruído informacional: cada perfil passou a operar sobre um dataset curado, evitando que o nível Master se tornasse gargalo e preservando um ciclo de validação eficiente.' } }
    ],
    rows: [['f6'], ['f7']], rowsSm: true
  },
  {
    n: '08', h: { en: 'Data visualization', pt: 'Visualização de dados' },
    ps: [
      { keep: false, t: {
        en: "Transitioning to high fidelity, the focus shifted toward aligning the interface with users' mental models — refining global navigation and filtering logic to support dense datasets. We audited the user journey to eliminate redundant steps, and refined palette, iconography and typography under Clean UI principles to enhance legibility, trust and systemic authority.",
        pt: 'Na transição para alta fidelidade, o foco passou a calibrar a interface ao modelo mental das pessoas usuárias, com ajustes na navegação global e na lógica de filtros para suportar datasets densos. Realizamos uma auditoria completa de jornadas, removendo etapas redundantes, e refinamos paleta, iconografia e tipografia sob princípios de Clean UI para reforçar legibilidade, confiança e autoridade sistêmica.' } },
      { keep: true, t: {
        en: 'At the component level we optimized modals and data chips, transforming a wall of text into scannable visual cues that accelerate executive decision-making. Color-coded chips enabled management by exception, empowering the Master Admin to prioritize non-compliant entries within large data volumes.',
        pt: 'No nível de componentes, otimizamos modais e data chips, reduzindo um paredão de texto a sinais escaneáveis que aceleram decisões executivas. Chips codificados por cor permitiram management by exception, deixando o Master Admin priorizar entradas não conformes em um volume alto de dados.' } }
    ],
    bleed: 'f8'
  },
  {
    n: '09', h: { en: 'Trade-offs', pt: 'Trade-offs' },
    ps: [
      { keep: true, t: {
        en: 'Success hinged on transitioning from a fragmented, spreadsheet-based legacy workflow to a unified ecosystem centered on a grid component. My initial concept prioritized individualized input flows, but the operational scale of 200+ line items necessitated a pivot toward a modular grid.',
        pt: 'O sucesso dependia da transição de um fluxo legado fragmentado, baseado em planilhas, para um ecossistema unificado centrado em um componente de grid. Meu conceito inicial priorizava fluxos de input individualizados, mas a escala operacional de mais de 200 itens exigiu o pivô para um grid modular.' } },
      { keep: false, t: {
        en: 'The resulting solution integrated asynchronous auto-save, persistent progress tracking and confirmation-gated reset protocols, mitigating cognitive load while safeguarding data integrity during extended evaluation cycles.',
        pt: 'A solução integrou auto-save assíncrono, acompanhamento persistente de progresso e protocolos de reset com confirmação, mitigando carga cognitiva e protegendo a integridade dos dados em ciclos longos de avaliação.' } }
    ],
    bullets: [
      { keep: true, k: { en: 'Auto-save', pt: 'Auto-save' }, t: {
        en: 'Asynchronous saving and progress indicators to alleviate user anxiety and prevent data loss.',
        pt: 'Salvamento assíncrono e indicadores de progresso para reduzir ansiedade e evitar perda de dados.' } },
      { keep: true, k: { en: 'Batch actions', pt: 'Ações em lote' }, t: {
        en: 'Bulk validation to increase operational throughput on 200+ item checklists.',
        pt: 'Validação em massa para aumentar o throughput operacional em checklists de 200+ itens.' } },
      { keep: true, k: { en: 'Contextual reset', pt: 'Reset contextual' }, t: {
        en: 'Restart specific scopes without compromising overall dataset integrity.',
        pt: 'Reiniciar escopos específicos sem comprometer a integridade do dataset como um todo.' } }
    ],
    rows: [['f13'], ['f11', 'f12']]
  },
  {
    n: '10', h: { en: 'The solution', pt: 'Solução' },
    ps: [
      { keep: false, t: {
        en: 'The delivered ecosystem evolved into a centralized compliance engine designed to orchestrate and automate enterprise audit cycles, effectively replacing a fragmented, spreadsheet-reliant legacy workflow. The platform accommodated multi-tiered access and recurring audit cadences within a unified environment.',
        pt: 'O ecossistema entregue evoluiu para um motor de compliance centralizado, capaz de orquestrar e automatizar ciclos de auditoria corporativa, substituindo um fluxo legado fragmentado e dependente de planilhas. A plataforma acomodou acessos multinível e cadências recorrentes de auditoria em um ambiente unificado.' } },
      { keep: true, t: {
        en: "The system architecture was anchored in a granular, seven-tier permissions framework, mapping specific user roles to defined operational responsibilities — from primary data ingestion to peer review and executive synthesis. This ensured strict alignment with the organization's structural topology, preserving data sovereignty and guaranteeing that sensitive governance data remained restricted to authorized stakeholders at each validation stage.",
        pt: 'A arquitetura foi ancorada em um framework granular de permissões em sete níveis, mapeando papéis a responsabilidades operacionais definidas — da entrada primária de dados à revisão por pares e à síntese executiva. Isso garantiu aderência à topologia estrutural da organização, preservando a soberania dos dados e restringindo informação sensível às pessoas autorizadas em cada etapa de validação.' } },
      { keep: true, t: {
        en: 'Modularizing the data grid into a master component supporting batch processing consolidated business logic into a single source of truth: rather than building bespoke views per role, engineering deployed a single configurable component servicing multiple workflows — and iterative fixes propagate uniformly across the application.',
        pt: 'Modularizar o grid em um componente master com processamento em lote consolidou a lógica de negócio em uma única fonte de verdade: em vez de construir visões sob medida por perfil, a engenharia passou a usar um componente configurável que atende múltiplos fluxos — e as correções se propagam uniformemente pela aplicação.' } }
    ],
    bleed: 'f14'
  },
  {
    n: '11', h: { en: 'Reflections', pt: 'Reflexões' }, statement: true,
    ps: [
      { keep: true, t: {
        en: 'Architecting an enterprise-grade compliance ecosystem underscored a critical takeaway: within Enterprise UX contexts, design decisions must strictly align with organizational structures and governance protocols.',
        pt: 'Arquitetar um ecossistema de compliance enterprise reforçou um aprendizado crítico: em contextos de Enterprise UX, decisões de design precisam estar estritamente alinhadas às estruturas organizacionais e aos protocolos de governança.' } },
      { keep: true, t: {
        en: 'AI-assisted workflow modeling accelerated the validation of core system logic before committing to high-fidelity UI artifacts; nevertheless, without a rigorous foundation in information architecture and project governance guidelines, such AI-driven methodologies remain unsustainable.',
        pt: 'O modelamento de fluxos assistido por IA acelerou a validação da lógica central antes do investimento em UI de alta fidelidade; ainda assim, sem uma base rigorosa de arquitetura da informação e diretrizes de governança, metodologias orientadas por IA se tornam insustentáveis.' } }
    ]
  }
];
