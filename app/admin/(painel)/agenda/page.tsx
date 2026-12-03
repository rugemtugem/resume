import Link from "next/link";
import { agendaDoBlog, horaAtual, registroDoAgendador, ultimoBatimento } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/admin/sessao";
import { brasiliaParaUtc, utcParaBrasilia } from "@/lib/admin/seguranca";
import { enderecoDaLista, enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { CATEGORIAS, todosOsPosts } from "@/lib/blog";
import { contaConectada, cotaDaConta, filaDoInstagram } from "@/lib/instagram/fila";
import { usandoApiFalsa } from "@/lib/instagram/graph";
import { usandoLinkedinFalso } from "@/lib/linkedin/api";
import { contaDoLinkedin, filaDoLinkedin } from "@/lib/linkedin/fila";
import { enderecoDeRetorno, oauthConfigurado, renovaSozinho } from "@/lib/linkedin/oauth";
import { enderecoDoPost } from "@/lib/linkedin/regras";
import { linkDoStory, roteirosSociais } from "@/lib/social";
import type { RoteiroDoArquivo } from "@/lib/social";
import { acaoAprovar, acaoDesaprovar } from "../acoes";
import { acaoCancelar, acaoDesconectar, acaoTentarDeNovo } from "../instagram/acoes";
import { FormularioDeAgendamento, FormularioDeToken } from "../instagram/formularios";
import { acaoCancelarNoLinkedin, acaoDesconectarLinkedin, acaoTentarDeNovoNoLinkedin } from "../linkedin/acoes";
import { FormularioDeTokenDoLinkedin, FormularioDoLinkedin } from "../linkedin/formularios";
import { ControlesDaLista, Paginacao, SemResultado } from "../lista";
import { CopiarLink } from "../social/[slug]/copiar";
import { PainelDoRoteiro } from "../social/[slug]/painel";
import { Abas, BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../tabela";

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
const tituloDeSecao = "text-xl font-bold";

type Grupo = "erro" | "pendencia" | "aprovar" | "agendado" | "rascunho" | "publicado";
const SITUACAO: Record<Grupo, { texto: string; cor: string }> = {
    erro: { texto: "Com erro", cor: "bg-red-500/15 text-red-500" },
    pendencia: { texto: "Com pendência", cor: "bg-red-500/15 text-red-500" },
    aprovar: { texto: "Aguardando aprovação", cor: "bg-amber-500/15 text-amber-500" },
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    rascunho: { texto: "Rascunho", cor: "bg-[var(--border-color)]/40 text-[var(--text-secondary)]" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
};
// O que pede ação vem primeiro.
const ORDEM: Grupo[] = ["erro", "pendencia", "aprovar", "agendado", "rascunho", "publicado"];

const DA_FILA: Record<string, { texto: string; cor: string }> = {
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    publicando: { texto: "Publicando", cor: "bg-amber-500/15 text-amber-500" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
    erro: { texto: "Erro", cor: "bg-red-500/15 text-red-500" },
};
const NA_FRASE: Record<string, string> = { agendado: "agendado", publicando: "publicando", publicado: "publicado", erro: "com erro" };

/** Mensagens fixas da volta da autorização do LinkedIn. O texto nunca vem do endereço, só a chave. */
const RESULTADOS: Record<string, string> = {
    conectado: "ok:Perfil conectado pelo LinkedIn.",
    renova: "ok:Perfil conectado. O LinkedIn entregou a renovação automática: o agendador cuida do token daqui em diante.",
    recusado: "erro:A permissão foi recusada na tela do LinkedIn.",
    pedido: "erro:O pedido não saiu deste painel ou passou de 10 minutos. Clique em conectar de novo.",
    falhou: "erro:O LinkedIn não entregou o token. Confira o Client ID, o Client Secret e o endereço de retorno cadastrado no app.",
};

/** Aba das filas: o que ainda vai sair (ou falhou) fica em Ativos; o que já saiu, em Histórico. */
const abaDaFila = (status: string) => (status === "publicado" ? "historico" : "ativos");

interface Peca {
    status: string;
    quando: string;
}

/**
 * Agenda: tudo o que é publicado em um lugar só. Contas, stories dos próximos dias, postagens (post do blog e
 * as peças do roteiro na mesma linha), filas do Instagram e do LinkedIn e o registro do agendador.
 */
export default async function AgendaPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const agora = horaAtual();
    const abrir = String(parametros.abrir || "");
    const amanha = utcParaBrasilia(new Date(agora + 24 * 3600e3).toISOString());

    // Contas
    const contaIg = contaConectada();
    let cota: { usados: number; total: number } | null = null;
    try {
        cota = contaIg ? await cotaDaConta() : null;
    } catch {
        cota = null;
    }
    const diasDoIg = contaIg ? Math.round((Date.parse(contaIg.expira_em) - agora) / 86400e3) : 0;
    const contaLi = contaDoLinkedin();
    const diasDoLi = contaLi ? Math.floor((Date.parse(contaLi.expira_em) - agora) / 86400e3) : 0;
    const comOauth = oauthConfigurado();
    const automatico = renovaSozinho();
    const resultadoLi = RESULTADOS[String(parametros.r || "")] || "";
    const falsa = usandoApiFalsa() || usandoLinkedinFalso();

    // Filas
    const filaIg = filaDoInstagram();
    const filaLi = filaDoLinkedin();
    // De cada peça de um roteiro, vale a que ainda vai sair; se não houver, a última que saiu.
    const pecaDe = (linhas: { status: string; quando_utc: string; publicado_em?: string | null }[]): Peca | null => {
        const viva = linhas.find((l) => l.status === "erro") ?? linhas.find((l) => l.status === "agendado" || l.status === "publicando");
        const escolhida = viva ?? linhas.find((l) => l.status === "publicado");
        return escolhida ? { status: escolhida.status, quando: escolhida.status === "publicado" && escolhida.publicado_em ? escolhida.publicado_em : escolhida.quando_utc } : null;
    };

    // Postagens: uma linha por nome de arquivo, juntando o post do blog e o roteiro.
    const agenda = agendaDoBlog();
    const posts = todosOsPosts();
    const roteiros = roteirosSociais();
    const nomes = [...new Set([...posts.map((p) => p.slug), ...roteiros.map((r) => r.slug)])];
    const itens = nomes.map((slug) => {
        const post = posts.find((p) => p.slug === slug);
        const arquivo: RoteiroDoArquivo | undefined = roteiros.find((r) => r.slug === slug);
        const linha = agenda[slug];
        const aprovado = Boolean(linha && (linha.status === "aprovado" || linha.status === "publicado"));
        const estadoDoPost = !post ? "" : post.rascunho ? "rascunho" : aprovado && Date.parse(linha.quando_utc) <= agora ? "publicado" : aprovado ? "agendado" : "pendente";
        const carrossel = arquivo ? pecaDe(filaIg.filter((p) => p.slug === slug && p.tipo === "carrossel")) : null;
        const reels = arquivo?.roteiro.reels ? pecaDe(filaIg.filter((p) => p.slug === slug && p.tipo === "reels")) : null;
        const linkedin = arquivo?.roteiro.linkedin ? pecaDe(filaLi.filter((p) => p.slug === slug)) : null;
        const pecas = [carrossel, reels, linkedin].filter((p): p is Peca => Boolean(p));

        const grupo: Grupo =
            estadoDoPost === "rascunho"
                ? "rascunho"
                : arquivo && arquivo.problemas.length > 0
                  ? "pendencia"
                  : pecas.some((p) => p.status === "erro")
                    ? "erro"
                    : estadoDoPost === "pendente" || (arquivo && !carrossel)
                      ? "aprovar"
                      : estadoDoPost === "agendado" || pecas.some((p) => p.status === "agendado" || p.status === "publicando")
                        ? "agendado"
                        : "publicado";

        const sugerida = post?.publicadoEm ?? (arquivo?.roteiro.agendar ? brasiliaParaUtc(arquivo.roteiro.agendar) : null) ?? "";
        const marcadas = [estadoDoPost === "agendado" ? linha.quando_utc : "", ...pecas.filter((p) => p.status !== "publicado").map((p) => p.quando)].filter(Boolean).sort();
        const passadas = [estadoDoPost === "publicado" ? linha.quando_utc : "", ...pecas.filter((p) => p.status === "publicado").map((p) => p.quando)].filter(Boolean).sort();
        const quando = grupo === "agendado" || grupo === "erro" ? (marcadas[0] ?? "") : grupo === "publicado" ? (passadas[passadas.length - 1] ?? "") : sugerida;

        const partes = [
            post ? `Blog: ${({ rascunho: "rascunho", pendente: "aguardando", agendado: "agendado", publicado: "no ar" } as Record<string, string>)[estadoDoPost]}` : "",
            arquivo ? `Carrossel: ${carrossel ? NA_FRASE[carrossel.status] : "aguardando"}` : "",
            arquivo?.roteiro.reels ? `Reels: ${reels ? NA_FRASE[reels.status] : "sem agendar"}` : "",
            arquivo?.roteiro.linkedin ? `LinkedIn: ${linkedin ? NA_FRASE[linkedin.status] : "sem agendar"}` : "",
        ].filter(Boolean);
        const linhaDeConteudo = post ? CATEGORIAS[post.categoria].nome : arquivo?.roteiro.categoria || "Sem linha";
        return { slug, post, arquivo, linha, aprovado, estadoDoPost, carrossel, grupo, quando, titulo: post?.titulo ?? arquivo?.roteiro.tema ?? slug, detalhe: [linhaDeConteudo, ...partes].join(" · ") };
    });
    itens.sort((a, b) => {
        const g = ORDEM.indexOf(a.grupo) - ORDEM.indexOf(b.grupo);
        if (g !== 0) return g;
        // Agendados: o que sai antes vem primeiro. O resto: o mais recente primeiro.
        return a.grupo === "agendado" || a.grupo === "aprovar" ? a.quando.localeCompare(b.quando) : b.quando.localeCompare(a.quando);
    });
    const pedido = lerPedido(parametros, "a");
    const regrasDaLista = { texto: (i: (typeof itens)[number]) => `${i.titulo} ${i.slug} ${i.detalhe} ${i.post?.descricao ?? ""} ${i.post?.resumo ?? ""}`, grupo: (i: (typeof itens)[number]) => i.grupo, porPagina: 8 };
    // Uma linha aberta pelo endereço pode estar em outra página: a lista vai até a página dela.
    if (abrir && !parametros.ap) {
        const posicao = filtrarEPaginar(itens, { ...pedido, pagina: 1 }, { ...regrasDaLista, porPagina: itens.length || 1 }).itens.findIndex((i) => i.slug === abrir);
        if (posicao >= 0) pedido.pagina = Math.floor(posicao / regrasDaLista.porPagina) + 1;
    }
    const resultado = filtrarEPaginar(itens, pedido, regrasDaLista);
    const lista = { base: "/admin/agenda", prefixo: "a", parametros, ancora: "postagens" };

    // Stories: carrosséis que saem de ontem até os próximos dez dias. O story é postado à mão, no dia do carrossel.
    const stories = itens
        .filter((i) => i.arquivo && i.arquivo.roteiro.slides.length > 0 && i.carrossel && i.carrossel.status !== "erro")
        .map((i) => ({ slug: i.slug, titulo: i.titulo, quando: (i.carrossel as Peca).quando, saiu: (i.carrossel as Peca).status === "publicado", capa: (i.arquivo as RoteiroDoArquivo).roteiro.slides[0].titulo.replace(/[[\]]/g, "") }))
        .filter((s) => Date.parse(s.quando) > agora - 36 * 3600e3 && Date.parse(s.quando) < agora + 10 * 86400e3)
        .sort((a, b) => a.quando.localeCompare(b.quando))
        .slice(0, 8);

    // Filas, com abas
    const pedidoIg = lerPedido(parametros, "i");
    const abaIg = parametros.if ? pedidoIg.filtro : "ativos";
    const resIg = filtrarEPaginar(filaIg, { ...pedidoIg, filtro: abaIg === "todos" ? "" : abaIg }, { texto: (p) => p.titulo, grupo: (p) => abaDaFila(p.status), porPagina: 8 });
    const listaIg = { base: "/admin/agenda", prefixo: "i", parametros, ancora: "fila-instagram" };
    const pedidoLi = lerPedido(parametros, "l");
    const abaLi = parametros.lf ? pedidoLi.filtro : "ativos";
    const resLi = filtrarEPaginar(filaLi, { ...pedidoLi, filtro: abaLi === "todos" ? "" : abaLi }, { texto: (p) => p.titulo, grupo: (p) => abaDaFila(p.status), porPagina: 8 });
    const listaLi = { base: "/admin/agenda", prefixo: "l", parametros, ancora: "fila-linkedin" };
    const abas = (fila: { status: string }[]): [string, string, number][] => [
        ["ativos", "Ativos", fila.filter((p) => abaDaFila(p.status) === "ativos").length],
        ["historico", "Histórico", fila.filter((p) => abaDaFila(p.status) === "historico").length],
        ["todos", "Todos", fila.length],
    ];

    // Agendador
    const batimento = ultimoBatimento();
    const minutos = batimento ? Math.round((agora - Date.parse(batimento.em)) / 60e3) : null;
    const parado = minutos === null || minutos > 15;
    const registro = registroDoAgendador(12);

    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold mb-2">Agenda</h1>
                <p className="text-[var(--text-secondary)] max-w-3xl">
                    Contas, postagens e filas de publicação. O carrossel, o Reels e o post do LinkedIn nascem na aprovação de cada postagem, e o servidor publica sozinho na hora marcada (confere a cada 5 minutos).
                </p>
            </div>

            {falsa && (
                <p className="rounded-xl border border-dashed border-amber-500/60 p-4 text-sm text-amber-500" role="status">
                    Modo de teste: as publicações vão para uma API falsa nesta máquina. Nada chega ao Instagram nem ao LinkedIn de verdade.
                </p>
            )}

            <section id="contas" className="scroll-mt-20" aria-labelledby="titulo-contas">
                <h2 id="titulo-contas" className="sr-only">
                    Contas
                </h2>
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className={cartao}>
                        <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">Instagram</p>
                        {contaIg ? (
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-lg font-bold break-all">
                                        @{contaIg.username} {contaIg.account_type && <span className="ml-1 align-middle inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-500">{contaIg.account_type}</span>}
                                    </p>
                                    <p className="text-sm text-[var(--text-secondary)]">
                                        {cota ? `${cota.usados} de ${cota.total} publicações nas últimas 24 h. ` : ""}
                                        {diasDoIg > 3650 ? "Token sem data de vencimento." : `Token válido por mais ${diasDoIg} dias.`}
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
                    </div>
                    <div className={cartao}>
                        <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">LinkedIn</p>
                        {contaLi ? (
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-lg font-bold break-words">{contaLi.nome}</p>
                                    <p className={`text-sm ${diasDoLi <= 10 ? "text-amber-500" : "text-[var(--text-secondary)]"}`}>
                                        {diasDoLi > 0 ? `Token válido por mais ${diasDoLi} dias.` : "O token venceu."}{" "}
                                        {automatico ? "O agendador renova sozinho." : comOauth ? "Para renovar, clique em Renovar agora." : diasDoLi <= 10 ? "Gere outro token, desconecte e conecte de novo." : "Perto do fim, esta tela avisa."}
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
                        {resultadoLi && (
                            <p role="status" className={`text-sm mt-4 ${resultadoLi.startsWith("ok:") ? "text-emerald-500" : "text-red-500"}`}>
                                {resultadoLi.replace(/^(ok|erro):/, "")}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <section id="stories" className="scroll-mt-20" aria-labelledby="titulo-stories">
                <h2 id="titulo-stories" className={`${tituloDeSecao} mb-1`}>
                    Stories de hoje e dos próximos dias
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">No celular: baixe a imagem, publique como story, toque no ícone de adesivo, escolha Link, cole o endereço e ponha o adesivo sobre a área tracejada.</p>
                {stories.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-color)] p-5 text-sm text-[var(--text-secondary)]">
                        Nenhum carrossel agendado para os próximos dias. O story de cada postagem aparece aqui quando o carrossel dela é agendado.
                    </p>
                ) : (
                    <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                        {stories.map((s) => (
                            <li key={s.slug} className="flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                                <p className="text-sm mb-3">
                                    <strong>{dataCurta(s.quando).slice(0, 5)}</strong>
                                    <span className="text-[var(--text-secondary)]">
                                        {" "}
                                        · {s.saiu ? "carrossel já saiu" : "carrossel agendado"} · {s.titulo}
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

            <section id="postagens" className="scroll-mt-20" aria-labelledby="titulo-postagens">
                <h2 id="titulo-postagens" className={`${tituloDeSecao} mb-1`}>
                    Postagens
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">Cada linha junta o post do blog e as peças do roteiro de mesmo nome. Abrir a linha mostra os slides, o Reels, o LinkedIn e a aprovação.</p>
                {itens.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhum post em content/blog nem roteiro em content/social.</p>
                ) : (
                    <>
                        <ControlesDaLista {...lista} pedido={pedido} resultado={resultado} oQue="postagens" rotuloDaBusca="Buscar por título, assunto ou linha" filtros={ORDEM.map((g) => [g, SITUACAO[g].texto] as [string, string])} />
                        {resultado.itens.length === 0 && <SemResultado {...lista} pedido={pedido} />}
                        {resultado.itens.length > 0 && (
                            <Tabela rotulo="Postagens">
                                {resultado.itens.map((item) => {
                                    const { slug, post, arquivo, grupo, quando, aprovado, estadoDoPost } = item;
                                    const id = `postagem-${slug}`;
                                    const aberta = abrir === slug;
                                    const rotulo = grupo === "agendado" ? "Mudar horário" : grupo === "publicado" ? "Abrir" : "Revisar e aprovar";
                                    return (
                                        <Linha
                                            key={slug}
                                            id={id}
                                            titulo={item.titulo}
                                            detalhe={item.detalhe}
                                            aviso={
                                                grupo === "rascunho"
                                                    ? "Tem a linha Rascunho: sim. Tire a linha do arquivo para poder aprovar."
                                                    : grupo === "pendencia"
                                                      ? "O arquivo do roteiro tem pendência. Abra para ver o que corrigir."
                                                      : grupo === "erro"
                                                        ? "Uma publicação falhou. Veja o motivo na fila, mais abaixo."
                                                        : undefined
                                            }
                                            quando={!quando ? "Sem data" : grupo === "aprovar" || grupo === "pendencia" ? `Sugerido: ${dataCurta(quando)}` : dataCurta(quando)}
                                            selo={<Selo texto={SITUACAO[grupo].texto} cor={SITUACAO[grupo].cor} />}
                                            acoes={
                                                grupo === "rascunho" ? null : (
                                                    <>
                                                        <BotaoDaSanfona id={id} href={enderecoDaSanfona("/admin/agenda", parametros, aberta ? "" : slug, id)} aberta={aberta} rotulo={rotulo} primario={grupo !== "publicado"} />
                                                        {estadoDoPost === "agendado" && (
                                                            <form action={acaoDesaprovar}>
                                                                <input type="hidden" name="slug" value={slug} />
                                                                <button type="submit" className={botaoSimples}>
                                                                    Desaprovar
                                                                </button>
                                                            </form>
                                                        )}
                                                        {estadoDoPost === "publicado" && (
                                                            <Link href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                                Ver no blog
                                                            </Link>
                                                        )}
                                                    </>
                                                )
                                            }
                                            painel={
                                                aberta && grupo !== "rascunho" ? (
                                                    <div className="space-y-6">
                                                        {post && (
                                                            <div>
                                                                <h4 className="text-base font-bold mb-1">{arquivo ? "Só o post do blog" : "Post do blog"}</h4>
                                                                <p className="text-sm text-[var(--text-secondary)] mb-3">
                                                                    {estadoDoPost === "publicado" && `No ar desde ${dataCurta(item.linha.quando_utc)}. Mudar a data para o futuro tira o post do site até lá.`}
                                                                    {estadoDoPost === "agendado" && `Entra no ar em ${dataCurta(item.linha.quando_utc)}.`}
                                                                    {estadoDoPost === "pendente" && (arquivo ? "Para aprovar o post junto com o carrossel, use o bloco Aprovar, mais abaixo." : "Escolha a data e a hora e aprove.")}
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
                                                                                defaultValue={utcParaBrasilia(item.linha?.quando_utc ?? post.publicadoEm)}
                                                                                className="min-h-11 px-3 rounded-lg bg-[var(--bg-primary)] border-2 border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
                                                                            />
                                                                        </div>
                                                                        <button type="submit" className={arquivo && !aprovado ? botaoSimples : botaoPrimario}>
                                                                            {aprovado ? "Salvar nova data" : "Aprovar só o post"}
                                                                        </button>
                                                                    </form>
                                                                    {estadoDoPost === "publicado" && (
                                                                        <form action={acaoDesaprovar}>
                                                                            <input type="hidden" name="slug" value={slug} />
                                                                            <button type="submit" className={botaoSimples}>
                                                                                Desaprovar e tirar do ar
                                                                            </button>
                                                                        </form>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {arquivo && <PainelDoRoteiro slug={slug} embutido />}
                                                    </div>
                                                ) : undefined
                                            }
                                        />
                                    );
                                })}
                            </Tabela>
                        )}
                        <Paginacao {...lista} resultado={resultado} oQue="postagens" />
                    </>
                )}
            </section>

            <section id="fila-instagram" className="scroll-mt-20" aria-labelledby="titulo-fila-instagram">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <h2 id="titulo-fila-instagram" className={tituloDeSecao}>
                        Fila do Instagram
                    </h2>
                    <Abas rotulo="Fila do Instagram" atual={abaIg} opcoes={abas(filaIg)} href={(valor) => enderecoDaLista("/admin/agenda", parametros, "i", { filtro: valor }, "fila-instagram")} />
                </div>
                {resIg.itens.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-color)] p-5 text-sm text-[var(--text-secondary)]">{abaIg === "ativos" ? "Nada na fila para sair." : "Nada aqui ainda."}</p>
                ) : (
                    <Tabela rotulo="Fila do Instagram" primeira="Publicação">
                        {resIg.itens.map((p) => (
                            <Linha
                                key={p.id}
                                id={`ig-${p.id}`}
                                titulo={p.titulo}
                                detalhe={`#${p.id} · ${p.tipo === "reels" ? "Reels, 1 vídeo" : p.tipo === "carrossel" ? `carrossel, ${p.midias.length} imagens` : "imagem"}${p.status !== "publicado" && p.tentativas > 0 ? ` · tentativas: ${p.tentativas} de 3` : ""}`}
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
                                        {p.status === "erro" && (
                                            <form action={acaoTentarDeNovo}>
                                                <input type="hidden" name="id" value={p.id} />
                                                <button type="submit" className={botaoPrimario}>
                                                    Tentar de novo
                                                </button>
                                            </form>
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
                )}
                <Paginacao {...listaIg} resultado={resIg} oQue="publicações" />
                {contaIg && (
                    <details className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <summary className="min-h-11 flex items-center px-5 text-sm font-semibold cursor-pointer">Agendar publicação avulsa no Instagram</summary>
                        <div className="p-5 pt-2">
                            <FormularioDeAgendamento dataPadrao={amanha} />
                        </div>
                    </details>
                )}
            </section>

            <section id="fila-linkedin" className="scroll-mt-20" aria-labelledby="titulo-fila-linkedin">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <h2 id="titulo-fila-linkedin" className={tituloDeSecao}>
                        Fila do LinkedIn
                    </h2>
                    <Abas rotulo="Fila do LinkedIn" atual={abaLi} opcoes={abas(filaLi)} href={(valor) => enderecoDaLista("/admin/agenda", parametros, "l", { filtro: valor }, "fila-linkedin")} />
                </div>
                {resLi.itens.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-color)] p-5 text-sm text-[var(--text-secondary)]">{abaLi === "ativos" ? "Nada na fila para sair." : "Nada aqui ainda."}</p>
                ) : (
                    <Tabela rotulo="Fila do LinkedIn">
                        {resLi.itens.map((p) => (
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
                <Paginacao {...listaLi} resultado={resLi} oQue="posts" />
                {contaLi && (
                    <details className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                        <summary className="min-h-11 flex items-center px-5 text-sm font-semibold cursor-pointer">Agendar post avulso no LinkedIn</summary>
                        <div className="p-5 pt-2">
                            <FormularioDoLinkedin dataPadrao={amanha} />
                        </div>
                    </details>
                )}
            </section>

            <section id="agendador" className={`${cartao} scroll-mt-20`} aria-labelledby="titulo-agendador">
                <h2 id="titulo-agendador" className={`text-lg font-bold ${parado ? "text-amber-500" : "text-emerald-500"}`}>
                    {minutos === null ? "Agendador: ainda não rodou nenhuma vez" : `Agendador: última verificação há ${minutos} min`}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1 mb-3">O servidor confere as filas a cada 5 minutos. {parado && minutos !== null ? "Passou de 15 minutos sem verificação: vale olhar o servidor." : ""}</p>
                {registro.length > 0 ? (
                    <ul className="text-sm text-[var(--text-secondary)] space-y-1 font-mono">
                        {registro.map((r) => (
                            <li key={r.em} className="break-words">
                                {dataCurta(r.em)} · {r.linha}
                            </li>
                        ))}
                    </ul>
                ) : (
                    batimento && <p className="text-sm text-[var(--text-secondary)] font-mono break-words">{dataCurta(batimento.em)} · {batimento.linha}</p>
                )}
            </section>
        </div>
    );
}
