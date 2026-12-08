import Link from "next/link";
import { notFound } from "next/navigation";
import { PaginaInterna, ChamadaDiagnostico } from "@/components/layout/pagina-interna";
import { CalendarCheck, ChevronDown, ChevronRight } from "lucide-react";
import { BarraDeLeitura } from "@/components/blog/barra-de-leitura";
import { Compartilhar } from "@/components/blog/compartilhar";
import { CartaoDePost, Etiqueta } from "@/components/blog/lista-de-posts";
import type { PostDaLista } from "@/components/blog/lista-de-posts";
import { IndiceLateral, IndiceRecolhido } from "@/components/blog/indice";
import { CATEGORIAS, capaDoPost, dataPorExtenso, postPorSlug, postsPublicados } from "@/lib/blog";
import { soLinksNoAr } from "@/lib/blog-links";
import { leituras } from "@/lib/blog-views";

export const revalidate = 300;

export function generateStaticParams() {
  return postsPublicados().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = postPorSlug(slug);
  if (!post) return {};
  return {
    title: post.tituloSeo.length <= 47 ? `${post.tituloSeo} | Rugemtugem` : post.tituloSeo,
    description: post.descricao,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: post.rascunho ? { index: false, follow: false } : undefined,
    openGraph: { type: "article", title: post.tituloSeo, description: post.descricao, url: `/blog/${post.slug}`, publishedTime: post.publicadoEm, images: [{ url: capaDoPost(post.slug), width: 1200, height: 630, alt: post.titulo }] },
    twitter: { card: "summary_large_image", title: post.tituloSeo, description: post.descricao, images: [capaDoPost(post.slug)] },
  };
}

const SITE = "https://rugemtugem.dev";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = postPorSlug(slug);
  if (!post) notFound();

  const migalhas = [{ nome: "Início", href: "/" }, { nome: "Blog", href: "/blog" }, { nome: post.titulo }];
  // "Leia também": primeiro os da mesma linha, depois os mais lidos.
  const contagem = leituras();
  // Link para post que ainda não saiu vira texto simples, para ninguém cair em 404.
  const noAr = new Set(postsPublicados().map((p) => p.slug));
  const outros = postsPublicados()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.categoria === post.categoria) - Number(a.categoria === post.categoria) || (contagem[b.slug] || 0) - (contagem[a.slug] || 0))
    .slice(0, 4);
  const url = `${SITE}/blog/${post.slug}`;

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.titulo,
      description: post.descricao,
      datePublished: post.publicadoEm,
      image: `${SITE}${capaDoPost(post.slug)}`,
      articleSection: CATEGORIAS[post.categoria].nome,
      inLanguage: "pt-BR",
      mainEntityOfPage: `${SITE}/blog/${post.slug}`,
      author: { "@id": `${SITE}/#fabio` },
      publisher: { "@id": `${SITE}/#rugemtugem` },
    },
  ];
  if (post.perguntas.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.perguntas.map((p) => ({ "@type": "Question", name: p.pergunta, acceptedAnswer: { "@type": "Answer", text: p.resposta } })),
    });
  }

  const resto: PostDaLista[] = outros.slice(0, 3).map((p) => ({
    slug: p.slug,
    titulo: p.titulo,
    descricao: p.descricao,
    categoria: p.categoria,
    categoriaNome: CATEGORIAS[p.categoria].nome,
    minutos: p.minutos,
    publicadoEm: p.publicadoEm,
    dataTexto: dataPorExtenso(p.publicadoEm),
    leituras: contagem[p.slug] || 0,
    capa: capaDoPost(p.slug),
  }));
  // Texto e índice dividem a mesma grade no topo e no corpo, para o título alinhar com a coluna de leitura.
  const grade = "max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,44rem)_16rem] lg:justify-between gap-x-16";

  return (
    <PaginaInterna migalhas={migalhas}>
      <BarraDeLeitura slug={post.slug} />
      <div className="area-do-post">
        <header>
          <nav aria-label="Caminho de navegação" className="pt-24 md:pt-28 pb-5 px-4 md:px-8 text-sm text-[var(--text-secondary)]">
            <ol className="max-w-6xl mx-auto flex items-center gap-2 min-w-0">
              <li className="shrink-0">
                <Link href="/" className="inline-flex items-center min-h-6 font-semibold text-[var(--text-primary)] underline underline-offset-4">
                  Início
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight className="w-4 h-4" />
              </li>
              <li className="shrink-0">
                <Link href="/blog" className="inline-flex items-center min-h-6 font-semibold text-[var(--text-primary)] underline underline-offset-4">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight className="w-4 h-4" />
              </li>
              {/* No celular o título é cortado com reticências: ele está inteiro no h1 logo abaixo. */}
              <li aria-current="page" className="truncate">
                {post.titulo}
              </li>
            </ol>
          </nav>

          {/* Faixa de destaque: título e autor à esquerda, capa grande à direita, data no canto. */}
          <div className="bg-[var(--bg-secondary)] px-4 md:px-8 py-10 md:py-16">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-8 lg:items-center">
              <div>
                <Etiqueta categoria={post.categoria} nome={CATEGORIAS[post.categoria].nome} />
                <h1 className="mt-5 text-[2rem] md:text-[2.75rem] font-extrabold leading-[1.1] tracking-tight">{post.titulo}</h1>
                <p className="mt-5 text-[var(--text-secondary)]">
                  Escrito por: <span className="font-semibold text-[var(--text-primary)] underline decoration-[var(--secondary-color)] decoration-2 underline-offset-4">Fábio Rugemtugem</span>
                </p>

                {/* Só no desktop: no celular este cartão empurraria o texto, e a chamada do fim da página já cobre. */}
                <div className="hidden lg:flex items-center gap-5 mt-8 p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                  <span className="flex items-center justify-center w-16 h-16 shrink-0 rounded-xl bg-[var(--text-primary)]" aria-hidden="true">
                    <CalendarCheck className="w-8 h-8 text-[var(--bg-primary)]" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Diagnóstico gratuito</p>
                    <p className="mt-1 font-semibold leading-snug">Conte como o processo funciona hoje. Em 30 minutos eu digo o que dá para ligar.</p>
                    <Link
                      href="/#contact"
                      data-cta="post_topo"
                      data-cta-destino="contato"
                      className="inline-flex items-center justify-center min-h-11 mt-3 px-5 rounded-full font-extrabold text-[var(--bg-primary)] bg-[var(--primary-color)] hover:opacity-90 transition-opacity"
                    >
                      Pedir o diagnóstico
                    </Link>
                  </div>
                </div>
              </div>

              <div>
                {/* eslint-disable-next-line @next/next/no-img-element -- miniatura gerada pela rota /blog/capa */}
                <img
                  src={capaDoPost(post.slug)}
                  alt=""
                  width={1200}
                  height={630}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-auto aspect-[1200/630] rounded-2xl"
                />
                <p className="mt-4 flex flex-wrap lg:justify-end gap-x-2 gap-y-1 text-sm text-[var(--text-secondary)]">
                  <span>
                    Publicado: <time dateTime={post.publicadoEm}>{dataPorExtenso(post.publicadoEm)}</time>
                  </span>
                  <span>({post.minutos} min de leitura)</span>
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="pb-16 md:pb-20 px-4 md:px-8">
          <div className={grade}>
            <article className="min-w-0 pt-10 md:pt-14" data-post-conteudo>
              {post.rascunho && (
                <p className="mb-8 rounded-xl border border-dashed border-[var(--primary-color)] p-4 text-sm text-[var(--text-primary)]">
                  Rascunho: este post aparece só em localhost.
                </p>
              )}
              {post.indice.length > 1 && (
                <div className="lg:hidden mb-8">
                  <IndiceRecolhido itens={post.indice} />
                </div>
              )}
              {post.resumo && <p className="post-resumo" dangerouslySetInnerHTML={{ __html: soLinksNoAr(post.resumoHtml, noAr) }} />}

              <div className="post-conteudo mt-8" dangerouslySetInnerHTML={{ __html: soLinksNoAr(post.html, noAr) }} />

              {post.perguntas.length > 0 && (
                <section aria-labelledby="perguntas-frequentes" className="mt-14">
                  <h2 id="perguntas-frequentes" className="text-2xl md:text-3xl font-extrabold tracking-tight mb-6">
                    Perguntas frequentes
                  </h2>
                  <div className="divide-y divide-[var(--border-color)] border-y border-[var(--border-color)]">
                    {post.perguntas.map((p) => (
                      <details key={p.pergunta} className="post-pergunta group">
                        <summary className="flex items-center justify-between gap-4 min-h-14 py-3 cursor-pointer font-semibold text-[var(--text-primary)]">
                          {p.pergunta}
                          <ChevronDown className="w-5 h-5 shrink-0 text-[var(--text-secondary)] motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
                        </summary>
                        <p className="pb-5 text-[var(--text-secondary)] leading-relaxed">{p.resposta}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-12">
                <Compartilhar titulo={post.titulo} url={url} />
              </div>
            </article>

            {/* No celular o índice fica recolhido no começo do texto: a lateral é só do desktop. */}
            <aside className="hidden lg:block pt-14">
              <div className="sticky top-28 space-y-10">
                {post.indice.length > 1 && <IndiceLateral itens={post.indice} />}
              </div>
            </aside>
          </div>
        </div>

        {resto.length > 0 && (
          <section aria-labelledby="leia-tambem" className="py-14 md:py-16 px-4 md:px-8 bg-[var(--bg-secondary)]">
            <div className="max-w-6xl mx-auto">
              <h2 id="leia-tambem" className="text-2xl md:text-3xl font-extrabold tracking-tight mb-8">
                Leia também
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
                {resto.map((p) => (
                  <li key={p.slug}>
                    <CartaoDePost post={p} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>

      <ChamadaDiagnostico local="post" />
      {jsonLd.map((bloco, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(bloco) }} />
      ))}
    </PaginaInterna>
  );
}
