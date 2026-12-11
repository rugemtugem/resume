import Link from "next/link";
import { agendaDoBlog, horaAtual } from "@/lib/agenda";
import { enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { utcParaBrasilia } from "@/lib/admin/seguranca";
import { exigirAdmin } from "@/lib/admin/sessao";
import { CATEGORIAS, todosOsPosts } from "@/lib/blog";
import { selecionarPostsSemana } from "@/lib/canais/lote";
import { ordenarPorSituacao } from "@/lib/canais/regras";
import type { Situacao } from "@/lib/canais/regras";
import { roteiroPorSlug } from "@/lib/social";
import { acaoAprovar, acaoAprovarSemanaBlog, acaoDesaprovar } from "../../acoes";
import { ControlesDaLista, Paginacao, SemResultado } from "../../lista";
import { BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../../tabela";
import { Cabecalho, SITUACAO, cartao } from "../comum";
import { BotaoAprovarSemana } from "./botao-lote";

const FILTROS: Situacao[] = ["aprovar", "agendado", "rascunho", "publicado"];
const BASE = "/admin/agenda/blog";

/** Blog: só os posts do site. Aprovar com data, mudar a data e desaprovar. Nada aqui agenda rede social. */
export default async function AgendaDoBlogPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const agora = horaAtual();
    const abrir = String(parametros.abrir || "");
    const agenda = agendaDoBlog();

    const itens = ordenarPorSituacao(
        todosOsPosts().map((post) => {
            const linha = agenda[post.slug];
            const aprovado = Boolean(linha && (linha.status === "aprovado" || linha.status === "publicado"));
            const situacao: Situacao = post.rascunho ? "rascunho" : !aprovado ? "aprovar" : Date.parse(linha.quando_utc) <= agora ? "publicado" : "agendado";
            return { post, linha, aprovado, situacao, quando: aprovado ? linha.quando_utc : post.publicadoEm, temRoteiro: Boolean(roteiroPorSlug(post.slug)) };
        }),
    );

    const pedido = lerPedido(parametros, "a");
    const regras = { texto: (i: (typeof itens)[number]) => `${i.post.titulo} ${i.post.slug} ${i.post.descricao ?? ""} ${i.post.resumo ?? ""} ${CATEGORIAS[i.post.categoria].nome}`, grupo: (i: (typeof itens)[number]) => i.situacao, porPagina: 10 };
    // Uma linha aberta pelo endereço pode estar em outra página: a lista vai até a página dela.
    if (abrir && !parametros.ap) {
        const posicao = filtrarEPaginar(itens, { ...pedido, pagina: 1 }, { ...regras, porPagina: itens.length || 1 }).itens.findIndex((i) => i.post.slug === abrir);
        if (posicao >= 0) pedido.pagina = Math.floor(posicao / regras.porPagina) + 1;
    }
    const resultado = filtrarEPaginar(itens, pedido, regras);
    const lista = { base: BASE, prefixo: "a", parametros, ancora: "postagens" };
    const elegiveisSemana = selecionarPostsSemana(todosOsPosts(), agenda, agora);

    return (
        <div className="space-y-8">
            <Cabecalho titulo="Blog" texto="Posts do site. O post entra no ar sozinho na data aprovada. Instagram e LinkedIn têm cada um a sua página." />

            {elegiveisSemana.length > 0 && (
                <section aria-labelledby="titulo-lote-blog" className={`${cartao} flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
                    <div className="space-y-1">
                        <h2 id="titulo-lote-blog" className="text-base font-bold">
                            Aprovação em lote da semana ({elegiveisSemana.length})
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)]">
                            Entram só posts prontos (sem rascunho) com data futura nos próximos 7 dias. Nível 2 (veto automático) está desligado.
                        </p>
                        <ul className="text-xs text-[var(--text-secondary)] list-disc pl-5 pt-1 space-y-0.5">
                            {elegiveisSemana.map((p) => (
                                <li key={p.slug}>
                                    {p.titulo} ({dataCurta(p.publicadoEm)})
                                </li>
                            ))}
                        </ul>
                    </div>
                    <form action={acaoAprovarSemanaBlog} className="shrink-0">
                        <BotaoAprovarSemana total={elegiveisSemana.length} className={`${botaoPrimario} disabled:opacity-60 disabled:cursor-wait`} />
                    </form>
                </section>
            )}

            <section id="postagens" className="scroll-mt-20" aria-label="Posts do blog">
                {itens.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhum post em content/blog.</p>
                ) : (
                    <>
                        <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="posts" rotuloDaBusca="Buscar por título, assunto ou linha" filtros={FILTROS.map((g) => [g, SITUACAO[g].texto] as [string, string])} />
                        {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                        {resultado.itens.length > 0 && (
                            <Tabela rotulo="Posts do blog">
                                {resultado.itens.map(({ post, linha, aprovado, situacao, quando, temRoteiro }) => {
                                    const { slug } = post;
                                    const id = `postagem-${slug}`;
                                    const aberta = abrir === slug;
                                    return (
                                        <Linha
                                            key={slug}
                                            id={id}
                                            titulo={post.titulo}
                                            detalhe={CATEGORIAS[post.categoria].nome}
                                            aviso={situacao === "rascunho" ? "Tem a linha Rascunho: sim. Tire a linha do arquivo para poder aprovar." : undefined}
                                            quando={situacao === "aprovar" || situacao === "rascunho" ? `Sugerido: ${dataCurta(quando)}` : dataCurta(quando)}
                                            selo={<Selo texto={situacao === "publicado" ? "No ar" : SITUACAO[situacao].texto} cor={SITUACAO[situacao].cor} />}
                                            acoes={
                                                situacao === "rascunho" ? null : (
                                                    <>
                                                        <BotaoDaSanfona id={id} href={enderecoDaSanfona(BASE, parametros, aberta ? "" : slug, id)} aberta={aberta} rotulo={situacao === "aprovar" ? "Aprovar" : "Mudar data"} primario={situacao === "aprovar"} />
                                                        {situacao === "publicado" && (
                                                            <Link href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                                Ver no blog
                                                            </Link>
                                                        )}
                                                    </>
                                                )
                                            }
                                            painel={
                                                aberta && situacao !== "rascunho" ? (
                                                    <div className="space-y-4">
                                                        <p className="text-sm text-[var(--text-secondary)]">
                                                            {situacao === "publicado" && `No ar desde ${dataCurta(linha.quando_utc)}. Mudar a data para o futuro tira o post do site até lá.`}
                                                            {situacao === "agendado" && `Entra no ar em ${dataCurta(linha.quando_utc)}.`}
                                                            {situacao === "aprovar" && "Escolha a data e a hora e aprove. Só o post do blog é aprovado aqui."}
                                                        </p>
                                                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                                                            <form action={acaoAprovar} className="flex flex-col sm:flex-row sm:items-end gap-3">
                                                                <input type="hidden" name="slug" value={slug} />
                                                                <div>
                                                                    <label htmlFor={`quando-${slug}`} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                                                                        Data e hora (Brasília)
                                                                    </label>
                                                                    <input
                                                                        id={`quando-${slug}`}
                                                                        name="quando"
                                                                        type="datetime-local"
                                                                        required
                                                                        defaultValue={utcParaBrasilia(linha?.quando_utc ?? post.publicadoEm)}
                                                                        className="min-h-11 px-3 rounded-lg bg-[var(--bg-primary)] border-2 border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
                                                                    />
                                                                </div>
                                                                <button type="submit" className={botaoPrimario}>
                                                                    {aprovado ? "Salvar nova data" : "Aprovar o post"}
                                                                </button>
                                                            </form>
                                                            {aprovado && (
                                                                <form action={acaoDesaprovar}>
                                                                    <input type="hidden" name="slug" value={slug} />
                                                                    <button type="submit" className={botaoSimples}>
                                                                        {situacao === "publicado" ? "Desaprovar e tirar do ar" : "Cancelar a aprovação"}
                                                                    </button>
                                                                </form>
                                                            )}
                                                        </div>
                                                        {temRoteiro && (
                                                            <p className="text-sm text-[var(--text-secondary)]">
                                                                Este post tem roteiro para as redes.{" "}
                                                                <Link href={`/admin/social/${slug}`} className="font-semibold text-[var(--primary-color)] underline underline-offset-4">
                                                                    Aprovar em mais de um canal
                                                                </Link>
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : undefined
                                            }
                                        />
                                    );
                                })}
                            </Tabela>
                        )}
                        <Paginacao {...lista} resultado={resultado} oQue="posts" />
                    </>
                )}
            </section>
        </div>
    );
}
