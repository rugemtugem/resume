import { banco } from "@/lib/db";
import { configuracaoDoGoogle, inspecionarUrl } from "@/lib/metricas/google";
import { SITE, paginasDoSite } from "./paginas";
import type { PaginaDoSite } from "./paginas";
import { lerInspecao, situacaoDaPagina } from "./regras";
import type { Grupo, Inspecao } from "./regras";

export interface PaginaIndexada extends PaginaDoSite {
    url: string;
    lidaEm: string;
    inspecao: Inspecao | null;
    grupo: Grupo;
    avisos: string[];
}

/** Uma leitura vale por 20 horas: a rotina diária renova, e abrir a tela não gasta consulta à toa. */
const VALIDADE_MS = 20 * 3600e3;
const EM_PARALELO = 4;

// A página inicial vai com barra no fim, que é como o Google guarda o endereço dela.
const urlDe = (p: PaginaDoSite) => (p.caminho === "" ? `${SITE}/` : `${SITE}${p.caminho}`);

/** O que está guardado de cada página do sitemap, sem consultar o Google. */
export function indexacaoGuardada(): PaginaIndexada[] {
    const linhas = (banco()?.prepare("SELECT url, lida_em, dados, erro FROM indexacao").all() as { url: string; lida_em: string; dados: string; erro: string }[] | undefined) ?? [];
    const porUrl = new Map(linhas.map((l) => [l.url, l]));
    return paginasDoSite().map((p) => {
        const url = urlDe(p);
        const linha = porUrl.get(url);
        let inspecao: Inspecao | null = null;
        try {
            inspecao = linha && !linha.erro ? (JSON.parse(linha.dados) as Inspecao) : null;
        } catch {
            inspecao = null;
        }
        return { ...p, url, lidaEm: linha?.lida_em ?? "", inspecao, ...situacaoDaPagina(inspecao, linha?.erro ?? "") };
    });
}

/**
 * Consulta o Google para as páginas sem leitura recente (ou para todas, com "forcar") e guarda o resultado.
 * Uma página que falha não derruba as outras: o erro fica guardado na linha dela.
 */
export async function atualizarIndexacao(forcar = false): Promise<{ lidas: number; erros: number; falta: string }> {
    const db = banco();
    const cfg = configuracaoDoGoogle();
    if (!db) return { lidas: 0, erros: 0, falta: "Banco indisponível." };
    if (cfg.falta || !cfg.site) return { lidas: 0, erros: 0, falta: cfg.falta || "Falta a variável GSC_SITE." };

    const agora = Date.now();
    const pendentes = indexacaoGuardada().filter((p) => forcar || !p.lidaEm || agora - Date.parse(p.lidaEm) > VALIDADE_MS || p.grupo === "erro" || (p.inspecao !== null && !p.inspecao.link));
    const guardar = db.prepare("INSERT INTO indexacao (url, lida_em, dados, erro) VALUES (?, ?, ?, ?) ON CONFLICT(url) DO UPDATE SET lida_em = excluded.lida_em, dados = excluded.dados, erro = excluded.erro");
    let lidas = 0;
    let erros = 0;
    for (let i = 0; i < pendentes.length; i += EM_PARALELO) {
        await Promise.all(
            pendentes.slice(i, i + EM_PARALELO).map(async (p) => {
                try {
                    guardar.run(p.url, new Date().toISOString(), JSON.stringify(lerInspecao(await inspecionarUrl(cfg, p.url))), "");
                    lidas++;
                } catch (e) {
                    guardar.run(p.url, new Date().toISOString(), "{}", (e instanceof Error ? e.message : "erro desconhecido").slice(0, 300));
                    erros++;
                }
            }),
        );
    }
    // Páginas que saíram do sitemap não ficam ocupando a tabela.
    const atuais = new Set(paginasDoSite().map(urlDe));
    for (const { url } of db.prepare("SELECT url FROM indexacao").all() as { url: string }[]) if (!atuais.has(url)) db.prepare("DELETE FROM indexacao WHERE url = ?").run(url);
    return { lidas, erros, falta: "" };
}

/** Contagem por situação, para o cartão da página inicial do painel. */
export function resumoDaIndexacao(): { total: number; indexadas: number; comProblema: number; semLeitura: number } {
    const paginas = indexacaoGuardada();
    return {
        total: paginas.length,
        indexadas: paginas.filter((p) => p.grupo === "indexada").length,
        comProblema: paginas.filter((p) => ["fora", "bloqueada", "erro"].includes(p.grupo)).length,
        semLeitura: paginas.filter((p) => p.grupo === "sem-dados").length,
    };
}
