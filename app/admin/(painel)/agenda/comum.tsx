import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Situacao } from "@/lib/canais/regras";

/** O que as páginas da Agenda têm em comum: rótulos de situação, a volta para a entrada e o aviso de teste. */

export const cartao = "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 md:p-6";
export const tituloDeSecao = "text-xl font-bold";

export const SITUACAO: Record<Situacao, { texto: string; cor: string }> = {
    erro: { texto: "Com erro", cor: "bg-red-500/15 text-red-500" },
    pendencia: { texto: "Com pendência", cor: "bg-red-500/15 text-red-500" },
    aprovar: { texto: "Aguardando aprovação", cor: "bg-amber-500/15 text-amber-500" },
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    rascunho: { texto: "Rascunho", cor: "bg-[var(--border-color)]/40 text-[var(--text-secondary)]" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
};

export const DA_FILA: Record<string, { texto: string; cor: string }> = {
    agendado: { texto: "Agendado", cor: "bg-sky-500/15 text-sky-500" },
    publicando: { texto: "Publicando", cor: "bg-amber-500/15 text-amber-500" },
    publicado: { texto: "Publicado", cor: "bg-emerald-500/15 text-emerald-500" },
    erro: { texto: "Erro", cor: "bg-red-500/15 text-red-500" },
};
export const NA_FRASE: Record<string, string> = { agendado: "agendado", publicando: "publicando", publicado: "publicado", erro: "com erro" };

/** Aba das filas: o que ainda vai sair (ou falhou) fica em Ativos; o que já saiu, em Histórico. */
export const abaDaFila = (status: string) => (status === "publicado" ? "historico" : "ativos");
export const abasDaFila = (fila: { status: string }[]): [string, string, number][] => [
    ["ativos", "Ativos", fila.filter((p) => abaDaFila(p.status) === "ativos").length],
    ["historico", "Histórico", fila.filter((p) => abaDaFila(p.status) === "historico").length],
    ["todos", "Todos", fila.length],
];

export function Cabecalho({ titulo, texto }: { titulo: string; texto: string }) {
    return (
        <div>
            <Link href="/admin/agenda" className="inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-[var(--primary-color)]">
                <ArrowLeft aria-hidden="true" focusable="false" className="h-4 w-4" />
                Agenda
            </Link>
            <h1 className="text-3xl font-bold mt-1 mb-2">{titulo}</h1>
            <p className="text-[var(--text-secondary)] max-w-3xl">{texto}</p>
        </div>
    );
}

export function AvisoDeTeste() {
    return (
        <p className="rounded-xl border border-dashed border-amber-500/60 p-4 text-sm text-amber-500" role="status">
            Modo de teste: as publicações vão para uma API falsa nesta máquina. Nada chega ao Instagram nem ao LinkedIn de verdade.
        </p>
    );
}

export function Vazio({ texto }: { texto: string }) {
    return <p className="rounded-xl border border-dashed border-[var(--border-color)] p-5 text-sm text-[var(--text-secondary)]">{texto}</p>;
}
