import Link from "next/link";
import { agendaDoBlog, horaAtual } from "@/lib/agenda";
import { brasiliaParaUtc, utcParaBrasilia, visivelNaAgenda } from "@/lib/admin/seguranca";
import { dataPorExtenso, todosOsPosts } from "@/lib/blog";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PASTA_DE_DADOS } from "@/lib/db";
import { jaSaiuNaRede } from "@/lib/admin/seguranca";
import { instagramPausado } from "@/lib/canais";
import { NOME_DO_CANAL, caixasDeAprovacao } from "@/lib/canais/regras";
import { carrosseisDoSlug, contaConectada, reelsDoSlug } from "@/lib/instagram/fila";
import { TRILHAS } from "@/lib/reels/motor.js";
import { duracaoDoReels } from "@/lib/reels/regras";
import { Reels } from "./reels";
import { contaDoLinkedin, linkedinDoSlug } from "@/lib/linkedin/fila";
import { comLink, roteiroDoLinkedin } from "@/lib/linkedin/regras";
import { postsPublicados } from "@/lib/blog";
import { cliquesDoStory, linkDoStory, roteiroPorSlug } from "@/lib/social";
import { destinoDoStory } from "@/lib/social/story";
import { CopiarLink } from "./copiar";
import { FormularioDeAprovacao } from "./formulario";

function horaDeBrasilia(iso: string): string {
    const d = new Date(Date.parse(iso) - 3 * 3600e3);
    return `${dataPorExtenso(iso)}, ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
const NOME_DO_TIPO: Record<string, string> = { capa: "Capa", pontos: "Pontos", numero: "Número", duo: "Antes e depois", cta: "Convite" };

/** Onde o feed do LinkedIn corta o texto: cerca de três linhas, ou 210 caracteres, o que vier primeiro. */
function cortaNoVerMais(texto: string): number {
    const linhas = texto.split("\n");
    let fim = 0;
    for (let i = 0; i < Math.min(3, linhas.length); i++) fim += linhas[i].length + 1;
    const corte = Math.min(texto.length, Math.max(0, fim - 1), 210);
    if (corte >= texto.length || /\s/.test(texto[corte])) return corte;
    const espaco = texto.lastIndexOf(" ", corte);
    return espaco > 0 ? espaco : corte;
}

/**
 * Tudo de um roteiro: aprovação, slides, Reels, story, LinkedIn e legenda. Aparece na tela própria do roteiro e,
 * com "embutido", dentro da sanfona das listas (sem o cabeçalho, que a linha da lista já mostra).
 * Com "canal", mostra e aprova só o que é daquele canal: é assim que as páginas do Instagram e do LinkedIn usam.
 * Sem "canal" (a tela própria do roteiro), a aprovação traz uma caixa por canal.
 * Quem chama confere o login.
 */
export async function PainelDoRoteiro({ slug, embutido = false, canal }: { slug: string; embutido?: boolean; canal?: "instagram" | "linkedin" }) {
    const arquivo = roteiroPorSlug(slug);
    if (!arquivo) return <p className="text-sm text-[var(--text-secondary)]">Roteiro não encontrado.</p>;

    const { roteiro, problemas } = arquivo;
    const post = todosOsPosts().find((p) => p.slug === slug);
    const linhaDoBlog = agendaDoBlog()[slug];
    const naFila = carrosseisDoSlug(slug);
    const pendente = naFila.find((p) => p.status === "agendado" || p.status === "erro");
    const publicado = naFila.find((p) => p.status === "publicado");
    const conta = contaConectada();
    const contaLi = contaDoLinkedin();
    const liPendente = linkedinDoSlug(slug).find((p) => p.status === "agendado" || p.status === "erro");
    const textoDoLinkedin = roteiro.linkedin ? comLink(roteiro.linkedin, process.env.SITE_URL || "https://rugemtugem.dev", roteiro.link || (post ? `/blog/${slug}` : "/"), slug) : "";

    // Com o post já no ar, a data sugerida nunca é a do post (ela já passou e o carrossel sairia na hora): é amanhã.
    const postNoAr = visivelNaAgenda(linhaDoBlog, horaAtual());
    const amanha = new Date(horaAtual() + 24 * 3600e3).toISOString();
    const doRoteiro = roteiro.agendar ? brasiliaParaUtc(roteiro.agendar) : null;
    const sugerida = (canal === "linkedin" ? liPendente?.quando_utc : pendente?.quando_utc) ?? (postNoAr ? (doRoteiro && Date.parse(doRoteiro) > horaAtual() ? doRoteiro : amanha) : (linhaDoBlog?.quando_utc ?? doRoteiro ?? post?.publicadoEm ?? amanha));
    const pausado = instagramPausado();
    const todas = caixasDeAprovacao({
        temPost: Boolean(post),
        postRascunho: Boolean(post?.rascunho),
        postNoAr,
        temLinkedin: Boolean(roteiro.linkedin),
        instagramPausado: pausado,
        carrosselSaiu: jaSaiuNaRede(naFila),
        linkedinSaiu: jaSaiuNaRede(linkedinDoSlug(slug)),
    }).map((c) => ({ ...c, nome: c.canal === "instagram" ? "Instagram (carrossel)" : NOME_DO_CANAL[c.canal] }));
    const caixas = canal ? todas.filter((c) => c.canal === canal) : todas;
    const rotulo = canal === "instagram" ? "Agendar carrossel" : canal === "linkedin" ? "Agendar no LinkedIn" : "Aprovar nos canais marcados";
    const bloqueado = problemas.length > 0;
    const doInstagram = canal !== "linkedin";
    const doLinkedin = canal !== "instagram";
    // Só entram na lista as músicas que existem na pasta de dados. "Sem música" está sempre disponível.
    const trilhas = TRILHAS.filter((t) => t.id === "" || existsSync(join(PASTA_DE_DADOS, "trilhas", `${t.id}.mp3`)));
    const trilhasOrdenadas = [...trilhas.filter((t) => t.id !== ""), ...trilhas.filter((t) => t.id === "")];
    const reelsNaFila = reelsDoSlug(slug).find((p) => p.status === "agendado" || p.status === "erro");
    const reelsPublicado = reelsDoSlug(slug).find((p) => p.status === "publicado");
    const link = linkDoStory(slug);
    const cliques = cliquesDoStory(slug);
    const destino = destinoDoStory({ slug, link: roteiro.link, postNoAr: postsPublicados().some((p) => p.slug === slug) }).split("?")[0];

    return (
        <div className={embutido ? "space-y-6" : "space-y-8"}>
            {!embutido && (
            <div>
                <Link href="/admin/agenda" className="text-sm font-semibold text-[var(--primary-color)]">
                    Voltar para a Agenda
                </Link>
                <h1 className="text-3xl font-bold mt-3 mb-2">{roteiro.tema || slug}</h1>
                <p className="text-[var(--text-secondary)]">
                    Roteiro em content/social/{slug}.md. {roteiro.slides.length} slides de 1080 x 1350.{" "}
                    {post ? `Acompanha o post do blog "${post.titulo}".` : "Não tem post do blog com o mesmo nome: só o carrossel é agendado."}
                </p>
            </div>
            )}

            {problemas.length > 0 && (
                <section className="rounded-2xl border border-red-500/50 p-5 md:p-6" aria-labelledby="titulo-problemas">
                    <h2 id="titulo-problemas" className="text-lg font-bold text-red-500 mb-3">
                        Corrija o arquivo antes de aprovar
                    </h2>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                        {problemas.map((p) => (
                            <li key={p}>{p}</li>
                        ))}
                    </ul>
                </section>
            )}

            <section className={cartao} aria-labelledby="titulo-aprovar">
                <h2 id="titulo-aprovar" className="text-xl font-bold mb-2">
                    Aprovar
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mb-5">
                    {canal === "instagram"
                        ? "Agenda só o carrossel do Instagram. As imagens são gravadas como aparecem abaixo. O Reels tem o próprio botão, mais abaixo."
                        : canal === "linkedin"
                          ? "Agenda só o post do LinkedIn, com os cards em um documento."
                          : "Cada canal marcado é agendado no mesmo horário, um de cada vez: se um falhar, os outros seguem. O blog entra no ar antes das redes."}
                </p>
                <ul className="text-sm space-y-1 mb-5">
                    {doInstagram && !pausado && !conta && <li className="text-amber-500">Nenhuma conta do Instagram conectada. Dá para agendar, mas nada sai enquanto a conta não for conectada.</li>}
                    {doLinkedin && roteiro.linkedin && !contaLi && <li className="text-amber-500">Nenhuma conta do LinkedIn conectada. Dá para agendar, mas nada sai enquanto a conta não for conectada.</li>}
                    {doLinkedin && liPendente && <li>Já existe um post do LinkedIn deste roteiro na fila para {horaDeBrasilia(liPendente.quando_utc)}. Aprovar de novo troca por este.</li>}
                    {!canal && linhaDoBlog && !postNoAr && <li>Post do blog já aprovado para {horaDeBrasilia(linhaDoBlog.quando_utc)}.</li>}
                    {!canal && postNoAr && linhaDoBlog && <li className="text-emerald-500">Post do blog no ar desde {horaDeBrasilia(linhaDoBlog.quando_utc)}.</li>}
                    {doInstagram && pendente && (
                        <li>
                            Já existe um carrossel deste roteiro na fila para {horaDeBrasilia(pendente.quando_utc)}
                            {pendente.status === "erro" ? " (com erro)" : ""}. Aprovar de novo troca pelo desta prévia.
                        </li>
                    )}
                    {doInstagram && publicado && <li className="text-emerald-500">Um carrossel deste roteiro já foi publicado{publicado.publicado_em ? ` em ${horaDeBrasilia(publicado.publicado_em)}` : ""}. Ele não é agendado de novo.</li>}
                </ul>
                <FormularioDeAprovacao slug={slug} dataPadrao={utcParaBrasilia(sugerida)} rotulo={rotulo} bloqueado={bloqueado} caixas={caixas} />
            </section>

            {doInstagram && (
            <section aria-labelledby="titulo-slides">
                <h2 id="titulo-slides" className="text-xl font-bold mb-4">
                    Slides
                </h2>
                <ol className={embutido ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"}>
                    {roteiro.slides.map((slide, i) => (
                        <li key={i}>
                            <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">
                                {i + 1}. {NOME_DO_TIPO[slide.tipo] ?? slide.tipo}
                            </p>
                            {NOME_DO_TIPO[slide.tipo] ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={`/admin/social/${slug}/${i + 1}`}
                                    alt={`Slide ${i + 1}: ${slide.titulo.replace(/[[\]]/g, "")}`}
                                    width={1080}
                                    height={1350}
                                    loading="lazy"
                                    className="w-full h-auto rounded-xl border border-[var(--border-color)]"
                                />
                            ) : (
                                <p className="rounded-xl border border-dashed border-red-500/50 p-4 text-sm text-red-500">Tipo de slide desconhecido.</p>
                            )}
                        </li>
                    ))}
                </ol>
            </section>
            )}

            {doInstagram && (
            <section className={cartao} aria-labelledby="titulo-reels">
                <h2 id="titulo-reels" className="text-xl font-bold mb-2">
                    Reels
                </h2>
                {roteiro.reels ? (
                    <>
                        <p className="text-sm text-[var(--text-secondary)] mb-5">
                            Vídeo de {duracaoDoReels(roteiro.reels).toLocaleString("pt-BR")} segundos com o texto do roteiro animado, sem câmera. Sai com a mesma legenda do carrossel.
                            {reelsNaFila ? ` Já existe um Reels deste roteiro na fila para ${horaDeBrasilia(reelsNaFila.quando_utc)}; agendar de novo troca por este.` : ""}
                            {reelsPublicado ? " Um Reels deste roteiro já foi publicado." : ""}
                        </p>
                        <Reels slug={slug} texto={roteiro.reels} categoria={roteiro.categoria} trilhas={trilhasOrdenadas} dataPadrao={utcParaBrasilia(new Date(Date.parse(sugerida) + 3 * 3600e3).toISOString())} bloqueado={problemas.length > 0} pausado={pausado} />
                    </>
                ) : (
                    <p className="text-sm text-[var(--text-secondary)]">Este roteiro não tem a seção reels. Para ter vídeo, acrescente a seção no arquivo.</p>
                )}
            </section>
            )}

            {doInstagram && roteiro.slides.length > 0 && (
                <section className={cartao} aria-labelledby="titulo-story">
                    <h2 id="titulo-story" className="text-xl font-bold mb-2">
                        Story
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] mb-5">
                        O Instagram não deixa publicar story com adesivo de link pelo sistema, então este passo é pelo celular: baixe a imagem, publique como story, toque em adesivo, escolha Link, cole o endereço e
                        ponha o adesivo em cima do quadro tracejado.
                    </p>
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/admin/social/${slug}/story`} alt={`Story: ${roteiro.slides[0].titulo.replace(/[[\]]/g, "")}`} width={1080} height={1920} loading="lazy" className="w-56 h-auto shrink-0 rounded-xl border border-[var(--border-color)]" />
                        <div className="space-y-4 min-w-0">
                            <div>
                                <a href={`/admin/social/${slug}/story?baixar=1`} className="inline-block px-5 py-2.5 rounded-lg font-semibold text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)]">
                                    Baixar imagem do story
                                </a>
                            </div>
                            <div>
                                <p className="text-sm font-semibold mb-1">Link do adesivo</p>
                                <p className="text-sm break-all select-all rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 mb-3">{link}</p>
                                <CopiarLink texto={link} />
                            </div>
                            <p className="text-sm text-[var(--text-secondary)]">
                                Hoje este link leva para <strong className="text-[var(--text-primary)]">{destino}</strong>.{" "}
                                {roteiro.link ? "O destino vem da linha link: do roteiro." : post ? "Enquanto o post do blog não está no ar, ele leva para a página inicial." : "Para levar a outra página, ponha a linha link: no começo do roteiro."}
                            </p>
                            <p className="text-sm">
                                Cliques no link: <strong>{cliques.total}</strong>
                                {cliques.dias.length > 0 && <span className="text-[var(--text-secondary)]"> ({cliques.dias.map((d) => `${d.dia.slice(8, 10)}/${d.dia.slice(5, 7)}: ${d.cliques}`).join(", ")})</span>}
                            </p>
                        </div>
                    </div>
                </section>
            )}

            {doLinkedin && (
            <section className={cartao} aria-labelledby="titulo-linkedin">
                <h2 id="titulo-linkedin" className="text-xl font-bold mb-3">
                    LinkedIn
                </h2>
                {textoDoLinkedin ? (
                    <>
                        <p className="text-sm text-[var(--text-secondary)] mb-4">
                            Sai no seu perfil como um post com documento: {roteiro.slides.length} cards próprios do LinkedIn, que a rede mostra como carrossel, uma página inteira por vez. O endereço do post do blog aparece dentro do
                            texto.
                        </p>
                        <div className="max-w-xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden" role="group" aria-label="Prévia do post do LinkedIn">
                            <div className="flex items-center gap-3 p-4 pb-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/images/logo-nova.png" alt="" width={48} height={48} className="w-12 h-12 rounded-full object-contain bg-white border border-[var(--border-color)] p-1" />
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm truncate">{contaLi?.nome || "Fábio Rugemtugem"}</p>
                                    <p className="text-xs text-[var(--text-secondary)]">Agora · visível para todos</p>
                                </div>
                            </div>
                            <p className="px-4 whitespace-pre-wrap break-words text-sm leading-relaxed">
                                <span>{textoDoLinkedin.slice(0, cortaNoVerMais(textoDoLinkedin))}</span>
                                {cortaNoVerMais(textoDoLinkedin) < textoDoLinkedin.length && <span className="text-[var(--text-secondary)]">{textoDoLinkedin.slice(cortaNoVerMais(textoDoLinkedin))}</span>}
                            </p>
                            <div className="mt-3 border-y border-[var(--border-color)] bg-[var(--bg-secondary)]">
                                <p className="px-4 py-2 text-xs font-semibold">
                                    {roteiro.tema} · {roteiroDoLinkedin(roteiro).slides.length} páginas
                                </p>
                                <ol className="flex gap-2 overflow-x-auto px-4 pb-4 snap-x" aria-label="Páginas do documento">
                                    {roteiroDoLinkedin(roteiro).slides.map((slide, i) => (
                                        <li key={i} className="shrink-0 w-[78%] snap-start">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`/admin/social/${slug}/${i + 1}?rede=linkedin`} alt={`Página ${i + 1}: ${slide.titulo.replace(/[[\]]/g, "")}`} width={1080} height={1350} loading="lazy" className="w-full h-auto block rounded-lg border border-[var(--border-color)]" />
                                        </li>
                                    ))}
                                </ol>
                            </div>
                            <p className="px-4 py-3 text-xs text-[var(--text-secondary)]">Gostei · Comentar · Compartilhar</p>
                        </div>
                        <ul className="text-xs text-[var(--text-secondary)] mt-3 space-y-1">
                            <li>Os cards do LinkedIn têm o mesmo conteúdo dos slides do Instagram, sem o “arraste para o lado” e sem o card do convite: no perfil pessoal só vai conhecimento. Role a faixa para ver todas as páginas.</li>
                            <li>O trecho em cor normal é o que aparece no feed antes do “ver mais”. O resto, em cinza, só aparece para quem abre o post.</li>
                            <li>{textoDoLinkedin.length} de 3.000 caracteres.</li>
                        </ul>
                    </>
                ) : (
                    <p className="text-sm text-[var(--text-secondary)]">Este roteiro não tem a seção linkedin, então não vai para o LinkedIn. Para ir, acrescente a seção no arquivo.</p>
                )}
            </section>
            )}

            {doInstagram && (
            <section className={cartao} aria-labelledby="titulo-legenda">
                <h2 id="titulo-legenda" className="text-xl font-bold mb-3">
                    Legenda
                </h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{roteiro.legenda || "Sem legenda no arquivo."}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-3">{roteiro.legenda.length} de 2.200 caracteres.</p>
            </section>
            )}
        </div>
    );
}
