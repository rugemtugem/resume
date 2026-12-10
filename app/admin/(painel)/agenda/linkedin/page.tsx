import { horaAtual } from "@/lib/agenda";
import { enderecoDaLista, enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { brasiliaParaUtc, utcParaBrasilia } from "@/lib/admin/seguranca";
import { exigirAdmin } from "@/lib/admin/sessao";
import { ORDEM_DAS_SITUACOES, ordenarPorSituacao, pecaQueVale, situacaoNoCanal } from "@/lib/canais/regras";
import { usandoLinkedinFalso } from "@/lib/linkedin/api";
import { contaDoLinkedin, filaDoLinkedin } from "@/lib/linkedin/fila";
import { enderecoDeRetorno, oauthConfigurado, renovaSozinho } from "@/lib/linkedin/oauth";
import { enderecoDoPost } from "@/lib/linkedin/regras";
import { roteirosSociais } from "@/lib/social";
import { acaoCancelarNoLinkedin, acaoDesconectarLinkedin, acaoTentarDeNovoNoLinkedin } from "../../linkedin/acoes";
import { FormularioDeTokenDoLinkedin, FormularioDoLinkedin } from "../../linkedin/formularios";
import { ControlesDaLista, Paginacao, SemResultado } from "../../lista";
import { PainelDoRoteiro } from "../../social/[slug]/painel";
import { Abas, BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../../tabela";
import { AvisoDeTeste, Cabecalho, DA_FILA, NA_FRASE, SITUACAO, Vazio, abaDaFila, abasDaFila, cartao, tituloDeSecao } from "../comum";

const BASE = "/admin/agenda/linkedin";

/** Mensagens fixas da volta da autorização do LinkedIn. O texto nunca vem do endereço, só a chave. */
const RESULTADOS: Record<string, string> = {
    conectado: "ok:Perfil conectado pelo LinkedIn.",
    renova: "ok:Perfil conectado. O LinkedIn entregou a renovação automática: o agendador cuida do token daqui em diante.",
    recusado: "erro:A permissão foi recusada na tela do LinkedIn.",
    pedido: "erro:O pedido não saiu deste painel ou passou de 10 minutos. Clique em conectar de novo.",
    falhou: "erro:O LinkedIn não entregou o token. Confira o Client ID, o Client Secret e o endereço de retorno cadastrado no app.",
};

/** LinkedIn: os posts do perfil, a conta e a fila do canal. Nada aqui mexe no blog nem no Instagram. */
export default async function AgendaDoLinkedinPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const agora = horaAtual();
    const abrir = String(parametros.abrir || "");
    const amanha = utcParaBrasilia(new Date(agora + 24 * 3600e3).toISOString());

    const conta = contaDoLinkedin();
    const dias = conta ? Math.floor((Date.parse(conta.expira_em) - agora) / 86400e3) : 0;
    const comOauth = oauthConfigurado();
    const automatico = renovaSozinho();
    const resultadoDaConta = RESULTADOS[String(parametros.r || "")] || "";

    const fila = filaDoLinkedin();
    const itens = ordenarPorSituacao(
        roteirosSociais()
            .filter((arquivo) => arquivo.roteiro.linkedin)
            .map((arquivo) => {
                const { slug, roteiro } = arquivo;
                const post = pecaQueVale(fila.filter((p) => p.slug === slug));
                const situacao = situacaoNoCanal({ comPendencia: arquivo.problemas.length > 0, principal: post, pecas: [post] });
                const sugerida = roteiro.agendar ? (brasiliaParaUtc(roteiro.agendar) ?? "") : "";
                return { slug, situacao, quando: post ? post.quando : sugerida, titulo: roteiro.tema || slug, detalhe: `${roteiro.categoria || "Sem linha"} · LinkedIn: ${post ? NA_FRASE[post.status] : "sem agendar"}` };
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

    const pedidoDaFila = lerPedido(parametros, "l");
    const aba = parametros.lf ? pedidoDaFila.filtro : "ativos";
    const resFila = filtrarEPaginar(fila, { ...pedidoDaFila, filtro: aba === "todos" ? "" : aba }, { texto: (p) => p.titulo, grupo: (p) => abaDaFila(p.status), porPagina: 8 });
    const listaDaFila = { base: BASE, prefixo: "l", parametros, ancora: "fila" };

    return (
        <div className="space-y-10">
            <Cabecalho titulo="LinkedIn" texto="Posts do seu perfil, com os cards do roteiro em um documento. O que é agendado, cancelado ou falha aqui não muda o blog nem o Instagram." />

            {usandoLinkedinFalso() && <AvisoDeTeste />}

            <section id="conta" className={`${cartao} scroll-mt-20`} aria-labelledby="titulo-conta">
                <h2 id="titulo-conta" className="text-xs font-semibold text-[var(--text-secondary)] mb-2">
                    Conta
                </h2>
                {conta ? (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="min-w-0">
                            <p className="text-lg font-bold break-words">{conta.nome}</p>
                            <p className={`text-sm ${dias <= 10 ? "text-amber-500" : "text-[var(--text-secondary)]"}`}>
                                {dias > 0 ? `Token válido por mais ${dias} dias.` : "O token venceu."}{" "}
                                {automatico ? "O agendador renova sozinho." : comOauth ? "Para renovar, clique em Renovar agora." : dias <= 10 ? "Gere outro token, desconecte e conecte de novo." : "Perto do fim, esta tela avisa."}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {comOauth && (
                                <a href="/admin/linkedin/conectar" className={botaoSimples}>
                                    Renovar agora
                                </a>
                            )}
                            <form action={acaoDesconectarLinkedin}>
                                <button type="submit" className={botaoSimples}>
                                    Desconectar
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {comOauth && (
                            <div>
                                <a href="/admin/linkedin/conectar" className={botaoPrimario}>
                                    Conectar pelo LinkedIn
                                </a>
                                <p className="text-xs text-[var(--text-secondary)] mt-2">Abre a tela de permissão do LinkedIn e volta para cá com o perfil conectado.</p>
                            </div>
                        )}
                        <details open={!comOauth}>
                            <summary className="text-sm font-semibold cursor-pointer">{comOauth ? "Ou cole um token gerado à mão" : "Colar o token de acesso"}</summary>
                            <div className="mt-4">
                                <FormularioDeTokenDoLinkedin />
                            </div>
                        </details>
                        {!comOauth && (
                            <p className="text-xs text-[var(--text-secondary)] break-words">
                                Para conectar e renovar com um clique, configure no servidor as variáveis LINKEDIN_CLIENT_ID e LINKEDIN_CLIENT_SECRET e cadastre no app do LinkedIn o endereço de retorno {enderecoDeRetorno()}
                            </p>
                        )}
                    </div>
                )}
                {resultadoDaConta && (
                    <p role="status" className={`text-sm mt-4 ${resultadoDaConta.startsWith("ok:") ? "text-emerald-500" : "text-red-500"}`}>
                        {resultadoDaConta.replace(/^(ok|erro):/, "")}
                    </p>
                )}
            </section>

            <section id="roteiros" className="scroll-mt-20" aria-labelledby="titulo-roteiros">
                <h2 id="titulo-roteiros" className={`${tituloDeSecao} mb-1`}>
                    Postagens
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">Uma linha por roteiro que tem a seção linkedin. Abrir mostra a prévia do post e o botão de agendar.</p>
                {itens.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhum roteiro com a seção linkedin em content/social.</p>
                ) : (
                    <>
                        <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="postagens" rotuloDaBusca="Buscar por título ou linha" filtros={ORDEM_DAS_SITUACOES.filter((g) => g !== "rascunho").map((g) => [g, SITUACAO[g].texto] as [string, string])} />
                        {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                        {resultado.itens.length > 0 && (
                            <Tabela rotulo="Postagens do LinkedIn" primeira="Roteiro">
                                {resultado.itens.map((item) => {
                                    const id = `roteiro-${item.slug}`;
                                    const aberta = abrir === item.slug;
                                    return (
                                        <Linha
                                            key={item.slug}
                                            id={id}
                                            titulo={item.titulo}
                                            detalhe={item.detalhe}
                                            aviso={item.situacao === "pendencia" ? "O arquivo do roteiro tem pendência. Abra para ver o que corrigir." : item.situacao === "erro" ? "A publicação falhou. Veja o motivo na fila, mais abaixo." : undefined}
                                            quando={!item.quando ? "Sem data" : item.situacao === "aprovar" || item.situacao === "pendencia" ? `Sugerido: ${dataCurta(item.quando)}` : dataCurta(item.quando)}
                                            selo={<Selo texto={SITUACAO[item.situacao].texto} cor={SITUACAO[item.situacao].cor} />}
                                            acoes={<BotaoDaSanfona id={id} href={enderecoDaSanfona(BASE, parametros, aberta ? "" : item.slug, id)} aberta={aberta} rotulo={item.situacao === "agendado" ? "Mudar horário" : item.situacao === "publicado" ? "Abrir" : "Revisar e agendar"} primario={item.situacao !== "publicado"} />}
                                            painel={aberta ? <PainelDoRoteiro slug={item.slug} embutido canal="linkedin" /> : undefined}
                                        />
                                    );
                                })}
                            </Tabela>
                        )}
                        <Paginacao {...lista} resultado={resultado} oQue="postagens" />
                    </>
                )}
            </section>

            <section id="fila" className="scroll-mt-20" aria-labelledby="titulo-fila">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <h2 id="titulo-fila" className={tituloDeSecao}>
                        Fila do LinkedIn
                    </h2>
                    <Abas rotulo="Fila do LinkedIn" atual={aba} opcoes={abasDaFila(fila)} href={(valor) => enderecoDaLista(BASE, parametros, "l", { filtro: valor }, "fila")} />
                </div>
                {resFila.itens.length === 0 ? (
                    <Vazio texto={aba === "ativos" ? "Nada na fila para sair." : "Nada aqui ainda."} />
                ) : (
                    <Tabela rotulo="Fila do LinkedIn">
                        {resFila.itens.map((p) => (
                            <Linha
                                key={p.id}
                                id={`li-${p.id}`}
                                titulo={p.titulo}
                                detalhe={`#${p.id} · ${p.midias.length === 0 ? "só texto" : p.midias[0].endsWith(".pdf") ? "carrossel em documento" : p.midias.length === 1 ? "1 imagem" : `${p.midias.length} imagens`}${p.status !== "publicado" && p.tentativas > 0 ? ` · tentativas: ${p.tentativas} de 3` : ""}`}
                                aviso={p.erro && p.status !== "publicado" ? p.erro : undefined}
                                quando={dataCurta(p.status === "publicado" && p.publicado_em ? p.publicado_em : p.quando_utc)}
                                selo={<Selo texto={DA_FILA[p.status]?.texto ?? p.status} cor={DA_FILA[p.status]?.cor ?? ""} />}
                                acoes={
                                    <>
                                        {p.status === "publicado" && p.post_urn && (
                                            <a href={enderecoDoPost(p.post_urn)} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                Ver no LinkedIn
                                            </a>
                                        )}
                                        {p.status === "erro" && (
                                            <form action={acaoTentarDeNovoNoLinkedin}>
                                                <input type="hidden" name="id" value={p.id} />
                                                <button type="submit" className={botaoPrimario}>
                                                    Tentar de novo
                                                </button>
                                            </form>
                                        )}
                                        {(p.status === "agendado" || p.status === "erro") && (
                                            <form action={acaoCancelarNoLinkedin}>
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
                )}
                <Paginacao {...listaDaFila} resultado={resFila} oQue="posts" />
                {conta && (
                    <details className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <summary className="min-h-11 flex items-center px-5 text-sm font-semibold cursor-pointer">Agendar post avulso no LinkedIn</summary>
                        <div className="p-5 pt-2">
                            <FormularioDoLinkedin dataPadrao={amanha} />
                        </div>
                    </details>
                )}
            </section>
        </div>
    );
}
