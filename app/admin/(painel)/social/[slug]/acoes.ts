"use server";

import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { exigirAdmin } from "@/lib/admin/sessao";
import { brasiliaParaUtc } from "@/lib/admin/seguranca";
import { agendaDoBlog, aprovarPost } from "@/lib/agenda";
import { jaSaiuNaRede, quandoSaiu, visivelNaAgenda } from "@/lib/admin/seguranca";
import { todosOsPosts } from "@/lib/blog";
import { agendarPost, cancelarCarrosseisDoSlug, cancelarReelsDoSlug, carrosseisDoSlug, reelsDoSlug } from "@/lib/instagram/fila";
import { caminhoDaMidia, salvarDocumento, salvarImagem } from "@/lib/instagram/midia";
import { agendarNoLinkedin, cancelarLinkedinDoSlug, linkedinDoSlug } from "@/lib/linkedin/fila";
import { comLink, roteiroDoLinkedin } from "@/lib/linkedin/regras";
import { instagramPausado } from "@/lib/canais";
import { canaisPedidos, planoDeAprovacao } from "@/lib/canais/regras";
import { roteiroPorSlug } from "@/lib/social";
import { pdfDeImagens } from "@/lib/social/pdf";
import { imagemDoSlide } from "@/lib/social/slide";

export interface Retorno {
    erro: string | null;
    ok: string | null;
}

const MOTIVO: Record<string, string> = {
    "nao-existe": "",
    rascunho: "O post do blog ainda tem a linha Rascunho: sim e não foi aprovado.",
    "no-ar": "O post do blog já está no ar e não foi alterado.",
    pausado: "O Instagram está pausado: nada foi agendado lá.",
};

const PAGINAS = ["/", "/blog", "/blog/rss.xml", "/sitemap.xml", "/admin", "/admin/agenda", "/admin/agenda/blog", "/admin/agenda/instagram", "/admin/agenda/linkedin"];

/**
 * Aprovação de um roteiro, canal por canal. As caixas marcadas no formulário dizem para onde vai: post do blog,
 * carrossel do Instagram e post do LinkedIn (cards próprios em um PDF, que a rede mostra como carrossel).
 * Cada canal é tentado sozinho: se um falha, os outros são agendados do mesmo jeito e a falha aparece na resposta.
 * O agendador publica o blog antes das redes no mesmo ciclo, então o post já está no ar quando o carrossel sai.
 */
export async function acaoAprovarTudo(_anterior: Retorno, dados: FormData): Promise<Retorno> {
    await exigirAdmin();
    const slug = String(dados.get("slug") || "");
    const quando = brasiliaParaUtc(String(dados.get("quando") || ""));
    const arquivo = roteiroPorSlug(slug);
    if (!arquivo) return { erro: "Roteiro não encontrado.", ok: null };
    if (!quando) return { erro: "Escolha a data e a hora.", ok: null };
    if (arquivo.problemas.length > 0) return { erro: `Corrija o arquivo antes de aprovar: ${arquivo.problemas.join(" ")}`, ok: null };

    const pedido = canaisPedidos(dados.getAll("canal").map(String));
    if (!pedido.blog && !pedido.instagram && !pedido.linkedin) return { erro: "Marque pelo menos um canal.", ok: null };

    const post = todosOsPosts().find((p) => p.slug === slug);
    // O que já saiu numa rede não é agendado de novo: aprovar outra vez (para tentar de novo o que deu erro, por
    // exemplo) publicaria em dobro ali. Foi assim que o LinkedIn da planilha saiu duas vezes em 09/12/2026.
    const carrosselSaiu = jaSaiuNaRede(carrosseisDoSlug(slug));
    const linkedinSaiu = jaSaiuNaRede(linkedinDoSlug(slug));
    const plano = planoDeAprovacao(pedido, {
        temPost: Boolean(post),
        postRascunho: Boolean(post?.rascunho),
        postNoAr: visivelNaAgenda(agendaDoBlog()[slug]),
        temLinkedin: Boolean(arquivo.roteiro.linkedin),
        instagramPausado: instagramPausado(),
        carrosselSaiu,
        linkedinSaiu,
    });

    const feitos: string[] = [];
    const avisos: string[] = [];
    const falhas: string[] = [];
    const falhou = (canal: string, e: unknown) => falhas.push(`${canal}: ${e instanceof Error ? e.message : "não foi possível agendar."}`);

    if (plano.blog.fazer && post) {
        try {
            aprovarPost(post.slug, post.titulo, quando);
            feitos.push("Post do blog aprovado.");
        } catch (e) {
            falhou("Blog", e);
        }
    } else if (!plano.blog.fazer && plano.blog.motivo !== "nao-pedido" && MOTIVO[plano.blog.motivo]) avisos.push(MOTIVO[plano.blog.motivo]);

    if (plano.instagram.fazer) {
        try {
            // As imagens são geradas primeiro: se alguma falhar, o carrossel que estava na fila continua lá.
            const nomes: string[] = [];
            for (let i = 0; i < arquivo.roteiro.slides.length; i++) {
                const png = Buffer.from(await imagemDoSlide(arquivo.roteiro, i).arrayBuffer());
                nomes.push(await salvarImagem(png, `${slug}-${i + 1}`));
            }
            const trocados = cancelarCarrosseisDoSlug(slug);
            agendarPost({ tipo: "carrossel", titulo: arquivo.roteiro.tema, slug, midias: nomes, legenda: arquivo.roteiro.legenda, quandoUtc: quando });
            feitos.push(`Carrossel de ${nomes.length} slides agendado.${trocados > 0 ? " O que estava na fila foi trocado por este." : ""}`);
        } catch (e) {
            falhou("Instagram", e);
        }
    } else if (plano.instagram.motivo === "ja-saiu") avisos.push(`O carrossel já saiu no Instagram (${quandoSaiu(carrosselSaiu as string)}) e não foi agendado de novo.`);
    else if (plano.instagram.motivo === "pausado") avisos.push(MOTIVO.pausado);

    if (plano.linkedin.fazer) {
        try {
            const site = process.env.SITE_URL || "https://rugemtugem.dev";
            const caminho = arquivo.roteiro.link || (post ? `/blog/${slug}` : "/");
            // O LinkedIn recebe cards próprios, juntos em um PDF: ele mostra como carrossel, uma página inteira por vez.
            const cards = roteiroDoLinkedin(arquivo.roteiro);
            const paginas = [];
            for (let i = 0; i < cards.slides.length; i++) {
                const png = Buffer.from(await imagemDoSlide(cards, i, "linkedin").arrayBuffer());
                paginas.push({ jpeg: await sharp(png).flatten({ background: "#1a202c" }).jpeg({ quality: 90, progressive: false }).toBuffer(), largura: 1080, altura: 1350 });
            }
            const documento = salvarDocumento(pdfDeImagens(paginas, arquivo.roteiro.tema), `${slug.slice(0, 30)}-linkedin`);
            const trocados = cancelarLinkedinDoSlug(slug);
            agendarNoLinkedin({ titulo: arquivo.roteiro.tema, slug, texto: comLink(arquivo.roteiro.linkedin, site, caminho, slug), midias: [documento], quandoUtc: quando });
            feitos.push(`Post do LinkedIn agendado.${trocados > 0 ? " O que estava na fila foi trocado por este." : ""}`);
        } catch (e) {
            falhou("LinkedIn", e);
        }
    } else if (plano.linkedin.motivo === "ja-saiu") avisos.push(`O post já saiu no LinkedIn (${quandoSaiu(linkedinSaiu as string)}) e não foi agendado de novo.`);

    for (const caminho of [...PAGINAS, `/blog/${slug}`, `/admin/social/${slug}`]) revalidatePath(caminho);
    const nadaFeito = feitos.length === 0;
    return {
        erro: falhas.length > 0 ? falhas.join(" ") : nadaFeito ? `${avisos.join(" ")} Nada foi agendado.`.trim() : null,
        ok: nadaFeito ? null : [...feitos, ...avisos].join(" "),
    };
}

/**
 * Agenda o Reels do roteiro. O vídeo e a capa foram gerados no navegador e já estão na pasta de mídias
 * (enviados por /admin/midia); aqui chegam só os nomes. A legenda é a mesma do carrossel.
 */
export async function acaoAgendarReels(_anterior: Retorno, dados: FormData): Promise<Retorno> {
    await exigirAdmin();
    const slug = String(dados.get("slug") || "");
    const quando = brasiliaParaUtc(String(dados.get("quando") || ""));
    const video = String(dados.get("video") || "");
    const capa = String(dados.get("capa") || "");
    const arquivo = roteiroPorSlug(slug);
    if (!arquivo || !arquivo.roteiro.reels) return { erro: "Este roteiro não tem a seção do Reels.", ok: null };
    if (!quando) return { erro: "Escolha a data e a hora.", ok: null };
    if (arquivo.problemas.length > 0) return { erro: `Corrija o arquivo antes de agendar: ${arquivo.problemas.join(" ")}`, ok: null };
    if (!video.endsWith(".mp4") || !caminhoDaMidia(video) || !capa.endsWith(".jpg") || !caminhoDaMidia(capa)) return { erro: "O vídeo ou a capa não chegaram ao servidor. Gere o vídeo de novo.", ok: null };

    if (instagramPausado()) return { erro: "O Instagram está pausado: o Reels não foi agendado. Baixe o vídeo e publique à mão, ou desligue a pausa na página do Instagram.", ok: null };

    const reelsSaiu = jaSaiuNaRede(reelsDoSlug(slug));
    if (reelsSaiu) return { erro: `O Reels deste roteiro já saiu no Instagram (${quandoSaiu(reelsSaiu)}). Nada foi agendado de novo.`, ok: null };

    try {
        const trocados = cancelarReelsDoSlug(slug);
        agendarPost({ tipo: "reels", titulo: `${arquivo.roteiro.tema} (Reels)`, slug, midias: [video, capa], legenda: arquivo.roteiro.legenda, quandoUtc: quando });
        for (const caminho of ["/admin/agenda", "/admin/agenda/instagram", `/admin/social/${slug}`]) revalidatePath(caminho);
        return { erro: null, ok: `Reels agendado.${trocados > 0 ? " O Reels que estava na fila foi trocado por este." : ""}` };
    } catch (e) {
        return { erro: e instanceof Error ? e.message : "Não foi possível agendar.", ok: null };
    }
}
