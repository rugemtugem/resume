import { CASOS } from "@/data/casos";
import { SERVICOS } from "@/data/servicos";
import { postsPublicados } from "@/lib/blog";

export const SITE = "https://rugemtugem.dev";

export interface PaginaDoSite {
    caminho: string;
    /** Nome curto para as listas do painel. */
    nome: string;
    tipo: "Página" | "Serviço" | "Caso" | "Post";
    prioridade: number;
    /** Só quando a data é conhecida de verdade. Data inventada no sitemap faz o Google deixar de confiar nela. */
    modificadaEm?: Date;
}

/**
 * Todas as páginas que devem aparecer no Google. É a mesma lista do sitemap.xml e da tela de indexação.
 * Âncoras da home não entram, e o /resume fica de fora (noindex).
 */
export function paginasDoSite(): PaginaDoSite[] {
    const posts = postsPublicados().filter((p) => !p.rascunho);
    // A home e o índice do blog mudam quando sai um post: a data deles é a do post mais novo.
    const maisNovo = posts.reduce<Date | undefined>((maior, p) => (!maior || new Date(p.publicadoEm) > maior ? new Date(p.publicadoEm) : maior), undefined);
    return [
        { caminho: "", nome: "Página inicial", tipo: "Página", prioridade: 1, modificadaEm: maisNovo },
        { caminho: "/servicos", nome: "Serviços", tipo: "Página", prioridade: 0.9 },
        ...SERVICOS.map((s) => ({ caminho: `/servicos/${s.slug}`, nome: s.nome, tipo: "Serviço" as const, prioridade: 0.8 })),
        { caminho: "/casos", nome: "Casos", tipo: "Página", prioridade: 0.9 },
        ...CASOS.map((c) => ({ caminho: `/casos/${c.slug}`, nome: `Caso: ${c.titulo}`, tipo: "Caso" as const, prioridade: 0.8 })),
        { caminho: "/projetos", nome: "Projetos", tipo: "Página", prioridade: 0.8 },
        { caminho: "/diagnostico", nome: "Diagnóstico rápido", tipo: "Página", prioridade: 0.8 },
        { caminho: "/blog", nome: "Blog", tipo: "Página", prioridade: 0.7, modificadaEm: maisNovo },
        ...posts.map((p) => ({ caminho: `/blog/${p.slug}`, nome: p.titulo, tipo: "Post" as const, prioridade: 0.7, modificadaEm: new Date(p.publicadoEm) })),
        { caminho: "/privacidade", nome: "Privacidade", tipo: "Página", prioridade: 0.2 },
    ];
}
