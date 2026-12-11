import { banco } from "@/lib/db";
import { instagramPausado } from "@/lib/canais";
import { tokenDaConta } from "@/lib/instagram/fila";
import { lerInsightsDaMidia } from "@/lib/instagram/graph";
import { semToken } from "@/lib/instagram/regras";

/**
 * O Instagram só entrega métricas de um story por 24 horas. Esta rotina guarda os números
 * dos stories publicados nas últimas 30 horas antes que expirem na API da Meta.
 */
export async function capturarStoriesRecentes(agora = new Date()): Promise<string> {
    if (instagramPausado()) return "";
    const db = banco();
    const ig = tokenDaConta();
    if (!db || !ig) return "";

    const limite = new Date(agora.getTime() - 30 * 3600e3).toISOString();
    const stories = (db
        .prepare("SELECT media_id, slug, publicado_em FROM ig_post WHERE status = 'publicado' AND tipo = 'story' AND media_id IS NOT NULL AND publicado_em >= ? ORDER BY publicado_em DESC LIMIT 20")
        .all(limite) as { media_id: string; slug: string | null; publicado_em: string }[] | undefined) ?? [];

    if (stories.length === 0) return "";

    let guardados = 0;
    let erros = 0;
    const capturadoEm = agora.toISOString();

    for (const s of stories) {
        try {
            const ins = await lerInsightsDaMidia(s.media_id, ig.token);
            const dia = new Date(Date.parse(s.publicado_em) - 3 * 3600e3).toISOString().slice(0, 10);
            const cliques = s.slug
                ? ((db.prepare("SELECT SUM(cliques) AS n FROM story_clique WHERE slug = ? AND dia >= ?").get(s.slug, dia) as { n: number | null } | undefined)?.n ?? 0)
                : 0;
            db.prepare(
                `INSERT INTO ig_story_metrica (media_id, slug, publicado_em, capturado_em, alcance, views, respostas, cliques)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON CONFLICT(media_id) DO UPDATE SET capturado_em = excluded.capturado_em, alcance = excluded.alcance, views = excluded.views, respostas = excluded.respostas, cliques = excluded.cliques`,
            ).run(s.media_id, s.slug ?? "", s.publicado_em, capturadoEm, Math.round(ins.reach ?? 0), Math.round(ins.views ?? 0), Math.round(ins.replies ?? 0), Math.round(cliques));
            guardados++;
        } catch (erro) {
            erros++;
            console.error("Stories:", semToken(erro instanceof Error ? erro.message : "erro", ig.token));
        }
    }

    return guardados > 0 || erros > 0 ? `Stories: ${guardados} medido(s)${erros > 0 ? `, ${erros} erro(s)` : ""}.` : "";
}
