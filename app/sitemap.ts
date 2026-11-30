import type { MetadataRoute } from "next";
import { SITE, paginasDoSite } from "@/lib/seo/paginas";

export const revalidate = 300;

/** Sitemap do site: só URLs reais, com data só onde ela é conhecida (posts, índice do blog e página inicial). */
export default function sitemap(): MetadataRoute.Sitemap {
    return paginasDoSite().map((p) => ({
        url: `${SITE}${p.caminho}`,
        ...(p.modificadaEm ? { lastModified: p.modificadaEm } : {}),
        changeFrequency: p.tipo === "Post" ? "yearly" : "monthly",
        priority: p.prioridade,
    }));
}
