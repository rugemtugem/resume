// Regras do CRM da recolocação: o que vale como estado salvo e qual vaga do alerta diário interessa.

/** Termos da busca diária, os mesmos que mais renderam na pesquisa do plano Recoloca 360. */
export const TERMOS_DO_ALERTA = [
    "Especialista em IA e Automação",
    "automação IA",
    "n8n",
    "RevOps",
    "HubSpot",
    "Solutions Engineer",
    "Engenheiro de Soluções",
    "agentes de IA",
    "IA generativa",
];

/** Quantos dias para trás a busca olha. Mais de 1 para não perder nada se um dia falhar. */
export const DIAS_DO_ALERTA = 3;

export type VagaDaBusca = {
    public_slug?: string;
    title?: string;
    company?: string;
    location?: string;
    countries?: string[];
    metros?: string[];
    posted_at?: string;
    closed_at?: string | null;
    enrichment?: { posting_language?: string } | null;
};

export type VagaDoAlerta = { slug: string; titulo: string; empresa: string; local: string; link: string; publicada_em: string; ingles: boolean };

const GRANDE_SP = /s[aã]o paulo|\bsp\b|barueri|osasco|alphaville|santana de parna[ií]ba|santo andr[eé]|s[aã]o bernardo|s[aã]o caetano|guarulhos|diadema|mau[aá]|cotia|tabo[aã]o/i;
const REMOTO = /remot|home.?office|anywhere|latam|^\s*(brazil|brasil)\s*$/i;
const CARGO_BOM = /automa|\bia\b|\bai\b|n8n|revops|revenue op|solu[cç]|solutions|hubspot|integra|agente|agent|\bcrm\b|full.?stack|\bllm|generativ|pr[eé].?vend|presales|pre-sales/i;
const CARGO_FORA = /j[uú]nior|\bjr\b|est[aá]gi|intern\b|trainee|aprendiz|designer|design gr[aá]fico/i;

/** Diz se a vaga entra no alerta: Brasil, Grande SP ou remota, publicada há pouco, aberta e com cargo da busca. */
export function vagaAderente(v: VagaDaBusca, agora: number): boolean {
    if (!v.public_slug || !v.title || !v.posted_at || v.closed_at) return false;
    if (!(v.countries || []).includes("br")) return false;
    const publicada = Date.parse(v.posted_at);
    if (!Number.isFinite(publicada) || agora - publicada > DIAS_DO_ALERTA * 86400e3) return false;
    const local = v.location || "";
    const naGrandeSP = (v.metros || []).includes("São Paulo (BR)") || GRANDE_SP.test(local);
    if (!naGrandeSP && !REMOTO.test(local) && !REMOTO.test(v.title)) return false;
    return CARGO_BOM.test(v.title) && !CARGO_FORA.test(v.title);
}

/** Converte a vaga da busca no formato guardado. O link é a página da vaga no agregador. */
export function paraVagaDoAlerta(v: VagaDaBusca): VagaDoAlerta {
    const slug = String(v.public_slug);
    return {
        slug,
        titulo: String(v.title).trim().slice(0, 200),
        empresa: String(v.company || "").trim().slice(0, 120),
        local: String(v.location || "").trim().slice(0, 120),
        link: `https://freehire.me/jobs/${encodeURIComponent(slug)}`,
        publicada_em: String(v.posted_at).slice(0, 10),
        ingles: v.enrichment?.posting_language === "en",
    };
}

export const STATUS_DA_VAGA = ["nova", "adicionada", "descartada"] as const;

/** Estado salvo do CRM: só aceita o formato que a página grava, com teto de tamanho. */
export function estadoValido(estado: unknown): estado is { oportunidades: unknown[]; atividades: unknown[] } {
    if (!estado || typeof estado !== "object") return false;
    const e = estado as Record<string, unknown>;
    if (!Array.isArray(e.oportunidades) || !Array.isArray(e.atividades)) return false;
    if (e.oportunidades.length > 5000 || e.atividades.length > 50000) return false;
    return e.oportunidades.every((o) => o && typeof o === "object" && typeof (o as Record<string, unknown>).id === "string");
}
