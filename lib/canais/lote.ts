/**
 * Regras puras da aprovação em lote (Fase 5 do orquestrador).
 * Nível 1: aprovar em lote só itens prontos e futuros da semana. Nível 2 (veto automático) desligado por padrão.
 */

export const NIVEL_VETO_ATIVO = false;
export const JANELA_SEMANA_DIAS = 7;

export interface PostCandidatoLote {
    slug: string;
    titulo: string;
    rascunho: boolean;
    publicadoEm: string;
}

export interface EstadoAgendaPost {
    status: "pendente" | "aprovado" | "publicado";
}

/**
 * Seleciona somente posts do blog elegíveis para aprovação em lote da semana:
 * não é rascunho, ainda não está aprovado nem publicado, e tem data sugerida no futuro dentro dos próximos N dias.
 * Posts com data no passado ficam de fora para não irem ao ar no minuto seguinte sem conferência individual.
 */
export function selecionarPostsSemana<T extends PostCandidatoLote>(
    posts: T[],
    agenda: Record<string, EstadoAgendaPost | undefined>,
    agoraMs: number,
    dias = JANELA_SEMANA_DIAS,
): T[] {
    const limiteMs = agoraMs + dias * 86400e3;
    return posts
        .filter((post) => {
            if (post.rascunho) return false;
            const linha = agenda[post.slug];
            if (linha && (linha.status === "aprovado" || linha.status === "publicado")) return false;
            const quandoMs = Date.parse(post.publicadoEm);
            if (!Number.isFinite(quandoMs)) return false;
            return quandoMs > agoraMs && quandoMs <= limiteMs;
        })
        .sort((a, b) => a.publicadoEm.localeCompare(b.publicadoEm));
}
