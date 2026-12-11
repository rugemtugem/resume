import nodemailer from "nodemailer";
import { banco } from "@/lib/db";
import { tokenDaConta } from "@/lib/instagram/fila";
import { lerInsightsDaMidia } from "@/lib/instagram/graph";
import { lerNumerosDoPost } from "@/lib/linkedin/api";
import { tokenDoLinkedin } from "@/lib/linkedin/fila";
import { configuracaoDoGoogle, lerGa4, lerGsc } from "@/lib/metricas/google";
import type { DadosDoGa4, DadosDoGsc } from "@/lib/metricas/google";
import type { Periodo } from "@/lib/metricas/regras";
import {
    analisarSemana,
    ehHoraDoRelatorioDomingo,
    formatarRelatorioEmail,
    montarKpi,
    semanaDeInicio,
    semanaFechada,
} from "@/lib/metricas/semana-regras";
import type { PecaEntrada, PendenciaAprovacao, RelatorioSemana, SemanaFechada } from "@/lib/metricas/semana-regras";

const DIA_MS = 86400e3;

function somaTabelaDia(
    tabela: "lead_dia" | "blog_leitura_dia" | "story_clique" | "link_clique",
    coluna: "total" | "cliques",
    ini: string,
    fim: string,
): number {
    return (
        (banco()
            ?.prepare(`SELECT COALESCE(SUM(${coluna}), 0) AS n FROM ${tabela} WHERE dia BETWEEN ? AND ?`)
            .get(ini, fim) as { n: number } | undefined)?.n ?? 0
    );
}

function somaRede(rede: "ig" | "li", metrica: string, ini: string, fim: string): number {
    return (
        (banco()
            ?.prepare("SELECT COALESCE(SUM(valor), 0) AS n FROM rede_dia WHERE rede = ? AND metrica = ? AND dia BETWEEN ? AND ?")
            .get(rede, metrica, ini, fim) as { n: number } | undefined)?.n ?? 0
    );
}

function intervaloUtc(s: SemanaFechada): { de: string; ate: string } {
    const de = `${s.ini}T03:00:00.000Z`;
    const ate = new Date(Date.parse(`${s.fim}T03:00:00.000Z`) + DIA_MS).toISOString();
    return { de, ate };
}

function paraPeriodo(s: SemanaFechada): Periodo {
    return { dias: 7, inicio: s.ini, fim: s.fim, antInicio: s.antIni, antFim: s.antFim };
}

function coletarPendentesAprovacao(): PendenciaAprovacao[] {
    const db = banco();
    if (!db) return [];
    const lista: PendenciaAprovacao[] = [];

    const blogs = (db
        .prepare("SELECT slug, titulo, quando_utc FROM blog_agenda WHERE status = 'pendente' ORDER BY quando_utc ASC LIMIT 10")
        .all() as { slug: string; titulo: string; quando_utc: string }[] | undefined) ?? [];
    for (const b of blogs) {
        lista.push({ quando: b.quando_utc, o_que: `Blog · ${b.slug} (${b.titulo})` });
    }

    const igs = (db
        .prepare("SELECT tipo, slug, titulo, quando_utc FROM ig_post WHERE status IN ('pendente', 'erro') ORDER BY quando_utc ASC LIMIT 10")
        .all() as { tipo: string; slug: string | null; titulo: string | null; quando_utc: string }[] | undefined) ?? [];
    for (const p of igs) {
        lista.push({ quando: p.quando_utc, o_que: `Instagram (${p.tipo}) · ${p.slug || p.titulo || "sem título"}` });
    }

    const lis = (db
        .prepare("SELECT slug, titulo, quando_utc FROM li_post WHERE status IN ('pendente', 'erro') ORDER BY quando_utc ASC LIMIT 10")
        .all() as { slug: string | null; titulo: string; quando_utc: string }[] | undefined) ?? [];
    for (const p of lis) {
        lista.push({ quando: p.quando_utc, o_que: `LinkedIn · ${p.slug || p.titulo}` });
    }

    return lista.sort((a, b) => a.quando.localeCompare(b.quando));
}

async function coletarPecasDaSemana(s: SemanaFechada): Promise<PecaEntrada[]> {
    const db = banco();
    if (!db) return [];
    const { de, ate } = intervaloUtc(s);
    const pecas: PecaEntrada[] = [];

    const ig = tokenDaConta();
    const postsIg = (db
        .prepare("SELECT tipo, slug, titulo, publicado_em, media_id FROM ig_post WHERE status = 'publicado' AND publicado_em >= ? AND publicado_em < ? ORDER BY publicado_em ASC")
        .all(de, ate) as { tipo: string; slug: string | null; titulo: string | null; publicado_em: string; media_id: string | null }[] | undefined) ?? [];

    for (const post of postsIg) {
        let alcance = 0;
        let views = 0;
        let salvos = 0;
        let compart = 0;
        let assistidoS: number | null = null;
        let cliques = 0;

        if (post.tipo === "story" && post.media_id) {
            const salvo = db
                .prepare("SELECT alcance, views, cliques FROM ig_story_metrica WHERE media_id = ?")
                .get(post.media_id) as { alcance: number; views: number; cliques: number } | undefined;
            if (salvo) {
                alcance = salvo.alcance;
                views = salvo.views;
                cliques = salvo.cliques;
            }
        } else if (ig && post.media_id) {
            try {
                const ins = await lerInsightsDaMidia(post.media_id, ig.token);
                alcance = Number(ins.reach ?? 0);
                views = Number(ins.views ?? ins.plays ?? 0);
                salvos = Number(ins.saved ?? 0);
                compart = Number(ins.shares ?? 0);
                const tempoMs = Number(ins.ig_reels_avg_watch_time ?? 0);
                if (tempoMs > 0) assistidoS = Math.round((tempoMs / 1000) * 10) / 10;
            } catch {
                // segue com zero se a API falhar naquela mídia
            }
        }

        if (post.slug) {
            cliques += (db.prepare("SELECT COALESCE(SUM(cliques), 0) AS n FROM story_clique WHERE slug = ? AND dia BETWEEN ? AND ?").get(post.slug, s.ini, s.fim) as { n: number } | undefined)?.n ?? 0;
        }

        pecas.push({
            canal: "instagram",
            tipo: post.tipo,
            slug: post.slug || post.titulo || "sem-slug",
            titulo: post.titulo || post.slug || "Post do Instagram",
            publicado: post.publicado_em,
            alcance,
            views,
            salvos,
            compart,
            assistido_s: assistidoS,
            cliques,
        });
    }

    const li = tokenDoLinkedin();
    const postsLi = (db
        .prepare("SELECT slug, titulo, publicado_em, post_urn FROM li_post WHERE status = 'publicado' AND publicado_em >= ? AND publicado_em < ? ORDER BY publicado_em ASC")
        .all(de, ate) as { slug: string | null; titulo: string; publicado_em: string; post_urn: string | null }[] | undefined) ?? [];

    for (const post of postsLi) {
        let alcance = 0;
        let compart = 0;
        if (li && post.post_urn) {
            try {
                const ins = await lerNumerosDoPost(li.token, post.post_urn);
                alcance = Number(ins?.IMPRESSION ?? 0);
                compart = Number(ins?.RESHARE ?? 0);
            } catch {
                // LinkedIn sem permissão de leitura segue sem derrubar o relatório
            }
        }
        pecas.push({
            canal: "linkedin",
            tipo: "documento",
            slug: post.slug || post.titulo,
            titulo: post.titulo,
            publicado: post.publicado_em,
            alcance,
            views: alcance,
            salvos: 0,
            compart,
            assistido_s: null,
            cliques: 0,
        });
    }

    const blogs = (db
        .prepare("SELECT slug, titulo, COALESCE(publicado_em, quando_utc) AS pub FROM blog_agenda WHERE status IN ('aprovado', 'publicado') AND COALESCE(publicado_em, quando_utc) >= ? AND COALESCE(publicado_em, quando_utc) < ? ORDER BY pub ASC")
        .all(de, ate) as { slug: string; titulo: string; pub: string }[] | undefined) ?? [];

    for (const post of blogs) {
        const leituras = (db.prepare("SELECT COALESCE(SUM(total), 0) AS n FROM blog_leitura_dia WHERE slug = ? AND dia BETWEEN ? AND ?").get(post.slug, s.ini, s.fim) as { n: number } | undefined)?.n ?? 0;
        pecas.push({
            canal: "blog",
            tipo: "artigo",
            slug: post.slug,
            titulo: post.titulo,
            publicado: post.pub,
            alcance: leituras,
            views: leituras,
            salvos: 0,
            compart: 0,
            assistido_s: null,
            cliques: 0,
        });
    }

    return pecas;
}

export interface RegistroRelatorioSemana {
    semana_ini: string;
    semana_fim: string;
    gerado_em: string;
    enviado_em: string | null;
    dados: RelatorioSemana;
}

export function lerRelatorioSemana(ini?: string): RegistroRelatorioSemana | null {
    const db = banco();
    if (!db) return null;
    const linha = (
        ini
            ? db.prepare("SELECT semana_ini, semana_fim, gerado_em, json, enviado_em FROM relatorio_semana WHERE semana_ini = ?").get(ini)
            : db.prepare("SELECT semana_ini, semana_fim, gerado_em, json, enviado_em FROM relatorio_semana ORDER BY semana_ini DESC LIMIT 1").get()
    ) as { semana_ini: string; semana_fim: string; gerado_em: string; json: string; enviado_em: string | null } | undefined;
    if (!linha) return null;
    try {
        return {
            semana_ini: linha.semana_ini,
            semana_fim: linha.semana_fim,
            gerado_em: linha.gerado_em,
            enviado_em: linha.enviado_em,
            dados: JSON.parse(linha.json) as RelatorioSemana,
        };
    } catch {
        return null;
    }
}

export function listarRelatoriosSemana(limite = 12): RegistroRelatorioSemana[] {
    const db = banco();
    if (!db) return [];
    const linhas = (db
        .prepare("SELECT semana_ini, semana_fim, gerado_em, json, enviado_em FROM relatorio_semana ORDER BY semana_ini DESC LIMIT ?")
        .all(limite) as { semana_ini: string; semana_fim: string; gerado_em: string; json: string; enviado_em: string | null }[] | undefined) ?? [];
    const saida: RegistroRelatorioSemana[] = [];
    for (const l of linhas) {
        try {
            saida.push({ semana_ini: l.semana_ini, semana_fim: l.semana_fim, gerado_em: l.gerado_em, enviado_em: l.enviado_em, dados: JSON.parse(l.json) as RelatorioSemana });
        } catch {
            // ignora registro corrompido
        }
    }
    return saida;
}

/** Gera o relatório da semana fechada (ou de um domingo específico), no formato comum v1, e guarda no SQLite. */
export async function gerarRelatorioSemana(opcoes: { ini?: string; agora?: Date; salvar?: boolean } = {}): Promise<RelatorioSemana> {
    const agora = opcoes.agora ?? new Date();
    const sem = opcoes.ini ? semanaDeInicio(opcoes.ini) : semanaFechada(agora);
    if (!sem) throw new Error(`Data inicial inválida: "${opcoes.ini}". Use AAAA-MM-DD.`);

    const periodo = paraPeriodo(sem);
    const cfg = configuracaoDoGoogle();
    let ga4: DadosDoGa4 | null = null;
    let gsc: DadosDoGsc | null = null;
    let faltaGa4 = cfg.falta || (cfg.propriedade ? "" : "GA4_PROPERTY_ID não configurada");
    let faltaGsc = cfg.falta || (cfg.site ? "" : "GSC_SITE não configurada");

    const [rGa4, rGsc] = await Promise.allSettled([
        faltaGa4 ? Promise.reject(new Error(faltaGa4)) : lerGa4(cfg, periodo),
        faltaGsc ? Promise.reject(new Error(faltaGsc)) : lerGsc(cfg, periodo),
    ]);
    if (rGa4.status === "fulfilled") ga4 = rGa4.value;
    else faltaGa4 = faltaGa4 || (rGa4.reason instanceof Error ? rGa4.reason.message : "GA4 indisponível");
    if (rGsc.status === "fulfilled") gsc = rGsc.value;
    else faltaGsc = faltaGsc || (rGsc.reason instanceof Error ? rGsc.reason.message : "GSC indisponível");

    const contatosAtual = somaTabelaDia("lead_dia", "total", sem.ini, sem.fim);
    const contatosAnt = somaTabelaDia("lead_dia", "total", sem.antIni, sem.antFim);
    const blogAtual = somaTabelaDia("blog_leitura_dia", "total", sem.ini, sem.fim);
    const blogAnt = somaTabelaDia("blog_leitura_dia", "total", sem.antIni, sem.antFim);
    const cliquesAtual = somaTabelaDia("link_clique", "cliques", sem.ini, sem.fim) + somaTabelaDia("story_clique", "cliques", sem.ini, sem.fim);
    const cliquesAnt = somaTabelaDia("link_clique", "cliques", sem.antIni, sem.antFim) + somaTabelaDia("story_clique", "cliques", sem.antIni, sem.antFim);
    const alcanceIgAtual = somaRede("ig", "reach", sem.ini, sem.fim);
    const alcanceIgAnt = somaRede("ig", "reach", sem.antIni, sem.antFim);

    const kpis = [
        montarKpi("contatos", "Pedidos de contato", contatosAtual, contatosAnt, 2),
        montarKpi("visitas_blog", "Leituras do blog", blogAtual, blogAnt, null),
        montarKpi("cliques_links", "Cliques em /r/ e /s/", cliquesAtual, cliquesAnt, null),
        montarKpi("alcance_instagram", "Alcance no Instagram", alcanceIgAtual, alcanceIgAnt, null),
        montarKpi("sessoes_ga4", "Visitas (GA4)", ga4?.atual.sessoes ?? 0, ga4?.anterior.sessoes ?? 0, null, faltaGa4),
        montarKpi("cliques_google", "Cliques no Google (GSC)", gsc?.atual.cliques ?? 0, gsc?.anterior.cliques ?? 0, null, faltaGsc),
    ];

    const pecasBrutas = await coletarPecasDaSemana(sem);
    const pendentes = coletarPendentesAprovacao();
    const { pecas, acertos, falhas, acoes } = analisarSemana(kpis, pecasBrutas, pendentes);

    const relatorio: RelatorioSemana = {
        versao: 1,
        projeto: "rugemtugem",
        gerado_em: agora.toISOString(),
        semana: { ini: sem.ini, fim: sem.fim },
        kpis,
        pecas,
        acertos,
        falhas,
        acoes,
        pendente_aprovacao: pendentes,
    };

    if (opcoes.salvar !== false) {
        banco()
            ?.prepare(
                `INSERT INTO relatorio_semana (semana_ini, semana_fim, gerado_em, json)
                 VALUES (?, ?, ?, ?)
                 ON CONFLICT(semana_ini) DO UPDATE SET semana_fim = excluded.semana_fim, gerado_em = excluded.gerado_em, json = excluded.json`,
            )
            .run(sem.ini, sem.fim, relatorio.gerado_em, JSON.stringify(relatorio));
    }

    return relatorio;
}

/** Envia o relatório semanal por SMTP (mesmo transporte do formulário de contato). */
export async function enviarRelatorioSemanaEmail(rel: RelatorioSemana): Promise<{ enviado: boolean; motivo: string }> {
    const pass = process.env.SMTP_PASS || "";
    if (!pass) return { enviado: false, motivo: "SMTP_PASS não configurado" };

    const porta = Number(process.env.SMTP_PORT) || 587;
    const usuario = process.env.SMTP_USER || "contato@rugemtugem.dev";
    const destino = process.env.RELATORIO_EMAIL_TO || usuario;
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "mail.rugemtugem.dev",
        port: porta,
        secure: porta === 465,
        requireTLS: porta !== 465,
        auth: { user: usuario, pass },
        tls: { rejectUnauthorized: process.env.SMTP_VALIDAR_CERTIFICADO === "sim" },
    });

    const { assunto, texto, html } = formatarRelatorioEmail(rel);
    await transporter.sendMail({
        from: `"Painel Rugemtugem" <${usuario}>`,
        to: destino,
        subject: assunto,
        text: texto,
        html,
    });

    banco()?.prepare("UPDATE relatorio_semana SET enviado_em = ? WHERE semana_ini = ?").run(new Date().toISOString(), rel.semana.ini);
    return { enviado: true, motivo: `enviado para ${destino}` };
}

/** Rotina de domingo (a partir das 08:00 de Brasília): gera, salva e envia por e-mail uma vez por semana. */
export async function rotinaRelatorioDomingo(agora = new Date()): Promise<string> {
    if (!ehHoraDoRelatorioDomingo(agora)) return "";
    const sem = semanaFechada(agora);
    const existente = lerRelatorioSemana(sem.ini);
    if (existente?.enviado_em) return "";

    const rel = existente?.dados ?? (await gerarRelatorioSemana({ ini: sem.ini, agora }));
    try {
        const envio = await enviarRelatorioSemanaEmail(rel);
        return `Relatório semanal (${sem.ini} a ${sem.fim}): gerado${envio.enviado ? " e enviado por e-mail" : ` (${envio.motivo})`}.`;
    } catch (erro) {
        console.error("Relatório semanal (e-mail):", erro instanceof Error ? erro.message : erro);
        return `Relatório semanal (${sem.ini} a ${sem.fim}): gerado, mas o e-mail falhou.`;
    }
}
