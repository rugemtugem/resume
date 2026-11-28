import { horaAtual } from "@/lib/agenda";
import { exigirAdmin } from "@/lib/admin/sessao";
import { utcParaBrasilia } from "@/lib/admin/seguranca";
import { contaConectada, cotaDaConta, filaDoInstagram } from "@/lib/instagram/fila";
import { usandoApiFalsa } from "@/lib/instagram/graph";
import { roteirosSociais } from "@/lib/social";
import { enderecoDaSanfona, filtrarEPaginar, lerPedido } from "@/lib/admin/lista";
import type { Parametros } from "@/lib/admin/lista";
import { acaoCancelar, acaoDesconectar, acaoTentarDeNovo } from "./acoes";
import { ControlesDaLista, Paginacao, SemResultado } from "../lista";
import { PainelDoRoteiro } from "../social/[slug]/painel";
import { BotaoDaSanfona, Linha, Selo, Tabela, botaoPrimario, botaoSimples, dataCurta } from "../tabela";
import { FormularioDeAgendamento, FormularioDeToken } from "./formularios";

const ROTULO: Record<string, { texto: string; cor: string }> = {
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    publicando: { texto: "Publicando", cor: "bg-amber-500/15 text-amber-500" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
    erro: { texto: "Erro", cor: "bg-red-500/15 text-red-500" },
};

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";

const SITUACAO: Record<string, { texto: string; cor: string }> = {
    ...ROTULO,
    aprovar: { texto: "Aguardando aprovação", cor: "bg-amber-500/15 text-amber-500" },
    pendencia: { texto: "Com pendência", cor: "bg-red-500/15 text-red-500" },
};

const NOME_DO_TIPO: Record<string, string> = { imagem: "imagem", carrossel: "carrossel", reels: "reels" };

export default async function InstagramPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const conta = contaConectada();
    const cota = conta ? await cotaDaConta() : null;
    const fila = filaDoInstagram();
    const falsa = usandoApiFalsa();
    const roteiros = roteirosSociais();
    const agora = horaAtual();
    const amanha = utcParaBrasilia(new Date(agora + 24 * 3600e3).toISOString());
    const parametros = await searchParams;
    const abrir = String(parametros.abrir || "");
    // Situação de cada roteiro: pendência no arquivo, o estado do carrossel na fila ou ainda sem aprovação.
    const situacaoDoRoteiro = (r: (typeof roteiros)[number]) => (r.problemas.length > 0 ? "pendencia" : (fila.find((p) => p.slug === r.slug && p.tipo === "carrossel")?.status ?? "aprovar"));
    const pedidoRoteiros = lerPedido(parametros, "r");
    const resRoteiros = filtrarEPaginar(roteiros, pedidoRoteiros, { texto: (r) => `${r.roteiro.tema} ${r.slug} ${r.roteiro.categoria}`, grupo: situacaoDoRoteiro, porPagina: 8 });
    const listaRoteiros = { base: "/admin/instagram", prefixo: "r", parametros, ancora: "roteiros" };
    const pedidoFila = lerPedido(parametros, "f");
    const resFila = filtrarEPaginar(fila, pedidoFila, { texto: (p) => `${p.titulo} ${p.legenda} ${NOME_DO_TIPO[p.tipo] ?? p.tipo}`, grupo: (p) => p.status, porPagina: 10 });
    const listaFila = { base: "/admin/instagram", prefixo: "f", parametros, ancora: "fila" };
    const diasDoToken = conta ? Math.round((Date.parse(conta.expira_em) - agora) / 86400e3) : 0;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Instagram</h1>
                <p className="text-[var(--text-secondary)]">Agende imagens e carrosséis. O agendador publica no horário e mostra aqui o resultado.</p>
            </div>

            {falsa && (
                <p className="rounded-xl border border-dashed border-amber-500/60 p-4 text-sm text-amber-500">
                    Modo de teste: as publicações vão para uma API falsa nesta máquina. Nada chega ao Instagram de verdade.
                </p>
            )}

            <section className={cartao}>
                <h2 className="text-xl font-bold mb-4">Conta</h2>
                {conta ? (
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <p className="text-lg font-semibold">@{conta.username}</p>
                            <p className="text-sm text-[var(--text-secondary)]">
                                Tipo: {conta.account_type || "não informado"}.{" "}
                                {diasDoToken > 3650 ? "A validade deste token é a definida na configuração do app na Meta. Se ele vencer, a fila mostra o erro e basta gerar outro." : `Token válido por mais ${diasDoToken} dias.`}
                                {cota ? ` Publicações nas últimas 24 horas: ${cota.usados} de ${cota.total}.` : ""}
                            </p>
                        </div>
                        <form action={acaoDesconectar}>
                            <button type="submit" className="px-5 py-2.5 rounded-lg font-semibold border-2 border-[var(--border-color)] hover:border-[var(--primary-color)]">
                                Desconectar
                            </button>
                        </form>
                    </div>
                ) : (
                    <FormularioDeToken />
                )}
            </section>

            <section className={`${cartao} scroll-mt-24`} id="roteiros">
                <h2 className="text-xl font-bold mb-2">Carrosséis prontos</h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">Roteiros da pasta content/social. Cada linha abre aqui mesmo, com os slides, o Reels, o LinkedIn e a aprovação.</p>
                {roteiros.length === 0 ? (
                    <p className="text-sm text-[var(--text-secondary)]">Nenhum roteiro na pasta.</p>
                ) : (
                    <>
                    <ControlesDaLista {...listaRoteiros} pedido={pedidoRoteiros} resultado={resRoteiros} oQue="roteiros" rotuloDaBusca="Buscar roteiro por tema" filtros={[["aprovar", "Aguardando aprovação"], ["agendado", "Agendados"], ["publicado", "Publicados"], ["erro", "Com erro"], ["pendencia", "Com pendência"]]} />
                    {resRoteiros.itens.length === 0 && <SemResultado {...listaRoteiros} pedido={pedidoRoteiros} />}
                    {resRoteiros.itens.length > 0 && (
                        <Tabela rotulo="Roteiros" primeira="Roteiro">
                            {resRoteiros.itens.map(({ slug, roteiro, problemas }) => {
                                const daFila = fila.find((p) => p.slug === slug && p.tipo === "carrossel");
                                const situacao = problemas.length > 0 ? "pendencia" : (daFila?.status ?? "aprovar");
                                const id = `roteiro-${slug}`;
                                const aberta = abrir === slug;
                                return (
                                    <Linha
                                        key={slug}
                                        id={id}
                                        titulo={roteiro.tema || slug}
                                        detalhe={`${roteiro.categoria || "Sem linha"} · ${roteiro.slides.length} slides${roteiro.reels ? " · Reels" : ""}${roteiro.linkedin ? " · LinkedIn" : ""}`}
                                        aviso={problemas.length > 0 ? "O arquivo tem pendência. Abra para ver o que corrigir." : undefined}
                                        quando={daFila ? dataCurta(daFila.status === "publicado" && daFila.publicado_em ? daFila.publicado_em : daFila.quando_utc) : "Sem data"}
                                        selo={<Selo texto={SITUACAO[situacao]?.texto ?? situacao} cor={SITUACAO[situacao]?.cor ?? ""} />}
                                        acoes={<BotaoDaSanfona id={id} href={enderecoDaSanfona("/admin/instagram", parametros, aberta ? "" : slug, id)} aberta={aberta} rotulo={situacao === "aprovar" ? "Ver e aprovar" : "Abrir"} primario={situacao === "aprovar"} />}
                                        painel={aberta ? <PainelDoRoteiro slug={slug} embutido /> : undefined}
                                    />
                                );
                            })}
                        </Tabela>
                    )}
                    <Paginacao {...listaRoteiros} resultado={resRoteiros} oQue="roteiros" />
                    </>
                )}
            </section>

            {conta && (
                <section className={cartao}>
                    <h2 className="text-xl font-bold mb-4">Agendar publicação avulsa</h2>
                    <FormularioDeAgendamento dataPadrao={amanha} />
                </section>
            )}

            <section id="fila" className="scroll-mt-24">
                <h2 className="text-xl font-bold mb-4">Fila</h2>
                {fila.length === 0 ? (
                    <p className="text-[var(--text-secondary)]">Nenhuma publicação na fila.</p>
                ) : (
                    <>
                    <ControlesDaLista {...listaFila} pedido={pedidoFila} resultado={resFila} oQue="publicações" rotuloDaBusca="Buscar na fila por título ou legenda" filtros={[["agendado", "Agendadas"], ["publicando", "Publicando"], ["publicado", "Publicadas"], ["erro", "Com erro"]]} />
                    {resFila.itens.length === 0 && <SemResultado {...listaFila} pedido={pedidoFila} />}
                    {resFila.itens.length > 0 && (
                        <Tabela rotulo="Fila do Instagram" primeira="Publicação">
                            {resFila.itens.map((post) => (
                                <Linha
                                    key={post.id}
                                    id={`ig-${post.id}`}
                                    titulo={post.titulo}
                                    detalhe={`${post.tipo === "reels" ? "Reels" : post.tipo === "carrossel" ? `Carrossel de ${post.midias.length} imagens` : "Imagem"}${post.status !== "publicado" && post.tentativas > 0 ? ` · tentativas: ${post.tentativas} de 3` : ""}`}
                                    aviso={post.erro && post.status !== "publicado" ? post.erro : undefined}
                                    quando={dataCurta(post.status === "publicado" && post.publicado_em ? post.publicado_em : post.quando_utc)}
                                    selo={<Selo texto={ROTULO[post.status]?.texto ?? post.status} cor={ROTULO[post.status]?.cor ?? ""} />}
                                    acoes={
                                        <>
                                            {post.status === "publicado" && post.permalink && (
                                                <a href={post.permalink} target="_blank" rel="noopener noreferrer" className={botaoSimples}>
                                                    Ver no Instagram
                                                </a>
                                            )}
                                            {post.status === "erro" && (
                                                <form action={acaoTentarDeNovo}>
                                                    <input type="hidden" name="id" value={post.id} />
                                                    <button type="submit" className={botaoPrimario}>
                                                        Tentar de novo
                                                    </button>
                                                </form>
                                            )}
                                            {(post.status === "agendado" || post.status === "erro") && (
                                                <form action={acaoCancelar}>
                                                    <input type="hidden" name="id" value={post.id} />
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
                    <Paginacao {...listaFila} resultado={resFila} oQue="publicações" />
                    </>
                )}
            </section>
        </div>
    );
}
