/**
 * Texto da versão ATS do currículo (para candidaturas). Nome, contatos, empresas, cargos, períodos, formação e
 * projetos vêm de resume-data.ts e translations.ts: aqui fica só o que muda de posicionamento e os pontos de
 * cada experiência, mais curtos para caber em 2 páginas. Gerar: node scripts/gerar-curriculo.mjs --ats
 */

export const ATS = {
    titulo: "Especialista em IA aplicada e automação | Integrações, produtos digitais e eficiência operacional",
    resumo: [
        "Profissional de tecnologia com experiência em desenvolvimento full-stack, automação e integração de sistemas. Construo soluções que conectam canais de venda, CRM, ERP e meios de pagamento, além de aplicações com IA generativa. Atuo do entendimento do processo ao deploy, combinando React, Next.js, TypeScript, n8n, APIs, webhooks e Docker.",
        "Transformo planilhas e fluxos manuais em sistemas integrados e orientados por dados, na interseção entre negócio, produto, experiência do usuário e tecnologia. Busco posições de especialista em IA aplicada, automação, integração de sistemas ou desenvolvimento full-stack orientado a produto.",
    ],
    competencias: [
        ["IA aplicada", "Claude Code, OpenAI Codex e GPT, Google Gemini, engenharia de prompt, geração de análises e planos de ação, agentes para desenvolvimento."],
        ["Automação e integrações", "n8n, APIs REST, webhooks, OAuth2, HubSpot, Bling, WhatsApp, Pagar.me, Guru, Instagram API, LinkedIn API."],
        ["Desenvolvimento", "React, Next.js, TypeScript, JavaScript, Node.js, PHP, HTML5, CSS3, MySQL, PostgreSQL, SQLite."],
        ["Produto e operação", "UX/UI, design systems, prototipação, testes de usabilidade, acessibilidade, Docker, Linux, CI/CD, GitHub, deploy e manutenção em produção."],
    ] as [string, string][],
    /** Pontos por empresa. A chave é o campo company da experiência no site. */
    experiencias: {
        "Sales Prime": {
            cargo: "Promoções: Web Designer Sênior; Especialista em Tecnologia e IA",
            pontos: [
                "Liderança técnica no desenvolvimento de produtos digitais web, conectando design, tecnologia e negócio em ciclos ágeis.",
                "Atuação do protótipo ao deploy, com React, TypeScript, Next.js, Tailwind CSS, WordPress, HubSpot e integrações com sistemas de pagamento.",
                "Liderança do redesign do dashboard principal e implementação de design system unificado para os produtos.",
                "Formulários e integrações que levaram cerca de 49 mil contatos ao HubSpot entre ago/2024 e dez/2026, 94% de tudo o que entrou no CRM, sem digitação manual.",
                "Aplicativo de membros em produção desde jan/2026, com 296 sócios ativos, e painel de SLA que mede o tempo de primeira resposta do CS em 5,6 mil conversas de WhatsApp.",
                "Criação de soluções de IA e automação para pré-vendas, vendas e customer success, incluindo diagnóstico, SLA de atendimento e onboarding.",
            ],
        },
        Rugemtugem: {
            cargo: "Consultoria e desenvolvimento de soluções digitais",
            local: "São Paulo, SP (atuação iniciada no Rio de Janeiro)",
            texto: "Desenvolvimento de sites, sistemas e integrações para empresas de varejo, moda, serviços e educação, além dos projetos internos Calcula Trabalhador e Calcula Imóveis. Atuação do diagnóstico do processo ao desenvolvimento, implantação e manutenção em produção.",
            pontos: [
                "Construção de soluções sob medida, do desenho da tela ao servidor, com escopo combinado e demonstrações semanais.",
                "Implementação de integrações entre WhatsApp, sistemas de gestão, CRM e meios de pagamento usando n8n, webhooks e OAuth2.",
                "Desenvolvimento de aplicações com IA generativa para gerar diagnósticos, análises e planos de ação personalizados.",
                "Gestão de infraestrutura com Linux, Docker, Dokploy, GitHub, DNS, e-mail e deploy contínuo.",
            ],
        },
        "Tecsa® Group": {
            pontos: [
                "Liderança de projetos digitais do conceito à entrega, traduzindo requisitos de negócio em soluções técnicas.",
                "Criação de interfaces, design systems, protótipos e testes de usabilidade.",
            ],
        },
        "METAVERSO-LIVEPLANET": {
            pontos: [
                "Evolução da experiência do usuário em sistemas digitais complexos, com interfaces responsivas e otimização de desempenho.",
                "Integração entre design e código funcional, garantindo compatibilidade entre navegadores.",
            ],
        },
        Roupateca: {
            pontos: ["Desenvolvimento de plataforma de e-commerce e simplificação de fluxos complexos para o usuário final."],
        },
    } as Record<string, { cargo?: string; local?: string; texto?: string; pontos: string[] }>,
    /** Ordem das empresas no currículo ATS (a mais recente e mais relevante primeiro). */
    ordem: ["Sales Prime", "Rugemtugem", "Tecsa® Group", "METAVERSO-LIVEPLANET", "Roupateca"],
    /** Projetos do site que entram, pelo começo do nome. */
    projetos: ["Prosperus Club", "S&S Comércio", "rugemtugem.dev", "Calcula Trabalhador", "Parô"],
    /** Tipo de cada curso, pelo nome no site. */
    tipoDoCurso: {
        "Análise e Desenvolvimento de Sistemas": "graduação tecnológica",
        "Design Centrado no Usuário": "curso de extensão",
        "JavaScript Profissional": "curso livre",
        "UX/UI: Fundamentos de Interface": "curso técnico integrado",
    } as Record<string, string>,
};

/**
 * Segunda narrativa, para o teste de 14 dias do plano de recolocação: soluções, CRM, automação e RevOps.
 * Mesmos fatos da versão de IA; muda o título, o resumo, a ordem das competências, dos pontos e dos projetos.
 * Gerar: node scripts/gerar-curriculo.mjs --ats solucoes
 */
export const ATS_SOLUCOES: typeof ATS = {
    ...ATS,
    titulo: "Especialista em Soluções, CRM e Automação | Integrações entre sistemas, RevOps e implantação",
    resumo: [
        "Profissional de tecnologia com experiência em automação de processos e integração entre sistemas. Conecto canais de venda, CRM (HubSpot), ERP (Bling), WhatsApp e meios de pagamento para que o dado entre uma vez e chegue a todas as áreas. Atuo do levantamento do processo à implantação e à manutenção, com n8n, APIs, webhooks, OAuth2 e desenvolvimento próprio quando a ferramenta pronta não basta.",
        "Trabalho junto de pré-vendas, vendas e customer success, traduzindo a necessidade do negócio em fluxo, campo e integração. Busco posições de Solutions Engineer, Solutions Consultant, CRM e Automação, RevOps ou integração de sistemas.",
    ],
    competencias: [
        ["Automação e integrações", "n8n, APIs REST, webhooks, OAuth2, HubSpot, Bling, WhatsApp, Pagar.me, Guru, Instagram API, LinkedIn API."],
        ["CRM e operação comercial", "HubSpot (CRM e integrações), funil de vendas, SLA de atendimento, onboarding de clientes, dados consolidados para gestão."],
        ["IA aplicada", "Claude, Google Gemini, OpenAI GPT, engenharia de prompt, geração de análises e planos de ação."],
        ["Desenvolvimento e infraestrutura", "TypeScript, JavaScript, Node.js, React, Next.js, PHP, WordPress, PostgreSQL, MySQL, SQLite, Docker, Linux, GitHub, deploy contínuo."],
    ],
    experiencias: {
        ...ATS.experiencias,
        "Sales Prime": {
            ...ATS.experiencias["Sales Prime"],
            pontos: [
                "Transformação de planilhas e fluxos operacionais em sistemas integrados ao CRM, com dados consolidados para análise e gestão.",
                "Formulários e integrações que levaram cerca de 49 mil contatos ao HubSpot entre ago/2024 e dez/2026, 94% de tudo o que entrou no CRM, sem digitação manual.",
                "Aplicativo de membros em produção desde jan/2026, com 296 sócios ativos, e painel de SLA que mede o tempo de primeira resposta do CS em 5,6 mil conversas de WhatsApp.",
                "Criação de soluções de automação e IA para pré-vendas, vendas e customer success, incluindo diagnóstico, SLA de atendimento e onboarding.",
                "Site em WordPress ligado a HubSpot, Pagar.me e Guru em um hub de integrações.",
                "Liderança técnica no desenvolvimento de produtos digitais web, conectando design, tecnologia e negócio em ciclos ágeis.",
                "Liderança do redesign do dashboard principal e implementação de design system unificado para os produtos.",
            ],
        },
        Rugemtugem: {
            ...ATS.experiencias.Rugemtugem,
            pontos: [
                "Implementação de integrações entre WhatsApp, sistemas de gestão, CRM e meios de pagamento usando n8n, webhooks e OAuth2.",
                "Levantamento do processo antes da ferramenta, com escopo combinado e demonstrações semanais.",
                "Desenvolvimento de aplicações com IA generativa para gerar diagnósticos, análises e planos de ação personalizados.",
                "Gestão de infraestrutura com Linux, Docker, Dokploy, GitHub, DNS, e-mail e deploy contínuo.",
            ],
        },
    },
    projetos: ["S&S Comércio", "Sales Prime", "Prosperus Club", "Campanha 21 Dias", "rugemtugem.dev"],
};
