/**
 * Texto da versão ATS do currículo (para candidaturas). Nome, contatos, empresas, cargos, períodos, formação e
 * projetos vêm de resume-data.ts e translations.ts: aqui fica só o que muda de posicionamento e os pontos de
 * cada experiência, mais curtos para caber em 2 páginas. Gerar: node scripts/gerar-curriculo.mjs --ats
 */

export const ATS = {
    titulo: "Especialista em IA aplicada e automação | Integrações, produtos digitais e eficiência operacional",
    resumo: [
        "Profissional de tecnologia com experiência em desenvolvimento full-stack, automação e integração de sistemas. Construo soluções que conectam canais de venda, CRM, ERP e meios de pagamento, além de aplicações com IA generativa. Atuo do entendimento do processo ao deploy, combinando React, Next.js, TypeScript, n8n, APIs, webhooks e Docker.",
        "Transformo planilhas e fluxos manuais em sistemas integrados. Busco posições de especialista em IA aplicada, automação, integração de sistemas ou desenvolvimento full-stack orientado a produto.",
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
            empresa: "Sales Prime (Prosperus Club desde jan/2026)",
            cargo: "Web Designer Sênior; promovido a Especialista em Tecnologia e IA em jan/2026 (PJ)",
            pontos: [
                "Liderança de um time de 4 pessoas no redesign do dashboard principal e no design system unificado dos produtos.",
                "Formulários e integrações que levaram cerca de 49 mil contatos ao HubSpot entre ago/2024 e dez/2026, 94% de tudo o que entrou no CRM, sem digitação manual.",
                "Aplicativo de membros em produção desde jan/2026, com 296 sócios ativos, e painel de SLA que mede o tempo de primeira resposta do CS em 5,6 mil conversas de WhatsApp.",
                "Plataforma de cursos própria no lugar de uma ferramenta paga: no ar desde ago/2026, cerca de 340 alunos por mês de 110 a 120 empresas e 3,8 mil aulas concluídas.",
                "Sistema de diagnóstico com IA para mentores, com análise e plano de ação gerados por IA e acesso pelo cadastro do HubSpot.",
                "Criação de soluções de IA e automação para pré-vendas, vendas e customer success, incluindo diagnóstico, SLA de atendimento e onboarding.",
            ],
        },
        Rugemtugem: {
            cargo: "Consultoria e desenvolvimento de soluções digitais",
            local: "São Paulo, SP (atuação iniciada no Rio de Janeiro)",
            texto: "Desenvolvimento de sites, sistemas e integrações para empresas de varejo, moda, serviços e educação, além dos projetos internos Calcula Trabalhador e Calcula Imóveis. Desde dez/2026 sem operação diária: atuo só como consultor, fora do horário de trabalho.",
            pontos: [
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
            ],
        },
        Roupateca: {
            pontos: ["Desenvolvimento de plataforma de e-commerce e simplificação de fluxos complexos para o usuário final."],
        },
    } as Record<string, { empresa?: string; cargo?: string; local?: string; texto?: string; pontos: string[] }>,
    /** Ordem das empresas no currículo ATS (a mais recente e mais relevante primeiro). */
    ordem: ["Sales Prime", "Rugemtugem", "Tecsa® Group", "METAVERSO-LIVEPLANET", "Roupateca"],
    /** Projetos do site que entram, pelo começo do nome. */
    projetos: ["S&S Comércio", "rugemtugem.dev", "Calcula Trabalhador", "Parô"],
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
        "Trabalho junto de pré-vendas, vendas e CS. Busco posições de Solutions Engineer, Solutions Consultant, CRM e Automação, RevOps ou integração de sistemas.",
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
                "Formulários e integrações que levaram cerca de 49 mil contatos ao HubSpot entre ago/2024 e dez/2026, 94% de tudo o que entrou no CRM, sem digitação manual.",
                "Aplicativo de membros em produção desde jan/2026, com 296 sócios ativos, e painel de SLA que mede o tempo de primeira resposta do CS em 5,6 mil conversas de WhatsApp.",
                "Central de CS que reúne 346 clientes com situação do HubSpot, gestor, onboarding e score, usada pelo time de customer success.",
                "Plataforma de cursos própria no lugar de uma ferramenta paga: no ar desde ago/2026, cerca de 340 alunos por mês de 110 a 120 empresas e 3,8 mil aulas concluídas.",
                "Sistema de diagnóstico com IA para mentores, com análise e plano de ação gerados por IA e acesso pelo cadastro do HubSpot.",
                "Criação de soluções de automação e IA para pré-vendas, vendas e customer success, incluindo diagnóstico, SLA de atendimento e onboarding.",
                "Site em WordPress ligado a HubSpot, Pagar.me e Guru em um hub de integrações.",
                "Liderança de um time de 4 pessoas no redesign do dashboard principal e no design system unificado dos produtos.",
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
    projetos: ["S&S Comércio", "Campanha 21 Dias", "rugemtugem.dev"],
};
