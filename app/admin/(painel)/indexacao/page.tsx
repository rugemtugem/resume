import { exigirAdmin } from "@/lib/admin/sessao";
import { filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { configuracaoDoGoogle } from "@/lib/metricas/google";
import { atualizarIndexacao, indexacaoGuardada } from "@/lib/seo/indexacao";
import { SITE } from "@/lib/seo/paginas";
import { NOME_DO_GRUPO, linkDaInspecao, linkDosSitemaps } from "@/lib/seo/regras";
import type { Grupo } from "@/lib/seo/regras";
import { ControlesDaLista, Paginacao, SemResultado } from "../lista";
import { CopiarLink } from "../social/[slug]/copiar";
import { Selo, botaoPrimario, botaoSimples, dataCurta } from "../tabela";
import { acaoAtualizarIndexacao } from "./acoes";

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
const GRADE = "xl:grid xl:grid-cols-[minmax(0,1fr)_13rem_11rem_12rem] xl:items-center xl:gap-x-6";
const COR: Record<Grupo, string> = {
    indexada: "bg-emerald-500/15 text-emerald-500",
    fora: "bg-red-500/15 text-red-500",
    bloqueada: "bg-red-500/15 text-red-500",
    desconhecida: "bg-amber-500/15 text-amber-500",
    erro: "bg-red-500/15 text-red-500",
    "sem-dados": "bg-[var(--border-color)]/40 text-[var(--text-secondary)]",
};
// Problema primeiro: é o que pede ação.
const ORDEM: Grupo[] = ["fora", "bloqueada", "erro", "desconhecida", "sem-dados", "indexada"];

/** Indexação: o sitemap do site e como o Google vê cada página dele, pela inspeção de URL do Search Console. */
export default async function IndexacaoPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const cfg = configuracaoDoGoogle();
    const configurado = !cfg.falta && Boolean(cfg.site);
    // Primeira visita, ou página nova no sitemap: lê só o que ainda não tem leitura recente.
    let falha = "";
    if (configurado) {
        try {
            await atualizarIndexacao();
        } catch (e) {
            falha = e instanceof Error ? e.message : "Não foi possível consultar o Google.";
        }
    }
    const paginas = indexacaoGuardada().sort((a, b) => ORDEM.indexOf(a.grupo) - ORDEM.indexOf(b.grupo));
    const pedido = lerPedido(parametros, "i");
    const resultado = filtrarEPaginar(paginas, pedido, { texto: (p) => `${p.nome} ${p.caminho} ${p.tipo} ${p.inspecao?.cobertura ?? ""}`, grupo: (p) => p.grupo, porPagina: 15 });
    const lista = { base: "/admin/indexacao", prefixo: "i", parametros, ancora: "paginas" };
    const conta = (g: Grupo) => paginas.filter((p) => p.grupo === g).length;
    const leituras = paginas.map((p) => p.lidaEm).filter(Boolean).sort();
    const sitemap = `${SITE}/sitemap.xml`;
    // "Enviada" na cobertura quer dizer que a página chegou ao Google por um sitemap.
    const jaLido = paginas.some((p) => /^Enviada/i.test(p.inspecao?.cobertura ?? ""));

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Indexação</h1>
                    <p className="text-[var(--text-secondary)]">O sitemap do site e como o Google vê cada página dele. Os dados vêm da inspeção de URL do Search Console.</p>
                </div>
                {configurado && (
                    <form action={acaoAtualizarIndexacao}>
                        <button type="submit" className={botaoSimples}>
                            Consultar o Google agora
                        </button>
                    </form>
                )}
            </div>

            {!configurado && (
                <p className="rounded-xl border border-dashed border-amber-500/60 p-4 text-sm text-amber-500" role="status">
                    O Search Console não está configurado neste ambiente. {cfg.falta || "Falta a variável GSC_SITE."} A lista abaixo mostra as páginas do sitemap, sem a situação no Google.
                </p>
            )}
            {falha && (
                <p className="rounded-xl border border-red-500/50 p-4 text-sm text-red-500" role="alert">
                    A consulta ao Google falhou: {falha}
                </p>
            )}

            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {(
                    [
                        ["No sitemap", paginas.length, "páginas que o site quer no Google"],
                        ["Indexadas", conta("indexada"), "aparecem na busca"],
                        ["Com problema", conta("fora") + conta("bloqueada") + conta("erro"), "fora do índice, bloqueadas ou com erro"],
                        ["Ainda não lidas", conta("desconhecida") + conta("sem-dados"), "o Google ainda não passou por elas"],
                    ] as [string, number, string][]
                ).map(([nome, valor, texto]) => (
                    <li key={nome} className={cartao}>
                        <p className="text-sm font-semibold text-[var(--text-secondary)]">{nome}</p>
                        <p className="text-3xl font-bold tabular-nums mt-1">{valor}</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">{texto}</p>
                    </li>
                ))}
            </ul>

            <section className={cartao} aria-labelledby="titulo-sitemap">
                <h2 id="titulo-sitemap" className="text-xl font-bold mb-2">
                    Sitemap
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                    O site monta o sitemap sozinho, com as {paginas.length} páginas desta lista, e atualiza quando um post entra no ar. O endereço também está no robots.txt. O envio ao Search Console é feito uma vez só, por você: a conta
                    que o painel usa só tem permissão de leitura.
                </p>
                {jaLido && (
                    <p className="text-sm text-emerald-500 mb-4" role="status">
                        O Google já está lendo este sitemap: {paginas.filter((p) => /^Enviada/i.test(p.inspecao?.cobertura ?? "")).length} páginas aparecem como enviadas. Enviar de novo não é necessário, mas deixa o sitemap listado na sua tela do Search Console.
                    </p>
                )}
                <p className="text-sm break-all select-all rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 mb-4">{sitemap}</p>
                <div className="flex flex-wrap items-center gap-3">
                    <CopiarLink texto={sitemap} />
                    <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                        Abrir o sitemap
                    </a>
                    {cfg.site && (
                        <a href={linkDosSitemaps(cfg.site)} target="_blank" rel="noopener noreferrer" className={botaoPrimario}>
                            Enviar no Search Console
                        </a>
                    )}
                </div>
                <ol className="list-decimal pl-5 mt-5 space-y-1 text-sm text-[var(--text-secondary)]">
                    <li>Clique em Enviar no Search Console. Ele abre a tela Sitemaps da propriedade.</li>
                    <li>Em Adicionar um novo sitemap, digite sitemap.xml e clique em Enviar.</li>
                    <li>A situação muda para Processado em alguns minutos ou horas. Não precisa enviar de novo quando sair post novo.</li>
                </ol>
            </section>

            <section id="paginas" className="scroll-mt-24" aria-labelledby="titulo-paginas">
                <h2 id="titulo-paginas" className="text-xl font-bold mb-1">
                    Páginas
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                    {leituras.length > 0 ? `Última consulta ao Google: ${dataCurta(leituras[leituras.length - 1])}. O painel consulta de novo uma vez por dia.` : "Ainda sem consulta ao Google."}
                </p>
                <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="páginas" rotuloDaBusca="Buscar por nome ou endereço" filtros={ORDEM.map((g) => [g, NOME_DO_GRUPO[g]] as [string, string])} />
                {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                {resultado.itens.length > 0 && (
                    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden">
                        <div aria-hidden="true" className={`hidden ${GRADE} px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-sm font-bold text-[var(--text-secondary)]`}>
                            <span>Página</span>
                            <span>Situação no Google</span>
                            <span>Última leitura do Google</span>
                            <span />
                        </div>
                        <ul aria-label="Páginas do sitemap" className="divide-y divide-[var(--border-color)]">
                            {resultado.itens.map((p) => (
                                <li key={p.url} className={`${GRADE} px-5 py-4 space-y-3 xl:space-y-0`}>
                                    <div className="min-w-0">
                                        <h3 className="font-bold leading-snug break-words">{p.nome}</h3>
                                        <p className="text-sm text-[var(--text-secondary)] break-all">
                                            {p.tipo} · {p.caminho || "/"}
                                        </p>
                                        {p.avisos.map((a) => (
                                            <p key={a} className="text-sm text-red-500 mt-1 break-words">
                                                {a}
                                            </p>
                                        ))}
                                    </div>
                                    <div>
                                        <Selo texto={NOME_DO_GRUPO[p.grupo]} cor={COR[p.grupo]} />
                                        {p.inspecao?.cobertura && <p className="text-xs text-[var(--text-secondary)] mt-1">{p.inspecao.cobertura}</p>}
                                    </div>
                                    <p className="text-sm tabular-nums">
                                        <span className="xl:hidden font-semibold text-[var(--text-secondary)]">Última leitura do Google: </span>
                                        {p.inspecao?.rastreadaEm ? dataCurta(p.inspecao.rastreadaEm) : "Nunca"}
                                    </p>
                                    <div className="flex flex-wrap gap-2 xl:justify-end">
                                        {cfg.site && (
                                            <a href={linkDaInspecao(cfg.site, p.inspecao)} target="_blank" rel="noopener noreferrer" className={botaoSimples} aria-label={`Inspecionar ${p.nome} no Search Console`}>
                                                {p.inspecao?.link ? "Inspecionar" : "Abrir o Search Console"}
                                            </a>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <Paginacao {...lista} resultado={resultado} oQue="páginas" />
                <p className="text-sm text-[var(--text-secondary)] mt-4">
                    Para pedir a indexação de uma página, clique em Inspecionar e, no Search Console, em Solicitar indexação. Esse pedido só existe na tela do Google: o painel não consegue fazer por você.
                </p>
            </section>
        </div>
    );
}
