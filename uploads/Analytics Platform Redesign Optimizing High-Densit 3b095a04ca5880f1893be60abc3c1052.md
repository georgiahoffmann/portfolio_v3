# Analytics Platform Redesign: Optimizing High-Density Data for Multi-Level Access

## **Product Design | UX Strategy | Data Visualization | Visual Design**

10 min read

### **Context**

**Developed in 2025** for a **fintech**, this project aimed to **redesign** the analytics platform **used daily** by financial advisors and their teams for **KPI-driven decision-making.**

The legacy system — an internal desktop application — suffered from **information architecture discrepancies** and **fragmented data visualizations**. These issues hindered metric interpretation and significantly increased the cognitive load required for strategic analysis.

As the **Lead Product Designer** in an Agile environment, I mitigated project risks by working in direct partnership with the Founder/Product Manager and a fellow Product Designer.

I spearheaded stakeholder workshops and strategic flow definitions to translate product decisions into visual design guidelines.

### **The Problem**

During the initial discovery phase, we mapped the pain points of the existing system with a key **stakeholder who was also an active user**. This dual role added complexity to the decision-making process, but allowed for a rapid alignment between business goals and the actual user experience.

![5Ws: WHAT — The system’s underlying mental model is misaligned with its end users, resulting in increased cognitive load and inefficient navigation; WHO — Fintech advisors and managers; WHERE — Geographic Coverage: Brazil (Rio Grande do Sul, São Paulo, Curitiba); WHY — Inconsistent information architecture and high cognitive load were hindering performance and decision speed; WHEN — Daily use during strategic analysis scenarios.](https://miro.medium.com/v2/resize:fit:1400/1*S-0ZCuqlVDwwLzUSVYyIGQ.jpeg)

5Ws: WHAT — The system’s underlying mental model is misaligned with its end users, resulting in increased cognitive load and inefficient navigation; WHO — Fintech advisors and managers; WHERE — Geographic Coverage: Brazil (Rio Grande do Sul, São Paulo, Curitiba); WHY — Inconsistent information architecture and high cognitive load were hindering performance and decision speed; WHEN — Daily use during strategic analysis scenarios.

**The problem was clear:** the management system lacked alignment between its information architecture and the users’ mental models, resulting in **operational inefficiency.**

Developed **without a formal UX process**, the platform had accumulated **systemic friction** in both navigation and data interpretation.

### **The Process**

Stakeholder interviews were vital in converting operational friction into design requirements. We identified that inconsistent terminology and fragmented access to KPIs were the primary detractors of the experience.

Before the kick-off, I led an **immersion phase** aimed at mapping the ecosystem of fintechs and analytics platforms. The objective was to identify **data visualization patterns** and **conventions in high-density dashboards**.

The findings revealed a **market gap**: most solutions are **designed for novice users**, while **only 42% of the sampled platforms (3 out of 7) were optimized for expert users** — the primary target audience of this project.

Although the benchmarking process contributed to expanding the repertoire of existing solutions, design decisions were primarily guided by the platform’s real usage context and the client’s operational needs.

This initial phase also proved essential for understanding **domain-specific nomenclature**, metric conventions, and data interpretation patterns, enabling stakeholder discussions to take place within a **vocabulary aligned with the product domain**.

Stakeholder interview sessions were critical in translating pain points into design requirements. Conducted through active listening and qualitative validation, **the main issues reported included:**

- Filter organization misaligned with users’ mental models;
- Graph interpretations inconsistent with the analyses required for decision-making;
- Inconsistent nomenclature;
- Bottlenecks in the information architecture.

The scope defined from these discussions involved the **redesign of six interdependent core flows**, all based on analytical dashboards and structured across different levels of access permissions.

As a platform designed to support strategic decision-making, each flow carried high business criticality, requiring a continuous balance between user experience, technical feasibility, and operational impact.

To guide the process in a structured manner, three methodological pillars were established with the team:

1. **Deep understanding of the user’s mental model:** ensuring the interface communicates in the user’s domain language;
2. **Technical validation with engineering:** continuous alignment to ensure performance and feasibility;
3. **Risk-oriented iteration:** prioritization of business-critical flows.

### **1. Deep Understanding of the User’s Mental Model**

In analytical platforms, the way each metric is presented directly impacts the user’s ability to interpret information and make decisions. For this reason, understanding the stakeholder-user’s mental model was a central step in the project.

During the initial discovery sessions, we conducted an **in-depth exploration of each system flow:** how metrics were calculated, which data points were prioritized for analysis, and how different permission levels should access and interpret this information.

The goal of these conversations was not only to define what should be displayed, but primarily to understand why the previous solution failed to meet the team’s operational needs.

The absence of a prior design phase, combined with inconsistencies in the information architecture and data visualization structure, resulted in significant user friction. Interpreting key metrics required an elevated cognitive effort, particularly in the context of strategic analysis.

Through stakeholder discussions, it became clear that these issues were most evident in charts, filters, nomenclature, and bottlenecks within the information architecture.

Based on these insights, we adopted a **flow-by-flow approach**, following the navigation structure previously implemented by the client. In each session focused on a specific dashboard, we deepened our understanding of business rules and their visual implications.

**Performance Flow — Wireframing and Iteration**

During this phase, I used paper wireframes to quickly translate a complex mental model into potential interaction structures and data organization patterns. This approach enabled rapid iteration before transitioning to a digital environment.

Press enter or click to view image in full sizePerformance screen’s paper wirefame

![Performance screen’s paper wirefame](https://miro.medium.com/v2/resize:fit:1400/1*eYpkjFrX4FQ_vk_R7QG8Ww.png)

Performance screen’s paper wirefame

These wireframes evolved into mid-fidelity prototypes in Figma, which were used for continuous validation with the client. Throughout the iterations, new business rules emerged, informing subsequent stages of the process.

A clear example of this evolution was the **Monthly Acquisition** component. We identified that the underlying business rule required the representation of negative values along the x-axis.

Press enter or click to view image in full sizeMonthly Acquisition component — Gross Acquisition visualization

![Monthly Acquisition component — Gross Acquisition visualization](https://miro.medium.com/v2/resize:fit:1400/1*OqUpyGc0U_c4SpuDsiZBwg.png)

Monthly Acquisition component — Gross Acquisition visualization

Ignoring the “negative side” of the zero line would compromise **data integrity**; therefore, the chart was adjusted to support acquisition volatility, ensuring technical accuracy for financial decision-making.

### **2. Technical Validation with Engineering**

The produced screens were evaluated in **Design Critique sessions**, bringing together the **stakeholder-user** and the **Tech Lead** responsible for technical implementation.

These discussions aimed to validate technical feasibility, component consistency, and accessibility considerations.

Given the platform’s strong reliance on data visualization, a significant portion of decisions involved defining charts, component variations, and microinteractions capable of making **metric interpretation clearer and more reliable.**

Whenever possible, **we prioritized the existing component library**, ensuring consistency with the rest of the system. At the same time, targeted enhancements were proposed when opportunities to improve visual clarity or systemic consistency were identified.

Decisions related to data visualization also incorporated principles of **accessibility and communicability**, including:

- Textual representations of data below charts for screen readers;
- Use of tooltips and drawers to make implicit information explicit;
- Application of shapes and patterns in legends to reinforce data differentiation;
- Adequate contrast between colors and visual elements.

Each visual decision was supported by **technical rationale**, facilitating alignment with engineering and reducing ambiguity during development.

Press enter or click to view image in full sizeChurn’s side drawer

![Churn’s side drawer](https://miro.medium.com/v2/resize:fit:1400/1*dE5NP0oN7Tjdn6LyC3KILA.png)

Churn’s side drawer

This component demonstrates the application of shapes and patterns within the legend to **reinforce data differentiation.** By reducing reliance on color alone, the interpretability across diverse viewing conditions is improved by adequate contrast between tones and interface elements to ensure accessibility.

### **3. Risk-Oriented Incremental Iteration**

Considering the project scope and timeline, the design process was conducted with a focus on continuous **risk reduction** — both in terms of usability and implementation.

During Design Critique sessions, my role as project lead was to gather as many qualitative insights as possible from the stakeholder-user and assess whether the proposed solutions effectively addressed the pain points identified at the beginning of the project.

This approach enabled progressive validation of flows, components, and iterations, ensuring that the solution evolved based on evidence and real **user feedback rather than assumptions.**

Additionally, interactive prototyping in Figma was used as a tool to reduce ambiguity and **anticipate validations prior to development.** The stakeholder-user was introduced to the tool both during meetings and through members of their own team.

The system prototype underwent continuous evaluation across design, engineering, and business before implementation.

### **Solution**

As a result of the iterative process, the platform was redesigned with a focus on **clear data hierarchy, task-oriented organization, and consistency in nomenclature and components.**

Press enter or click to view image in full sizeProject’s Macro View

![Project’s Macro View](https://miro.medium.com/v2/resize:fit:1400/1*IMn9mmV0I_krpktV5ZWiRg.png)

Project’s Macro View

The new information architecture prioritized the primary **pain relievers** identified during the discovery phase, particularly:

- Dashboard scanability;
- Scalability as the company grows;
- Data analysis oriented toward decision-making;
- Systemic consistency across flows and visualizations.

Among the redesigned flows (*Performance, Wallet, Intensities, Managerial OKRs and Executive OKRs*), some components required more elaborate solutions, especially due to the complexity of the business model and the need to support multiple levels of access.

### **Wallet Flow: High Density and Customization**

**The interactive table on the Wallet Flow serves as the analytical core of the platform.** This section is highly critical for users’ daily operations and concentrates a large portion of the comparative analyses performed by advisors.

Press enter or click to view image in full sizeMetric Comparison Table Component

![Metric Comparison Table Component](https://miro.medium.com/v2/resize:fit:1400/1*WV8aLtaS_2CI6q-x9FpGKg.png)

Metric Comparison Table Component

- **Hierarchy via Tabs:** Data was organized into tabs to segment complexity, allowing users to explore information in depth through horizontal and vertical scrolling.
- **Operational Flexibility:** Drag-and-drop functionality and a Column Manager (gear icon) were introduced, enabling advisors to customize their working view.

**The Challenge:**

The fixed first column — essential for identifying groups — occupied a significant portion of the viewport on lower-resolution devices, compromising the visibility of comparative metrics (the core of the analysis).

**The Solution:**

We implemented a collapse/expand mechanism for the group identification column.

**Trade-off Analysis:**

We prioritized task efficiency over context persistence. While this introduced a minor interaction cost (an extra click to reconfirm the group), it allowed space for up to three additional data columns, reducing excessive horizontal scrolling and improving scanability.

The solution was designed with experienced users in mind. **We validated that, for the analytical profile of this project, simultaneous visibility of as many KPIs as possible delivers greater value.**

Continuous navigational assistance for new users was deprioritized in favor of efficiency and data density.

### **OKRs’ Flow**

### **1. Managerial OKRs**

Press enter or click to view image in full sizeManagerial OKRs flow — Comercial Intensity side drawer

![Managerial OKRs flow — Comercial Intensity side drawer](https://miro.medium.com/v2/resize:fit:1400/1*uPLdRZxzWdoUYeV6S9rm7A.png)

Managerial OKRs flow — Comercial Intensity side drawer

**The Challenge:**

Managing a massive volume of OKR data without causing analysis paralysis or cognitive overload.

**The Solution:**

We structured navigation using tabs and leveraged side drawers to display technical details and formulas.

**Trade-off Analysis:**

The decision to use **tabs was a strategic product choice** aimed at preserving **continuity in the users’ mental model**. Since users were already operating within a previous platform based on this structure, we maintained familiar navigation to reduce the learning curve.

Press enter or click to view image in full sizeOKR Cards Component — Market and Clients tab

![OKR Cards Component — Market and Clients tab](https://miro.medium.com/v2/resize:fit:1400/1*Q0MHBvPaLuGjcZHTC4qt5Q.png)

OKR Cards Component — Market and Clients tab

We applied the principle of **progressive disclosure** by allocating calculation details within a lateral drawer. This kept the primary interface focused on macro-level results, while still providing technical depth on demand.

This approach was chosen over introducing a new page to avoid context switching. It allows managers to remain focused on the main dashboard while accessing granular details, reducing navigation time and **minimizing unnecessary data loading (fetch)**.

### **2. Executive OKRs**

Press enter or click to view image in full sizeExecutive OKRs flow

![Executive OKRs flow](https://miro.medium.com/v2/resize:fit:1400/1*cVL_SaD2WD3nO6EvylS90A.png)

Executive OKRs flow

At the executive level, the primary need was **cross-team comparison.** During the product requirement exploration sessions for this flow, I proposed a **competitive ranking approach** inspired by leaderboard structures.

To balance high-level overview with analytical depth, I utilized a **progressive disclosure strategy**. This framework was selected to mitigate information overload, ensuring the executive interface remained focused on **strategic benchmarking without sacrificing data granularity.**

A technical table positioned below the ranking provides granular nominal and percentage-based metrics. This ensures accessibility and supports data-driven decision-making without cluttering the primary view.

Interacting with specific team entries triggers a **side drawer for deep-dive analysis**. This panel displays a **comprehensive breakdown of team-specific OKRs** **and real-time performance status**. This interaction model eliminates context-switching while providing total visibility into underlying data.

Press enter or click to view image in full sizeTeams OKRs Comparison component

![Teams OKRs Comparison component](https://miro.medium.com/v2/resize:fit:1400/1*hCSpD5ASWczxj3ob8dWMRw.png)

Teams OKRs Comparison component

**The Component:**

A **leaderboard-inspired** ranking system for high-level cross-team performance, **complemented by a granular technical table** providing nominal and percentage-based values by team and metric.

**The Challenge:**

Performance rankings can become visually noisy and demotivating if the specific differentials between metrics are not clearly communicated.

The primary hurdle was providing a high-level strategic overview while ensuring the interface remained an accessible tool for **deep-dive decision-making without inducing cognitive overload.**

Press enter or click to view image in full sizeExecutive OKRs flow — Team Manhattan side drawer

![Executive OKRs flow — Team Manhattan side drawer](https://miro.medium.com/v2/resize:fit:1400/1*RxIN_4aBEhwUGTnBlXomOQ.png)

Executive OKRs flow — Team Manhattan side drawer

**The Solution:**

We implemented a **ranking structure centered on the “delta”** — the absolute gap to the next performance tier. To balance depth, a secondary metrics table was positioned below the ranking.

Utilizing a **progressive disclosure strategy**, clicking a team name triggers a side drawer that reveals **all specific OKRs and their status**. This allows for comprehensive visibility into underlying data without cluttering the primary executive dashboard.

**Trade-off Analysis:**

The focus shifted toward actionable insights; rather than merely reporting the “status quo,” the interface communicates the **exact effort required to improve performance.** This enables leadership to allocate resources more precisely, targeting teams closest to shifting performance tiers.

### **Insights and Final Considerations**

This project represented a significant milestone in consolidating my practice as a designer working within **data-driven** and strategy-oriented contexts. It strengthened my skills in **corporate diplomacy, leadership, and strategic communication.**

Throughout the process, I acted as a bridge between business, product, and engineering — balancing client operational needs, technical feasibility, and user experience quality.

The **stakeholder-user** consistently **validated the reduction in cognitive load** throughout the iterative process, highlighting improved clarity in data interpretation and **increased efficiency in navigating the platform**.

Designing a system for **critical data visualization** (KPIs and OKRs) was fundamental in **deepening my ability to interpret**, **structure**, and **communicate complex information** **through clear and efficient interfaces**, as well as in **documenting and advocating for the UX principles** that support these practices.