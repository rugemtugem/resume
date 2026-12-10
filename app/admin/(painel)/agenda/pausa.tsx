"use client";

import { useEnvio } from "../envio";
import { acaoPausarInstagram } from "./acoes";

/** Interruptor da pausa do Instagram. Ligado, nada é agendado nem publicado lá. */
export function PausaDoInstagram({ pausado }: { pausado: boolean }) {
    const { estado, enviando, formulario, aoEnviar } = useEnvio(acaoPausarInstagram, false);
    return (
        <form ref={formulario} onSubmit={aoEnviar} className="flex flex-col gap-3">
            <input type="hidden" name="pausa" value={pausado ? "desligar" : "ligar"} />
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                    type="submit"
                    role="switch"
                    aria-checked={pausado}
                    aria-label="Instagram pausado"
                    disabled={enviando}
                    className={`relative inline-flex h-11 w-20 shrink-0 items-center rounded-full border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)] disabled:opacity-60 ${pausado ? "border-amber-500 bg-amber-500/25" : "border-[var(--border-color)] bg-[var(--bg-primary)]"}`}
                >
                    <span aria-hidden="true" className={`inline-block h-8 w-8 rounded-full transition-transform ${pausado ? "translate-x-10 bg-amber-500" : "translate-x-1 bg-[var(--text-secondary)]"}`} />
                </button>
                <div className="min-w-0">
                    <p className="font-bold">{pausado ? "Instagram pausado" : "Instagram ativo"}</p>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {pausado
                            ? "Nada é agendado nem publicado no Instagram. As peças continuam aqui para baixar e publicar à mão. Toque no interruptor para desligar a pausa."
                            : "O carrossel e o Reels são agendados e publicados pelo servidor. Toque no interruptor para pausar."}
                    </p>
                </div>
            </div>
            {estado.erro && (
                <p role="alert" className="text-sm text-red-500">
                    {estado.erro}
                </p>
            )}
            {estado.ok && (
                <p role="status" className="text-sm text-emerald-500">
                    {estado.ok}
                </p>
            )}
        </form>
    );
}
