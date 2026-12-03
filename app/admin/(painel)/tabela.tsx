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

// A tabela só vira colunas em tela larga: com o menu lateral, antes disso o título ficaria espremido.
const GRADE = "xl:grid xl:grid-cols-[minmax(0,1fr)_12.5rem_10.5rem_17.5rem] xl:items-center xl:gap-x-5";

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
            <div className={`${GRADE} px-5 py-4 space-y-3 xl:space-y-0`}>
                <div className="min-w-0">
                    <h3 className="font-bold leading-snug break-words">{titulo}</h3>
                    {detalhe && <p className="text-sm text-[var(--text-secondary)] mt-0.5 break-words">{detalhe}</p>}
                    {aviso && <p className="text-sm text-red-500 mt-1 break-words">{aviso}</p>}
                </div>
                <p className="text-sm tabular-nums">
                    <span className="xl:hidden font-semibold text-[var(--text-secondary)]">Quando: </span>
                    {quando}
                </p>
                <div>{selo}</div>
                <div className="flex flex-wrap gap-2 xl:justify-end">{acoes}</div>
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

/** Abas de uma lista (Ativos, Histórico, Todos). São links: a aba escolhida fica no endereço. */
export function Abas({ rotulo, atual, opcoes, href }: { rotulo: string; atual: string; opcoes: [string, string, number][]; href: (valor: string) => string }) {
    return (
        <ul className="flex flex-wrap gap-2" aria-label={`Abas de ${rotulo}`}>
            {opcoes.map(([valor, nome, quantos]) => (
                <li key={valor}>
                    <Link
                        href={href(valor)}
                        scroll={false}
                        aria-current={atual === valor ? "true" : undefined}
                        className={`${alvo} ${atual === valor ? "border-2 border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-primary)]" : "border-2 border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--primary-color)]"}`}
                    >
                        {nome}
                        <span className="ml-2 text-xs font-normal opacity-80">{quantos}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
