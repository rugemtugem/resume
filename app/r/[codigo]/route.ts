import { contarClique, linkPorCodigo } from "@/lib/links";
import { codigoValido, enderecoFinal } from "@/lib/links/regras";
import { ehRobo } from "@/lib/social/story";

export const dynamic = "force-dynamic";

/**
 * Link curto: rugemtugem.dev/r/<código>. Soma um clique e leva para a página do site, com a origem marcada.
 * Código desconhecido leva para a página inicial. Se o banco falhar, quem clicou também cai na página inicial.
 */
export async function GET(request: Request, { params }: { params: Promise<{ codigo: string }> }) {
    const { codigo } = await params;
    let destino = "/";
    try {
        const link = codigoValido(codigo) ? linkPorCodigo(codigo) : null;
        if (link) {
            destino = enderecoFinal(link);
            if (!ehRobo(request.headers.get("user-agent"))) contarClique(link.codigo);
        }
    } catch (erro) {
        console.error("Link curto:", erro instanceof Error ? erro.message : erro);
    }
    // Location relativo: o navegador resolve no endereço que a pessoa abriu, atrás do proxy ou em localhost.
    return new Response(null, { status: 302, headers: { Location: destino, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
