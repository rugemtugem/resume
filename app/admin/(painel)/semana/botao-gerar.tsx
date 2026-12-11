"use client";

import { useFormStatus } from "react-dom";

// A geração lê banco, redes e Google; desabilita o botão para não disparar duas vezes.
export function BotaoGerar({ className, rotulo = "Gerar agora" }: { className: string; rotulo?: string }) {
    const { pending } = useFormStatus();
    return (
        <button type="submit" className={className} disabled={pending} aria-busy={pending}>
            {pending ? "Gerando..." : rotulo}
        </button>
    );
}
