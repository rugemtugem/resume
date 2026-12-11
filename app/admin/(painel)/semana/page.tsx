import Link from "next/link";
import { exigirAdmin } from "@/lib/admin/sessao";
import { diaCurto, inteiro } from "@/lib/metricas/regras";
import { lerRelatorioSemana, listarRelatoriosSemana } from "@/lib/metricas/semana";
import { semanaDeInicio, semanaFechada } from "@/lib/metricas/semana-regras";
import type { KpiSemana, PecaSemana, VereditoPeca } from "@/lib/metricas/semana-regras";
import { acaoGerarRelatorioSemana } from "./acoes";
import { BotaoGerar } from "./botao-gerar";

export const dynamic = "force-dynamic";

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
const botaoAcao =
    "px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--primary-color)] text-white hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)] disabled:opacity-60 disabled:cursor-wait";
const botaoSimples =
    "px-3 py-1.5 rounded-lg text-sm font-semibold border border-[var(--border-color)] hover:border-[var(--primary-color)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)]";

const SELO_VEREDITO: Record<VereditoPeca, { texto: string; classe: string }> = {
    acima: { texto: "Acima", classe: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
    normal: { texto: "Normal", classe: "bg-slate-500/15 text-[var(--text-secondary)]" },
    abaixo: { texto: "Abaixo", classe: "bg-red-500/15 text-red-600 dark:text-red-400" },
    amostra_baixa: { texto: "Amostra baixa", classe: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
};

function dataHoraBrt(iso: string): string {
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) return iso;
    const brt = new Date(ms - 3 * 3600e3).toISOString();
    return `${brt.slice(8, 10)}/${brt.slice(5, 7)}/${brt.slice(0, 4)} às ${brt.slice(11, 16)}`;
}

function CartaoKpi({ k }: { k: KpiSemana }) {
    return (
        <li className={cartao}>
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">{k.nome}</h2>
            {k.indisponivel ? (
                <>
                    <p className="text-2xl font-bold mt-3">Sem dado</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-2">{k.indisponivel}</p>
                </>
            ) : (
                <>
                    <p className="text-4xl font-bold mt-2 tabular-nums">{inteiro(k.atual)}</p>
                    <p className="text-sm mt-1">
                        {k.variacao === null ? (
                            <span className="text-[var(--text-secondary)]">Sem base de comparação na semana anterior.</span>
                        ) : (
                            <>
                                <strong className={k.variacao > 0 ? "text-emerald-600 dark:text-emerald-400" : k.variacao < 0 ? "text-red-600 dark:text-red-400" : ""}>
                                    {k.variacao > 0 ? `Subiu ${k.variacao}%` : k.variacao < 0 ? `Caiu ${Math.abs(k.variacao)}%` : "Igual"}
                                </strong>{" "}
                                <span className="text-[var(--text-secondary)]">contra a semana anterior ({inteiro(k.anterior)})</span>
                            </>
                        )}
                    </p>
                    {k.meta !== null && (
                        <p className="text-xs text-[var(--text-secondary)] mt-2">
                            Meta da semana: {inteiro(k.meta)} ({k.atual >= k.meta ? "batida" : "abaixo"})
                        </p>
                    )}
                </>
            )}
        </li>
    );
}

function TabelaPecas({ pecas }: { pecas: PecaSemana[] }) {
    if (pecas.length === 0) {
        return <p className="text-sm text-[var(--text-secondary)]">Nenhuma publicação registrada nesta semana fechada.</p>;
    }
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-left text-[var(--text-secondary)]">
                        <th scope="col" className="py-2 pr-3 font-semibold">
                            Peça
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold whitespace-nowrap">
                            Veredito
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold text-right whitespace-nowrap">
                            Alcance
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold text-right whitespace-nowrap">
                            Views
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold text-right whitespace-nowrap">
                            Salvos
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold text-right whitespace-nowrap">
                            Compart.
                        </th>
                        <th scope="col" className="py-2 px-2 font-semibold text-right whitespace-nowrap">
                            Tempo médio
                        </th>
                        <th scope="col" className="py-2 pl-2 font-semibold text-right whitespace-nowrap">
                            Cliques
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {pecas.map((p) => {
                        const selo = SELO_VEREDITO[p.veredito];
                        return (
                            <tr key={`${p.canal}-${p.slug}-${p.publicado}`} className="border-t border-[var(--border-color)]">
                                <td className="py-2.5 pr-3 min-w-[14rem]">
                                    <span className="font-semibold block">{p.titulo}</span>
                                    <span className="text-xs text-[var(--text-secondary)]">
                                        {p.canal} · {p.tipo} · {dataHoraBrt(p.publicado)}
                                    </span>
                                </td>
                                <td className="py-2.5 px-2 whitespace-nowrap">
                                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${selo.classe}`}>{selo.texto}</span>
                                </td>
                                <td className="py-2.5 px-2 text-right tabular-nums">{inteiro(p.alcance)}</td>
                                <td className="py-2.5 px-2 text-right tabular-nums">{inteiro(p.views)}</td>
                                <td className="py-2.5 px-2 text-right tabular-nums">{inteiro(p.salvos)}</td>
                                <td className="py-2.5 px-2 text-right tabular-nums">{inteiro(p.compart)}</td>
                                <td className="py-2.5 px-2 text-right tabular-nums">{p.assistido_s !== null ? `${p.assistido_s} s` : "sem dado"}</td>
                                <td className="py-2.5 pl-2 text-right tabular-nums">{inteiro(p.cliques)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default async function SemanaPage({ searchParams }: { searchParams: Promise<{ ini?: string }> }) {
    await exigirAdmin();
    const pedidoIni = (await searchParams).ini?.trim();
    const iniValido = pedidoIni && semanaDeInicio(pedidoIni) ? pedidoIni : undefined;

    const historico = listarRelatoriosSemana(12);
    const registro = iniValido ? lerRelatorioSemana(iniValido) : historico[0] ?? null;
    const proximaFechada = semanaFechada();

    return (
        <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Relatório da semana</h1>
                    {registro ? (
                        <p className="text-[var(--text-secondary)]">
                            Semana fechada de {diaCurto(registro.semana_ini)} a {diaCurto(registro.semana_fim)}. Gerado em {dataHoraBrt(registro.gerado_em)}
                            {registro.enviado_em ? `, enviado por e-mail em ${dataHoraBrt(registro.enviado_em)}.` : ", ainda sem envio por e-mail."}
                        </p>
                    ) : (
                        <p className="text-[var(--text-secondary)]">
                            Fecha todo domingo às 08:00 (Brasília). A semana fechada atual vai de {diaCurto(proximaFechada.ini)} a {diaCurto(proximaFechada.fim)}.
                        </p>
                    )}
                </div>
                <form action={acaoGerarRelatorioSemana}>
                    <BotaoGerar className={botaoAcao} rotulo={registro ? "Gerar novamente" : "Gerar agora"} />
                </form>
            </div>

            {!registro ? (
                <section className={cartao}>
                    <h2 className="text-xl font-bold mb-2">Nenhum relatório salvo ainda</h2>
                    <p className="text-sm text-[var(--text-secondary)]">
                        O primeiro relatório roda sozinho no domingo às 08:00 (Brasília), ou você pode gerar agora pelo botão acima para conferir os números da semana de {diaCurto(proximaFechada.ini)} a{" "}
                        {diaCurto(proximaFechada.fim)}.
                    </p>
                </section>
            ) : (
                <>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {registro.dados.kpis.map((k) => (
                            <CartaoKpi key={k.id} k={k} />
                        ))}
                    </ul>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <section className={cartao} aria-labelledby="titulo-acertos">
                            <h2 id="titulo-acertos" className="text-lg font-bold mb-3">
                                O que funcionou
                            </h2>
                            {registro.dados.acertos.length === 0 ? (
                                <p className="text-sm text-[var(--text-secondary)]">Sem destaque consolidado nesta semana.</p>
                            ) : (
                                <ul className="space-y-2 text-sm">
                                    {registro.dados.acertos.map((item) => (
                                        <li key={item} className="leading-relaxed">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className={cartao} aria-labelledby="titulo-falhas">
                            <h2 id="titulo-falhas" className="text-lg font-bold mb-3">
                                Pontos de atenção
                            </h2>
                            {registro.dados.falhas.length === 0 ? (
                                <p className="text-sm text-[var(--text-secondary)]">Nenhum ponto crítico nesta semana.</p>
                            ) : (
                                <ul className="space-y-2 text-sm">
                                    {registro.dados.falhas.map((item) => (
                                        <li key={item} className="leading-relaxed">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className={cartao} aria-labelledby="titulo-acoes">
                            <h2 id="titulo-acoes" className="text-lg font-bold mb-3">
                                Próximas ações
                            </h2>
                            {registro.dados.acoes.length === 0 ? (
                                <p className="text-sm text-[var(--text-secondary)]">Nenhuma ação pendente.</p>
                            ) : (
                                <ul className="space-y-2 text-sm">
                                    {registro.dados.acoes.map((item) => (
                                        <li key={item} className="leading-relaxed">
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <section className={cartao} aria-labelledby="titulo-pecas">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
                            <h2 id="titulo-pecas" className="text-xl font-bold">
                                Peças publicadas ({registro.dados.pecas.length})
                            </h2>
                            <p className="text-xs text-[var(--text-secondary)]">Amostra mínima de 100 visualizações ou alcance. Reels: bom a partir de 5 s, fraco abaixo de 3 s.</p>
                        </div>
                        <TabelaPecas pecas={registro.dados.pecas} />
                    </section>

                    {registro.dados.pendente_aprovacao.length > 0 && (
                        <section className={cartao} aria-labelledby="titulo-pendentes">
                            <h2 id="titulo-pendentes" className="text-xl font-bold mb-3">
                                Na fila ou aguardando revisão ({registro.dados.pendente_aprovacao.length})
                            </h2>
                            <ul className="space-y-2 text-sm">
                                {registro.dados.pendente_aprovacao.map((p) => (
                                    <li key={`${p.quando}-${p.o_que}`} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 border-t border-[var(--border-color)] first:border-t-0 pt-2 first:pt-0">
                                        <span className="text-xs font-mono text-[var(--text-secondary)] shrink-0">{dataHoraBrt(p.quando)}</span>
                                        <span>{p.o_que}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </>
            )}

            {historico.length > 1 && (
                <section className={cartao} aria-labelledby="titulo-historico">
                    <h2 id="titulo-historico" className="text-xl font-bold mb-3">
                        Semanas anteriores
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {historico.map((item) => {
                            const atual = registro?.semana_ini === item.semana_ini;
                            return (
                                <Link
                                    key={item.semana_ini}
                                    href={`/admin/semana?ini=${item.semana_ini}`}
                                    aria-current={atual ? "page" : undefined}
                                    className={`${botaoSimples} ${atual ? "border-[var(--primary-color)] text-[var(--primary-color)]" : "text-[var(--text-secondary)]"}`}
                                >
                                    {diaCurto(item.semana_ini)} a {diaCurto(item.semana_fim)}
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
}
