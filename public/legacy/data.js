// Generated from Portfolio.dc.html — case-study copy, translations, work-list data.
const LIME = '#A8CE00';

// CURSOR_PT (cursor-label PT translations) lives in effects.js — bindCursor
// needs it and both files load on this page, so it's declared once there.

const WHEEL = [
  { title: { en: 'Honda • Compliance Platform', pt: 'Honda • Plataforma de Compliance' }, caseId: 'w1', kw: 'Product Design; Enterprise Compliance; AI-Assisted; Figma; Lovable' },
  { title: { en: 'Dgt • Women\u2019s Safety App', pt: 'Dgt • App de Segurança para a Mulher' }, caseId: 'w2', kw: 'Product Design; UX Strategy; Govtech; Accessibility-driven; Figma' },
  { title: { en: 'Faz Capital • Fintech Platform', pt: 'Faz Capital • Plataforma Fintech' }, caseId: 'w3', kw: 'Product Design; Fintech Redesign; Figma' },
  // Produtos 3D: páginas próprias (href). RASCUNHO: títulos, descrições e
  // palavras-chave provisórios, para a Georgia revisar (draft: true mostra
  // a etiqueta "rascunho" só no localhost).
  { title: { en: 'NIDO • Insulin Thermal Case', pt: 'NIDO • Estojo Térmico para Insulina' }, href: 'nido.html', year: '2026', img: '/posters/nido-heroi-960.webp', draft: true,
    desc: { en: 'Portable thermal storage case for insulin, designed for power outages during floods. Bornancini Award, electronic product design (students).', pt: 'Estojo portátil de armazenamento térmico para insulina, pensado para quedas de energia em enchentes. Prêmio Bornancini, design de produto eletrônico (estudantes).' },
    kw: 'Product Design; Industrial Design; Healthtech; Bornancini Award; Blender; three.js' },
  { title: { en: 'Zeni • Motor Care Device', pt: 'Zeni • Dispositivo de Cuidado Motor' }, href: 'zeni.html', year: '2026', img: '/posters/zeni-heroi-960.webp', draft: true,
    desc: { en: 'Motor care device for people with tremors, with a companion app. PUCRS project.', pt: 'Dispositivo de cuidado motor para pessoas com tremores, com app. Projeto da PUCRS.' },
    kw: 'Product Design; Industrial Design; Healthtech; App; PUCRS; Blender; three.js' },
  { title: { en: 'Pielli • Allergy Test Patch', pt: 'Pielli • Patch para Teste de Alergia' }, href: 'pielli.html', year: '2026', img: '/posters/pielli-heroi-960.webp', draft: true,
    desc: { en: 'Single-use patch that reads immediate (type I) allergies, with microneedles, impedance and BLE.', pt: 'Patch de uso único para leitura de alergias imediatas (tipo I), com microagulhas, impedância e BLE.' },
    kw: 'Product Design; Wearable; Healthtech IoMT; Microneedles; BLE; Blender; three.js' }
];


const T = {
  en: {
    based: 'BRAZIL BASED', based2: 'WORKING GLOBALLY',
    available: 'AVAILABLE — GET IN TOUCH', email: 'GEORGIAHOFFMANN.WEB@GMAIL.COM', linkedin: 'LINKEDIN',
    selected: 'SELECTED WORK — 2025 / 2026', count: '03 CASES', open: 'OPEN CASE →',
    home: '← HOME', backHome: '← BACK TO HOME', talk: "LET'S TALK", next: 'NEXT — BACK TO HOME',
    scroll: 'SCROLL TO READ', lead: '[OVERVIEW]', more: 'MORE WORK',
    aboutLabel: '[ABOUT]', workLabel: '[WORK]', caseStudies: 'CASE STUDIES',
    top: '↑ TOP', role: 'PRODUCT DESIGNER', name: 'GEORGIA HOFFMANN', brazil: 'BRAZIL'
  },
  pt: {
    based: 'COM BASE NO BRASIL', based2: 'ATUANDO GLOBALMENTE',
    available: 'DISPONÍVEL — ENTRE EM CONTATO', email: 'GEORGIAHOFFMANN.WEB@GMAIL.COM', linkedin: 'LINKEDIN',
    selected: 'TRABALHOS SELECIONADOS — 2025 / 2026', count: '03 CASES', open: 'ABRIR CASE →',
    home: '← HOME', backHome: '← VOLTAR PARA HOME', talk: 'BORA CONVERSAR!', next: 'PRÓXIMO — VOLTAR PARA HOME',
    scroll: 'ROLE PARA LER', lead: '[VISÃO GERAL]', more: 'OUTROS CASES',
    aboutLabel: '[SOBRE]', workLabel: '[TRABALHOS]', caseStudies: 'CASE STUDIES',
    top: '↑ TOPO', role: 'PRODUCT DESIGNER', name: 'GEORGIA HOFFMANN', brazil: 'BRASIL'
  }
};

const NAVTITLE = {
  w1: { en: 'Honda · Compliance Platform', pt: 'Honda · Plataforma de Compliance' },
  w2: { en: 'Dgt · Women\u2019s Safety App', pt: 'Dgt · App de Segurança para a Mulher' },
  w3: { en: 'Faz Capital · Fintech Platform', pt: 'Faz Capital · Plataforma Fintech' }
};
const CARDSEQ = {
  w1: ['uploads/cover-risk.avif', 'uploads/8_Prl6VDKdRd0jCif6c-DcZA.webp', 'uploads/table-component-web.png'],
  w2: ['uploads/cover-safety.avif', 'uploads/10_FkMfA_2fGJVpYx0NhEClqQ.webp', 'uploads/14-Audio%20Recorder%20Flow%20in%20Light%20Mode.png'],
  w3: ['uploads/cover-analytics.avif', 'uploads/7-OKR%20Cards%20Component%20-%20Market%20and%20Clients%20tab.png', 'uploads/2-monthlyacquisition.png']
};
const CARD_FOCUS = { w1: 'center 46%', w2: 'center 52%', w3: 'center 48%' };

const PROTO_COPY = {
  en: { hint: 'Click the trigger', caution: 'Caution!', body: 'Activating this alert shares real-time location and audio data with Dispatch', toastH: 'Successfully activated!', toastT: 'The guards have been notified.' },
  pt: { hint: 'Clique no acionador', caution: 'Atenção!', body: 'Ao acionar, sua localização em tempo real e o áudio são compartilhados com a Central', toastH: 'Sucesso ao Ativar!', toastT: 'Os guardas foram notificados.' }
};

const CASES = [
  {
    id: 'w1', num: '01', year: '2026',
    title: { en: 'Honda Compliance: A New Ecosystem for Risk Mitigation', pt: 'Honda Compliance: Novo ecossistema para mitigação de riscos' },
    tags: { en: 'Enterprise · Multi-access', pt: 'Enterprise · Multiacesso' },
    read: { en: '12 min read', pt: '12 min de leitura' },
    desc: {
      en: 'AI-assisted compliance for a Japanese automotive giant: one ecosystem replacing decentralized audit spreadsheets across seven access levels.',
      pt: 'Compliance assistido por IA para uma gigante automotiva japonesa: um ecossistema substituindo planilhas de auditoria descentralizadas em sete níveis de acesso.'
    },
    kicker: {
      en: 'AI-ASSISTED COMPLIANCE · ENTERPRISE · MULTI-ACCESS · PRODUCT DESIGNER',
      pt: 'COMPLIANCE ASSISTIDO POR IA · ENTERPRISE · MULTIACESSO · PRODUCT DESIGNER'
    },
    intro: {
      en: 'Architectural design of an internal compliance ecosystem for a Japanese automotive multinational — replacing a workflow sustained by decentralized spreadsheets across multiple layers of hierarchy with a single digital hub with reliable audit trails.',
      pt: 'Desenho de um ecossistema interno de compliance corporativo para uma multinacional japonesa do setor automotivo — substituindo um fluxo sustentado por planilhas descentralizadas em múltiplas camadas hierárquicas por um hub digital único, com trilhas de auditoria confiáveis.'
    },
    hero: { en: 'CASE HERO 01 — multi-access governance dashboard (drop image here)', pt: 'CAPA DO CASE 01 — dashboard de governança multiacesso (solte a imagem aqui)' },
    meta: {
      en: [{k:'Team',v:'3 Product Designers, 1 Product Manager, 1 QA'},{k:'Year',v:'2026'},{k:'Sector',v:'Automotive'},{k:'Scope',v:'One quarter'}],
      pt: [{k:'Equipe',v:'3 Product Designers, 1 Product Manager e 1 QA'},{k:'Ano',v:'2026'},{k:'Setor',v:'Automotivo'},{k:'Escopo',v:'Um trimestre'}]
    },
    sections: {
      en: [
        { h: 'Context', ps: [
          'This project involved the architectural design of an internal corporate compliance ecosystem for a Japanese multinational in the automotive industry. Over the course of a quarter, the platform was conceived to replace an existing workflow sustained by decentralized spreadsheets distributed across multiple layers of hierarchy.',
          'The need for change became clear as operational friction increased and data fragmented across global subsidiaries, undermining traceability and consistency. The core goal was to reduce decision-making latency and strengthen governance — transforming a manual, error-prone process into a single digital hub with reliable audit trails.',
          'As Product Designer in an Agile environment, I orchestrated the design strategy in direct alignment with product leadership (Founder/Product Manager), two Product Designers and the QA team. Direct stakeholder engagement was maintained with the platform\'s System Administrator (SME) to ensure the information architecture and validation flows met audit requirements.'
        ]},
        { h: 'Problem', ps: [
          'The discovery phase was dedicated to mapping extensive business rules and defining a scalable Information Architecture. In collaboration with the Product Manager and key stakeholders, we identified the fundamental systemic bottlenecks.'
        ], bullets: [
          { k: 'What', t: 'High cognitive friction and operational inefficiency driven by manual, decentralized tracking. The absence of a unified system amplified data fragmentation and prevented a single source of truth for global audits.' },
          { k: 'Who', t: 'Stakeholders distributed across six access levels, impacted to varying degrees by workflow blockers and data-entry fatigue.' },
          { k: 'Where', t: 'Global subsidiaries of the organization; product: an internal compliance ecosystem.' },
          { k: 'Why', t: 'Reliance on manual spreadsheets increased the risk of inconsistencies and added latency to audits.' },
          { k: 'When', t: 'Recurring cycles, annual or semiannual, with effort increasing as checklists grew more complex and inputs required consolidation across teams.' }
        ]},
        { h: 'Problem statement', ps: [
          'Global stakeholders faced audit latency and cognitive overload when synthesizing compliance data across multiple hierarchical tiers. This inefficiency was driven by a heavy reliance on asynchronous manual inputs, which compromised data integrity and hindered real-time risk assessment during recurring operational cycles.',
          'How might we architect a scalable compliance ecosystem that automates global data consolidation and turns fragmented audit trails into actionable intelligence for different decision-making levels?'
        ]},
        { h: 'Process', ps: [
          'Capitalizing on our established synergy with the organization, we integrated proven interface patterns and visual standards as a strategic foundation. The initial wireframes inherited the logic of a legacy PPC system (Production Planning and Control), ensuring cross-platform consistency and early alignment with the brand identity.',
          'During discovery I mapped the operational landscape and identified a defining characteristic: compliance workflows are cyclical and low-frequency — once or twice a year. This demanded an interface with high learnability and fast re-immersion: a self-explanatory UI that minimizes the need for recurring training.',
          'Each cycle consists of multiple checklists covering distinct operational dimensions, organized into two primary levels: Departmental and Corporate. Corporate checklists averaged around 50 questions, while departmental ones often exceeded 200. Beyond volume, the platform had to accommodate rule variations and a non-fixed number of checklists per cycle, requiring a flexible IA capable of absorbing diverse data structures without losing consistency in navigation, validation and governance.'
        ]},
        { h: 'AI-first blueprint', ps: [
          'In global governance systems, Information Architecture works as the product\'s nervous system. My approach focused on translating requirements into functional logic that could be stress-tested and validated before moving into high-fidelity screen design.',
          'The project began with a rigorous mapping of legacy rules. Building on that foundation, I led the shift from static flowcharts to an AI-driven prototyping model. By feeding the validated logic into a pipeline orchestrated with Gemini and Lovable, we turned Excel-based rules into a functional, observable environment.',
          'This step raised the bar in our stakeholder conversations: instead of debating only the visual layer, we started discussing the system\'s truth — constraints, permissions and exceptions — with concrete evidence.'
        ], figs: [
          { src: 'uploads/1_Oy3Rwi4jwgAqzZqu1Ec96w.webp', cap: { en: 'Master grid: consolidated answers across divisions and departments.', pt: 'Grid master: respostas consolidadas por divisões e departamentos.' } },
          { src: 'uploads/2_n2qo4cggHHQNIV1LVrZfxg.webp', cap: { en: 'Information architecture for the Master Admin (SME) profile.', pt: 'Arquitetura da informação do perfil Master Admin (SME).' } },
          { src: 'uploads/3_n9k4q6g9F9bnYVg8emRo2g.webp', cap: { en: 'Information architecture for the Departmental Manager profile.', pt: 'Arquitetura da informação do perfil Gestor Departamental.' } }
        ] },
        { h: 'Architectural contrast', ps: [
          'While the platform\'s security model governs seven distinct access levels, two polar-opposite profiles illustrate the architectural depth and the Time-to-Truth achieved during functional validation.'
        ], bullets: [
          { k: 'Master Admin', t: 'AI-assisted validation revealed this level needed to work less as a form repository and more as a cycle-management console: dynamic entity aggregation, audit timelines and scheduling controls, and comparative synthesis across subsidiaries.' },
          { k: 'Dept. Manager', t: 'At the departmental level the functional prototype exposed a productivity bottleneck. With checklists often exceeding 200 items, the architecture evolved to support bulk actions and a flatter navigation pattern — preserving speed without compromising evidence-based data entry.' }
        ], figs: [
          { src: 'uploads/4_0XqrKDZb7tU7rFeJ2F71CQ.webp', cap: { en: 'Master Admin landing console: compliance cycle overview.', pt: 'Console inicial do Master Admin: visão geral do ciclo de conformidade.' } },
          { src: 'uploads/5_2Cl6Q2reoYpsc1DYFPcNVQ.webp', cap: { en: 'Departmental Manager landing console: assigned checklists.', pt: 'Console inicial do Gestor Departamental: checklists atribuídos.' } }
        ] },
        { h: 'Access tier bifurcation', ps: [
          'During mid-fidelity testing a critical requirement emerged that directly impacted the governance and security model. Initial sessions pointed toward a five-tier structure; an internal audit on long-term sustainability highlighted a key discrepancy: departmental and corporate checklists follow fundamentally different validation paths.',
          'To accommodate this divergence, the Secretariat role was split into two profiles. Departmental evaluations require concurrent review across both tiers to ensure source accuracy, while corporate audits are reviewed exclusively by the Corporate Secretariat, streamlining high-level governance.',
          'From a UX perspective, this bifurcation reduced cognitive clutter and information noise: each profile now operates on a curated dataset, preventing the Master role from becoming a bottleneck and maintaining an efficient validation cycle.'
        ], figs: [
          { src: 'uploads/6_fDpN2R6OSgm_9EBw69cpaw.webp', cap: { en: 'Approval chain with the Secretariat split into Division and Corporate.', pt: 'Cadeia de aprovação com a Secretaria bifurcada em Divisão e Corporativa.' } },
          { src: 'uploads/7_dOH6f5Mde5SUwLog1ZDxtw.webp', cap: { en: 'Original chain, before the Secretariat bifurcation.', pt: 'Cadeia original, antes da bifurcação da Secretaria.' } }
        ] },
        { h: 'Data visualization', ps: [
          'Transitioning to high fidelity, the focus shifted toward aligning the interface with users\' mental models — refining global navigation and filtering logic to support dense datasets. We audited the user journey to eliminate redundant steps, and refined palette, iconography and typography under Clean UI principles to enhance legibility, trust and systemic authority.',
          'At the component level we optimized modals and data chips, transforming a wall of text into scannable visual cues that accelerate executive decision-making. Color-coded chips enabled management by exception, empowering the Master Admin to prioritize non-compliant entries within large data volumes.'
        ], figs: [
          { src: 'uploads/8_Prl6VDKdRd0jCif6c-DcZA.webp', cap: { en: 'Checklist administration table with status and traceability chips.', pt: 'Tabela de administração de checklists com chips de status e rastreabilidade.' } },
          { src: 'uploads/9_Dny_l-wtI8AHNncHenpNig.webp', cap: { en: 'Departmental answering flow and the tier console side by side.', pt: 'Fluxo de resposta departamental e o console do nível, lado a lado.' } }
        ] },
        { h: 'Tactical trade-offs', ps: [
          'Success hinged on transitioning from a fragmented, spreadsheet-based legacy workflow to a unified ecosystem centered on a grid component. My initial concept prioritized individualized input flows, but the operational scale of 200+ line items necessitated a pivot toward a modular grid.',
          'The resulting solution integrated asynchronous auto-save, persistent progress tracking and confirmation-gated reset protocols, mitigating cognitive load while safeguarding data integrity during extended evaluation cycles.'
        ], bullets: [
          { k: 'Auto-save', t: 'Asynchronous saving and progress indicators to alleviate user anxiety and prevent data loss.' },
          { k: 'Batch actions', t: 'Bulk validation to increase operational throughput on 200+ item checklists.' },
          { k: 'Contextual reset', t: 'Restart specific scopes without compromising overall dataset integrity.' }
        ]},
        { h: 'The solution', ps: [
          'The delivered ecosystem evolved into a centralized compliance engine designed to orchestrate and automate enterprise audit cycles, effectively replacing a fragmented, spreadsheet-reliant legacy workflow. The platform accommodated multi-tiered access and recurring audit cadences within a unified environment.',
          'The system architecture was anchored in a granular, seven-tier permissions framework, mapping specific user roles to defined operational responsibilities — from primary data ingestion to peer review and executive synthesis. This ensured strict alignment with the organization\'s structural topology, preserving data sovereignty and guaranteeing that sensitive governance data remained restricted to authorized stakeholders at each validation stage.',
          'Modularizing the data grid into a master component supporting batch processing consolidated business logic into a single source of truth: rather than building bespoke views per role, engineering deployed a single configurable component servicing multiple workflows — and iterative fixes propagate uniformly across the application.'
        ], figs: [
          { src: 'uploads/10_Ae-EvJa7OdxcLfZIXlVxDQ.webp', cap: { en: 'Secretariat review and the consolidated multi-division grid.', pt: 'Revisão da Secretaria e o grid consolidado entre divisões.' } },
          { src: 'uploads/11_DJ0loiFeD6yMRFlpZ0IK1Q.webp', cap: { en: 'Master grid component: single answer column.', pt: 'Componente de grid master: coluna única de resposta.' } },
          { src: 'uploads/12_wvmmKa3Wg6qkwUH1LEYllg.webp', cap: { en: 'Same component with cross-permission columns.', pt: 'Mesmo componente com colunas entre permissões.' } }
        ] },
        { h: 'Reflections', ps: [
          'Architecting an enterprise-grade compliance ecosystem underscored a critical takeaway: within Enterprise UX contexts, design decisions must strictly align with organizational structures and governance protocols.',
          'AI-assisted workflow modeling accelerated the validation of core system logic before committing to high-fidelity UI artifacts; nevertheless, without a rigorous foundation in information architecture and project governance guidelines, such AI-driven methodologies remain unsustainable.'
        ]}
      ],
      pt: [
        { h: 'Contexto', ps: [
          'Este projeto consistiu no desenho de um ecossistema interno de compliance corporativo para uma multinacional japonesa do setor automotivo. Ao longo de um trimestre, a plataforma foi concebida para substituir um fluxo já existente e sustentado por planilhas descentralizadas, distribuídas por múltiplas camadas hierárquicas.',
          'A necessidade de mudança ficou evidente à medida que o atrito operacional aumentava e os dados se fragmentavam entre subsidiárias globais, comprometendo a rastreabilidade e a consistência das informações. O objetivo central foi reduzir a latência na tomada de decisão e fortalecer a governança, transformando um processo manual e suscetível a erros em um hub digital único, com trilhas de auditoria confiáveis.',
          'Atuei como Product Designer em um contexto Agile, conduzindo a estratégia de design em alinhamento direto com a liderança de produto (Founder/Product Manager), duas Product Designers e o time de QA. Mantivemos comunicação contínua com o System Administrator (SME) da plataforma para garantir que a arquitetura da informação e os fluxos de validação atendessem às exigências de auditoria.'
        ]},
        { h: 'Problema', ps: [
          'As etapas de discovery foram dedicadas a mapear regras de negócio extensas e a definir uma Arquitetura da Informação escalável. Em colaboração com o Product Manager e stakeholders-chave, consolidamos os principais gargalos sistêmicos.'
        ], bullets: [
          { k: 'O quê', t: 'Alto atrito cognitivo e ineficiência operacional decorrentes de um acompanhamento manual e descentralizado. A ausência de um sistema unificado amplificava a fragmentação de dados e impedia uma single source of truth para auditoria global.' },
          { k: 'Quem', t: 'Stakeholders distribuídos em seis níveis de acesso, impactados em diferentes graus por bloqueios no fluxo de trabalho e fadiga de entrada de dados.' },
          { k: 'Onde', t: 'Subsidiárias globais da organização; produto: ecossistema interno de compliance.' },
          { k: 'Por quê', t: 'A dependência de planilhas manuais elevava o risco de inconsistências e aumentava a latência das auditorias.' },
          { k: 'Quando', t: 'Em ciclos recorrentes, anuais ou semestrais, cujo esforço cresce conforme a complexidade dos checklists e a necessidade de consolidação de inputs.' }
        ]},
        { h: 'Problem statement', ps: [
          'Stakeholders globais enfrentavam latência em auditorias e sobrecarga cognitiva ao sintetizar dados de compliance em múltiplas camadas hierárquicas. A dependência de inputs manuais e assíncronos comprometia a integridade dos dados e dificultava a leitura de risco em tempo hábil.',
          'Como arquitetar um ecossistema de compliance escalável que automatize a consolidação global de dados e converta trilhas de auditoria fragmentadas em inteligência acionável para diferentes níveis de tomada de decisão?'
        ]},
        { h: 'Processo', ps: [
          'Aproveitamos a sinergia já estabelecida com a organização para adotar padrões de interface e standards visuais existentes como base. Com isso, os wireframes iniciais herdaram a lógica de um sistema legado de PPC (planejamento e controle de produção), garantindo consistência cross-platform e aderência à identidade da marca desde o início.',
          'Durante o discovery, mapeei o cenário operacional e identifiquei uma característica decisiva: os fluxos de compliance são cíclicos e de baixa frequência, uma ou duas vezes ao ano. Esse contexto exigia uma interface com alta aprendibilidade e rápida reimersão — uma UI autoexplicativa, que minimizasse a necessidade de treinamentos recorrentes.',
          'Cada ciclo é composto por diversos checklists que cobrem dimensões operacionais distintas, organizados em dois níveis: Departamental e Corporativo. Checklists corporativos tinham, em média, 50 perguntas; os departamentais frequentemente ultrapassavam 200. Além da volumetria, a plataforma precisava acomodar variações de regras e um número não fixo de checklists por ciclo, o que demandou uma AI flexível, capaz de absorver estruturas de dados diversas sem perder consistência de navegação, validação e governança.'
        ]},
        { h: 'Blueprint AI-first', ps: [
          'Em produtos de governança global, a Arquitetura da Informação funciona como sistema nervoso do produto. Minha abordagem se concentrou em converter requisitos em uma lógica funcional passível de stress-test e validação antes da produção de telas de alta fidelidade.',
          'O projeto começou com um mapeamento rigoroso das regras legadas. A partir desse alicerce, liderei a transição de fluxogramas estáticos para um modelo de prototipação orientado por IA. Ao alimentar a lógica validada em uma pipeline orquestrada com Gemini e Lovable, transformamos regras baseadas em Excel em um ambiente funcional e observável.',
          'Esse passo elevou a qualidade das conversas com stakeholders: em vez de discutir apenas a camada visual, passamos a discutir a verdade do sistema — restrições, permissões e exceções — com evidência concreta.'
        ], figs: [
          { src: 'uploads/1_Oy3Rwi4jwgAqzZqu1Ec96w.webp', cap: { en: 'Master grid: consolidated answers across divisions and departments.', pt: 'Grid master: respostas consolidadas por divisões e departamentos.' } },
          { src: 'uploads/2_n2qo4cggHHQNIV1LVrZfxg.webp', cap: { en: 'Information architecture for the Master Admin (SME) profile.', pt: 'Arquitetura da informação do perfil Master Admin (SME).' } },
          { src: 'uploads/3_n9k4q6g9F9bnYVg8emRo2g.webp', cap: { en: 'Information architecture for the Departmental Manager profile.', pt: 'Arquitetura da informação do perfil Gestor Departamental.' } }
        ] },
        { h: 'Contraste arquitetural', ps: [
          'Embora o modelo de segurança contemplasse sete níveis de acesso, dois perfis nos extremos evidenciam as decisões de arquitetura e o ganho de time-to-truth nas validações funcionais.'
        ], bullets: [
          { k: 'Master Admin', t: 'A validação assistida por IA mostrou que esse nível precisava operar menos como repositório de formulários e mais como um console de gestão de ciclos: agregação dinâmica de entidades, controle temporal de auditorias e síntese comparativa entre subsidiárias.' },
          { k: 'Dept. Manager', t: 'No nível departamental, o protótipo funcional expôs um gargalo de produtividade. Com checklists frequentemente acima de 200 itens, a arquitetura evoluiu para suportar ações em lote e uma navegação mais flat, preservando velocidade sem comprometer a integridade da entrada de dados baseada em evidências.' }
        ], figs: [
          { src: 'uploads/4_0XqrKDZb7tU7rFeJ2F71CQ.webp', cap: { en: 'Master Admin landing console: compliance cycle overview.', pt: 'Console inicial do Master Admin: visão geral do ciclo de conformidade.' } },
          { src: 'uploads/5_2Cl6Q2reoYpsc1DYFPcNVQ.webp', cap: { en: 'Departmental Manager landing console: assigned checklists.', pt: 'Console inicial do Gestor Departamental: checklists atribuídos.' } }
        ] },
        { h: 'Bifurcação de acessos', ps: [
          'Durante a validação em média fidelidade emergiu um requisito com impacto direto no modelo de segurança e governança. As primeiras sessões sugeriam uma estrutura de cinco níveis, mas uma auditoria interna sobre sustentabilidade de longo prazo evidenciou uma discrepância: checklists departamentais e corporativos seguem trajetórias de validação diferentes.',
          'Para acomodar essa divergência, o papel de Secretaria foi bifurcado em dois perfis. Avaliações departamentais exigem apreciação concorrente em ambos os níveis para garantir acurácia na origem; auditorias corporativas são verificadas exclusivamente pela Secretaria Corporativa, simplificando a governança em alto nível.',
          'Do ponto de vista de UX, a bifurcação reduziu ruído informacional: cada perfil passou a operar sobre um dataset curado, evitando que o nível Master se tornasse gargalo e preservando um ciclo de validação eficiente.'
        ], figs: [
          { src: 'uploads/6_fDpN2R6OSgm_9EBw69cpaw.webp', cap: { en: 'Approval chain with the Secretariat split into Division and Corporate.', pt: 'Cadeia de aprovação com a Secretaria bifurcada em Divisão e Corporativa.' } },
          { src: 'uploads/7_dOH6f5Mde5SUwLog1ZDxtw.webp', cap: { en: 'Original chain, before the Secretariat bifurcation.', pt: 'Cadeia original, antes da bifurcação da Secretaria.' } }
        ] },
        { h: 'Visualização de dados', ps: [
          'Na transição para alta fidelidade, o foco passou a calibrar a interface ao modelo mental das pessoas usuárias, com ajustes na navegação global e na lógica de filtros para suportar datasets densos. Realizamos uma auditoria completa de jornadas, removendo etapas redundantes, e refinamos paleta, iconografia e tipografia sob princípios de Clean UI para reforçar legibilidade, confiança e autoridade sistêmica.',
          'No nível de componentes, otimizamos modais e data chips, reduzindo um paredão de texto a sinais escaneáveis que aceleram decisões executivas. Chips codificados por cor permitiram management by exception, deixando o Master Admin priorizar entradas não conformes em um volume alto de dados.'
        ], figs: [
          { src: 'uploads/8_Prl6VDKdRd0jCif6c-DcZA.webp', cap: { en: 'Checklist administration table with status and traceability chips.', pt: 'Tabela de administração de checklists com chips de status e rastreabilidade.' } },
          { src: 'uploads/9_Dny_l-wtI8AHNncHenpNig.webp', cap: { en: 'Departmental answering flow and the tier console side by side.', pt: 'Fluxo de resposta departamental e o console do nível, lado a lado.' } }
        ] },
        { h: 'Trade-offs táticos', ps: [
          'O sucesso dependia da transição de um fluxo legado fragmentado, baseado em planilhas, para um ecossistema unificado centrado em um componente de grid. Meu conceito inicial priorizava fluxos de input individualizados, mas a escala operacional de mais de 200 itens exigiu o pivô para um grid modular.',
          'A solução integrou auto-save assíncrono, acompanhamento persistente de progresso e protocolos de reset com confirmação, mitigando carga cognitiva e protegendo a integridade dos dados em ciclos longos de avaliação.'
        ], bullets: [
          { k: 'Auto-save', t: 'Salvamento assíncrono e indicadores de progresso para reduzir ansiedade e evitar perda de dados.' },
          { k: 'Ações em lote', t: 'Validação em massa para aumentar o throughput operacional em checklists de 200+ itens.' },
          { k: 'Reset contextual', t: 'Reiniciar escopos específicos sem comprometer a integridade do dataset como um todo.' }
        ]},
        { h: 'A solução', ps: [
          'O ecossistema entregue evoluiu para um motor de compliance centralizado, capaz de orquestrar e automatizar ciclos de auditoria corporativa, substituindo um fluxo legado fragmentado e dependente de planilhas. A plataforma acomodou acessos multinível e cadências recorrentes de auditoria em um ambiente unificado.',
          'A arquitetura foi ancorada em um framework granular de permissões em sete níveis, mapeando papéis a responsabilidades operacionais definidas — da entrada primária de dados à revisão por pares e à síntese executiva. Isso garantiu aderência à topologia estrutural da organização, preservando a soberania dos dados e restringindo informação sensível às pessoas autorizadas em cada etapa de validação.',
          'Modularizar o grid em um componente master com processamento em lote consolidou a lógica de negócio em uma única fonte de verdade: em vez de construir visões sob medida por perfil, a engenharia passou a usar um componente configurável que atende múltiplos fluxos — e as correções se propagam uniformemente pela aplicação.'
        ], figs: [
          { src: 'uploads/10_Ae-EvJa7OdxcLfZIXlVxDQ.webp', cap: { en: 'Secretariat review and the consolidated multi-division grid.', pt: 'Revisão da Secretaria e o grid consolidado entre divisões.' } },
          { src: 'uploads/11_DJ0loiFeD6yMRFlpZ0IK1Q.webp', cap: { en: 'Master grid component: single answer column.', pt: 'Componente de grid master: coluna única de resposta.' } },
          { src: 'uploads/12_wvmmKa3Wg6qkwUH1LEYllg.webp', cap: { en: 'Same component with cross-permission columns.', pt: 'Mesmo componente com colunas entre permissões.' } }
        ] },
        { h: 'Reflexões', ps: [
          'Arquitetar um ecossistema de compliance enterprise reforçou um aprendizado crítico: em contextos de Enterprise UX, decisões de design precisam estar estritamente alinhadas às estruturas organizacionais e aos protocolos de governança.',
          'O modelamento de fluxos assistido por IA acelerou a validação da lógica central antes do investimento em UI de alta fidelidade; ainda assim, sem uma base rigorosa de arquitetura da informação e diretrizes de governança, metodologias orientadas por IA se tornam insustentáveis.'
        ]}
      ]
    }
  },
  {
    id: 'w2', num: '02', year: '2025',
    title: { en: "Women's Safety App (DGT): Invisible Design for High-Risk Situations", pt: 'App Mulher Segura (DGT): Design invisível para situações de risco' },
    tags: { en: 'Govtech · Accessibility', pt: 'Govtech · Acessibilidade' },
    read: { en: '9 min read', pt: '9 min de leitura' },
    desc: {
      en: 'A mission-critical mobile alert for women with active police reports — stealth UI, silent triggers and a real-time feedback loop with the Municipal Guard.',
      pt: 'Um alerta mobile crítico para mulheres com boletim de ocorrência ativo — UI camuflada, acionamento silencioso e feedback em tempo real com a Guarda Municipal.'
    },
    kicker: {
      en: 'PRODUCT DESIGN · UX STRATEGY · GOVTECH · ACCESSIBILITY · PRODUCT DESIGNER',
      pt: 'PRODUCT DESIGN · ESTRATÉGIA DE UX · GOVTECH · ACESSIBILIDADE · PRODUCT DESIGNER'
    },
    intro: {
      en: 'A mobile application developed in 2025 for a Govtech specializing in digital solutions for municipal public safety, enabling women with active police reports to alert the Municipal Guard during critical risk situations.',
      pt: 'Aplicativo mobile desenvolvido em 2025 para uma Govtech especializada em soluções digitais de segurança pública municipal, permitindo que mulheres com boletim de ocorrência ativo acionem a Guarda Municipal em situações críticas de risco.'
    },
    meta: {
      en: [{k:'Team',v:'1 Product Designer, 1 Tech Lead'},{k:'Year',v:'2025'},{k:'Sector',v:'Public safety'},{k:'Scope',v:'Four weeks'}],
      pt: [{k:'Equipe',v:'1 Product Designer e 1 Tech Lead'},{k:'Ano',v:'2025'},{k:'Setor',v:'Segurança pública'},{k:'Escopo',v:'Quatro semanas'}]
    },
    sections: {
      en: [
        { h: 'Context', ps: [
          'The brief required a platform enabling women with active police reports to alert the Municipal Guard during critical risk situations. The project was integrated into a broader organizational ecosystem for the Guard, being designed simultaneously by the team.',
          'As Product Designer in a high-velocity environment, I collaborated directly with the Tech Lead to deliver this mission-critical solution within a four-week timeframe. My responsibilities spanned end-to-end product strategy through final high-fidelity interactive design.'
        ]},
        { h: 'Problem', ps: [
          'As part of a larger institutional delivery, the project was bound by significant scope, technical and business constraints. As design lead, I facilitated the initial stakeholder session to qualitatively validate research-based hypotheses and refine the roadmap.',
          'Through discovery it became clear that the core challenge extended beyond the alert mechanism itself: it resided in response latency and the lack of real-time feedback for users in a state of panic. I identified the systemic fragmentation between the mobile application and the Guard\'s dispatch system as the primary UX risk of the project.'
        ], bullets: [
          { k: 'What', t: 'Lack of safety for women with pre-existing police reports.' },
          { k: 'Who', t: 'Women in risk situations with active police reports.' },
          { k: 'Where', t: 'Municipal Guard service area; product solved via mobile application.' },
          { k: 'Why', t: 'The Municipal Guard needs to access and monitor end-users in risk situations related to police reports.' },
          { k: 'When', t: 'Irregularly — whenever a woman is in danger and needs to alert dispatch.' }
        ] },
        { h: 'Process', ps: [
          'The initial scope defined three primary user flows: login, home and emergency activation. To structure solutions within the briefing constraints, I identified opportunities for friction mitigation through desk research, benchmarking and cross-functional technical validation, prioritizing usability in high-stress scenarios, perceived system reliability and reduction of cognitive load.',
          'Before design, I ran cross-functional alignment sessions with the Tech Lead and the designer leading the parallel Municipal Guard platform — mapping how panic triggers and audio captures would surface inside the Guard\'s system, validating the scalability of the component architecture, and synchronizing nomenclature and system conventions.',
          'To navigate the compressed four-week timeline we established a Shared Component Library, securing systemic cohesion and streamlining the transition to engineering while maintaining visual integrity across products.'
        ]},
        { h: 'Benchmarking', ps: [
          'The second stage mapped existing safety platforms, benchmarking Mulher Segura SP and Mulher Segura GO, prioritizing accessibility patterns under adverse conditions such as low-light environments and acute anxiety. Both use a crisis-oriented hub-and-spoke model, saturated palettes and oversized, high-contrast iconography.',
          'Building on these insights I applied Jobs To Be Done and How Might We across three journey stages — Alert, Emergency and History — to diagnose flow bottlenecks and generate targeted solutions.'
        ], bullets: [
          { k: 'Alert', t: 'When I perceive suspicious behavior, I want to report it promptly and receive procedural guidance to regain control and ensure my safety.' },
          { k: 'Emergency', t: 'When facing immediate danger, I want to initiate an alert instantly to ensure rapid response from security forces.' },
          { k: 'History', t: 'After a critical incident, I want to access a record of the mitigation actions taken to facilitate legal proceedings or formalize reports.' }
        ] , figStack: true, figs: [
          { src: 'uploads/1-Benchmarking_ Functional review of Mulher Segura SP (left) and GO (right).png', cap: { en: 'Benchmarking: functional review of Mulher Segura SP (left) and GO (right).', pt: 'Benchmarking: revisão funcional dos apps Mulher Segura SP (esquerda) e GO (direita).' } },
          { src: 'uploads/2_GRHZ2OL7UhmjrZHcMq16Lg.webp', cap: { en: 'Store review from a user of an existing safety app.', pt: 'Avaliação de uma usuária de um app de segurança existente, na loja.' } }
        ] },
        { h: 'Strategic levers', ps: [
          'Following desk research and benchmarking, I structured six strategic levers bridging identified pain points with product solutions, ensuring every feature responded directly to the mapped usability and security challenges.'
        ], bullets: [
          { k: 'Assisted response', t: 'A Report Suspicious Behavior feature with direct chat to the Municipal Guard and contextual advice, turning the app into a real-time information hub — assisted security rather than purely reactive measures.' },
          { k: 'Support network', t: 'A protection ecosystem spanning psychological, social and judicial spheres, connecting public agencies and NGOs to fill the post-incident support gap.' },
          { k: 'Geofencing', t: 'A passive security layer automating alerts based on proximity to aggressors or pre-defined danger zones, reducing reliance on manual interaction.' },
          { k: 'Silent trigger', t: 'Activation via gestures or keywords, since fine motor skills are severely compromised under extreme stress — discreet signaling that also resolves accessibility gaps.' },
          { k: 'Data custody', t: 'Post-incident records designed as unalterable legal evidence, protected by native biometric or phone authentication and exportable for judicial or therapeutic use.' },
          { k: 'Stealth design', t: '100% of analyzed apps used saturated pink or purple palettes, ignoring the danger of high visibility in risk contexts. I established a camouflaged UI as a core visual guideline.' }
        ]},
        { h: 'V1 definition', ps: [
          'During alignment I drove a visual paradigm shift by contesting market-standard pink palettes with benchmark data, demonstrating that a camouflaged interface would mitigate physical exposure risks in high-stakes environments. This secured the adoption of Stealth Design as a competitive differentiator, and geofencing plus the minimalist UI were incorporated into the MVP after client validation.',
          'In the Proximity Risk flow, address management was moved offline — location data must be updated in person through the official reporting authorities. To optimize the navigational footprint, Audio History was integrated directly into the recording flow as sub-navigation, secured by native biometric authentication.',
          'The resulting V1 focused on immediate risk reduction: panic triggers with automatic location sharing, continuous one-minute audio recording and Live Status confirmation loops. Advanced features such as electronic monitor integration were deferred to future cycles.'
        ] , figs: [
          { src: 'uploads/3-Preliminary Information Architecture (Pre-Alignment Discovery).png', cap: { en: 'Preliminary information architecture, before alignment.', pt: 'Arquitetura da informação preliminar, antes do alinhamento.' } },
          { src: 'uploads/4-Validated V1 Information Architecture (MVP Scope).png', cap: { en: 'Validated V1 information architecture — MVP scope.', pt: 'Arquitetura da informação validada da V1 — escopo do MVP.' } }
        ] },
        { h: 'Design execution', ps: [
          'I established a strategic pivot during refinement of high-priority flows such as audio recording and proximity alerts. The initial architecture followed standard sub-page navigation, adhering to Jakob\'s Law to leverage familiar mental models — but this traditional pattern introduced critical friction during crisis scenarios.',
          'In high-stress environments, maintaining a rapid interaction pace aligned with the Doherty Threshold is essential to prevent cognitive overload and decision paralysis. I restructured these interactions into bottom sheets rather than full-screen transitions, keeping the user within their immediate context and minimizing the perception of waiting during a life-critical event.',
          'By applying Fitts\'s Law, I placed vital triggers within the natural thumb zone to ensure accessibility and speed. These refinements were anchored in empirical evidence from benchmarking and desk research rather than assumptions.'
        ] , figs: [
          { src: 'uploads/5-Initial Concept_ Standard Navigation.png', cap: { en: 'Initial concept: standard sub-page navigation.', pt: 'Conceito inicial: navegação padrão por subpáginas.' } },
          { src: 'uploads/6-Optimized V1_ Interactive Bottom-sheets.png', cap: { en: 'Optimized V1: interactive bottom sheets.', pt: 'V1 otimizada: bottom sheets interativos.' } }
        ] },
        { h: 'Accessibility', ps: [
          'Core WCAG 2.1/2.2 guidelines were integrated into the solution, specifically addressing high-stress scenarios and acute physiological responses.'
        ], bullets: [
          { k: 'Contrast 1.4.3', t: 'A specialized Stealth Design palette maintaining a 4.5:1 ratio for text and functional components — neutralizing visibility for third parties while preserving legibility for the beneficiary.' },
          { k: 'Target size 2.5.8', t: 'Activation cards and the panic trigger engineered with expanded touch areas, mitigating precision failures caused by involuntary tremors or acute motor stress.' },
          { k: 'Status 4.1.3', t: 'The Live Status card structured as a programmatic status message, communicating incident progress without requiring a change of focus.' },
          { k: 'Auth 3.3.9', t: 'Native device authentication — biometrics, FaceID or the existing passcode — eliminating cognitive function tests such as memorizing app-specific credentials.' }
        ] , figPlan: [{ after: 99, rows: [{ figs: [0, 1], w: 400 }, { figs: [2], w: 560 }] }], figs: [
          { src: 'uploads/7_dxXGLZjiy_KinWuBZylIUQ.webp', cap: { en: 'Live Status components in light mode.', pt: 'Componentes de Live Status em light mode.' } },
          { src: 'uploads/8-Live Status Components_ Dark Mode.png', cap: { en: 'Live Status components in dark mode.', pt: 'Componentes de Live Status em dark mode.' } },
          { src: 'uploads/9_hZxIB44dmo-K-p-TdEwzSQ.webp', cap: { en: 'Native device authentication in both modes.', pt: 'Autenticação nativa do dispositivo nos dois modos.' } }
        ] },
        { h: 'The solution', ps: [
          'The final deliverable is a high-fidelity system designed for mission-critical reliability, encompassing three core flows — Login, Home and Alert Trigger — fully optimized for light and dark modes. Dark Mode was architected as a Stealth Design requirement to minimize the device\'s light emission in high-risk, low-light scenarios, reducing the user\'s visual signature.',
          'The Home screen is based on the hub-and-spoke model, centralizing core functionality for high-stress scenarios with absolute clarity regarding incident status. The alert trigger was moved from a 3D aesthetic — which introduced unnecessary cognitive friction — to a 2D flat execution, preserving its oversized scale and position slightly above center for high affordance.',
          'The audio recorder captures a single continuous minute with no pause or edit, safeguarding forensic integrity: a dynamic countdown starts at 1:00, users can terminate manually, and the interface deliberately prevents resuming or appending. Files are archived in an authenticated history, keeping evidence admissible for legal and municipal authorities.'
        ] , figPlan: [
          { after: 1, rows: [{ figs: [0], w: 860 }] },
          { after: 2, proto: 'alert', rows: [{ figs: [2], w: 520 }, { figs: [1], w: 520 }] },
          { after: 3, rows: [{ figs: [4], w: 780 }, { figs: [5, 6], w: 380 }] }
        ], figs: [
          { src: 'uploads/10_FkMfA_2fGJVpYx0NhEClqQ.webp', cap: { en: 'Home in light and dark mode, hub-and-spoke model.', pt: 'Home em light e dark mode, modelo hub-and-spoke.' } },
          { src: 'uploads/11-Alert Trigger Original Component_ 3D Representation.png', cap: { en: 'Original alert trigger: 3D representation.', pt: 'Botão de acionamento original: representação 3D.' } },
          { src: 'uploads/12_F32B3xkkEopRq-o3A2c6nw.webp', cap: { en: 'Alert trigger reworked as a 2D flat component.', pt: 'Acionamento refeito como componente 2D flat.' } },
          { src: 'uploads/13_tsiEa7H0nE_wu-fzm_xlMw.webp', cap: { en: 'Alert Trigger screen in light and dark mode.', pt: 'Tela de acionamento em light e dark mode.' } },
          { src: 'uploads/14-Audio Recorder Flow in Light Mode.png', cap: { en: 'Audio recorder flow in light mode, with authentication.', pt: 'Fluxo do gravador de áudio em light mode, com autenticação.' } },
          { src: 'uploads/15.png', cap: { en: 'Recorder component in light mode.', pt: 'Componente do gravador em light mode.' } },
          { src: 'uploads/16_0Kj9GlUgtzERzlDHj4DK0w.webp', cap: { en: 'Recorder component in dark mode.', pt: 'Componente do gravador em dark mode.' } }
        ] },
        { h: 'Reflections', ps: [
          'The solution\'s efficacy was qualitatively verified through Design Critique sessions with key stakeholders and technical leadership, earning commendation for high perceived reliability and implementation feasibility within the Municipal Guard\'s infrastructure.',
          'Leading this project reinforced the necessity of designing for high-stakes environments, where accessibility and cognitive load reduction transcend best practices — they are non-negotiable system requirements.',
          'Operating within the public sector provided critical insights into institutional design, where product decisions are heavily dictated by regulatory frameworks, operational limitations and multi-layered stakeholder landscapes. Active listening, negotiation and strategic design communication proved vital in synchronizing UX, engineering and business objectives.'
        ]}
      ],
      pt: [
        { h: 'Contexto', ps: [
          'O briefing pedia uma plataforma que permitisse a mulheres com boletim de ocorrência ativo acionar a Guarda Municipal em situações críticas de risco. O projeto integrava um ecossistema organizacional mais amplo da Guarda, desenhado simultaneamente pelo time.',
          'Como Product Designer em um ambiente de alta velocidade, colaborei diretamente com o Tech Lead para entregar essa solução crítica em quatro semanas. Minhas responsabilidades foram da estratégia de produto ponta a ponta até o design interativo final em alta fidelidade.'
        ]},
        { h: 'Problema', ps: [
          'Como parte de uma entrega institucional maior, o projeto tinha restrições relevantes de escopo, técnicas e de negócio. Como líder de design, conduzi a primeira sessão com stakeholders para validar qualitativamente as hipóteses da pesquisa e refinar o roadmap.',
          'No discovery ficou claro que o desafio central ia além do mecanismo de alerta: estava na latência de resposta e na ausência de feedback em tempo real para quem está em pânico. Identifiquei a fragmentação sistêmica entre o aplicativo e o sistema de despacho da Guarda como o principal risco de UX do projeto.'
        ], bullets: [
          { k: 'O quê', t: 'Falta de segurança para mulheres com boletim de ocorrência prévio.' },
          { k: 'Quem', t: 'Mulheres em situação de risco com boletim de ocorrência ativo.' },
          { k: 'Onde', t: 'Área de atuação da Guarda Municipal; produto resolvido via aplicativo mobile.' },
          { k: 'Por quê', t: 'A Guarda Municipal precisa acessar e monitorar usuárias em situação de risco relacionada aos boletins.' },
          { k: 'Quando', t: 'De forma irregular — sempre que uma mulher está em perigo e precisa acionar o despacho.' }
        ] },
        { h: 'Processo', ps: [
          'O escopo inicial definia três fluxos principais: login, home e acionamento de emergência. Para estruturar soluções dentro das restrições do briefing, identifiquei oportunidades de mitigação de atrito por desk research, benchmarking e validação técnica cross-funcional, priorizando usabilidade em cenários de alto estresse, confiabilidade percebida e redução de carga cognitiva.',
          'Antes do design, conduzi sessões de alinhamento com o Tech Lead e com a designer responsável pela plataforma paralela da Guarda — mapeando como acionamentos de pânico e capturas de áudio apareceriam no sistema da Guarda, validando a escalabilidade da arquitetura de componentes e sincronizando nomenclatura e convenções.',
          'Para dar conta das quatro semanas, estabelecemos uma biblioteca de componentes compartilhada, garantindo coesão sistêmica e um handoff mais direto para engenharia, sem perder integridade visual entre os produtos.'
        ]},
        { h: 'Benchmarking', ps: [
          'A segunda etapa mapeou plataformas de segurança existentes, com benchmarking de Mulher Segura SP e Mulher Segura GO, priorizando padrões de acessibilidade em condições adversas, como ambientes de pouca luz e ansiedade aguda. Ambas usam modelo hub-and-spoke orientado a crise, paletas saturadas e iconografia superdimensionada de alto contraste.',
          'A partir desses insights apliquei Jobs To Be Done e How Might We nas três etapas da jornada — Alerta, Emergência e Histórico — para diagnosticar gargalos e gerar soluções direcionadas.'
        ], bullets: [
          { k: 'Alerta', t: 'Quando percebo um comportamento suspeito, quero reportá-lo rapidamente e receber orientação para retomar o controle e garantir minha segurança.' },
          { k: 'Emergência', t: 'Diante de perigo imediato, quero acionar um alerta instantaneamente para garantir resposta rápida das forças de segurança.' },
          { k: 'Histórico', t: 'Depois de um incidente crítico, quero acessar o registro das ações tomadas para facilitar processos legais ou formalizar denúncias.' }
        ] , figStack: true, figs: [
          { src: 'uploads/1-Benchmarking_ Functional review of Mulher Segura SP (left) and GO (right).png', cap: { en: 'Benchmarking: functional review of Mulher Segura SP (left) and GO (right).', pt: 'Benchmarking: revisão funcional dos apps Mulher Segura SP (esquerda) e GO (direita).' } },
          { src: 'uploads/2_GRHZ2OL7UhmjrZHcMq16Lg.webp', cap: { en: 'Store review from a user of an existing safety app.', pt: 'Avaliação de uma usuária de um app de segurança existente, na loja.' } }
        ] },
        { h: 'Alavancas estratégicas', ps: [
          'Após desk research e benchmarking, estruturei seis alavancas estratégicas conectando dores identificadas a soluções de produto, garantindo que cada funcionalidade respondesse diretamente aos desafios de usabilidade e segurança mapeados.'
        ], bullets: [
          { k: 'Resposta assistida', t: 'A funcionalidade Reportar Comportamento Suspeito, com chat direto com a Guarda Municipal e orientação contextual, transforma o app em um hub de informação em tempo real — segurança assistida, e não apenas reativa.' },
          { k: 'Rede de apoio', t: 'Um ecossistema de proteção nas esferas psicológica, social e jurídica, conectando órgãos públicos e ONGs para preencher a lacuna de suporte pós-incidente.' },
          { k: 'Geofencing', t: 'Camada passiva de segurança que automatiza alertas por proximidade a agressores ou zonas de risco predefinidas, reduzindo a dependência de interação manual.' },
          { k: 'Acionamento silencioso', t: 'Ativação por gestos ou palavras-chave, já que a coordenação motora fina fica severamente comprometida sob estresse extremo — sinalização discreta que também resolve lacunas de acessibilidade.' },
          { k: 'Custódia de dados', t: 'Registros pós-incidente desenhados como prova legal inalterável, protegidos por autenticação biométrica nativa e exportáveis para uso judicial ou terapêutico.' },
          { k: 'Stealth design', t: '100% dos aplicativos analisados usavam paletas saturadas em rosa ou roxo, ignorando o perigo da alta visibilidade em contextos de risco. Estabeleci a UI camuflada como diretriz visual central.' }
        ]},
        { h: 'Definição da V1', ps: [
          'No alinhamento, conduzi uma virada de paradigma visual contestando as paletas rosas padrão de mercado com dados de benchmarking, demonstrando que uma interface camuflada mitigaria riscos de exposição física em ambientes críticos. Isso garantiu a adoção do Stealth Design como diferencial competitivo, e o geofencing junto da UI minimalista entraram no MVP após validação com o cliente.',
          'No fluxo de Risco por Proximidade, a gestão de endereços passou a ser offline — os dados de localização precisam ser atualizados presencialmente junto aos órgãos oficiais. Para otimizar a navegação, o Histórico de Áudio foi integrado diretamente ao fluxo de gravação como subnavegação, protegido por autenticação biométrica nativa.',
          'A V1 resultante focou na redução imediata de risco: acionamento de pânico com compartilhamento automático de localização, gravação contínua de um minuto e loops de confirmação via Live Status. Funcionalidades avançadas, como integração com monitoramento eletrônico, ficaram para ciclos futuros.'
        ] , figs: [
          { src: 'uploads/3-Preliminary Information Architecture (Pre-Alignment Discovery).png', cap: { en: 'Preliminary information architecture, before alignment.', pt: 'Arquitetura da informação preliminar, antes do alinhamento.' } },
          { src: 'uploads/4-Validated V1 Information Architecture (MVP Scope).png', cap: { en: 'Validated V1 information architecture — MVP scope.', pt: 'Arquitetura da informação validada da V1 — escopo do MVP.' } }
        ] },
        { h: 'Execução do design', ps: [
          'Estabeleci um pivô estratégico no refinamento de fluxos prioritários, como gravação de áudio e alertas de proximidade. A arquitetura inicial seguia navegação padrão por subpáginas, aderente à Lei de Jakob para aproveitar modelos mentais familiares — mas esse padrão introduzia atrito crítico em cenários de crise.',
          'Em ambientes de alto estresse, manter um ritmo rápido de interação, alinhado ao Doherty Threshold, é essencial para evitar sobrecarga cognitiva e paralisia de decisão. Reestruturei essas interações em bottom sheets no lugar de transições full-screen, mantendo a usuária no contexto imediato e minimizando a percepção de espera em um evento de risco de vida.',
          'Aplicando a Lei de Fitts, posicionei os acionamentos vitais na zona natural do polegar para garantir acessibilidade e velocidade. Esses refinamentos foram ancorados em evidência empírica de benchmarking e desk research, não em suposições.'
        ] , figs: [
          { src: 'uploads/5-Initial Concept_ Standard Navigation.png', cap: { en: 'Initial concept: standard sub-page navigation.', pt: 'Conceito inicial: navegação padrão por subpáginas.' } },
          { src: 'uploads/6-Optimized V1_ Interactive Bottom-sheets.png', cap: { en: 'Optimized V1: interactive bottom sheets.', pt: 'V1 otimizada: bottom sheets interativos.' } }
        ] },
        { h: 'Acessibilidade', ps: [
          'Diretrizes centrais da WCAG 2.1/2.2 foram integradas à solução, endereçando especificamente cenários de alto estresse e respostas fisiológicas agudas.'
        ], bullets: [
          { k: 'Contraste 1.4.3', t: 'Paleta especializada do Stealth Design mantendo razão de 4.5:1 em textos e componentes funcionais — neutraliza a visibilidade para terceiros preservando a legibilidade para a usuária.' },
          { k: 'Área de toque 2.5.8', t: 'Cards de acionamento e botão de pânico com áreas de toque ampliadas, mitigando falhas de precisão causadas por tremores involuntários ou estresse motor agudo.' },
          { k: 'Status 4.1.3', t: 'O card Live Status estruturado como mensagem de status programática, comunicando o andamento do incidente sem exigir mudança de foco.' },
          { k: 'Autenticação 3.3.9', t: 'Autenticação nativa do dispositivo — biometria, FaceID ou senha do aparelho — eliminando testes de função cognitiva, como memorizar credenciais específicas do app.' }
        ] , figPlan: [{ after: 99, rows: [{ figs: [0, 1], w: 400 }, { figs: [2], w: 560 }] }], figs: [
          { src: 'uploads/7_dxXGLZjiy_KinWuBZylIUQ.webp', cap: { en: 'Live Status components in light mode.', pt: 'Componentes de Live Status em light mode.' } },
          { src: 'uploads/8-Live Status Components_ Dark Mode.png', cap: { en: 'Live Status components in dark mode.', pt: 'Componentes de Live Status em dark mode.' } },
          { src: 'uploads/9_hZxIB44dmo-K-p-TdEwzSQ.webp', cap: { en: 'Native device authentication in both modes.', pt: 'Autenticação nativa do dispositivo nos dois modos.' } }
        ] },
        { h: 'A solução', ps: [
          'A entrega final é um sistema de alta fidelidade desenhado para confiabilidade crítica, com três fluxos centrais — Login, Home e Acionamento — otimizados para light e dark mode. O Dark Mode foi arquitetado como requisito de Stealth Design, minimizando a emissão de luz do aparelho em cenários de risco e pouca luz e reduzindo a assinatura visual da usuária.',
          'A Home se baseia no modelo hub-and-spoke, centralizando as funções essenciais para cenários de alto estresse com clareza absoluta sobre o status do incidente. O botão de acionamento saiu de uma estética 3D — que introduzia atrito cognitivo desnecessário — para uma execução 2D flat, preservando escala ampliada e posição levemente acima do centro para alta affordance.',
          'O gravador captura um minuto contínuo, sem pausa ou edição, protegendo a integridade forense: o contador começa em 1:00, a usuária pode encerrar manualmente e a interface impede retomar ou complementar o arquivo. Os registros ficam em um histórico autenticado, mantendo a prova admissível para autoridades legais e municipais.'
        ] , figPlan: [
          { after: 1, rows: [{ figs: [0], w: 860 }] },
          { after: 2, proto: 'alert', rows: [{ figs: [2], w: 520 }, { figs: [1], w: 520 }] },
          { after: 3, rows: [{ figs: [4], w: 780 }, { figs: [5, 6], w: 380 }] }
        ], figs: [
          { src: 'uploads/10_FkMfA_2fGJVpYx0NhEClqQ.webp', cap: { en: 'Home in light and dark mode, hub-and-spoke model.', pt: 'Home em light e dark mode, modelo hub-and-spoke.' } },
          { src: 'uploads/11-Alert Trigger Original Component_ 3D Representation.png', cap: { en: 'Original alert trigger: 3D representation.', pt: 'Botão de acionamento original: representação 3D.' } },
          { src: 'uploads/12_F32B3xkkEopRq-o3A2c6nw.webp', cap: { en: 'Alert trigger reworked as a 2D flat component.', pt: 'Acionamento refeito como componente 2D flat.' } },
          { src: 'uploads/13_tsiEa7H0nE_wu-fzm_xlMw.webp', cap: { en: 'Alert Trigger screen in light and dark mode.', pt: 'Tela de acionamento em light e dark mode.' } },
          { src: 'uploads/14-Audio Recorder Flow in Light Mode.png', cap: { en: 'Audio recorder flow in light mode, with authentication.', pt: 'Fluxo do gravador de áudio em light mode, com autenticação.' } },
          { src: 'uploads/15.png', cap: { en: 'Recorder component in light mode.', pt: 'Componente do gravador em light mode.' } },
          { src: 'uploads/16_0Kj9GlUgtzERzlDHj4DK0w.webp', cap: { en: 'Recorder component in dark mode.', pt: 'Componente do gravador em dark mode.' } }
        ] },
        { h: 'Reflexões', ps: [
          'A eficácia da solução foi verificada qualitativamente em sessões de Design Critique com stakeholders-chave e liderança técnica, com destaque para a alta confiabilidade percebida e a viabilidade de implementação na infraestrutura da Guarda Municipal.',
          'Liderar este projeto reforçou a necessidade de desenhar para ambientes críticos, onde acessibilidade e redução de carga cognitiva deixam de ser boas práticas e passam a ser requisitos inegociáveis de sistema.',
          'Atuar no setor público trouxe aprendizados sobre design institucional, em que decisões de produto são fortemente ditadas por marcos regulatórios, limitações operacionais e camadas múltiplas de stakeholders. Escuta ativa, negociação e comunicação estratégica de design foram vitais para sincronizar UX, engenharia e negócio.'
        ]}
      ]
    }
  },
  {
    id: 'w3', num: '03', year: '2025',
    title: { en: 'Faz Capital Redesign: Scaling Internal Platform Efficiency', pt: 'Redesign Faz Capital: Escalando eficiência de plataforma interna' },
    tags: { en: 'Fintech · Data viz', pt: 'Fintech · Visualização de dados' },
    read: { en: '10 min read', pt: '10 min de leitura' },
    desc: {
      en: 'High-density KPI and OKR dashboards redesigned for expert users across multiple access levels inside a fintech platform.',
      pt: 'Dashboards densos de KPIs e OKRs redesenhados para usuários experts em múltiplos níveis de acesso dentro de uma fintech.'
    },
    kicker: {
      en: 'PRODUCT DESIGN · UX STRATEGY · DATA VISUALIZATION · PRODUCT DESIGNER',
      pt: 'PRODUCT DESIGN · ESTRATÉGIA DE UX · VISUALIZAÇÃO DE DADOS · PRODUCT DESIGNER'
    },
    intro: {
      en: 'Developed in 2025 for a fintech, this project redesigned the analytics platform used daily by financial advisors and their teams for KPI-driven decision-making.',
      pt: 'Desenvolvido em 2025 para uma fintech, este projeto redesenhou a plataforma de analytics usada diariamente por assessores financeiros e seus times para decisões orientadas por KPIs.'
    },
    meta: {
      en: [{k:'Team',v:'2 Product Designers, 1 Product Manager'},{k:'Year',v:'2025'},{k:'Sector',v:'Fintech'},{k:'Scope',v:'Six core flows'}],
      pt: [{k:'Equipe',v:'2 Product Designers e 1 Product Manager'},{k:'Ano',v:'2025'},{k:'Setor',v:'Fintech'},{k:'Escopo',v:'Seis fluxos centrais'}]
    },
    sections: {
      en: [
        { h: 'Context', ps: [
          'The legacy system — an internal desktop application — suffered from information architecture discrepancies and fragmented data visualizations. These issues hindered metric interpretation and significantly increased the cognitive load required for strategic analysis.',
          'As Product Designer in an Agile environment, I mitigated project risks working in direct partnership with the Founder/Product Manager and a fellow Product Designer, spearheading stakeholder workshops and strategic flow definitions to translate product decisions into visual design guidelines.'
        ]},
        { h: 'Problem', ps: [
          'During discovery we mapped the pain points of the existing system with a key stakeholder who was also an active user. This dual role added complexity to decision-making, but allowed rapid alignment between business goals and the actual user experience.',
          'The management system lacked alignment between its information architecture and the users\' mental models, resulting in operational inefficiency. Developed without a formal UX process, the platform had accumulated systemic friction in both navigation and data interpretation.'
        ], bullets: [
          { k: 'What', t: 'The system\'s underlying mental model is misaligned with its end users, resulting in increased cognitive load and inefficient navigation.' },
          { k: 'Who', t: 'Fintech advisors and managers.' },
          { k: 'Where', t: 'Brazil — Rio Grande do Sul, São Paulo and Curitiba.' },
          { k: 'Why', t: 'Inconsistent information architecture and high cognitive load were hindering performance and decision speed.' },
          { k: 'When', t: 'Daily use during strategic analysis scenarios.' }
        ] },
        { h: 'Process', ps: [
          'Before kick-off I led an immersion phase mapping the ecosystem of fintechs and analytics platforms to identify data visualization patterns and conventions in high-density dashboards. The findings revealed a market gap: most solutions are designed for novice users, while only 42% of the sampled platforms — 3 out of 7 — were optimized for expert users, the primary audience of this project.',
          'This phase also proved essential for understanding domain-specific nomenclature, metric conventions and data interpretation patterns, enabling stakeholder discussions within a vocabulary aligned with the product domain.',
          'The scope defined from these discussions involved the redesign of six interdependent core flows, all based on analytical dashboards and structured across different levels of access permissions. As a platform supporting strategic decision-making, each flow carried high business criticality.'
        ], bullets: [
          { k: 'Filters', t: 'Filter organization misaligned with users\' mental models.' },
          { k: 'Charts', t: 'Graph interpretations inconsistent with the analyses required for decision-making.' },
          { k: 'Language', t: 'Inconsistent nomenclature across the platform.' },
          { k: 'Structure', t: 'Bottlenecks in the information architecture.' }
        ]},
        { h: 'Mental model', ps: [
          'In analytical platforms, the way each metric is presented directly impacts the user\'s ability to interpret information and make decisions. During discovery we explored each system flow in depth: how metrics were calculated, which data points were prioritized, and how different permission levels should access and interpret this information.',
          'We adopted a flow-by-flow approach following the navigation structure previously implemented by the client, deepening business rules and their visual implications in each session. In the Performance flow I used paper wireframes to quickly translate a complex mental model into interaction structures, then evolved them into mid-fidelity Figma prototypes for continuous validation.',
          'A clear example was the Monthly Acquisition component: the underlying business rule required representing negative values along the x-axis. Ignoring the negative side of the zero line would compromise data integrity, so the chart was adjusted to support acquisition volatility, ensuring technical accuracy for financial decision-making.'
        ] , figPlan: [
          { after: 2, rows: [{ figs: [0], w: 720 }] },
          { after: 3, rows: [{ figs: [1], w: 780 }] }
        ], figs: [
          { src: 'uploads/1-analyticsdraw.png', cap: { en: 'Paper wireframes for the Performance flow.', pt: 'Wireframes em papel do fluxo de Performance.' } },
          { src: 'uploads/2-monthlyacquisition.png', cap: { en: 'Monthly Acquisition Evolution: negative values along the x-axis.', pt: 'Evolução da Captação Mensal: valores negativos no eixo x.' } }
        ] },
        { h: 'Technical validation', ps: [
          'Screens were evaluated in Design Critique sessions bringing together the stakeholder-user and the Tech Lead responsible for implementation, validating technical feasibility, component consistency and accessibility. Whenever possible we prioritized the existing component library, proposing targeted enhancements when clarity could improve.'
        ], bullets: [
          { k: 'Text', t: 'Textual representations of data below charts for screen readers.' },
          { k: 'Disclosure', t: 'Tooltips and drawers making implicit information explicit.' },
          { k: 'Patterns', t: 'Shapes and patterns in legends to reinforce data differentiation beyond color.' },
          { k: 'Contrast', t: 'Adequate contrast between colors and visual elements.' }
        ] , figAfterBullets: true, figs: [
          { src: 'uploads/3-churn.png', cap: { en: 'Churn drawer with calculation breakdown and textual description.', pt: 'Drawer de Churn com detalhamento de cálculo e descrição textual.' } }
        ] },
        { h: 'Wallet flow', ps: [
          'The interactive table in the Wallet flow serves as the analytical core of the platform, concentrating a large portion of the comparative analyses performed by advisors. Data was organized into tabs to segment complexity, and drag-and-drop plus a Column Manager let advisors customize their working view.',
          'The challenge: the fixed first column — essential for identifying groups — occupied a significant portion of the viewport on lower-resolution devices, compromising visibility of the comparative metrics that are the core of the analysis. The solution was a collapse/expand mechanism for the group identification column.',
          'Trade-off: we prioritized task efficiency over context persistence. The minor interaction cost of an extra click freed space for up to three additional data columns, reducing horizontal scrolling and improving scanability — validated for an expert analytical profile, where simultaneous visibility of as many KPIs as possible delivers greater value.'
        ] , figs: [
          { src: 'uploads/5-tablecomponent.png', cap: { en: 'Metric Comparison table with collapsible identification column.', pt: 'Tabela de Comparação de Métricas com coluna de identificação colapsável.' } }
        ] },
        { h: 'OKR flows', ps: [
          'Managerial OKRs: managing a massive volume of OKR data without causing analysis paralysis. We structured navigation with tabs — a strategic choice preserving continuity with the previous platform\'s mental model — and used side drawers for technical details and formulas. Progressive disclosure kept the primary interface focused on macro-level results while offering depth on demand, avoiding context switching and minimizing unnecessary data fetching.',
          'Executive OKRs: the primary need was cross-team comparison, so I proposed a competitive ranking inspired by leaderboard structures, centered on the delta — the absolute gap to the next performance tier. A technical table below the ranking provides nominal and percentage metrics, and clicking a team opens a side drawer with all specific OKRs and real-time status.',
          'Trade-off: the focus shifted toward actionable insight. Rather than merely reporting the status quo, the interface communicates the exact effort required to improve performance, enabling leadership to allocate resources toward teams closest to shifting tiers.'
        ] , figPlan: [
          { after: 1, rows: [{ figs: [0], w: 900 }] },
          { after: 2, rows: [{ figs: [1], w: 900 }] }
        ], figs: [
          { src: 'uploads/6-Managerial OKRs flow - Comercial Intensity side drawer.png', cap: { en: 'Managerial OKRs: Comercial Intensity side drawer.', pt: 'OKRs gerenciais: side drawer de Intensidade Comercial.' } },
          { src: 'uploads/10-Executive OKRs flow - Team Manhattan side drawer.png', cap: { en: 'Executive OKRs: Team Manhattan side drawer.', pt: 'OKRs executivos: side drawer do time Manhattan.' } }
        ] },
        { h: 'The solution', ps: [
          'The platform was redesigned around clear data hierarchy, task-oriented organization and consistency in nomenclature and components across Performance, Wallet, Intensities, Managerial OKRs and Executive OKRs.'
        ], bullets: [
          { k: 'Scanability', t: 'Dashboards readable at a glance, with density serving analysis rather than decoration.' },
          { k: 'Scalability', t: 'An architecture that holds as the company grows.' },
          { k: 'Decisions', t: 'Data analysis oriented toward decision-making, not reporting.' },
          { k: 'Consistency', t: 'Systemic coherence across flows and visualizations.' }
        ] , figPlan: [{ after: 99, rows: [{ figs: [0], w: 900 }, { figs: [1], w: 900 }] }], figs: [
          { src: 'uploads/7-OKR Cards Component - Market and Clients tab.png', cap: { en: 'OKR cards component, Market and Clients tab.', pt: 'Componente de cards de OKRs, aba Mercado e Clientes.' } },
          { src: 'uploads/9-Teams OKRs Comparison component.png', cap: { en: 'Teams OKRs Comparison component.', pt: 'Componente de Comparação de OKRs entre times.' } }
        ] },
        { h: 'Reflections', ps: [
          'This project consolidated my practice as a designer working within data-driven and strategy-oriented contexts, strengthening corporate diplomacy, leadership and strategic communication. I acted as a bridge between business, product and engineering — balancing operational needs, technical feasibility and experience quality.',
          'The stakeholder-user consistently validated the reduction in cognitive load throughout the iterative process, highlighting improved clarity in data interpretation and increased efficiency navigating the platform.'
        ]}
      ],
      pt: [
        { h: 'Contexto', ps: [
          'O sistema legado — uma aplicação desktop interna — tinha discrepâncias de arquitetura da informação e visualizações de dados fragmentadas. Isso dificultava a interpretação das métricas e aumentava significativamente a carga cognitiva exigida na análise estratégica.',
          'Como Product Designer em ambiente Agile, mitiguei riscos do projeto em parceria direta com o Founder/Product Manager e outra Product Designer, conduzindo workshops com stakeholders e a definição estratégica dos fluxos para traduzir decisões de produto em diretrizes de design visual.'
        ]},
        { h: 'Problema', ps: [
          'No discovery, mapeamos as dores do sistema existente com um stakeholder que também era usuário ativo. Esse papel duplo adicionou complexidade à tomada de decisão, mas permitiu alinhamento rápido entre objetivos de negócio e a experiência real de uso.',
          'O sistema de gestão não tinha alinhamento entre sua arquitetura da informação e os modelos mentais das pessoas usuárias, resultando em ineficiência operacional. Desenvolvida sem processo formal de UX, a plataforma acumulava atrito sistêmico tanto na navegação quanto na interpretação dos dados.'
        ], bullets: [
          { k: 'O quê', t: 'O modelo mental do sistema está desalinhado das pessoas usuárias, gerando aumento de carga cognitiva e navegação ineficiente.' },
          { k: 'Quem', t: 'Assessores e gestores de uma fintech.' },
          { k: 'Onde', t: 'Brasil — Rio Grande do Sul, São Paulo e Curitiba.' },
          { k: 'Por quê', t: 'Arquitetura da informação inconsistente e alta carga cognitiva prejudicavam a performance e a velocidade de decisão.' },
          { k: 'Quando', t: 'Uso diário em cenários de análise estratégica.' }
        ] },
        { h: 'Processo', ps: [
          'Antes do kick-off conduzi uma imersão mapeando o ecossistema de fintechs e plataformas de analytics para identificar padrões de visualização e convenções em dashboards de alta densidade. Os achados revelaram uma lacuna de mercado: a maioria das soluções é desenhada para pessoas iniciantes, e apenas 42% das plataformas analisadas — 3 de 7 — eram otimizadas para usuários experts, o público principal deste projeto.',
          'Essa etapa também foi essencial para entender nomenclatura de domínio, convenções de métricas e padrões de interpretação de dados, permitindo conversas com stakeholders em um vocabulário alinhado ao produto.',
          'O escopo definido envolveu o redesign de seis fluxos centrais interdependentes, todos baseados em dashboards analíticos e estruturados em diferentes níveis de permissão. Como plataforma de apoio à decisão estratégica, cada fluxo tinha alta criticidade de negócio.'
        ], bullets: [
          { k: 'Filtros', t: 'Organização de filtros desalinhada dos modelos mentais das pessoas usuárias.' },
          { k: 'Gráficos', t: 'Interpretações inconsistentes com as análises necessárias para decidir.' },
          { k: 'Linguagem', t: 'Nomenclatura inconsistente ao longo da plataforma.' },
          { k: 'Estrutura', t: 'Gargalos na arquitetura da informação.' }
        ]},
        { h: 'Modelo mental', ps: [
          'Em plataformas analíticas, a forma como cada métrica é apresentada impacta diretamente a capacidade de interpretar informação e decidir. No discovery exploramos cada fluxo em profundidade: como as métricas eram calculadas, quais dados eram priorizados na análise e como diferentes níveis de permissão deveriam acessar e ler essas informações.',
          'Adotamos uma abordagem fluxo a fluxo, seguindo a estrutura de navegação já implementada pelo cliente e aprofundando regras de negócio e suas implicações visuais em cada sessão. No fluxo de Performance usei wireframes em papel para traduzir rapidamente um modelo mental complexo em estruturas de interação, evoluindo depois para protótipos de média fidelidade no Figma.',
          'Um exemplo claro foi o componente de Captação Mensal: a regra de negócio exigia representar valores negativos no eixo x. Ignorar o lado negativo da linha zero comprometeria a integridade dos dados, então o gráfico foi ajustado para suportar a volatilidade da captação, garantindo acurácia técnica para decisões financeiras.'
        ] , figPlan: [
          { after: 2, rows: [{ figs: [0], w: 720 }] },
          { after: 3, rows: [{ figs: [1], w: 780 }] }
        ], figs: [
          { src: 'uploads/1-analyticsdraw.png', cap: { en: 'Paper wireframes for the Performance flow.', pt: 'Wireframes em papel do fluxo de Performance.' } },
          { src: 'uploads/2-monthlyacquisition.png', cap: { en: 'Monthly Acquisition Evolution: negative values along the x-axis.', pt: 'Evolução da Captação Mensal: valores negativos no eixo x.' } }
        ] },
        { h: 'Validação técnica', ps: [
          'As telas foram avaliadas em sessões de Design Critique reunindo o stakeholder-usuário e o Tech Lead responsável pela implementação, validando viabilidade técnica, consistência de componentes e acessibilidade. Sempre que possível priorizamos a biblioteca de componentes existente, propondo melhorias pontuais quando havia ganho de clareza.'
        ], bullets: [
          { k: 'Texto', t: 'Representações textuais dos dados abaixo dos gráficos para leitores de tela.' },
          { k: 'Disclosure', t: 'Tooltips e drawers tornando explícita a informação implícita.' },
          { k: 'Padrões', t: 'Formas e texturas nas legendas para reforçar a diferenciação além da cor.' },
          { k: 'Contraste', t: 'Contraste adequado entre cores e elementos de interface.' }
        ] , figPlan: [{ after: 99, rows: [{ figs: [0], w: 360 }] }], figs: [
          { src: 'uploads/3-churn.png', cap: { en: 'Churn drawer with calculation breakdown and textual description.', pt: 'Drawer de Churn com detalhamento de cálculo e descrição textual.' } }
        ] },
        { h: 'Fluxo Wallet', ps: [
          'A tabela interativa do fluxo Wallet é o núcleo analítico da plataforma e concentra grande parte das análises comparativas feitas pelos assessores. Os dados foram organizados em abas para segmentar complexidade, e drag-and-drop com um gerenciador de colunas permitiu customizar a visão de trabalho.',
          'O desafio: a primeira coluna fixa — essencial para identificar grupos — ocupava boa parte da viewport em telas de menor resolução, comprometendo a visibilidade das métricas comparativas, que são o centro da análise. A solução foi um mecanismo de colapsar/expandir dessa coluna.',
          'Trade-off: priorizamos eficiência de tarefa sobre persistência de contexto. O custo de um clique extra liberou espaço para até três colunas adicionais, reduzindo o scroll horizontal e melhorando a escaneabilidade — validado para um perfil analítico experiente, em que ver o máximo de KPIs simultaneamente entrega mais valor.'
        ] , figs: [
          { src: 'uploads/5-tablecomponent.png', cap: { en: 'Metric Comparison table with collapsible identification column.', pt: 'Tabela de Comparação de Métricas com coluna de identificação colapsável.' } }
        ] },
        { h: 'Fluxos de OKRs', ps: [
          'OKRs gerenciais: administrar um volume massivo de dados sem causar paralisia de análise. Estruturamos a navegação com abas — escolha estratégica para preservar a continuidade do modelo mental da plataforma anterior — e usamos side drawers para detalhes técnicos e fórmulas. O progressive disclosure manteve a interface principal focada em resultados macro, oferecendo profundidade sob demanda, evitando troca de contexto e reduzindo fetches desnecessários.',
          'OKRs executivos: a necessidade principal era comparação entre times, então propus um ranking competitivo inspirado em leaderboards, centrado no delta — a distância absoluta até a próxima faixa de performance. Uma tabela técnica abaixo do ranking traz métricas nominais e percentuais, e clicar em um time abre um drawer com todos os OKRs e status em tempo real.',
          'Trade-off: o foco passou a ser o insight acionável. Em vez de apenas reportar o status quo, a interface comunica exatamente o esforço necessário para melhorar a performance, permitindo à liderança alocar recursos nos times mais próximos de mudar de faixa.'
        ] , figPlan: [
          { after: 1, rows: [{ figs: [0], w: 900 }] },
          { after: 2, rows: [{ figs: [1], w: 900 }] }
        ], figs: [
          { src: 'uploads/6-Managerial OKRs flow - Comercial Intensity side drawer.png', cap: { en: 'Managerial OKRs: Comercial Intensity side drawer.', pt: 'OKRs gerenciais: side drawer de Intensidade Comercial.' } },
          { src: 'uploads/10-Executive OKRs flow - Team Manhattan side drawer.png', cap: { en: 'Executive OKRs: Team Manhattan side drawer.', pt: 'OKRs executivos: side drawer do time Manhattan.' } }
        ] },
        { h: 'A solução', ps: [
          'A plataforma foi redesenhada em torno de hierarquia clara de dados, organização orientada a tarefas e consistência de nomenclatura e componentes nos fluxos de Performance, Wallet, Intensidades, OKRs gerenciais e OKRs executivos.'
        ], bullets: [
          { k: 'Escaneabilidade', t: 'Dashboards legíveis à primeira vista, com densidade a serviço da análise e não da decoração.' },
          { k: 'Escalabilidade', t: 'Uma arquitetura que se sustenta conforme a empresa cresce.' },
          { k: 'Decisão', t: 'Análise de dados orientada à tomada de decisão, não ao relatório.' },
          { k: 'Consistência', t: 'Coerência sistêmica entre fluxos e visualizações.' }
        ] , figPlan: [{ after: 99, rows: [{ figs: [0], w: 900 }, { figs: [1], w: 900 }] }], figs: [
          { src: 'uploads/7-OKR Cards Component - Market and Clients tab.png', cap: { en: 'OKR cards component, Market and Clients tab.', pt: 'Componente de cards de OKRs, aba Mercado e Clientes.' } },
          { src: 'uploads/9-Teams OKRs Comparison component.png', cap: { en: 'Teams OKRs Comparison component.', pt: 'Componente de Comparação de OKRs entre times.' } }
        ] },
        { h: 'Reflexões', ps: [
          'Este projeto consolidou minha prática como designer em contextos data-driven e orientados a estratégia, fortalecendo diplomacia corporativa, liderança e comunicação estratégica. Atuei como ponte entre negócio, produto e engenharia, equilibrando necessidades operacionais, viabilidade técnica e qualidade de experiência.',
          'O stakeholder-usuário validou de forma consistente a redução de carga cognitiva ao longo do processo iterativo, destacando mais clareza na interpretação dos dados e mais eficiência na navegação.'
        ]}
      ]
    }
  }
];
