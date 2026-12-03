/**
 * Tira o link de um post para outro post que ainda não está no ar, deixando só o texto.
 * Sem isso, um post publicado antes do outro manda o visitante e o Google para um endereço que responde 404.
 * Quando o post de destino entra no ar, o link volta sozinho.
 */
export function soLinksNoAr(html: string, noAr: ReadonlySet<string>): string {
    return html.replace(/<a href="\/blog\/([a-z0-9-]+)(?:[#?][^"]*)?"[^>]*>([\s\S]*?)<\/a>/g, (tudo, slug: string, texto: string) => (noAr.has(slug) ? tudo : texto));
}
