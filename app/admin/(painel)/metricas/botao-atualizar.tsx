"use client";

import { useFormStatus } from "react-dom";

// A coleta leva alguns segundos (Instagram, LinkedIn e Google); sem isso o clique parece não ter feito nada.
export function BotaoAtualizar({ className }: { className: string }) {
    const { pending } = useFormStatus();
    return (
        <button type="submit" className={className} disabled={pending} aria-busy={pending}>
            {pending ? "Atualizando..." : "Atualizar agora"}
        </button>
    );
}
