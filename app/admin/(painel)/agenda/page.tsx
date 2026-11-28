import { agendaDoBlog, horaAtual, ultimoBatimento } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/admin/sessao";
import { utcParaBrasilia } from "@/lib/admin/seguranca";
import Link from "next/link";
import { CATEGORIAS, todosOsPosts } from "@/lib/blog";
import { roteirosSociais } from "@/lib/social";
import { enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { acaoAprovar, acaoDesaprovar } from "../acoes";
import { ControlesDaLista, Paginacao, SemResultado } from "../lista";
import { PainelDoRoteiro } from "../social/[slug]/painel";
import { BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../tabela";

function batimentoTexto(): { texto: string; atrasado: boolean } {
    const b = ultimoBatimento();
    if (!b) return { texto: "Agendador: ainda não rodou nenhuma vez.", atrasado: true };
    const minutos = Math.round((Date.now() - Date.parse(b.em)) / 60e3);
    return { texto: `Agendador: última verificação há ${minutos} min. ${b.linha}`, atrasado: minutos > 15 };
}

const ROTULO: Record<string, { texto: string; cor: string }> = {
    rascunho: { texto: "Rascunho", cor: "bg-[var(--border-color)]/40 text-[var(--text-secondary)]" },
    pendente: { texto: "Aguardando aprovação", cor: "bg-amber-500/15 text-amber-500" },
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
};

export default async function AgendaPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const agenda = agendaDoBlog();
    const agora = horaAtual();
    const posts = todosOsPosts().sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));
    const batimento = batimentoTexto();
    const comCarrossel = new Map(roteirosSociais().map((r) => [r.slug, { slides: r.roteiro.slides.length, reels: Boolean(r.roteiro.reels), linkedin: Boolean(r.roteiro.linkedin) }]));
    const estadoDe = (post: (typeof posts)[number]) => {
        const linha = agenda[post.slug];
        const aprovado = linha && (linha.status === "aprovado" || linha.status === "publicado");
        return post.rascunho ? "rascunho" : aprovado && Date.parse(linha.quando_utc) <= agora ? "publicado" : aprovado ? "agendado" : "pendente";
    };
    const parametros = await searchParams;
    const pedido = lerPedido(parametros, "a");
    const resultado = filtrarEPaginar(posts, pedido, { texto: (p) => `${p.titulo} ${p.slug} ${CATEGORIAS[p.categoria].nome} ${p.descricao} ${p.resumo}`, grupo: estadoDe, porPagina: 10 });
    const lista = { base: "/admin/agenda", prefixo: "a", parametros, ancora: "posts" };
    const abrir = String(parametros.abrir || "");

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Agenda do blog</h1>
                    <p className="text-[var(--text-secondary)]">Aprove o post com data e hora. Ele entra no site sozinho quando o horário chegar.</p>
                </div>
                <p className={`text-sm px-4 py-2 rounded-lg border ${batimento.atrasado ? "border-amber-500/50 text-amber-500" : "border-[var(--border-color)] text-[var(--text-secondary)]"}`}>
                    {batimento.texto}
                </p>
            </div>

            {posts.length === 0 ? (
                <p className="text-[var(--text-secondary)]">Nenhum post na pasta content/blog.</p>
            ) : (
                <section id="posts" className="scroll-mt-24" aria-label="Posts do blog">
                    <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="posts" rotuloDaBusca="Buscar por título, assunto ou categoria" filtros={[["pendente", "Aguardando aprovação"], ["agendado", "Agendados"], ["publicado", "Publicados"], ["rascunho", "Rascunhos"]]} />
                    {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                    {resultado.itens.length > 0 && (
                        <Tabela rotulo="Posts do blog">
                            {resultado.itens.map((post) => {
                                const linha = agenda[post.slug];
                                const estado = estadoDe(post);
                                const aprovado = estado === "agendado" || estado === "publicado";
                                const quando = linha?.quando_utc ?? post.publicadoEm;
                                const id = `post-${post.slug}`;
                                const aberta = abrir === post.slug;
                                const pecas = comCarrossel.get(post.slug);
                                return (
                                    <Linha
                                        key={post.slug}
                                        id={id}
                                        titulo={post.titulo}
                                        detalhe={`${CATEGORIAS[post.categoria].nome}${pecas ? ` · com carrossel de ${pecas.slides} slides${pecas.reels ? ", Reels" : ""}${pecas.linkedin ? " e LinkedIn" : ""}` : " · só o post do blog"}`}
                                        aviso={estado === "rascunho" ? "Tem a linha Rascunho: sim. Tire a linha do arquivo para poder aprovar." : undefined}
                                        quando={estado === "pendente" ? `Sugerido: ${dataCurta(post.publicadoEm)}` : estado === "rascunho" ? "Sem data" : dataCurta(quando)}
                                        selo={<Selo texto={ROTULO[estado].texto} cor={ROTULO[estado].cor} />}
                                        acoes={
                                            estado === "rascunho" ? null : (
                                                <>
                                                    <BotaoDaSanfona id={id} href={enderecoDaSanfona("/admin/agenda", parametros, aberta ? "" : post.slug, id)} aberta={aberta} rotulo={estado === "pendente" ? "Aprovar" : "Mudar horário"} primario />
                                                    {estado === "agendado" && (
                                                        <form action={acaoDesaprovar}>
                                                            <input type="hidden" name="slug" value={post.slug} />
                                                            <button type="submit" className={botaoSimples}>
                                                                Desaprovar
                                                            </button>
                                                        </form>
                                                    )}
                                                    {estado === "publicado" && (
                                                        <Link href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                            Ver no blog
                                                        </Link>
                                                    )}
                                                </>
                                            )
                                        }
                                        painel={
                                            aberta && estado !== "rascunho" ? (
                                                <div className="space-y-6">
                                                    <div>
                                                        <h4 className="text-base font-bold mb-1">{pecas ? "Só o post do blog" : "Post do blog"}</h4>
                                                        <p className="text-sm text-[var(--text-secondary)] mb-3">
                                                            {estado === "publicado" && `No ar desde ${dataCurta(quando)}. Mudar a data para o futuro tira o post do site até lá.`}
                                                            {estado === "agendado" && `Entra no ar em ${dataCurta(quando)}.`}
                                                            {estado === "pendente" && (pecas ? "Para aprovar o post junto com o carrossel, use o bloco Aprovar, mais abaixo." : "Escolha a data e a hora e aprove.")}
                                                        </p>
                                                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                                                            <form action={acaoAprovar} className="flex flex-col sm:flex-row sm:items-end gap-3">
                                                                <input type="hidden" name="slug" value={post.slug} />
                                                                <div>
                                                                    <label htmlFor={`quando-${post.slug}`} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                                                                        Data e hora (Brasília)
                                                                    </label>
                                                                    <input
                                                                        id={`quando-${post.slug}`}
                                                                        name="quando"
                                                                        type="datetime-local"
                                                                        required
                                                                        defaultValue={utcParaBrasilia(quando)}
                                                                        className="min-h-11 px-3 rounded-lg bg-[var(--bg-primary)] border-2 border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
                                                                    />
                                                                </div>
                                                                <button type="submit" className={pecas && !aprovado ? botaoSimples : botaoPrimario}>
                                                                    {aprovado ? "Salvar nova data" : "Aprovar só o post"}
                                                                </button>
                                                            </form>
                                                            {estado === "publicado" && (
                                                                <form action={acaoDesaprovar}>
                                                                    <input type="hidden" name="slug" value={post.slug} />
                                                                    <button type="submit" className={botaoSimples}>
                                                                        Desaprovar e tirar do ar
                                                                    </button>
                                                                </form>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {pecas && <PainelDoRoteiro slug={post.slug} embutido />}
                                                </div>
                                            ) : undefined
                                        }
                                    />
                                );
                            })}
                        </Tabela>
                    )}
                    <Paginacao {...lista} resultado={resultado} oQue="posts" />
                </section>
            )}
        </div>
    );
}
