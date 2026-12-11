"use client";

import { useFormStatus } from "react-dom";

export function BotaoAprovarSemana({ total, className }: { total: number; className: string }) {
    const { pending } = useFormStatus();
    return (
        <button type="submit" className={className} disabled={pending} aria-busy={pending}>
            {pending ? "Aprovando..." : `Aprovar a semana (${total})`}
        </button>
    );
}
