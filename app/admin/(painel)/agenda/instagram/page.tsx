import { horaAtual } from "@/lib/agenda";
import { enderecoDaLista, enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { brasiliaParaUtc, utcParaBrasilia } from "@/lib/admin/seguranca";
import { exigirAdmin } from "@/lib/admin/sessao";
import { instagramPausado } from "@/lib/canais";
import { ORDEM_DAS_SITUACOES, ordenarPorSituacao, pecaQueVale, resumoDoCanal, situacaoNoCanal } from "@/lib/canais/regras";
import { PUBLICADO_A_MAO, contaConectada, cotaDaConta, filaDoInstagram } from "@/lib/instagram/fila";
import { usandoApiFalsa } from "@/lib/instagram/graph";
import { linkDoStory, roteirosSociais } from "@/lib/social";
import { acaoCancelar, acaoCancelarVarios, acaoDesconectar, acaoPublicadoAMao, acaoTentarDeNovo } from "../../instagram/acoes";
import { FormularioDeAgendamento, FormularioDeToken } from "../../instagram/formularios";
import { ControlesDaLista, Paginacao, SemResultado } from "../../lista";
import { CopiarLink } from "../../social/[slug]/copiar";
import { PainelDoRoteiro } from "../../social/[slug]/painel";
import { Abas, BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../../tabela";
import { AvisoDeTeste, Cabecalho, DA_FILA, NA_FRASE, SITUACAO, Vazio, abaDaFila, abasDaFila, cartao, tituloDeSecao } from "../comum";
import { PausaDoInstagram } from "../pausa";

const BASE = "/admin/agenda/instagram";

/** Instagram: carrossel, Reels e stories de cada roteiro, a fila do canal e a pausa. Nada aqui mexe no blog nem no LinkedIn. */
export default async function AgendaDoInstagramPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const agora = horaAtual();
    const abrir = String(parametros.abrir || "");
    const amanha = utcParaBrasilia(new Date(agora + 24 * 3600e3).toISOString());
    const pausado = instagramPausado();

    const conta = contaConectada();
    let cota: { usados: number; total: number } | null = null;
    try {
        cota = conta && !pausado ? await cotaDaConta() : null;
    } catch {
        cota = null;
    }
    const dias = conta ? Math.round((Date.parse(conta.expira_em) - agora) / 86400e3) : 0;

    const fila = filaDoInstagram();
    const resumo = resumoDoCanal(fila, agora);
    const vencidos = fila.filter((p) => p.status === "agendado" && Date.parse(p.quando_utc) <= agora).sort((a, b) => a.quando_utc.localeCompare(b.quando_utc));

    const itens = ordenarPorSituacao(
        roteirosSociais().map((arquivo) => {
            const { slug, roteiro } = arquivo;
            const carrossel = pecaQueVale(fila.filter((p) => p.slug === slug && p.tipo === "carrossel"));
            const reels = roteiro.reels ? pecaQueVale(fila.filter((p) => p.slug === slug && p.tipo === "reels")) : null;
            const situacao = situacaoNoCanal({ comPendencia: arquivo.problemas.length > 0, principal: carrossel, pecas: [carrossel, reels] });
            const sugerida = roteiro.agendar ? (brasiliaParaUtc(roteiro.agendar) ?? "") : "";
            const pecas = [carrossel, reels].filter((p) => p !== null);
            const marcadas = pecas.filter((p) => p.status !== "publicado").map((p) => p.quando).sort();
            const passadas = pecas.filter((p) => p.status === "publicado").map((p) => p.quando).sort();
            const quando = situacao === "agendado" || situacao === "erro" ? (marcadas[0] ?? "") : situacao === "publicado" ? (passadas[passadas.length - 1] ?? "") : sugerida;
            const detalhe = [roteiro.categoria || "Sem linha", `Carrossel: ${carrossel ? NA_FRASE[carrossel.status] : "sem agendar"}`, roteiro.reels ? `Reels: ${reels ? NA_FRASE[reels.status] : "sem agendar"}` : ""].filter(Boolean).join(" · ");
            return { slug, arquivo, carrossel, situacao, quando, sugerida, titulo: roteiro.tema || slug, detalhe };
        }),
    );

    const pedido = lerPedido(parametros, "a");
    const regras = { texto: (i: (typeof itens)[number]) => `${i.titulo} ${i.slug} ${i.detalhe}`, grupo: (i: (typeof itens)[number]) => i.situacao, porPagina: 8 };
    if (abrir && !parametros.ap) {
        const posicao = filtrarEPaginar(itens, { ...pedido, pagina: 1 }, { ...regras, porPagina: itens.length || 1 }).itens.findIndex((i) => i.slug === abrir);
        if (posicao >= 0) pedido.pagina = Math.floor(posicao / regras.porPagina) + 1;
    }
    const resultado = filtrarEPaginar(itens, pedido, regras);
    const lista = { base: BASE, prefixo: "a", parametros, ancora: "roteiros" };

    // Stories de ontem até os próximos dez dias. O dia é o do carrossel na fila; com o canal pausado não há fila,
    // então vale a data sugerida no roteiro, que é o dia em que a peça sai à mão.
    const stories = itens
        .filter((i) => i.arquivo.roteiro.slides.length > 0 && i.arquivo.problemas.length === 0)
        .map((i) => {
            const daFila = i.carrossel && i.carrossel.status !== "erro" ? i.carrossel : null;
            const quando = daFila ? daFila.quando : pausado ? i.sugerida : "";
            return { slug: i.slug, titulo: i.titulo, quando, nota: daFila ? (daFila.status === "publicado" ? "carrossel já saiu" : "carrossel agendado") : "data do roteiro", capa: i.arquivo.roteiro.slides[0].titulo.replace(/[[\]]/g, "") };
        })
        .filter((s) => s.quando && Date.parse(s.quando) > agora - 36 * 3600e3 && Date.parse(s.quando) < agora + 10 * 86400e3)
        .sort((a, b) => a.quando.localeCompare(b.quando))
        .slice(0, 8);

    const pedidoDaFila = lerPedido(parametros, "i");
    const aba = parametros.if ? pedidoDaFila.filtro : "ativos";
    const resFila = filtrarEPaginar(fila, { ...pedidoDaFila, filtro: aba === "todos" ? "" : aba }, { texto: (p) => p.titulo, grupo: (p) => abaDaFila(p.status), porPagina: 8 });
    const listaDaFila = { base: BASE, prefixo: "i", parametros, ancora: "fila" };

    return (
        <div className="space-y-10">
            <Cabecalho titulo="Instagram" texto="Carrossel, Reels e stories de cada roteiro. O que é agendado, cancelado ou falha aqui não muda o blog nem o LinkedIn." />

            {usandoApiFalsa() && <AvisoDeTeste />}

            <section id="pausa" className={`${cartao} scroll-mt-20 ${pausado ? "border-amber-500/60" : ""}`} aria-label="Pausa do Instagram">
                <PausaDoInstagram pausado={pausado} />
                {pausado && vencidos.length > 0 && (
                    // Os vencidos travam o interruptor, então o botão de cancelar fica aqui, sem precisar caçar na fila.
                    <div className="mt-4 rounded-lg border border-amber-500/40 p-3">
                        <p className="text-sm font-semibold text-amber-500 mb-2">
                            {vencidos.length === 1 ? "Este item venceu e trava a pausa" : `Estes ${vencidos.length} itens venceram e travam a pausa`}. Cancele para poder desligar:
                        </p>
                        <ul className="flex flex-col gap-2">
                            {vencidos.map((p) => (
                                <li key={p.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
                                    <span className="min-w-0">
                                        <strong>{p.titulo}</strong> · {p.tipo === "reels" ? "Reels" : p.tipo === "carrossel" ? "carrossel" : "imagem"} · {dataCurta(p.quando_utc)}
                                    </span>
                                    <form action={acaoCancelar}>
                                        <input type="hidden" name="id" value={p.id} />
                                        <button type="submit" className={botaoSimples}>
                                            Cancelar
                                        </button>
                                    </form>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {pausado && resumo.agendados + resumo.comErro > 0 && (
                    <p className="text-sm text-amber-500 mt-3">
                        Ainda há {resumo.agendados + resumo.comErro} {resumo.agendados + resumo.comErro === 1 ? "item" : "itens"} na fila. Com a pausa ligada nada sai, mas vale cancelar o que você já publicou à mão.
                    </p>
                )}
            </section>

            <section id="conta" className={`${cartao} scroll-mt-20`} aria-labelledby="titulo-conta">
                <h2 id="titulo-conta" className="text-xs font-semibold text-[var(--text-secondary)] mb-2">
                    Conta
                </h2>
                {conta ? (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="min-w-0">
                            <p className="text-lg font-bold break-all">
                                @{conta.username} {conta.account_type && <span className="ml-1 align-middle inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-500">{conta.account_type}</span>}
                            </p>
                            <p className="text-sm text-[var(--text-secondary)]">
                                {cota ? `${cota.usados} de ${cota.total} publicações nas últimas 24 h. ` : ""}
                                {dias > 3650 ? "Token sem data de vencimento." : `Token válido por mais ${dias} dias.`}
                            </p>
                        </div>
                        <form action={acaoDesconectar}>
                            <button type="submit" className={botaoSimples}>
                                Desconectar
                            </button>
                        </form>
                    </div>
                ) : (
                    <FormularioDeToken />
                )}
            </section>

            <section id="stories" className="scroll-mt-20" aria-labelledby="titulo-stories">
                <h2 id="titulo-stories" className={`${tituloDeSecao} mb-1`}>
                    Stories de hoje e dos próximos dias
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">No celular: baixe a imagem, publique como story, toque no ícone de adesivo, escolha Link, cole o endereço e ponha o adesivo sobre a área tracejada.</p>
                {stories.length === 0 ? (
                    <Vazio texto={pausado ? "Nenhum roteiro com data para os próximos dias." : "Nenhum carrossel agendado para os próximos dias. O story de cada roteiro aparece aqui quando o carrossel dele é agendado."} />
                ) : (
                    <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                        {stories.map((s) => (
                            <li key={s.slug} className="flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                                <p className="text-sm mb-3">
                                    <strong>{dataCurta(s.quando).slice(0, 5)}</strong>
                                    <span className="text-[var(--text-secondary)]">
                                        {" "}
                                        · {s.nota} · {s.titulo}
                                    </span>
                                </p>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`/admin/social/${s.slug}/story`} alt={`Story: ${s.capa}`} width={1080} height={1920} loading="lazy" className="w-full max-w-[220px] mx-auto h-auto rounded-xl border border-[var(--border-color)]" />
                                <div className="flex flex-wrap justify-center gap-2 mt-4">
                                    <a href={`/admin/social/${s.slug}/story?baixar=1`} className={botaoPrimario}>
                                        Baixar imagem
                                    </a>
                                    <a href={`/admin/social/${s.slug}/story`} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                        Ver imagem
                                    </a>
                                </div>
                                <p className="text-xs break-all select-all rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 mt-3">{linkDoStory(s.slug)}</p>
                                <div className="mt-2 flex justify-center">
                                    <CopiarLink texto={linkDoStory(s.slug)} />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section id="roteiros" className="scroll-mt-20" aria-labelledby="titulo-roteiros">
                <h2 id="titulo-roteiros" className={`${tituloDeSecao} mb-1`}>
                    Carrossel e Reels
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                    Uma linha por roteiro. Abrir mostra os slides, o Reels, o story e a legenda.{pausado ? " Com a pausa ligada, as peças ficam aqui para baixar e publicar à mão." : " O carrossel e o Reels são agendados cada um no seu botão."}
                </p>
                {itens.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhum roteiro em content/social.</p>
                ) : (
                    <>
                        <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="roteiros" rotuloDaBusca="Buscar por título ou linha" filtros={ORDEM_DAS_SITUACOES.filter((g) => g !== "rascunho").map((g) => [g, SITUACAO[g].texto] as [string, string])} />
                        {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                        {resultado.itens.length > 0 && (
                            <Tabela rotulo="Roteiros do Instagram" primeira="Roteiro">
                                {resultado.itens.map((item) => {
                                    const id = `roteiro-${item.slug}`;
                                    const aberta = abrir === item.slug;
                                    const aAprovar = item.situacao === "aprovar";
                                    return (
                                        <Linha
                                            key={item.slug}
                                            id={id}
                                            titulo={item.titulo}
                                            detalhe={item.detalhe}
                                            aviso={item.situacao === "pendencia" ? "O arquivo do roteiro tem pendência. Abra para ver o que corrigir." : item.situacao === "erro" ? "Uma publicação falhou. Veja o motivo na fila, mais abaixo." : undefined}
                                            quando={!item.quando ? "Sem data" : aAprovar || item.situacao === "pendencia" ? `Sugerido: ${dataCurta(item.quando)}` : dataCurta(item.quando)}
                                            selo={aAprovar && pausado ? <Selo texto="Publicar à mão" cor="bg-amber-500/15 text-amber-500" /> : <Selo texto={SITUACAO[item.situacao].texto} cor={SITUACAO[item.situacao].cor} />}
                                            acoes={
                                                <>
                                                    {(item.situacao === "aprovar" || item.situacao === "erro") && (
                                                        <form action={acaoPublicadoAMao}>
                                                            <input type="hidden" name="slug" value={item.slug} />
                                                            <button type="submit" className={botaoSimples}>
                                                                Já publiquei à mão
                                                            </button>
                                                        </form>
                                                    )}
                                                    <BotaoDaSanfona id={id} href={enderecoDaSanfona(BASE, parametros, aberta ? "" : item.slug, id)} aberta={aberta} rotulo={pausado ? "Abrir as peças" : item.situacao === "agendado" ? "Mudar horário" : item.situacao === "publicado" ? "Abrir" : "Revisar e agendar"} primario={!pausado && item.situacao !== "publicado"} />
                                                </>
                                            }
                                            painel={aberta ? <PainelDoRoteiro slug={item.slug} embutido canal="instagram" /> : undefined}
                                        />
                                    );
                                })}
                            </Tabela>
                        )}
                        <Paginacao {...lista} resultado={resultado} oQue="roteiros" />
                    </>
                )}
            </section>

            <section id="fila" className="scroll-mt-20" aria-labelledby="titulo-fila">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <h2 id="titulo-fila" className={tituloDeSecao}>
                        Fila do Instagram
                    </h2>
                    <Abas rotulo="Fila do Instagram" atual={aba} opcoes={abasDaFila(fila)} href={(valor) => enderecoDaLista(BASE, parametros, "i", { filtro: valor }, "fila")} />
                </div>
                {resFila.itens.length === 0 ? (
                    <Vazio texto={aba === "ativos" ? "Nada na fila para sair." : "Nada aqui ainda."} />
                ) : (
                    <>
                        {/* As caixinhas ficam nas linhas e apontam para este formulário pelo atributo form: assim não há formulário dentro de formulário. */}
                        {resFila.itens.some((p) => p.status === "agendado" || p.status === "erro") && (
                            <form id="ig-lote" action={acaoCancelarVarios} className="flex justify-end mb-3">
                                <button type="submit" className={botaoSimples}>
                                    Cancelar os marcados
                                </button>
                            </form>
                        )}
                    <Tabela rotulo="Fila do Instagram" primeira="Publicação">
                        {resFila.itens.map((p) => (
                            <Linha
                                key={p.id}
                                id={`ig-${p.id}`}
                                titulo={p.titulo}
                                detalhe={`#${p.id} · ${p.erro === PUBLICADO_A_MAO ? `${p.tipo === "reels" ? "Reels" : "carrossel"}, publicado à mão` : p.tipo === "reels" ? "Reels, 1 vídeo" : p.tipo === "carrossel" ? `carrossel, ${p.midias.length} imagens` : "imagem"}${p.status !== "publicado" && p.tentativas > 0 ? ` · tentativas: ${p.tentativas} de 3` : ""}`}
                                aviso={p.erro && p.status !== "publicado" ? p.erro : undefined}
                                quando={dataCurta(p.status === "publicado" && p.publicado_em ? p.publicado_em : p.quando_utc)}
                                selo={<Selo texto={DA_FILA[p.status]?.texto ?? p.status} cor={DA_FILA[p.status]?.cor ?? ""} />}
                                acoes={
                                    <>
                                        {p.status === "publicado" && p.permalink && (
                                            <a href={p.permalink} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                Ver no Instagram
                                            </a>
                                        )}
                                        {p.status === "erro" && !pausado && (
                                            <form action={acaoTentarDeNovo}>
                                                <input type="hidden" name="id" value={p.id} />
                                                <button type="submit" className={botaoPrimario}>
                                                    Tentar de novo
                                                </button>
                                            </form>
                                        )}
                                        {(p.status === "agendado" || p.status === "erro") && (
                                            <label className="inline-flex items-center gap-2 min-h-11 text-sm">
                                                <input type="checkbox" name="ids" value={p.id} form="ig-lote" className="h-5 w-5" aria-label={`Marcar ${p.titulo} para cancelar`} />
                                                Marcar
                                            </label>
                                        )}
                                        {(p.status === "agendado" || p.status === "erro") && (
                                            <form action={acaoCancelar}>
                                                <input type="hidden" name="id" value={p.id} />
                                                <button type="submit" className={botaoSimples}>
                                                    Cancelar
                                                </button>
                                            </form>
                                        )}
                                    </>
                                }
                            />
                        ))}
                    </Tabela>
                    </>
                )}
                <Paginacao {...listaDaFila} resultado={resFila} oQue="publicações" />
                {conta && !pausado && (
                    <details className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <summary className="min-h-11 flex items-center px-5 text-sm font-semibold cursor-pointer">Agendar publicação avulsa no Instagram</summary>
                        <div className="p-5 pt-2">
                            <FormularioDeAgendamento dataPadrao={amanha} />
                        </div>
                    </details>
                )}
            </section>
        </div>
    );
}
