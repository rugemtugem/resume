import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PaginaInterna, TopoInterno, Faixa, ChamadaDiagnostico } from "@/components/layout/pagina-interna";
import { ListaDePosts, Etiqueta } from "@/components/blog/lista-de-posts";
import type { PostDaLista } from "@/components/blog/lista-de-posts";
import { CATEGORIAS, capaDoPost, dataPorExtenso, postsPublicados } from "@/lib/blog";
import { leituras } from "@/lib/blog-views";

// Montada a cada visita: os posts no ar dependem da agenda, que fica no banco do servidor e não existe na hora do build.
// Com a versão de build guardada, o site ficava sem os posts por cerca de 5 minutos depois de cada deploy.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog de integração de sistemas e dicas de IA | Rugemtugem",
  description:
    "Casos reais e explicações diretas sobre ligar site, WhatsApp e sistemas da empresa, e dicas de quem usa IA para construir sistemas de verdade.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

const MIGALHAS = [{ nome: "Início", href: "/" }, { nome: "Blog" }];

export default function BlogPage() {
  const contagem = leituras();
  const posts: PostDaLista[] = postsPublicados().map((post) => ({
    slug: post.slug,
    titulo: post.titulo,
    descricao: post.descricao,
    categoria: post.categoria,
    categoriaNome: CATEGORIAS[post.categoria].nome,
    minutos: post.minutos,
    publicadoEm: post.publicadoEm,
    dataTexto: dataPorExtenso(post.publicadoEm),
    leituras: contagem[post.slug] || 0,
    capa: capaDoPost(post.slug),
  }));

  // Vitrine: o post mais novo. Ao lado, os mais lidos pelo contador próprio; sem leituras ainda, os recomendados.
  const vitrine = posts[0];
  const resto = posts.slice(1);
  const temLeituras = resto.some((post) => post.leituras > 0);
  const recomendados = new Set(postsPublicados().filter((post) => post.destaque).map((post) => post.slug));
  const lateral = temLeituras
    ? [...resto].sort((a, b) => b.leituras - a.leituras).slice(0, 5)
    : [...resto].sort((a, b) => Number(recomendados.has(b.slug)) - Number(recomendados.has(a.slug))).slice(0, 5);

  return (
    <PaginaInterna migalhas={MIGALHAS}>
      <TopoInterno
        migalhas={MIGALHAS}
        selo="Blog da Rugemtugem"
        titulo="O que eu aprendo"
        destaque="construindo sistemas"
        texto="Duas linhas de conteúdo: o que muda na operação das empresas e como eu uso IA no trabalho."
      />

      {vitrine ? (
        <div className="area-do-blog">
          {/* Vitrine no mesmo desenho do topo do post: título e autor à esquerda, capa grande à direita, data no canto. */}
          <section aria-labelledby="vitrine-titulo" className="bg-[var(--bg-secondary)] px-4 md:px-8 py-10 md:py-16">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-8 lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span className="font-semibold text-[var(--primary-color)]">Mais recente</span>
                  <Etiqueta categoria={vitrine.categoria} nome={vitrine.categoriaNome} />
                </div>
                <h2 id="vitrine-titulo" className="mt-5 text-[1.75rem] md:text-[2.5rem] font-extrabold leading-[1.1] tracking-tight">
                  <Link href={`/blog/${vitrine.slug}`} className="hover:text-[var(--primary-color)] transition-colors">
                    {vitrine.titulo}
                  </Link>
                </h2>
                <p className="mt-5 text-lg text-[var(--text-secondary)] leading-relaxed">{vitrine.descricao}</p>
                <p className="mt-5 text-[var(--text-secondary)]">
                  Escrito por: <span className="font-semibold text-[var(--text-primary)] underline decoration-[var(--secondary-color)] decoration-2 underline-offset-4">Fábio Rugemtugem</span>
                </p>
                {/* O link do botão repete o do título: fica fora da leitura de tela e do teclado para não anunciar duas vezes. */}
                <Link
                  href={`/blog/${vitrine.slug}`}
                  aria-hidden="true"
                  tabIndex={-1}
                  className="inline-flex items-center justify-center gap-2 min-h-11 mt-7 px-6 rounded-full font-extrabold text-[var(--bg-primary)] bg-[var(--primary-color)] hover:opacity-90 transition-opacity"
                >
                  Ler o post
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              </div>

              <div>
                <Link href={`/blog/${vitrine.slug}`} aria-hidden="true" tabIndex={-1} className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura gerada pela rota /blog/capa */}
                  <img src={vitrine.capa} alt="" width={1200} height={630} fetchPriority="high" decoding="async" className="w-full h-auto aspect-[1200/630] rounded-2xl" />
                </Link>
                <p className="mt-4 flex flex-wrap lg:justify-end gap-x-2 gap-y-1 text-sm text-[var(--text-secondary)]">
                  <span>
                    Publicado: <time dateTime={vitrine.publicadoEm}>{vitrine.dataTexto}</time>
                  </span>
                  <span>({vitrine.minutos} min de leitura)</span>
                </p>
              </div>
            </div>
          </section>

          <Faixa largura="max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-12 lg:gap-14">
              <section aria-labelledby="todos-os-posts">
                <h2 id="todos-os-posts" className="text-2xl md:text-3xl font-extrabold tracking-tight mb-6">
                  {resto.length > 0 ? "Mais posts" : "Todos os posts"}
                </h2>
                {/* O post da vitrine não repete aqui: no celular ele apareceria duas vezes seguidas. */}
                {resto.length > 0 ? <ListaDePosts posts={resto} /> : <p className="text-[var(--text-secondary)]">Os próximos posts aparecem aqui.</p>}
              </section>

              <aside aria-labelledby="mais-lidos" className="lg:sticky lg:top-28 lg:self-start">
                <h2 id="mais-lidos" className="text-sm font-semibold text-[var(--primary-color)] uppercase tracking-wider mb-5">
                  {temLeituras ? "Mais lidos" : "Recomendados"}
                </h2>
                {lateral.length === 0 ? (
                  <p className="text-[var(--text-secondary)]">Os próximos posts aparecem aqui.</p>
                ) : (
                  <ol className="divide-y divide-[var(--border-color)] border-y border-[var(--border-color)]">
                    {lateral.map((post, indice) => (
                      <li key={post.slug}>
                        <Link href={`/blog/${post.slug}`} className="group flex gap-4 py-4">
                          <span className="text-lg font-extrabold text-[var(--primary-color)] w-5 shrink-0" aria-hidden="true">
                            {indice + 1}
                          </span>
                          <span>
                            <span className="block font-semibold leading-snug group-hover:text-[var(--primary-color)] transition-colors">{post.titulo}</span>
                            <span className="block text-sm text-[var(--text-secondary)] mt-1">
                              {post.categoriaNome}, {post.minutos} min de leitura
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </aside>
            </div>
          </Faixa>
        </div>
      ) : (
        <Faixa fundo="secundario">
          <p className="text-center text-xl text-[var(--text-secondary)]">Os primeiros posts estão sendo escritos.</p>
        </Faixa>
      )}

      <ChamadaDiagnostico local="blog" />
    </PaginaInterna>
  );
}
