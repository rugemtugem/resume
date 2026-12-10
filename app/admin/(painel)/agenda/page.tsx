import Link from "next/link";
import { redirect } from "next/navigation";
import { Instagram, Linkedin, Newspaper } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { agendaDoBlog, horaAtual, registroDoAgendador, ultimoBatimento } from "@/lib/agenda";
import type { Parametros } from "@/lib/admin/lista";
import { exigirAdmin } from "@/lib/admin/sessao";
import { todosOsPosts } from "@/lib/blog";
import { instagramPausado } from "@/lib/canais";
import { resumoDoCanal } from "@/lib/canais/regras";
import { contaConectada, filaDoInstagram } from "@/lib/instagram/fila";
import { usandoApiFalsa } from "@/lib/instagram/graph";
import { usandoLinkedinFalso } from "@/lib/linkedin/api";
import { contaDoLinkedin, filaDoLinkedin } from "@/lib/linkedin/fila";
import { roteirosSociais } from "@/lib/social";
import { dataCurta } from "../tabela";
import { AvisoDeTeste, cartao } from "./comum";

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

interface Card {
    href: string;
    nome: string;
    icone: LucideIcon;
    texto: string;
    proximo: string;
    numeros: string[];
    /** Aviso em destaque: canal pausado, erro ou conta desconectada. */
    alerta?: string;
    pendente?: string;
}

/**
 * Entrada da Agenda: um card por canal (Blog, Instagram e LinkedIn), com o resumo de cada um. Cada canal tem a
 * própria página, e o que acontece em um não mexe nos outros.
 */
export default async function AgendaPage({ searchParams }: { searchParams: Promise<Parametros> }) {
    await exigirAdmin();
    const parametros = await searchParams;
    const agora = horaAtual();

    // Endereços antigos: a linha aberta e a volta do LinkedIn vão para a página do canal certo.
    const abrir = String(parametros.abrir || "");
    if (/^[a-z0-9-]{1,80}$/.test(abrir)) redirect(todosOsPosts().some((p) => p.slug === abrir) ? `/admin/agenda/blog?abrir=${abrir}#postagem-${abrir}` : `/admin/agenda/instagram?abrir=${abrir}#roteiro-${abrir}`);
    const r = String(parametros.r || "");
    if (/^[a-z]{1,20}$/.test(r)) redirect(`/admin/agenda/linkedin?r=${r}#conta`);

    // Blog
    const agenda = agendaDoBlog();
    const posts = todosOsPosts().filter((p) => !p.rascunho);
    const aprovado = (slug: string) => Boolean(agenda[slug] && (agenda[slug].status === "aprovado" || agenda[slug].status === "publicado"));
    const postsAgendados = posts.filter((p) => aprovado(p.slug) && Date.parse(agenda[p.slug].quando_utc) > agora).sort((a, b) => agenda[a.slug].quando_utc.localeCompare(agenda[b.slug].quando_utc));
    const postsParaAprovar = posts.filter((p) => !aprovado(p.slug)).length;
    const postsNoAr = posts.length - postsAgendados.length - postsParaAprovar;

    // Instagram
    const pausado = instagramPausado();
    const filaIg = filaDoInstagram();
    const ig = resumoDoCanal(filaIg, agora);
    const roteiros = roteirosSociais();
    const roteirosSemCarrossel = roteiros.filter((x) => x.problemas.length === 0 && !filaIg.some((p) => p.slug === x.slug && p.tipo === "carrossel")).length;

    // LinkedIn
    const filaLi = filaDoLinkedin();
    const li = resumoDoCanal(filaLi, agora);
    const roteirosSemLinkedin = roteiros.filter((x) => x.roteiro.linkedin && x.problemas.length === 0 && !filaLi.some((p) => p.slug === x.slug)).length;

    const cards: Card[] = [
        {
            href: "/admin/agenda/blog",
            nome: "Blog",
            icone: Newspaper,
            texto: "Posts do site. Aprovar, mudar a data e tirar do ar.",
            proximo: postsAgendados[0] ? `Próximo: ${dataCurta(agenda[postsAgendados[0].slug].quando_utc)} · ${postsAgendados[0].titulo}` : "Nenhum post agendado.",
            numeros: [plural(postsAgendados.length, "agendado", "agendados"), plural(postsNoAr, "no ar", "no ar")],
            pendente: postsParaAprovar > 0 ? plural(postsParaAprovar, "post para aprovar", "posts para aprovar") : undefined,
        },
        {
            href: "/admin/agenda/instagram",
            nome: "Instagram",
            icone: Instagram,
            texto: "Carrossel, Reels e stories de cada roteiro.",
            proximo: pausado ? "Nada sai sozinho enquanto a pausa estiver ligada." : ig.proximo ? `Próximo: ${dataCurta(ig.proximo)} · ${ig.tituloDoProximo}` : "Nada agendado.",
            numeros: [plural(ig.agendados, "agendado", "agendados"), plural(ig.comErro, "com erro", "com erro")],
            alerta: pausado ? "Instagram pausado: publique à mão" : !contaConectada() ? "Conta desconectada" : undefined,
            pendente: !pausado && roteirosSemCarrossel > 0 ? plural(roteirosSemCarrossel, "roteiro para aprovar", "roteiros para aprovar") : undefined,
        },
        {
            href: "/admin/agenda/linkedin",
            nome: "LinkedIn",
            icone: Linkedin,
            texto: "Posts do perfil, com os cards em documento.",
            proximo: li.proximo ? `Próximo: ${dataCurta(li.proximo)} · ${li.tituloDoProximo}` : "Nada agendado.",
            numeros: [plural(li.agendados, "agendado", "agendados"), plural(li.comErro, "com erro", "com erro")],
            alerta: !contaDoLinkedin() ? "Conta desconectada" : undefined,
            pendente: roteirosSemLinkedin > 0 ? plural(roteirosSemLinkedin, "roteiro para aprovar", "roteiros para aprovar") : undefined,
        },
    ];
    const comErro = { "/admin/agenda/blog": 0, "/admin/agenda/instagram": ig.comErro, "/admin/agenda/linkedin": li.comErro } as Record<string, number>;

    const batimento = ultimoBatimento();
    const minutos = batimento ? Math.round((agora - Date.parse(batimento.em)) / 60e3) : null;
    const parado = minutos === null || minutos > 15;
    const registro = registroDoAgendador(12);

    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold mb-2">Agenda</h1>
                <p className="text-[var(--text-secondary)] max-w-3xl">Um canal por página. O que é aprovado, cancelado ou falha em um canal não muda os outros. O servidor publica sozinho na hora marcada e confere a cada 5 minutos.</p>
            </div>

            {(usandoApiFalsa() || usandoLinkedinFalso()) && <AvisoDeTeste />}

            <ul className="grid gap-4 lg:grid-cols-3">
                {cards.map(({ href, nome, icone: Icone, texto, proximo, numeros, alerta, pendente }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="group flex h-full flex-col rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 transition-colors hover:border-[var(--primary-color)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)]"
                        >
                            <span className="flex items-center gap-3 mb-3">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-color)]/10 text-[var(--primary-color)]">
                                    <Icone aria-hidden="true" focusable="false" className="h-6 w-6" />
                                </span>
                                <span className="text-xl font-bold">{nome}</span>
                            </span>
                            <span className="text-sm text-[var(--text-secondary)] mb-4">{texto}</span>
                            {alerta && <span className="self-start mb-3 px-3 py-1.5 rounded-lg text-sm font-semibold bg-amber-500/25 text-[var(--text-primary)]">{alerta}</span>}
                            <span className="text-sm font-semibold break-words mb-3">{proximo}</span>
                            <span className="mt-auto flex flex-wrap gap-2 text-sm">
                                {numeros.map((n, i) => (
                                    <span key={n} className={`px-3 py-1 rounded-full border ${i === 1 && comErro[href] > 0 ? "border-red-500/60 text-red-500 font-semibold" : "border-[var(--border-color)] text-[var(--text-secondary)]"}`}>
                                        {n}
                                    </span>
                                ))}
                                {pendente && <span className="px-3 py-1 rounded-full font-semibold bg-amber-500/25 text-[var(--text-primary)]">{pendente}</span>}
                            </span>
                            <span className="mt-4 text-sm font-semibold text-[var(--primary-color)] group-hover:underline underline-offset-4">Abrir {nome}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <section id="agendador" className={`${cartao} scroll-mt-20`} aria-labelledby="titulo-agendador">
                <h2 id="titulo-agendador" className={`text-lg font-bold ${parado ? "text-amber-500" : "text-emerald-500"}`}>
                    {minutos === null ? "Agendador: ainda não rodou nenhuma vez" : `Agendador: última verificação há ${minutos} min`}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1 mb-3">O servidor confere as filas a cada 5 minutos. {parado && minutos !== null ? "Passou de 15 minutos sem verificação: vale olhar o servidor." : ""}</p>
                {registro.length > 0 ? (
                    <ul className="text-sm text-[var(--text-secondary)] space-y-1 font-mono">
                        {registro.map((linha) => (
                            <li key={linha.em} className="break-words">
                                {dataCurta(linha.em)} · {linha.linha}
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
