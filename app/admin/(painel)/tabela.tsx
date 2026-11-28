import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Lista em formato de tabela (Post, Quando, Status, ações), usada na Agenda, nos roteiros e nas filas.
 * Cada linha pode abrir uma sanfona embaixo dela, para aprovar ou mudar o horário sem sair da lista.
 * No celular as colunas viram linhas empilhadas.
 */

const alvo = "inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)]";
export const botaoPrimario = `${alvo} text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] hover:opacity-90`;
export const botaoSimples = `${alvo} border-2 border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--primary-color)]`;

const GRADE = "lg:grid lg:grid-cols-[minmax(0,1fr)_13.5rem_10.5rem_16.5rem] lg:items-center lg:gap-x-6";

/** Data e hora de Brasília, curta: 30/11/2026, 09:00. */
export function dataCurta(iso: string): string {
    const d = new Date(Date.parse(iso) - 3 * 3600e3);
    const dois = (n: number) => String(n).padStart(2, "0");
    return `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}, ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
}

export function Tabela({ rotulo, primeira = "Post", children }: { rotulo: string; primeira?: string; children: ReactNode }) {
    return (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] overflow-hidden">
            <div aria-hidden="true" className={`hidden ${GRADE} px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-sm font-bold text-[var(--text-secondary)]`}>
                <span>{primeira}</span>
                <span>Quando</span>
                <span>Status</span>
                <span />
            </div>
            <ul aria-label={rotulo} className="divide-y divide-[var(--border-color)]">
                {children}
            </ul>
        </div>
    );
}

export function Selo({ texto, cor }: { texto: string; cor: string }) {
    return <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${cor}`}>{texto}</span>;
}

export function Linha({
    id,
    titulo,
    detalhe,
    quando,
    selo,
    acoes,
    aviso,
    painel,
}: {
    id: string;
    titulo: string;
    detalhe?: ReactNode;
    quando: ReactNode;
    selo: ReactNode;
    acoes?: ReactNode;
    /** Mensagem de erro ou alerta da linha. */
    aviso?: ReactNode;
    /** Conteúdo da sanfona. Só é passado quando a linha está aberta. */
    painel?: ReactNode;
}) {
    return (
        <li id={id} className="scroll-mt-24">
            <div className={`${GRADE} px-5 py-4 space-y-3 lg:space-y-0`}>
                <div className="min-w-0">
                    <h3 className="font-bold leading-snug break-words">{titulo}</h3>
                    {detalhe && <p className="text-sm text-[var(--text-secondary)] mt-0.5 break-words">{detalhe}</p>}
                    {aviso && <p className="text-sm text-red-500 mt-1 break-words">{aviso}</p>}
                </div>
                <p className="text-sm tabular-nums">
                    <span className="lg:hidden font-semibold text-[var(--text-secondary)]">Quando: </span>
                    {quando}
                </p>
                <div>{selo}</div>
                <div className="flex flex-wrap gap-2 lg:justify-end">{acoes}</div>
            </div>
            {painel && (
                <div id={`${id}-painel`} className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-6" role="region" aria-label={`Detalhes de ${titulo}`}>
                    {painel}
                </div>
            )}
        </li>
    );
}

/** Abre ou fecha a sanfona da linha. É um link: o estado fica no endereço e a tela volta para a mesma linha. */
export function BotaoDaSanfona({ href, aberta, rotulo, id, primario = false }: { href: string; aberta: boolean; rotulo: string; id: string; primario?: boolean }) {
    return (
        <Link href={href} aria-expanded={aberta} aria-controls={`${id}-painel`} className={aberta || !primario ? botaoSimples : botaoPrimario}>
            {aberta ? "Fechar" : rotulo}
        </Link>
    );
}
