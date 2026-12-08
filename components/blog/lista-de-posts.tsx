"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export interface PostDaLista {
    slug: string;
    titulo: string;
    descricao: string;
    categoria: "empresas" | "ia";
    categoriaNome: string;
    minutos: number;
    publicadoEm: string;
    dataTexto: string;
    leituras: number;
    capa: string;
}

const FILTROS = [
    { id: "todos", nome: "Todos" },
    { id: "empresas", nome: "Para empresas" },
    { id: "ia", nome: "Dicas de IA" },
] as const;

const ORDENS = [
    { id: "recentes", nome: "Mais recentes" },
    { id: "lidos", nome: "Mais lidos" },
    { id: "rapida", nome: "Leitura rápida" },
] as const;

// quantos posts entram por vez: a fila tem dezenas, e a lista inteira de uma vez cansa no celular
const POR_VEZ = 8;

/** Selo da linha de conteúdo. O texto fica na cor do texto: laranja sobre claro não passa no contraste, a cor vai só no ponto. */
export function Etiqueta({ categoria, nome }: { categoria: "empresas" | "ia"; nome: string }) {
    const ponto = categoria === "ia" ? "bg-[var(--secondary-color)]" : "bg-[var(--primary-color)]";
    return (
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <span className={`w-2 h-2 rounded-full ${ponto}`} aria-hidden="true" />
            {nome}
        </span>
    );
}

/** Cartão de post só com texto: a capa repetia o título em letra que não dá para ler nesse tamanho. O link é o título e cobre o cartão inteiro. */
export function CartaoDePost({ post, nivel = "h3" }: { post: PostDaLista; nivel?: "h2" | "h3" }) {
    const Titulo = nivel;
    return (
        <article className="group relative flex flex-col h-full rounded-2xl p-6 bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--primary-color)] focus-within:border-[var(--primary-color)] transition-colors">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--text-secondary)] mb-4">
                <Etiqueta categoria={post.categoria} nome={post.categoriaNome} />
                <time dateTime={post.publicadoEm}>{post.dataTexto}</time>
            </div>
            <Titulo className="text-xl font-bold leading-snug tracking-tight mb-3">
                <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-[var(--primary-color)] transition-colors">
                    {post.titulo}
                </Link>
            </Titulo>
            <p className="text-[var(--text-secondary)] leading-relaxed mb-5 flex-1">{post.descricao}</p>
            <p className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
                <span>{post.minutos} min de leitura</span>
                <ArrowRight className="w-5 h-5 text-[var(--primary-color)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </p>
        </article>
    );
}

/** Lista de posts com busca, filtro por linha, ordenação e "mostrar mais". */
export function ListaDePosts({ posts }: { posts: PostDaLista[] }) {
    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"]>("todos");
    const [ordem, setOrdem] = useState<(typeof ORDENS)[number]["id"]>("recentes");
    const [quantos, setQuantos] = useState(POR_VEZ);

    const encontrados = useMemo(() => {
        const termo = busca.trim().toLowerCase();
        const lista = posts.filter((post) => {
            if (filtro !== "todos" && post.categoria !== filtro) return false;
            if (!termo) return true;
            return `${post.titulo} ${post.descricao} ${post.categoriaNome}`.toLowerCase().includes(termo);
        });
        return [...lista].sort((a, b) => {
            if (ordem === "lidos") return b.leituras - a.leituras || b.publicadoEm.localeCompare(a.publicadoEm);
            if (ordem === "rapida") return a.minutos - b.minutos;
            return b.publicadoEm.localeCompare(a.publicadoEm);
        });
    }, [posts, busca, filtro, ordem]);

    const visiveis = encontrados.slice(0, quantos);
    const faltam = encontrados.length - visiveis.length;
    // mudou a busca ou o filtro, a lista volta ao começo
    const reiniciar = () => setQuantos(POR_VEZ);
    const campo = "min-h-11 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]";

    return (
        <div>
            <div role="search" aria-label="Buscar e filtrar os posts" className="flex flex-col gap-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] pointer-events-none" aria-hidden="true" />
                    <label htmlFor="blog-busca" className="sr-only">
                        Buscar no blog
                    </label>
                    <input
                        id="blog-busca"
                        type="search"
                        value={busca}
                        onChange={(e) => {
                            setBusca(e.target.value);
                            reiniciar();
                        }}
                        placeholder="Buscar por assunto"
                        autoComplete="off"
                        className={`w-full pl-12 pr-4 py-3 ${campo}`}
                    />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por linha de conteúdo">
                        {FILTROS.map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                    setFiltro(f.id);
                                    reiniciar();
                                }}
                                aria-pressed={filtro === f.id}
                                className={`min-h-11 px-4 rounded-full text-sm font-semibold border transition-colors ${
                                    filtro === f.id
                                        ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-primary)]"
                                        : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]"
                                }`}
                            >
                                {f.nome}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <label htmlFor="blog-ordem" className="text-sm text-[var(--text-secondary)]">
                            Ordenar por
                        </label>
                        <select
                            id="blog-ordem"
                            value={ordem}
                            onChange={(e) => {
                                setOrdem(e.target.value as (typeof ORDENS)[number]["id"]);
                                reiniciar();
                            }}
                            className={`px-3 text-sm font-semibold ${campo}`}
                        >
                            {ORDENS.map((o) => (
                                <option key={o.id} value={o.id}>
                                    {o.nome}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <p className="text-sm text-[var(--text-secondary)] mb-6" role="status" aria-live="polite">
                {encontrados.length === 0
                    ? "Nenhum post encontrado. Tente outra palavra ou outro filtro."
                    : `Mostrando ${visiveis.length} de ${encontrados.length} ${encontrados.length === 1 ? "post" : "posts"}`}
            </p>

            {visiveis.length > 0 && (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                    {visiveis.map((post) => (
                        <li key={post.slug}>
                            <CartaoDePost post={post} />
                        </li>
                    ))}
                </ul>
            )}

            {faltam > 0 && (
                <div className="mt-8 text-center">
                    <button
                        type="button"
                        onClick={() => setQuantos((n) => n + POR_VEZ)}
                        className="min-h-11 px-6 rounded-full font-semibold border border-[var(--primary-color)] text-[var(--primary-color)] hover:bg-[var(--primary-color)] hover:text-[var(--bg-primary)] transition-colors"
                    >
                        Mostrar mais {Math.min(faltam, POR_VEZ)} {Math.min(faltam, POR_VEZ) === 1 ? "post" : "posts"}
                    </button>
                </div>
            )}
        </div>
    );
}
