import { notFound } from "next/navigation";
import { exigirAdmin } from "@/lib/admin/sessao";
import { roteiroPorSlug } from "@/lib/social";
import { PainelDoRoteiro } from "./painel";

/** Tela própria de um roteiro. O mesmo conteúdo abre dentro das listas, na sanfona de cada linha. */
export default async function RoteiroPage({ params }: { params: Promise<{ slug: string }> }) {
    await exigirAdmin();
    const { slug } = await params;
    if (!roteiroPorSlug(slug)) notFound();
    return <PainelDoRoteiro slug={slug} />;
}
