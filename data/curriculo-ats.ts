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
                "Transformação de planilhas e fluxos operacionais em sistemas integrados ao CRM, com dados consolidados para análise e gestão.",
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
