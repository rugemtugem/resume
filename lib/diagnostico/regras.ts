// Regras do diagnóstico rápido da página /diagnostico. Tudo roda no navegador: nada daqui vai para o servidor.

export type Area = "processo" | "follow-up" | "tecnologia" | "dados";

export interface Opcao {
    id: string;
    texto: string;
    /** 0 = está bem resolvido, 2 = é onde mais perde cliente. */
    peso: 0 | 1 | 2;
}

export interface Pergunta {
    id: Area;
    titulo: string;
    ajuda: string;
    opcoes: Opcao[];
}

export const PERGUNTAS: Pergunta[] = [
    {
        id: "processo",
        titulo: "Onde o cliente mais se perde hoje?",
        ajuda: "Escolha a que mais acontece.",
        opcoes: [
            { id: "lead-sem-resposta", texto: "O lead pede informação e demora a ter resposta", peso: 2 },
            { id: "qualificacao-manual", texto: "A aplicação ou a qualificação é feita à mão, um por um", peso: 2 },
            { id: "membro-esfria", texto: "O cliente compra e esfria nas primeiras semanas", peso: 2 },
            { id: "renovacao", texto: "A renovação chega sem ninguém ter avisado antes", peso: 1 },
            { id: "nao-sei", texto: "Não sei dizer onde ele se perde", peso: 2 },
        ],
    },
    {
        id: "follow-up",
        titulo: "Quem não fechou na primeira conversa, o que acontece com ele?",
        ajuda: "Pense no que acontece de verdade, não no que está no papel.",
        opcoes: [
            { id: "cadencia", texto: "Entra numa sequência de retorno com data e responsável", peso: 0 },
            { id: "memoria", texto: "Depende de alguém lembrar de chamar de novo", peso: 2 },
            { id: "planilha", texto: "Fica numa planilha ou lista que ninguém revisita", peso: 2 },
            { id: "as-vezes", texto: "Às vezes alguém retoma, quando sobra tempo", peso: 1 },
        ],
    },
    {
        id: "tecnologia",
        titulo: "Site, WhatsApp e o sistema de vendas conversam entre si?",
        ajuda: "Sistema de vendas é o CRM: onde ficam os contatos e as vendas em andamento.",
        opcoes: [
            { id: "ligados", texto: "Sim, o contato entra sozinho no CRM", peso: 0 },
            { id: "parte", texto: "Em parte: algumas coisas ainda são copiadas à mão", peso: 1 },
            { id: "manual", texto: "Não: quase tudo é copiado de um lugar para o outro", peso: 2 },
            { id: "sem-crm", texto: "Não temos CRM, fica tudo no WhatsApp", peso: 2 },
        ],
    },
    {
        id: "dados",
        titulo: "Você sabe de qual anúncio ou canal veio cada venda do mês?",
        ajuda: "Sem precisar perguntar para o time.",
        opcoes: [
            { id: "sim", texto: "Sim, está no sistema", peso: 0 },
            { id: "mais-ou-menos", texto: "Mais ou menos: dá para descobrir com algum trabalho", peso: 1 },
            { id: "nao", texto: "Não sei", peso: 2 },
        ],
    },
];

/** O que eu olharia primeiro em cada área. Frase sem número, porque não há número que valha para todo negócio. */
export const LEITURA: Record<Area, { nome: string; frase: string }> = {
    processo: {
        nome: "O caminho do cliente",
        frase: "Desenhar o caminho do primeiro contato até a renovação e marcar onde ele para. Sem isso, qualquer ferramenta nova só muda o lugar do problema.",
    },
    "follow-up": {
        nome: "O retorno a quem não fechou",
        frase: "Pôr cada contato com uma próxima data e um responsável, e um aviso automático quando a data chega. É onde costuma ficar venda parada sem ninguém perceber.",
    },
    tecnologia: {
        nome: "Os sistemas que não conversam",
        frase: "Ligar o site e o WhatsApp ao CRM para o contato entrar sozinho, com a origem marcada. Cada cópia à mão é um ponto onde o dado se perde.",
    },
    dados: {
        nome: "A origem de cada venda",
        frase: "Marcar a origem do contato na entrada (anúncio, post, indicação) e levar essa marca até a venda. Aí dá para saber onde vale pôr dinheiro.",
    },
};

export type Respostas = Partial<Record<Area, string>>;

export interface Resultado {
    /** Áreas que pedem atenção, da mais urgente para a menos. Vazio quando tudo está bem resolvido. */
    prioridades: Area[];
    completo: boolean;
}

function opcaoEscolhida(pergunta: Pergunta, respostas: Respostas): Opcao | undefined {
    return pergunta.opcoes.find((o) => o.id === respostas[pergunta.id]);
}

export function respondidas(respostas: Respostas): number {
    return PERGUNTAS.filter((p) => opcaoEscolhida(p, respostas)).length;
}

/**
 * Ordena as áreas pelo peso da resposta. No empate vale a ordem das perguntas,
 * que é a ordem em que eu atacaria: processo antes de ferramenta.
 */
export function montarResultado(respostas: Respostas): Resultado {
    const completo = respondidas(respostas) === PERGUNTAS.length;
    const comPeso = PERGUNTAS.map((p, ordem) => ({ area: p.id, peso: opcaoEscolhida(p, respostas)?.peso ?? 0, ordem }))
        .filter((a) => a.peso > 0)
        .sort((a, b) => b.peso - a.peso || a.ordem - b.ordem);
    return { prioridades: comPeso.slice(0, 2).map((a) => a.area), completo };
}

/** Mensagem que abre no WhatsApp: as respostas em texto, para a conversa começar com contexto. */
export function mensagemDoDiagnostico(respostas: Respostas): string {
    const linhas = PERGUNTAS.map((p, i) => {
        const escolha = opcaoEscolhida(p, respostas);
        return `${i + 1}. ${p.titulo} ${escolha ? escolha.texto : "(sem resposta)"}`;
    });
    const { prioridades } = montarResultado(respostas);
    const foco = prioridades.length ? `\n\nO resultado apontou: ${prioridades.map((a) => LEITURA[a].nome.toLowerCase()).join(" e ")}.` : "";
    return `Oi, Fábio! Fiz o diagnóstico rápido no site.\n\n${linhas.join("\n")}${foco}\n\nQuero marcar o diagnóstico gratuito de 30 minutos.`;
}
