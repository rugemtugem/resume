/**
 * Regras puras dos canais de publicação (blog, Instagram e LinkedIn): o que cada aprovação agenda, a pausa de um
 * canal e o resumo que aparece nos cards da Agenda. Sem banco nem rede, para poder ser testado direto.
 */

export const CANAIS = ["blog", "instagram", "linkedin"] as const;
export type Canal = (typeof CANAIS)[number];

export const NOME_DO_CANAL: Record<Canal, string> = { blog: "Blog", instagram: "Instagram", linkedin: "LinkedIn" };

/** Lê os canais marcados no formulário. Valor desconhecido é ignorado. */
export function canaisPedidos(valores: string[]): Record<Canal, boolean> {
    return { blog: valores.includes("blog"), instagram: valores.includes("instagram"), linkedin: valores.includes("linkedin") };
}

/**
 * A pausa do Instagram fica na tabela config. Sem nada gravado ela vale como ligada: o painel nasceu assim em
 * 10/12/2026, com o app da Meta restrito, e só o dono desliga.
 */
export function pausaLigada(valorGuardado: string | undefined | null): boolean {
    return valorGuardado === undefined || valorGuardado === null ? true : valorGuardado !== "0";
}

export interface EstadoDoRoteiro {
    /** Existe post do blog com o mesmo nome. */
    temPost: boolean;
    /** O post tem a linha "Rascunho: sim". */
    postRascunho: boolean;
    /** O post já está no ar: mudar a data dele o tiraria do site. */
    postNoAr: boolean;
    /** O roteiro tem a seção linkedin. */
    temLinkedin: boolean;
    instagramPausado: boolean;
    /** Horário em que o carrossel saiu (ou "agora"), ou null se nunca saiu. Vem de jaSaiuNaRede. */
    carrosselSaiu: string | null;
    linkedinSaiu: string | null;
}

export type Decisao = { fazer: true } | { fazer: false; motivo: "nao-pedido" | "nao-existe" | "rascunho" | "no-ar" | "pausado" | "ja-saiu" };

/**
 * Decide, canal por canal, o que uma aprovação agenda. Cada canal é decidido sozinho: o motivo que segura um
 * não segura os outros. O que já saiu numa rede nunca é agendado de novo, com qualquer combinação de caixas.
 */
export function planoDeAprovacao(pedido: Record<Canal, boolean>, estado: EstadoDoRoteiro): Record<Canal, Decisao> {
    const blog: Decisao = !pedido.blog
        ? { fazer: false, motivo: "nao-pedido" }
        : !estado.temPost
          ? { fazer: false, motivo: "nao-existe" }
          : estado.postRascunho
            ? { fazer: false, motivo: "rascunho" }
            : estado.postNoAr
              ? { fazer: false, motivo: "no-ar" }
              : { fazer: true };
    const instagram: Decisao = !pedido.instagram
        ? { fazer: false, motivo: "nao-pedido" }
        : estado.carrosselSaiu
          ? { fazer: false, motivo: "ja-saiu" }
          : estado.instagramPausado
            ? { fazer: false, motivo: "pausado" }
            : { fazer: true };
    const linkedin: Decisao = !pedido.linkedin
        ? { fazer: false, motivo: "nao-pedido" }
        : !estado.temLinkedin
          ? { fazer: false, motivo: "nao-existe" }
          : estado.linkedinSaiu
            ? { fazer: false, motivo: "ja-saiu" }
            : { fazer: true };
    return { blog, instagram, linkedin };
}

/** Caixas do formulário de aprovação: o que aparece, o que já vem marcado e o que fica travado, com o porquê. */
export function caixasDeAprovacao(estado: EstadoDoRoteiro): { canal: Canal; marcada: boolean; travada: boolean; nota: string }[] {
    const caixas: { canal: Canal; marcada: boolean; travada: boolean; nota: string }[] = [];
    if (estado.temPost) {
        const nota = estado.postRascunho ? "O post tem a linha Rascunho: sim." : estado.postNoAr ? "O post já está no ar e não é alterado." : "";
        caixas.push({ canal: "blog", marcada: !nota, travada: Boolean(nota), nota });
    }
    const notaIg = estado.carrosselSaiu ? "O carrossel já saiu e não é agendado de novo." : estado.instagramPausado ? "Instagram pausado. Publique à mão ou desligue a pausa na página do Instagram." : "";
    caixas.push({ canal: "instagram", marcada: !notaIg, travada: Boolean(notaIg), nota: notaIg });
    if (estado.temLinkedin) {
        const nota = estado.linkedinSaiu ? "O post já saiu e não é agendado de novo." : "";
        caixas.push({ canal: "linkedin", marcada: !nota, travada: Boolean(nota), nota });
    }
    return caixas;
}

export interface Peca {
    status: string;
    /** Horário marcado, ou o da publicação se já saiu. */
    quando: string;
}

/** De cada peça de um roteiro, vale a que ainda vai sair (erro primeiro); se não houver, a última que saiu. */
export function pecaQueVale(linhas: { status: string; quando_utc: string; publicado_em?: string | null }[]): Peca | null {
    const escolhida = linhas.find((l) => l.status === "erro") ?? linhas.find((l) => l.status === "agendado" || l.status === "publicando") ?? linhas.find((l) => l.status === "publicado");
    if (!escolhida) return null;
    return { status: escolhida.status, quando: escolhida.status === "publicado" && escolhida.publicado_em ? escolhida.publicado_em : escolhida.quando_utc };
}

export type Situacao = "erro" | "pendencia" | "aprovar" | "agendado" | "rascunho" | "publicado";
/** O que pede ação vem primeiro. */
export const ORDEM_DAS_SITUACOES: Situacao[] = ["erro", "pendencia", "aprovar", "agendado", "rascunho", "publicado"];

/** Situação de um roteiro dentro de um canal. "principal" é a peça que define se ele já foi aprovado ali. */
export function situacaoNoCanal(dados: { comPendencia: boolean; principal: Peca | null; pecas: (Peca | null)[] }): Situacao {
    const pecas = dados.pecas.filter((p): p is Peca => Boolean(p));
    if (dados.comPendencia) return "pendencia";
    if (pecas.some((p) => p.status === "erro")) return "erro";
    if (!dados.principal) return "aprovar";
    if (pecas.some((p) => p.status === "agendado" || p.status === "publicando")) return "agendado";
    return "publicado";
}

/** Ordena uma lista por situação e, dentro dela, por data: o que vai sair em ordem de saída, o resto do mais novo para o mais antigo. */
export function ordenarPorSituacao<T extends { situacao: Situacao; quando: string }>(itens: T[]): T[] {
    return [...itens].sort((a, b) => {
        const g = ORDEM_DAS_SITUACOES.indexOf(a.situacao) - ORDEM_DAS_SITUACOES.indexOf(b.situacao);
        if (g !== 0) return g;
        // Sem data vai para o fim do grupo: quem tem dia marcado aparece antes.
        if (!a.quando !== !b.quando) return a.quando ? -1 : 1;
        return a.situacao === "agendado" || a.situacao === "aprovar" ? a.quando.localeCompare(b.quando) : b.quando.localeCompare(a.quando);
    });
}

export interface ResumoDoCanal {
    /** Horário do próximo item que vai sair, ou "" se não há nenhum. */
    proximo: string;
    tituloDoProximo: string;
    agendados: number;
    comErro: number;
    /** Agendados com o horário já vencido. Com o canal pausado, é o que sairia de uma vez ao religar. */
    vencidos: number;
}

/** Resumo de uma fila para o card do canal. */
export function resumoDoCanal(fila: { status: string; quando_utc: string; titulo: string }[], agora: number): ResumoDoCanal {
    const agendados = fila.filter((p) => p.status === "agendado" || p.status === "publicando").sort((a, b) => a.quando_utc.localeCompare(b.quando_utc));
    return {
        proximo: agendados[0]?.quando_utc ?? "",
        tituloDoProximo: agendados[0]?.titulo ?? "",
        agendados: agendados.length,
        comErro: fila.filter((p) => p.status === "erro").length,
        vencidos: agendados.filter((p) => p.status === "agendado" && Date.parse(p.quando_utc) <= agora).length,
    };
}

/**
 * Religar um canal pausado com item vencido na fila publicaria tudo no ciclo seguinte, de uma vez e fora de hora.
 * Devolve a mensagem que impede, ou "" se pode religar.
 */
export function impedimentoParaReligar(fila: { status: string; quando_utc: string }[], agora: number): string {
    const vencidos = fila.filter((p) => p.status === "agendado" && Date.parse(p.quando_utc) <= agora).length;
    if (vencidos === 0) return "";
    return `${vencidos === 1 ? "Há 1 item agendado com o horário vencido" : `Há ${vencidos} itens agendados com o horário vencido`}. Com a pausa desligada, ${vencidos === 1 ? "ele sairia" : "eles sairiam"} na próxima verificação. Cancele ou mude o horário antes.`;
}
