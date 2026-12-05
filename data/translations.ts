export interface ProjectDeliverable {
    title: string;
    desc: string;
    impact: string;
}

export interface ProjectMetric {
    label: string;
    value: string;
}

export interface ProjectTestimonial {
    text: string;
    author: string;
    role: string;
    videoUrl?: string;
    videoThumbnail?: string;
}

export interface ProjectCase {
    client: string;
    industry: string;
    challenge: string;
    solution: string;
    logo: string | null;
    deliverables?: ProjectDeliverable[];
    metrics: ProjectMetric[];
    tags: string[];
    testimonial?: ProjectTestimonial;
}

export const translations = {
    pt: {
        nav: {
            home: "Início",
            about: "Sobre",
            experience: "Experiência",
            skills: "Habilidades",
            education: "Educação",
            projects: "Projetos",
            contact: "Contato",
        },
        personal: {
            name: "Fábio Rugemtugem",
            nickname: "Rugemtugem",
            title: "Desenvolvedor Full-stack | Automação, Integrações e IA Aplicada",
            subtitle: "Automação, integração de sistemas e IA aplicada",
            location: "São Paulo, SP",
            phone: "+55 11 9 8651-4401",
            email: "contato@rugemtugem.dev",
        },
        // --- Partnership Content ---
        hero: {
            badge: "Rugemtugem: integração de sistemas e soluções em IA",
            title: "Conecto o site e os sistemas da sua empresa",
            titleDestaque: "para o trabalho manual sumir",
            role: "Integro WhatsApp, sistema de gestão, CRM e WordPress, e aplico IA na operação. O pedido entra sozinho e nenhum lead se perde.",
            facts: [
                { strong: "Desde 2000", text: "atendendo empresas", href: "#about" },
                { strong: "5 estrelas", text: "em 3 avaliações no Google", href: "#avaliacoes" },
                { strong: "Cliente desde 2008", text: "segundo avaliação no Google", href: "#avaliacoes" },
            ],
            cta1: "Pedir o diagnóstico gratuito",
            cta2: "Ver os casos",
        },
        about: {
            tag: "Quem é a Rugemtugem",
            title: "Uma pessoa,",
            titleDestaque: "do site ao sistema",
            summary: "A Rugemtugem atende empresas desde novembro de 2000. Quem conversa com você e quem constrói o sistema sou eu, Fábio Rugemtugem.",
            features: [
                {
                    title: "Resultado que dá para conferir",
                    desc: "Cada projeto termina com um resultado que dá para conferir. Os casos mostram o que mudou em cada cliente.",
                },
                {
                    title: "Começo pelo processo da empresa",
                    desc: "Antes de escolher ferramenta, entendo como o pedido, o lead ou a inscrição andam hoje dentro da sua operação.",
                },
                {
                    title: "Entrega toda semana",
                    desc: "Você vê o sistema andando em demonstrações semanais. Uso IA para construir mais rápido.",
                },
                {
                    title: "Design e código na mesma pessoa",
                    desc: "Do desenho da tela à integração com o sistema de gestão, sem passar por intermediário.",
                },
            ],
            stats: [
                { value: "2000", label: "Ano em que a Rugemtugem começou", desc: "Atendendo empresas desde novembro de 2000.", href: "#about" },
                { value: "5 estrelas", label: "Em 3 avaliações no Google", desc: "Com link para cada avaliação, logo abaixo do topo.", href: "#avaliacoes" },
                { value: "2008", label: "Cliente mais antigo com avaliação pública", desc: "\"Já sou cliente do Fábio há 12 anos, desde 2008.\" Avaliação no Google.", href: "#avaliacoes" },
                { value: "4", label: "Clientes com caso publicado", desc: "Sales Prime, Prosperus Club, Campanha 21 Dias e S&S Comércio.", href: "#cases" },
            ],
        },
        contact: {
            title: "Vamos conversar sobre a sua operação?",
            subtitle: "Vamos construir algo juntos",
            description: "Conte como o processo funciona hoje. Eu respondo dizendo o que dá para ligar e por onde começar.",
            options: {
                consultation: { title: "Diagnóstico de 30 minutos", desc: "Gratuito. Você conta o processo e eu digo o que dá para ligar." },
                proposal: { title: "Proposta fechada", desc: "Escopo, prazo e valor em 3 a 5 dias úteis." },
                chat: { title: "Conversa no WhatsApp", desc: "Para tirar uma dúvida rápida antes de marcar o diagnóstico." },
            },
            name: "Nome",
            email: "E-mail",
            whatsapp: "WhatsApp",
            message: "Mensagem",
            placeholder: "O que hoje é feito à mão na sua empresa?",
            send: "Enviar Mensagem",
            sending: "Enviando...",
            success: "Mensagem enviada com sucesso!",
            error: "Erro ao enviar mensagem. Tente novamente.",
            followMe: "Siga-me em:",
            instagram: "https://instagram.com/rugemtugem/",
            tip: { title: "Como começar", desc: "A maioria dos projetos começa com uma mensagem curta contando o que hoje é feito à mão." },
        },
        how_it_works: {
            tag: "Processo Transparente",
            title: "Como ",
            highlight: "Trabalhamos Juntos",
            description: "Do primeiro contato ao sistema no ar, você sabe o que esperar em cada etapa.",
            cta: {
                title: "Pronto para Começar?",
                description: "Agende um diagnóstico gratuito de 30 minutos. Você sai sabendo o que dá para ligar.",
                primary: "Agendar Diagnóstico Gratuito",
                secondary: "Ver os casos"
            },
            steps: [
                {
                    number: "01",
                    title: "Diagnóstico Gratuito (30min)",
                    description: "Você conta como o processo funciona hoje e eu digo o que dá para ligar",
                    duration: "30 minutos",
                    deliverable: "Mapa do que vale e do que não vale automatizar",
                    iconName: "Calendar"
                },
                {
                    number: "02",
                    title: "Proposta Técnica + Comercial",
                    description: "Proposta com escopo, cronograma e valor fechados",
                    duration: "3-5 dias úteis",
                    deliverable: "Documento técnico + Planilha de custos",
                    iconName: "CheckCircle"
                },
                {
                    number: "03",
                    title: "Desenvolvimento Ágil",
                    description: "Entregas semanais, validação contínua, ajustes em tempo real",
                    duration: "4-12 semanas",
                    deliverable: "Sprints semanais + Demos ao vivo",
                    iconName: "Code"
                },
                {
                    number: "04",
                    title: "Lançamento + Treinamento",
                    description: "Deploy profissional, treinamento do time e documentação completa",
                    duration: "1-2 semanas",
                    deliverable: "Sistema no ar + Time treinado",
                    iconName: "Rocket"
                },
                {
                    number: "05",
                    title: "Suporte + Evolução",
                    description: "Monitoramento contínuo, correções rápidas e novas features",
                    duration: "Contínuo",
                    deliverable: "SLA de resposta + Roadmap evolutivo",
                    iconName: "TrendingUp"
                }
            ]
        },
        faq: {
            tag: "Dúvidas Frequentes",
            title: "Perguntas ",
            highlight: "Frequentes",
            items: [
                {
                    question: "Quanto tempo leva para ter resultados?",
                    answer: "As entregas são semanais, então você vê o sistema andando desde a primeira semana. Um projeto completo leva de 4 a 12 semanas."
                },
                {
                    question: "Quanto custa um projeto?",
                    answer: "O valor depende do escopo. Depois do diagnóstico gratuito, você recebe uma proposta com escopo, prazo e valor fechados."
                },
                {
                    question: "Preciso ter equipe técnica?",
                    answer: "Não. Eu cuido de tudo: desenvolvimento, testes, deploy e treinamento. Você só precisa validar as entregas semanais e dar feedback de negócio."
                },
                {
                    question: "E depois que o sistema estiver pronto?",
                    answer: "Você escolhe: (1) Suporte pontual quando precisar, (2) Retainer mensal para evoluções contínuas, ou (3) Treinamento para seu time assumir."
                },
                {
                    question: "Como garantir que vai funcionar?",
                    answer: "Toda semana tem uma demonstração do que foi feito. Se algo está errado, aparece na primeira semana e é corrigido ali."
                }
            ]
        },
        success_cases: {
            title: "Casos de clientes",
            subtitle: "Quatro clientes, com nome",
            description: "O problema que existia em cada empresa e o que a Rugemtugem construiu.",
            items: [
                {
                    client: "Sales Prime",
                    industry: "EdTech",
                    challenge: "Publicar conteúdo e captar leads sem aumentar o custo da operação.",
                    solution: "Arquitetura WordPress com 5 sistemas integrados: Vagas, Blog, Hub de Integrações e LPs de alta conversão.",
                    logo: "/images/projects/sales-prime-logo.png",
                    deliverables: [
                        { title: "Sistema de Vagas", desc: "Gestão e publicação automatizada", impact: "70% redução no tempo operacional" },
                        { title: "Hub de Integrações", desc: "HubSpot + Pagarme + Guru", impact: "Pipeline de vendas unificado" }
                    ],
                    metrics: [
                        { label: "+156% growth", value: "em leads qualificados" },
                        { label: "R$ 2M+", value: "em receita gerada" },
                    ],
                    tags: ["WordPress", "PHP", "HubSpot", "Pagarme"]
                },
                {
                    client: "Prosperus Club",
                    industry: "Mentoria",
                    challenge: "Mentores e quem dá mentoria precisam transformar o próprio conhecimento em uma oferta high-ticket, e faltava um diagnóstico estruturado para guiar esse caminho.",
                    solution: "Sistema de diagnóstico interativo para mentores, em 4 módulos, com análise por IA (Google Gemini), login pelo HubSpot, painel administrativo em tempo real e plano de ação gerado por IA.",
                    logo: "/images/projects/prosperus-logo.png",
                    deliverables: [
                        { title: "Diagnóstico em 4 módulos", desc: "Roteiro guiado para o mentor", impact: "Plano de ação gerado por IA" },
                        { title: "Painel administrativo", desc: "Acompanhamento em tempo real", impact: "Login integrado ao HubSpot" }
                    ],
                    metrics: [
                        { label: "95% redução", value: "tempo de análise" },
                        { label: "NPS 85", value: "satisfação altíssima" },
                    ],
                    tags: ["React", "TypeScript", "Google Gemini", "Tailwind"]
                },
                {
                    client: "Campanha 21 Dias",
                    industry: "Social Impact",
                    challenge: "Gerenciar evento nacional com centenas de inscrições e automação de certificados sob LGPD.",
                    solution: "Plugin WordPress sob medida, com geração automática de PDFs e cuidado com os dados dos inscritos.",
                    logo: "/images/projects/campanha-21-dias-logo.webp",
                    deliverables: [
                        { title: "Sistema de Inscrições", desc: "Formulários inteligentes com validação", impact: "Erro zero em 500+ registros" },
                        { title: "Automação de Certificados", desc: "Geração dinâmica de PDF", impact: "Economia de 100+ horas manuais" }
                    ],
                    metrics: [
                        { label: "500+", value: "inscrições gerenciadas" },
                        { label: "100%", value: "conforme LGPD" },
                    ],
                    tags: ["PHP", "WordPress", "TCPDF", "MySQL"]
                },
                {
                    client: "S&S Comércio",
                    industry: "E-commerce",
                    challenge: "Pedidos do WhatsApp sem integração com o sistema de vendas, gerando retrabalho.",
                    solution: "Integração automatizada nos dois sentidos entre a Suri (WhatsApp) e o Bling (sistema de gestão), em Node.js com webhooks e migração para n8n.",
                    logo: "/images/projects/ses.png",
                    deliverables: [
                        { title: "Integração Suri+Bling", desc: "Sincronização via Webhooks", impact: "100% automação de pedidos" }
                    ],
                    metrics: [
                        { label: "5 segundos", value: "sincronização média" },
                        { label: "0.5% erro", value: "taxa de falha mínima" },
                    ],
                    tags: ["Node.js", "Bling API", "Webhooks", "n8n"]
                },
                {
                    client: "Calcula Trabalhador",
                    industry: "LegalTech",
                    challenge: "Trabalhadores precisam calcular direitos (rescisão, FGTS, CLT, MEI) sem formação jurídica ou contábil, numa rede rápida, acessível e leve em JS.",
                    solution: "Rede de calculadoras em PHP + JS ES Modules vanilla, com acessibilidade nativa do browser (ARIA, <details name>, CSS :has()) e JS reduzido ao essencial.",
                    logo: "/images/projects/calcula-trabalhador-logo.png",
                    deliverables: [
                        { title: "Suíte automatizada", desc: "Testes de regressão em toda a rede", impact: "222 testes passando" },
                        { title: "Piloto de UX (rescisão)", desc: "Protocolo de medição pré-registrado", impact: "Decisão de expansão baseada em dados" },
                    ],
                    metrics: [
                        { label: "222 testes", value: "Suíte automatizada" }, // TODO: atualizar métrica após pilot (rev. 12/08/2026)
                        { label: "Zero-JS UX", value: "Performance nativa" }, // TODO: atualizar após pilot
                    ],
                    tags: ["PHP", "JavaScript (ES Modules)", "CSS :has()", "Acessibilidade (ARIA)"]
                },
                {
                    client: "Calcula Imóveis",
                    industry: "PropTech",
                    challenge: "Cálculos imobiliários (ITBI, ganho de capital, financiamento, correção TR/IPCA) espalhados em ferramentas desatualizadas ou pagas.",
                    solution: "Rede com 16 ferramentas (15 calculadoras + simulador de ancoragem) em PHP + JS ES Modules vanilla, SEO completo (OG/JSON-LD/sitemap), AdSense lazy-loaded e LGPD básica.",
                    logo: "/images/projects/calcula-imoveis-logo.png",
                    deliverables: [
                        { title: "Cobertura técnica", desc: "Testes unitários + smoke tests", impact: "42 testes + 16/16 smoke" },
                        { title: "SEO desde o dia 1", desc: "OG, JSON-LD e sitemap estruturados", impact: "Indexação otimizada no lançamento" },
                    ],
                    metrics: [
                        { label: "16 ferramentas", value: "Rede de calculadoras" }, // TODO: atualizar métrica após lançamento
                        { label: "42 testes", value: "Cobertura técnica" }, // TODO: atualizar após lançamento
                    ],
                    tags: ["PHP", "JavaScript (ES Modules)", "SEO (JSON-LD)", "LGPD"]
                }
            ]
        },
        testimonials: {
            title: "O que dizem os clientes",
            subtitle: "Avaliações no Google",
            items: [
                {
                    author: "Ericka Guimarães",
                    rating: 5,
                    text: "Fabio é um ótimo profissional, sempre solícito, responde na hora e consegue traduzir as necessidades do cliente da melhor forma. Sempre o procuro na hora de colocar um novo projeto no ar! Recomendo muito!",
                    reviewLink: "https://share.google/cVYXtY7Lk",
                    avatar: "/images/testimonials/ericka.jpg"
                },
                {
                    author: "Henri Passos",
                    rating: 5,
                    text: "Já sou cliente do Fábio há 12 anos, desde 2008 quando comecei na fotografia. Sempre solícito e fazendo mais do que é pedido. Ótimo profissional!",
                    reviewLink: "https://share.google/9qA08v8Yq",
                    // Sem foto: o cartão mostra a inicial do nome.
                    avatar: ""
                },
                {
                    author: "uelerson santos",
                    rating: 5,
                    text: "Profissional responsável e super atencioso, se empenhou em cada detalhe até o meu site ficar do jeito que eu queria. Super indico!!!",
                    reviewLink: "https://share.google/XaPXeWlk",
                    avatar: null
                }
            ]
        },
        // --- Resume Content ---
        hero_resume: {
            greeting: "Olá, eu sou o",
            name: "Fábio Rugemtugem",
            role: "Desenvolvimento full-stack, automação e IA aplicada: do desenho da tela ao sistema em produção.",
            baixar: "Baixar currículo (PDF)",
            cta1: "Vamos Conversar?",
            cta2: "Ver Projetos",
        },
        about_resume: {
            title: "Sobre Mim",
            subtitle: "Seu próximo parceiro de tecnologia.",
            summary: "Desde 2000 construo sites, sistemas e integrações para empresas. Hoje meu trabalho junta desenvolvimento full-stack, automação de processos e IA aplicada, do desenho da tela ao servidor em produção.",
            description: "Minha abordagem é simples: entender o seu problema antes de escrever uma linha de código. Trabalho de ponta a ponta, do Figma ao deploy, e integro inteligência artificial onde ela realmente faz diferença.",
        },
        why_hire_me: {
            title: "Por Que Me ",
            highlight: "Contratar",
            subtitle: "Diferenciais",
            reasons: [
                {
                    iconName: "Zap",
                    title: "Entrega toda semana",
                    description: "Trabalho em ciclos curtos, com demonstração semanal do que ficou pronto."
                },
                {
                    iconName: "Users",
                    title: "Liderança técnica",
                    description: "Experiência conduzindo equipes multidisciplinares e alinhando design, tecnologia e negócio."
                },
                {
                    iconName: "TrendingUp",
                    title: "Começo pelo processo",
                    description: "Antes de escolher ferramenta, entendo como o trabalho anda hoje e proponho o caminho mais simples."
                },
                {
                    iconName: "Code",
                    title: "Do desenho ao servidor",
                    description: "Front-end, back-end, integrações, testes e publicação em produção na mesma pessoa."
                }
            ]
        },
        contact_resume: {
            title: "Entre em contato comigo",
            subtitle: "Vamos conversar",
            description: "Se você tiver alguma dúvida ou preocupação, não hesite em me contatar. Estou aberto a oportunidades de trabalho que estejam alinhadas com minhas habilidades e interesses.",
            name: "Nome",
            email: "E-mail",
            whatsapp: "WhatsApp",
            message: "Mensagem",
            send: "Enviar Mensagem",
            sending: "Enviando...",
            success: "Mensagem enviada com sucesso!",
            error: "Erro ao enviar mensagem. Tente novamente.",
            followMe: "Siga-me em:",
        },
        experience: {
            subtitle: "Jornada Profissional",
            title: "Experiência Profissional",
            description: "Onde trabalhei e o que fiz em cada lugar",
            current: "Atual",
            items: [
                {
                    id: "exp-1",
                    company: "Sales Prime",
                    role: "Especialista em Tecnologia e IA | Desenvolvimento Front-end e UX",
                    period: "Ago/2024 a Dez/2026",
                    duration: "2 anos e 5 meses",
                    location: "São Paulo, SP",
                    description: [
                        "Liderança técnica no desenvolvimento de produtos digitais web",
                        "Site em WordPress com vagas, blog e páginas de captação, ligado a HubSpot, Pagar.me e Guru em um hub de integrações",
                        "Atuação entre design, tecnologia e negócio, do protótipo à publicação",
                        "Trabalho em ciclos ágeis (sprints, dailies, plannings, reviews)",
                        "Gestão de equipe multidisciplinar e alinhamento técnico",
                    ],
                    technologies: [
                        "React",
                        "TypeScript",
                        "Next.js",
                        "Tailwind CSS",
                        "WordPress",
                        "HubSpot",
                        "Figma",
                    ],
                    achievements: [
                        "Liderou redesign completo do dashboard principal",
                        "Implementou design system unificado para todos os produtos",
                    ],
                    type: "past" as const,
                },
                {
                    id: "exp-2",
                    company: "Tecsa® Group",
                    role: "UX/UI Designer e Desenvolvedor Front-end",
                    period: "Mai/2023 a Jan/2024",
                    duration: "9 meses",
                    location: "São Paulo, SP",
                    description: [
                        "Liderança de projetos digitais do conceito à entrega",
                        "Desenvolvimento de interfaces modernas e consistentes",
                        "Tradução de requisitos de negócio em soluções técnicas",
                        "Testes de usabilidade e melhoria contínua da experiência",
                        "Implementação de design systems e boas práticas de front-end",
                    ],
                    technologies: [
                        "Next.js",
                        "React",
                        "Bootstrap",
                        "Figma",
                        "Adobe XD",
                    ],
                    type: "past" as const,
                },
                {
                    id: "exp-3",
                    company: "METAVERSO-LIVEPLANET",
                    role: "UI/UX Designer e Desenvolvedor Front-end",
                    period: "Set/2021 a Jul/2023",
                    duration: "1 ano e 10 meses",
                    location: "Remoto",
                    description: [
                        "Evolução da experiência do usuário em sistemas digitais complexos",
                        "Desenvolvimento de interfaces responsivas e otimizadas",
                        "Integração entre design e código funcional",
                        "Otimização de desempenho e compatibilidade entre navegadores",
                    ],
                    technologies: [
                        "React",
                        "Three.js",
                        "WebGL",
                        "CSS3",
                        "JavaScript",
                    ],
                    type: "past" as const,
                },
                {
                    id: "exp-4",
                    company: "Roupateca",
                    role: "Desenvolvedor Front-end e UX Designer",
                    period: "Mar/2020 a Abr/2023",
                    duration: "3 anos e 1 mês",
                    location: "Remoto",
                    description: [
                        "Criação de plataforma digital integrada de e-commerce",
                        "Execução completa do processo de UX/UI",
                        "Implementação em WordPress e WooCommerce",
                        "Simplificação de fluxos complexos para o usuário final",
                    ],
                    technologies: [
                        "WordPress",
                        "WooCommerce",
                        "JavaScript",
                        "CSS3",
                        "PHP",
                    ],
                    type: "past" as const,
                },
                {
                    id: "exp-5",
                    company: "Rugemtugem",
                    role: "Desenvolvimento, automação, integração de sistemas e soluções em IA",
                    period: "Nov/2000 a Atual",
                    duration: "26 anos",
                    location: "São Paulo, SP",
                    description: [
                        "Sistemas e sites sob medida para empresas, do desenho da tela ao servidor em produção",
                        "Integrações entre WhatsApp, sistema de gestão, CRM e meios de pagamento, com n8n, webhooks e OAuth2",
                        "Soluções em IA aplicadas à operação, com análise e plano de ação gerados por IA",
                        "Projetos como freelancer: Prosperus Club (diagnóstico com IA para mentores), S&S Comércio (pedido do WhatsApp direto no Bling) e Campanha 21 Dias (inscrições e certificados automáticos)",
                        "Projetos internos: Calcula Trabalhador e Calcula Imóveis; produto próprio: Parô",
                        "Painel próprio de publicação: agenda o blog e publica no Instagram e no LinkedIn pelas APIs oficiais, com métricas do Google Analytics 4 e do Search Console",
                        "Infraestrutura: servidor Linux com Docker e Dokploy, deploy contínuo pelo GitHub, DNS e e-mail",
                        "Gestão de projetos com escopo combinado e entrega semanal com demonstração",
                    ],
                    technologies: [
                        "Next.js",
                        "React",
                        "TypeScript",
                        "Node.js",
                        "PHP",
                        "WordPress",
                        "SQLite",
                        "MySQL",
                        "PostgreSQL",
                        "n8n",
                        "Docker",
                    ],
                    type: "current" as const,
                },
            ],
        },
        skills: {
            title: "Habilidades",
            technology: "Desenvolvimento",
            ux: "UX/UI Design",
            ai: "IA e Automação",
            tools: "Infraestrutura e ferramentas",
        },
        education: {
            subtitle: "Formação Acadêmica",
            title: "Educação",
            description: "Investimento contínuo em conhecimento formal e certificações profissionais",
            items: [
                {
                    id: "edu-1",
                    degree: "Análise e Desenvolvimento de Sistemas",
                    institution: "Estácio",
                    location: "São Paulo, SP",
                    period: "2020 a 2023",
                    description: "Graduação tecnológica com foco em desenvolvimento de software, banco de dados, redes e engenharia de sistemas.",
                    type: "graduation" as const,
                    status: "completed" as const,
                },
                {
                    id: "edu-2",
                    degree: "Design Centrado no Usuário",
                    institution: "PUCRS",
                    location: "Online",
                    period: "2024",
                    description: "Curso de extensão focado em metodologias de Design Thinking, pesquisa com usuários e prototipagem de soluções centradas no usuário.",
                    highlights: [
                        "Design Thinking e pesquisa com usuários",
                        "Prototipagem e testes de usabilidade",
                    ],
                    type: "certification" as const,
                    status: "completed" as const,
                },
                {
                    id: "edu-3",
                    degree: "JavaScript Profissional",
                    institution: "EBAC",
                    location: "Online",
                    period: "2022 a 2023",
                    description: "Formação intensiva em JavaScript moderno, ES6+, programação assíncrona e boas práticas de desenvolvimento.",
                    type: "certification" as const,
                    status: "completed" as const,
                },
                {
                    id: "edu-4",
                    degree: "UX/UI: Fundamentos de Interface",
                    institution: "USP",
                    location: "São Paulo, SP",
                    period: "2023",
                    description: "Curso focado em princípios de usabilidade, heurísticas de Nielsen, wireframing e design de interfaces.",
                    highlights: [
                        "Heurísticas de Nielsen e avaliação de usabilidade",
                        "Wireframing e prototipagem de alta fidelidade",
                    ],
                    type: "certification" as const,
                    status: "completed" as const,
                },
            ],
        },
        projects: {
            title: "Projetos",
            role: "Função",
            tools: "Tecnologias",
            items: [
                {
                    name: "rugemtugem.dev: site e painel de publicação",
                    tools: ["Next.js 16","React 19","TypeScript","Tailwind CSS","SQLite","Docker"],
                    description: "Site, blog e painel próprio. O painel agenda os posts do blog, gera carrosséis, stories e Reels a partir de um roteiro em texto, publica no Instagram e no LinkedIn pelas APIs oficiais e reúne as métricas do Google Analytics 4 e do Search Console. Tem encurtador de links com contagem de cliques, acompanhamento de indexação e testes automatizados das regras.",
                    myRole: "Desenvolvimento full-stack, produto e infraestrutura",
                },
                {
                    name: "Prosperus Club: diagnóstico com IA para mentores",
                    tools: ["React 19","TypeScript","Tailwind CSS","Express.js","SQLite","Google Gemini","HubSpot"],
                    description: "Sistema de diagnóstico em 4 módulos, feito para mentores e para quem dá mentoria. A análise e o plano de ação são gerados por IA, o acesso usa o cadastro do HubSpot e há um painel administrativo.",
                    myRole: "Freelancer: desenvolvimento full-stack e integração de IA",
                },
                {
                    name: "Sales Prime: site ligado ao CRM e ao pagamento",
                    tools: ["WordPress","PHP","HubSpot","Pagar.me","Guru"],
                    description: "Site em WordPress com vagas, blog e páginas de captação, ligado a HubSpot, Pagar.me e Guru em um hub de integrações.",
                    myRole: "Liderança técnica e desenvolvimento",
                },
                {
                    name: "S&S Comércio: pedido do WhatsApp direto no Bling",
                    tools: ["n8n","Docker","OAuth2","API REST","Webhooks"],
                    description: "Os pedidos fechados no WhatsApp eram digitados de novo no sistema de vendas. A integração entre a Suri e o Bling passou a lançar o pedido sozinha, com sincronização de produtos e pedidos em fluxos do n8n.",
                    myRole: "Freelancer: arquitetura da integração e infraestrutura",
                },
                {
                    name: "Campanha 21 Dias: inscrições e certificados automáticos",
                    tools: ["WordPress","PHP","Dompdf","JavaScript","MySQL"],
                    description: "Plugin WordPress para a Campanha 21 Dias de Ativismo Contra o Racismo: inscrição com validação, aprovação no painel, exportação em planilha e certificado em PDF gerado para cada participante.",
                    myRole: "Freelancer: desenvolvimento full-stack",
                },
                {
                    name: "Calcula Trabalhador: rede de calculadoras trabalhistas",
                    tools: ["PHP","JavaScript (ES Modules)","CSS :has()","ARIA"],
                    description: "Rede de calculadoras trabalhistas (rescisão, FGTS, CLT, MEI) em PHP e JavaScript sem framework, com foco em desempenho e acessibilidade. 399 testes automatizados passando em 21/11/2026.",
                    myRole: "Projeto interno da Rugemtugem: desenvolvimento full-stack e produto",
                },
                {
                    name: "Calcula Imóveis: rede de ferramentas imobiliárias",
                    tools: ["PHP","JavaScript (ES Modules)","SEO e JSON-LD","LGPD"],
                    description: "Rede com 16 ferramentas (15 calculadoras e um simulador) para ITBI, ganho de capital, financiamento e correção por TR e IPCA, com SEO estruturado e 42 testes unitários.",
                    myRole: "Projeto interno da Rugemtugem: desenvolvimento full-stack e produto",
                },
                {
                    name: "Parô: aplicativo de gestão de pátio",
                    tools: ["PWA","TypeScript","Supabase","PostgreSQL","pgTAP","Web Push"],
                    description: "Aplicativo instalável para gestão de pátio, com banco no Supabase, regras de negócio testadas no próprio banco com pgTAP e avisos por notificação no celular.",
                    myRole: "Desenvolvimento full-stack e produto",
                },
                {
                    name: "Tecsa Group: portal corporativo",
                    tools: ["Next.js","React","Bootstrap"],
                    description: "Projeto digital conduzido do conceito à entrega, com interfaces consistentes, tradução de requisitos de negócio em soluções técnicas e implantação de design system.",
                    myRole: "UX/UI Design e front-end",
                },
                {
                    name: "LivePlanet: metaverso",
                    tools: ["React","Three.js","WebGL"],
                    description: "Evolução da experiência do usuário em um sistema digital complexo, com interfaces responsivas e atenção a desempenho e compatibilidade entre navegadores.",
                    myRole: "UI/UX Design e desenvolvimento",
                },
                {
                    name: "Roupateca: e-commerce",
                    tools: ["WordPress","WooCommerce","JavaScript"],
                    description: "Plataforma de e-commerce em WordPress, com todo o processo de UX/UI e a simplificação de fluxos complexos para o usuário final.",
                    myRole: "Desenvolvimento full-stack",
                },
                {
                    name: "Disstantes: site oficial da banda",
                    tools: ["HTML5","CSS3","JavaScript","YouTube API","Spotify Embed"],
                    description: "Site de página única para banda de rock, com carrossel de vídeos do YouTube, integração com o Spotify, agenda de shows e formulário de contato.",
                    myRole: "Front-end e UI Design",
                },
            ],
        },
    },
} as const;

export type Language = "pt";
