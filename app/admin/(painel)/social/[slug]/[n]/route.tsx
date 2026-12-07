import { adminLogado } from "@/lib/admin/sessao";
import { roteiroPorSlug } from "@/lib/social";
import { imagemDoSlide } from "@/lib/social/slide";
import { roteiroDoLinkedin } from "@/lib/linkedin/regras";

export const dynamic = "force-dynamic";

/** Prévia de um slide do carrossel (1080 x 1350). Com ?rede=linkedin, o card do LinkedIn. Só para quem está logado no painel. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string; n: string }> }) {
    if (!(await adminLogado())) return new Response("Entre no painel para ver a prévia.", { status: 401 });
    const { slug, n } = await params;
    const arquivo = roteiroPorSlug(slug);
    const indice = Number(n) - 1;
    if (!arquivo) return new Response("Slide não encontrado", { status: 404 });
    const rede = new URL(request.url).searchParams.get("rede") === "linkedin" ? "linkedin" : "instagram";
    // No LinkedIn a prévia segue o PDF que vai ao ar, sem o card do convite.
    const roteiro = rede === "linkedin" ? roteiroDoLinkedin(arquivo.roteiro) : arquivo.roteiro;
    if (!Number.isInteger(indice) || indice < 0 || indice >= roteiro.slides.length) return new Response("Slide não encontrado", { status: 404 });

    const imagem = imagemDoSlide(roteiro, indice, rede);
    return new Response(await imagem.arrayBuffer(), { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
}
