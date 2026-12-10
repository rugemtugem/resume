"use client";

import { useEnvio } from "../../envio";
import { acaoAprovarTudo } from "./acoes";

export interface CaixaDeCanal {
    canal: string;
    nome: string;
    marcada: boolean;
    travada: boolean;
    nota: string;
}

/**
 * Aprovação de um roteiro. Com mais de uma caixa, o dono escolhe os canais; com uma só (nas páginas de cada
 * canal), ela vai escondida e o botão vale só para aquele canal. Caixa travada não é enviada.
 */
export function FormularioDeAprovacao({ slug, dataPadrao, rotulo, bloqueado, caixas }: { slug: string; dataPadrao: string; rotulo: string; bloqueado: boolean; caixas: CaixaDeCanal[] }) {
    const { estado, enviando, formulario, aoEnviar } = useEnvio(acaoAprovarTudo, false);
    const unica = caixas.length === 1 ? caixas[0] : null;
    const nadaParaAgendar = caixas.every((c) => c.travada);
    return (
        <form ref={formulario} onSubmit={aoEnviar} className="flex flex-col gap-4">
            <input type="hidden" name="slug" value={slug} />
            {unica && !unica.travada && <input type="hidden" name="canal" value={unica.canal} />}
            {!unica && (
                <fieldset>
                    <legend className="block text-sm font-semibold mb-2">Onde publicar</legend>
                    <ul className="space-y-2">
                        {caixas.map((c) => (
                            <li key={c.canal}>
                                <label className={`flex items-start gap-3 text-sm min-h-11 py-2 ${c.travada ? "text-[var(--text-secondary)]" : ""}`}>
                                    <input type="checkbox" name="canal" value={c.canal} defaultChecked={c.marcada} disabled={c.travada} className="w-5 h-5 mt-0.5 shrink-0 accent-[var(--primary-color)]" />
                                    <span>
                                        <span className="font-semibold">{c.nome}</span>
                                        {c.nota && <span className="block text-[var(--text-secondary)]">{c.nota}</span>}
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </fieldset>
            )}
            {unica?.nota && <p className="text-sm text-amber-500">{unica.nota}</p>}
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div>
                    <label htmlFor={`social-quando-${slug}`} className="block text-sm font-semibold mb-2">
                        Data e hora (Brasília)
                    </label>
                    <input
                        id={`social-quando-${slug}`}
                        name="quando"
                        type="datetime-local"
                        required
                        defaultValue={dataPadrao}
                        className="px-4 py-3 rounded-xl bg-[var(--bg-primary)] border-2 border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
                    />
                </div>
                <button
                    type="submit"
                    disabled={enviando || bloqueado || nadaParaAgendar}
                    className="px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {enviando ? "Agendando..." : rotulo}
                </button>
            </div>
            {estado.ok && (
                <p role="status" className="text-sm text-emerald-500">
                    {estado.ok}
                </p>
            )}
            {estado.erro && (
                <p role="alert" className="text-sm text-red-500">
                    {estado.erro}
                </p>
            )}
        </form>
    );
}
