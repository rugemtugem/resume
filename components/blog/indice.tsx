"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface ItemDoIndice {
    id: string;
    texto: string;
}

/** Acompanha a rolagem e devolve a seção que está sendo lida, para marcar no índice. */
function useSecaoAtual(itens: ItemDoIndice[]): string {
    const [atual, setAtual] = useState("");
    useEffect(() => {
        const titulos = itens.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
        if (!titulos.length) return;
        const marcar = () => {
            // a seção atual é a do último título que já passou da faixa do menu fixo
            const linha = 140;
            let achado = "";
            for (const t of titulos) if (t.getBoundingClientRect().top <= linha) achado = t.id;
            setAtual(achado);
        };
        marcar();
        window.addEventListener("scroll", marcar, { passive: true });
        return () => window.removeEventListener("scroll", marcar);
    }, [itens]);
    return atual;
}

/** Índice fixo ao lado do texto, no desktop. Marca a seção que está na tela. */
export function IndiceLateral({ itens }: { itens: ItemDoIndice[] }) {
    const atual = useSecaoAtual(itens);
    return (
        <nav aria-labelledby="indice-lateral">
            <h2 id="indice-lateral" className="text-sm font-semibold text-[var(--primary-color)] uppercase tracking-wider mb-4">
                Neste post
            </h2>
            <ol className="border-l border-[var(--border-color)]">
                {itens.map((item) => {
                    const ativo = item.id === atual;
                    return (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                aria-current={ativo ? "location" : undefined}
                                className={`block -ml-px pl-4 py-2 border-l-2 leading-snug transition-colors ${
                                    ativo
                                        ? "border-[var(--primary-color)] text-[var(--text-primary)] font-semibold"
                                        : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)]"
                                }`}
                            >
                                {item.texto}
                            </a>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/** Índice do celular: fica fechado no começo do post, para não empurrar o texto, e fecha sozinho ao escolher uma seção. */
export function IndiceRecolhido({ itens }: { itens: ItemDoIndice[] }) {
    const [aberto, setAberto] = useState(false);
    return (
        <nav aria-label="Seções deste post" className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
            <button
                type="button"
                aria-expanded={aberto}
                aria-controls="indice-recolhido"
                onClick={() => setAberto((v) => !v)}
                className="flex w-full items-center justify-between gap-3 min-h-12 px-5 text-left font-semibold rounded-2xl"
            >
                <span>
                    Neste post <span className="font-normal text-[var(--text-secondary)]">({itens.length} seções)</span>
                </span>
                <ChevronDown className={`w-5 h-5 shrink-0 motion-safe:transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            <ol id="indice-recolhido" hidden={!aberto} className="px-5 pb-3 divide-y divide-[var(--border-color)]">
                {itens.map((item) => (
                    <li key={item.id}>
                        <a href={`#${item.id}`} onClick={() => setAberto(false)} className="flex items-center min-h-11 py-2 leading-snug text-[var(--text-primary)]">
                            {item.texto}
                        </a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
