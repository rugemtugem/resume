// Regra pura do pixel da Meta, separada para ter teste.

/** Só carrega com ID numérico, com o aceite do visitante e fora do painel. */
export function pixelPodeCarregar(id: string, consentimento: string | null, caminho: string): boolean {
    if (!/^\d{6,20}$/.test(id)) return false;
    if (consentimento !== "aceito") return false;
    return !caminho.startsWith("/admin");
}
