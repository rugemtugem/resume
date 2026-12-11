import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createHash, timingSafeEqual } from "node:crypto";
import { pegarTrava, publicarVencidos, registrarBatimento, soltarTrava } from "@/lib/agenda";
import { instagramPausado } from "@/lib/canais";
import { banco } from "@/lib/db";
import { manutencaoDiaria, publicarVencidosDoInstagram } from "@/lib/instagram/fila";
import { semToken } from "@/lib/instagram/regras";
import { publicarVencidosDoLinkedin } from "@/lib/linkedin/fila";
import { capturarRedes } from "@/lib/metricas/redes";
import { capturarStoriesRecentes } from "@/lib/instagram/stories";
import { ehHoraDoRelatorioDomingo } from "@/lib/metricas/semana-regras";
import { rotinaRelatorioDomingo } from "@/lib/metricas/semana";
import { renovarLinkedinSePreciso } from "@/lib/linkedin/oauth";
import { atualizarIndexacao } from "@/lib/seo/indexacao";
import { buscarVagasDoAlerta } from "@/lib/crm";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

function autorizado(request: Request): boolean {
    const segredo = process.env.CRON_SECRET || "";
    const recebido = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (segredo.length < 16 || !recebido) return false;
    const resumo = (texto: string) => createHash("sha256").update(texto).digest();
    return timingSafeEqual(resumo(recebido), resumo(segredo));
}

/** Diz se a rotina diária ainda não rodou hoje (dia de Brasília) e marca que rodou. */
function primeiraVezHoje(nome: string): boolean {
    const db = banco();
    if (!db) return false;
    const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    const atual = db.prepare("SELECT dia FROM rotina_diaria WHERE nome = ?").get(nome) as { dia: string } | undefined;
    if (atual?.dia === hoje) return false;
    db.prepare("INSERT INTO rotina_diaria (nome, dia) VALUES (?, ?) ON CONFLICT(nome) DO UPDATE SET dia = excluded.dia").run(nome, hoje);
    return true;
}

/**
 * Tique do agendador, chamado a cada 5 minutos. Na ordem: publica os posts do blog que venceram,
 * publica a fila do Instagram, a do LinkedIn e, uma vez por dia, renova o token, limpa mídias sem uso
 * e guarda as métricas das redes.
 */
export async function POST(request: Request) {
    if (!autorizado(request)) return NextResponse.json({ ok: false }, { status: 401 });
    if (!pegarTrava("tique")) return NextResponse.json({ ok: true, pulado: "já está rodando" });

    try {
        const partes: string[] = [];

        const publicados = publicarVencidos();
        if (publicados.length > 0) {
            for (const caminho of ["/", "/blog", "/blog/rss.xml", "/sitemap.xml", ...publicados.map((slug) => `/blog/${slug}`)]) revalidatePath(caminho);
            partes.push(`Blog: publicou ${publicados.length} (${publicados.join(", ")}).`);
        }

        // Cada rede roda sozinha: se uma quebrar no meio, a outra publica do mesmo jeito.
        // Com o Instagram pausado a fila dele nem é lida: nada sai e nada ganha erro por causa da pausa.
        let instagram = { publicados: 0, erros: 0 };
        if (!instagramPausado()) {
            try {
                instagram = await publicarVencidosDoInstagram();
            } catch (erro) {
                console.error("Instagram:", semToken(erro instanceof Error ? erro.message : String(erro)));
                partes.push("Instagram: a fila não pôde ser lida.");
            }
        }
        if (instagram.publicados > 0) partes.push(`Instagram: publicou ${instagram.publicados}.`);
        if (instagram.erros > 0) partes.push(`Instagram: ${instagram.erros} com erro.`);
        if (instagram.publicados + instagram.erros > 0) revalidatePath("/admin/agenda", "layout");

        let linkedin = { publicados: 0, erros: 0 };
        try {
            linkedin = await publicarVencidosDoLinkedin();
        } catch (erro) {
            console.error("LinkedIn:", semToken(erro instanceof Error ? erro.message : String(erro)));
            partes.push("LinkedIn: a fila não pôde ser lida.");
        }
        if (linkedin.publicados > 0) partes.push(`LinkedIn: publicou ${linkedin.publicados}.`);
        if (linkedin.erros > 0) partes.push(`LinkedIn: ${linkedin.erros} com erro.`);
        if (linkedin.publicados + linkedin.erros > 0) revalidatePath("/admin/agenda", "layout");

        if (primeiraVezHoje("manutencao")) {
            const manutencao = await manutencaoDiaria();
            if (manutencao) partes.push(manutencao);
            const redes = await capturarRedes();
            if (redes) partes.push(redes);
            // Stories expiram em 24h na API da Meta: guarda os números antes de sumirem para o relatório de domingo.
            try {
                const stories = await capturarStoriesRecentes();
                if (stories) partes.push(stories);
            } catch (erro) {
                console.error("Stories:", semToken(erro instanceof Error ? erro.message : String(erro)));
            }
            const renovacao = await renovarLinkedinSePreciso();
            if (renovacao) partes.push(renovacao);
            // Uma vez por dia, pergunta ao Google como cada página do sitemap está no índice.
            try {
                const indexacao = await atualizarIndexacao();
                if (indexacao.lidas + indexacao.erros > 0) {
                    partes.push(`Indexação: ${indexacao.lidas} páginas lidas${indexacao.erros > 0 ? `, ${indexacao.erros} com erro` : ""}.`);
                    revalidatePath("/admin/indexacao");
                }
            } catch (erro) {
                console.error("Indexação:", erro instanceof Error ? erro.message : erro);
            }
        }

        // Alerta de vagas da recolocação: uma busca por dia, o resultado aparece na aba Vagas novas do /crm.
        if (primeiraVezHoje("vagas")) {
            const vagas = await buscarVagasDoAlerta();
            if (vagas.novas + vagas.erros > 0) partes.push(`Vagas: ${vagas.novas} novas${vagas.erros > 0 ? `, ${vagas.erros} buscas com erro` : ""}.`);
        }

        // Domingo a partir das 08:00 (Brasília): fecha a semana anterior, salva no SQLite e envia por e-mail.
        if (ehHoraDoRelatorioDomingo() && primeiraVezHoje("relatorio-semana")) {
            try {
                const relatorio = await rotinaRelatorioDomingo();
                if (relatorio) {
                    partes.push(relatorio);
                    revalidatePath("/admin/semana");
                }
            } catch (erro) {
                console.error("Relatório semanal:", erro instanceof Error ? erro.message : erro);
                partes.push("Relatório semanal: falhou ao gerar.");
            }
        }

        registrarBatimento(partes.length > 0 ? partes.join(" ") : "Nada para publicar.");
        return NextResponse.json({ ok: true, publicados, instagram, linkedin });
    } finally {
        soltarTrava("tique");
    }
}
