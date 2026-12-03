/**
 * Regras da tela de indexação: traduz o que a inspeção de URL do Search Console devolve em uma situação
 * que dá para ler de relance e filtrar.
 */

export interface Inspecao {
    veredito: string;
    cobertura: string;
    robots: string;
    indexacao: string;
    busca: string;
    rastreadaEm: string;
    canonicaDoGoogle: string;
    canonicaDoSite: string;
    /** Endereço do resultado desta inspeção no Search Console, como a API devolve. Só ele abre a página certa. */
    link: string;
}

export type Grupo = "indexada" | "fora" | "bloqueada" | "desconhecida" | "erro" | "sem-dados";

export const NOME_DO_GRUPO: Record<Grupo, string> = {
    indexada: "Indexada",
    fora: "Fora do índice",
    bloqueada: "Bloqueada",
    desconhecida: "O Google ainda não conhece",
    erro: "Erro na consulta",
    "sem-dados": "Sem dados",
};

/** Lê o bloco indexStatusResult da resposta da API. Campo que faltar vira texto vazio. */
export function lerInspecao(resposta: unknown): Inspecao {
    const r = ((resposta as { inspectionResult?: { indexStatusResult?: Record<string, unknown> } })?.inspectionResult?.indexStatusResult ?? {}) as Record<string, unknown>;
    const t = (chave: string) => (typeof r[chave] === "string" ? (r[chave] as string) : "");
    const bruto = (resposta as { inspectionResult?: { inspectionResultLink?: unknown } })?.inspectionResult?.inspectionResultLink;
    // Só vale um endereço do próprio Search Console.
    const link = typeof bruto === "string" && bruto.startsWith("https://search.google.com/search-console/") ? bruto : "";
    return { veredito: t("verdict"), cobertura: t("coverageState"), robots: t("robotsTxtState"), indexacao: t("indexingState"), busca: t("pageFetchState"), rastreadaEm: t("lastCrawlTime"), canonicaDoGoogle: t("googleCanonical"), canonicaDoSite: t("userCanonical"), link };
}

const semBarra = (url: string) => url.replace(/\/+$/, "");

/** Em qual grupo a página cai e o que vale avisar sobre ela. */
export function situacaoDaPagina(i: Inspecao | null, erro = ""): { grupo: Grupo; avisos: string[] } {
    if (erro) return { grupo: "erro", avisos: [erro] };
    if (!i || !i.veredito) return { grupo: "sem-dados", avisos: [] };
    const avisos: string[] = [];
    if (i.canonicaDoGoogle && i.canonicaDoSite && semBarra(i.canonicaDoGoogle) !== semBarra(i.canonicaDoSite)) {
        avisos.push(`O Google escolheu outro endereço como principal: ${i.canonicaDoGoogle}`);
    }
    if (i.busca && !["SUCCESSFUL", "PAGE_FETCH_STATE_UNSPECIFIED"].includes(i.busca)) avisos.push(`O Google não conseguiu abrir a página (${i.busca}).`);
    if (i.robots === "DISALLOWED") return { grupo: "bloqueada", avisos: ["O robots.txt impede a leitura desta página.", ...avisos] };
    if (i.indexacao.startsWith("BLOCKED")) return { grupo: "bloqueada", avisos: ["A página pede para não ser indexada (noindex).", ...avisos] };
    if (i.veredito === "PASS") return { grupo: "indexada", avisos };
    // Página que o Google nunca leu: a API devolve NEUTRAL, sem data de leitura.
    if (!i.rastreadaEm && i.veredito === "NEUTRAL") return { grupo: "desconhecida", avisos };
    return { grupo: "fora", avisos };
}

/**
 * Endereço que abre a inspeção da página no Search Console. O Google identifica cada inspeção por um código
 * próprio, que só a API devolve: montar o endereço com a URL da página leva a um erro 404 do Google.
 * Sem o código (leitura antiga ou falha), o link abre a propriedade, e a URL é colada na busca de lá.
 */
export function linkDaInspecao(site: string, inspecao: Inspecao | null): string {
    return inspecao?.link || `https://search.google.com/search-console?resource_id=${site}`;
}

/** Endereço da tela de sitemaps do Search Console para a propriedade. Os dois-pontos do "sc-domain:" vão como estão. */
export function linkDosSitemaps(site: string): string {
    return `https://search.google.com/search-console/sitemaps?resource_id=${site}`;
}
