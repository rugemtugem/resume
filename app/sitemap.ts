import type { MetadataRoute } from "next";
import { SITE, paginasDoSite } from "@/lib/seo/paginas";

// Montada a cada visita: os posts no ar dependem da agenda, que fica no banco do servidor e não existe na hora do build.
// Com a versão de build guardada, o site ficava sem os posts por cerca de 5 minutos depois de cada deploy.
export const dynamic = "force-dynamic";

/** Sitemap do site: só URLs reais, com data só onde ela é conhecida (posts, índice do blog e página inicial). */
export default function sitemap(): MetadataRoute.Sitemap {
    return paginasDoSite().map((p) => ({
        url: `${SITE}${p.caminho}`,
        ...(p.modificadaEm ? { lastModified: p.modificadaEm } : {}),
        changeFrequency: p.tipo === "Post" ? "yearly" : "monthly",
        priority: p.prioridade,
    }));
}
