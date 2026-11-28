/**
 * Regras dos links curtos (rugemtugem.dev/r/<código>). O link conta o clique e leva para uma página do
 * próprio site, com a origem marcada (utm) para aparecer separada nas métricas.
 */

export interface LinkCurto {
    codigo: string;
    titulo: string;
    /** Caminho do próprio site, como "/casos" ou "/#contact". */
    destino: string;
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
}

/** Códigos que já são usados por páginas ou que confundiriam quem lê o endereço. */
const RESERVADOS = ["admin", "api", "novo", "editar"];
const UTM = /^[a-z0-9_.-]{0,60}$/;

/** Deixa o código como ele vai no endereço: minúsculas, sem acento, só letras, números e hífen. */
export function limparCodigo(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
}

export function codigoValido(codigo: string): boolean {
    return /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(codigo) && !RESERVADOS.includes(codigo);
}

/**
 * O destino é sempre um caminho do próprio site. Endereço de fora não entra: um encurtador que leva para
 * qualquer lugar serve para golpe com o nome do site. Painel e API também ficam de fora.
 */
export function destinoValido(destino: string): boolean {
    if (!/^\/(?!\/)[A-Za-z0-9\-._~/%?&=#+:@,;!$'()*]*$/.test(destino) || destino.length > 300) return false;
    if (destino.includes("\\") || destino.includes("//")) return false;
    const caminho = destino.split(/[?#]/)[0];
    return !/^\/(admin|api|r|s|m)(\/|$)/.test(caminho);
}

export function problemasDoLink(link: LinkCurto): string[] {
    const problemas: string[] = [];
    if (link.titulo.trim().length < 2) problemas.push("Dê um nome ao link, para achar na lista.");
    if (!codigoValido(link.codigo)) problemas.push("O código usa de 1 a 40 letras minúsculas, números e hífen, sem começar nem terminar com hífen.");
    if (!destinoValido(link.destino)) problemas.push("O destino precisa ser um caminho do próprio site, começando com barra: /casos, /blog ou /#contact.");
    for (const [nome, valor] of [["origem", link.utm_source], ["meio", link.utm_medium], ["campanha", link.utm_campaign]] as const) {
        if (!UTM.test(valor)) problemas.push(`O campo ${nome} usa só letras minúsculas, números, hífen, ponto e sublinhado.`);
    }
    if ((link.utm_medium || link.utm_campaign) && !link.utm_source) problemas.push("Com meio ou campanha preenchidos, preencha também a origem.");
    return problemas;
}

/** Para onde o link leva de fato: o destino com os utm, antes da âncora. O que o destino já tiver de utm é trocado. */
export function enderecoFinal(link: Pick<LinkCurto, "destino" | "utm_source" | "utm_medium" | "utm_campaign">): string {
    const corta = (texto: string, sinal: string): [string, string] => {
        const i = texto.indexOf(sinal);
        return i < 0 ? [texto, ""] : [texto.slice(0, i), texto.slice(i + 1)];
    };
    const [semAncora, ancora] = corta(link.destino, "#");
    const [caminho, consulta] = corta(semAncora, "?");
    const parametros = new URLSearchParams(consulta);
    for (const [chave, valor] of [["utm_source", link.utm_source], ["utm_medium", link.utm_medium], ["utm_campaign", link.utm_campaign]]) {
        if (valor) parametros.set(chave, valor);
    }
    const texto = parametros.toString();
    return `${caminho}${texto ? `?${texto}` : ""}${ancora ? `#${ancora}` : ""}`;
}

/** Links que já nascem cadastrados: os da bio e os dos destaques do Instagram. */
export const LINKS_INICIAIS: LinkCurto[] = [
    { codigo: "diagnostico", titulo: "Bio: diagnóstico gratuito", destino: "/#contact", utm_source: "instagram", utm_medium: "bio", utm_campaign: "diagnostico" },
    { codigo: "casos", titulo: "Bio: casos de clientes", destino: "/casos", utm_source: "instagram", utm_medium: "bio", utm_campaign: "casos" },
    { codigo: "blog", titulo: "Bio: blog", destino: "/blog", utm_source: "instagram", utm_medium: "bio", utm_campaign: "blog" },
    { codigo: "servicos", titulo: "Bio: serviços", destino: "/servicos", utm_source: "instagram", utm_medium: "bio", utm_campaign: "servicos" },
    { codigo: "comece", titulo: "Destaque Comece aqui", destino: "/#contact", utm_source: "instagram", utm_medium: "destaque", utm_campaign: "comece-aqui" },
    { codigo: "conversa", titulo: "Destaque Diagnóstico", destino: "/#contact", utm_source: "instagram", utm_medium: "destaque", utm_campaign: "diagnostico" },
    { codigo: "frentes", titulo: "Destaque Serviços", destino: "/servicos", utm_source: "instagram", utm_medium: "destaque", utm_campaign: "servicos" },
];
