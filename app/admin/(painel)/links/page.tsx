import { exigirAdmin } from "@/lib/admin/sessao";
import { enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { todosOsLinks } from "@/lib/links";
import { enderecoFinal } from "@/lib/links/regras";
import { ControlesDaLista, Paginacao, SemResultado } from "../lista";
import { CopiarLink } from "../social/[slug]/copiar";
import { BotaoDaSanfona, botaoSimples } from "../tabela";
import { acaoApagarLink } from "./acoes";
import { FormularioDoLink } from "./formulario";

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
const GRADE = "xl:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_8rem_16rem] xl:items-center xl:gap-x-6";

/** Links curtos: rugemtugem.dev/r/<código>. Cada um conta os cliques e marca a origem para as métricas. */
export default async function LinksPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const abrir = String(parametros.abrir || "");
    const site = (process.env.SITE_URL || "https://rugemtugem.dev").replace(/\/+$/, "");
    const curto = site.replace(/^https?:\/\//, "");
    const links = todosOsLinks();
    const pedido = lerPedido(parametros, "l");
    const resultado = filtrarEPaginar(links, pedido, { texto: (l) => `${l.titulo} ${l.codigo} ${l.destino} ${l.utm_source} ${l.utm_medium} ${l.utm_campaign}`, grupo: (l) => l.utm_medium || "sem-meio", porPagina: 12 });
    const lista = { base: "/admin/links", prefixo: "l", parametros, ancora: "lista" };
    const meios = [...new Set(links.map((l) => l.utm_medium || "sem-meio"))].sort();
    const total = links.reduce((soma, l) => soma + l.cliques, 0);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Links curtos</h1>
                <p className="text-[var(--text-secondary)]">
                    Um endereço curto para pôr na bio, no destaque ou em uma mensagem. Ele conta os cliques e leva para a página do site com a origem marcada, para aparecer separada em Métricas.
                </p>
            </div>

            <section className={cartao} aria-labelledby="titulo-novo-link">
                <h2 id="titulo-novo-link" className="text-xl font-bold mb-4">
                    Novo link
                </h2>
                <FormularioDoLink site={curto} />
            </section>

            <section id="lista" className="scroll-mt-24" aria-labelledby="titulo-lista-de-links">
                <h2 id="titulo-lista-de-links" className="text-xl font-bold mb-4">
                    Links criados
                </h2>
                {links.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhum link ainda. Crie o primeiro no formulário acima.</p>
                ) : (
                    <>
                        <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="links" rotuloDaBusca="Buscar por nome, código ou destino" filtros={meios.map((m) => [m, m === "sem-meio" ? "Sem meio" : m] as [string, string])} />
                        {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                        {resultado.itens.length > 0 && (
                            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden">
                                <div aria-hidden="true" className={`hidden ${GRADE} px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-sm font-bold text-[var(--text-secondary)]`}>
                                    <span>Link</span>
                                    <span>Leva para</span>
                                    <span>Cliques</span>
                                    <span />
                                </div>
                                <ul aria-label="Links curtos" className="divide-y divide-[var(--border-color)]">
                                    {resultado.itens.map((l) => {
                                        const id = `link-${l.codigo}`;
                                        const aberta = abrir === l.codigo;
                                        return (
                                            <li key={l.codigo} id={id} className="scroll-mt-24">
                                                <div className={`${GRADE} px-5 py-4 space-y-3 xl:space-y-0`}>
                                                    <div className="min-w-0">
                                                        <h3 className="font-bold leading-snug break-words">{l.titulo}</h3>
                                                        <p className="text-sm text-[var(--primary-color)] font-semibold break-all select-all">
                                                            {curto}/r/{l.codigo}
                                                        </p>
                                                    </div>
                                                    <p className="text-sm text-[var(--text-secondary)] break-all">
                                                        <span className="xl:hidden font-semibold">Leva para: </span>
                                                        {enderecoFinal(l)}
                                                    </p>
                                                    <p className="text-sm tabular-nums">
                                                        <span className="xl:hidden font-semibold text-[var(--text-secondary)]">Cliques: </span>
                                                        <strong>{l.cliques}</strong>
                                                        <span className="block text-xs text-[var(--text-secondary)]">{l.cliques30} em 30 dias</span>
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 xl:justify-end">
                                                        <CopiarLink texto={`${site}/r/${l.codigo}`} />
                                                        <BotaoDaSanfona id={id} href={enderecoDaSanfona("/admin/links", parametros, aberta ? "" : l.codigo, id)} aberta={aberta} rotulo="Editar" />
                                                    </div>
                                                </div>
                                                {aberta && (
                                                    <div id={`${id}-painel`} className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-6 space-y-5" role="region" aria-label={`Editar ${l.titulo}`}>
                                                        <FormularioDoLink link={l} site={curto} />
                                                        <form action={acaoApagarLink} className="pt-4 border-t border-[var(--border-color)]">
                                                            <input type="hidden" name="codigo" value={l.codigo} />
                                                            <p className="text-sm text-[var(--text-secondary)] mb-3">Apagar tira o link do ar e apaga a contagem dele. Quem clicar no endereço antigo cai na página inicial.</p>
                                                            <button type="submit" className={botaoSimples}>
                                                                Apagar este link
                                                            </button>
                                                        </form>
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                        <Paginacao {...lista} resultado={resultado} oQue="links" />
                        <p className="text-sm text-[var(--text-secondary)] mt-4">
                            {total} {total === 1 ? "clique" : "cliques"} em todos os links. Visitas de robôs e de prévias de link não entram na conta.
                        </p>
                    </>
                )}
            </section>
        </div>
    );
}
