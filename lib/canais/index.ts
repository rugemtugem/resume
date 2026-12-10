import { banco } from "@/lib/db";
import { pausaLigada } from "@/lib/canais/regras";

const CHAVE = "pausa_instagram";

/** O Instagram está pausado? Sem banco, ou sem nada gravado, vale que sim: na dúvida nada é agendado nem publicado. */
export function instagramPausado(): boolean {
    try {
        const linha = banco()?.prepare("SELECT valor FROM config WHERE chave = ?").get(CHAVE) as { valor: string } | undefined;
        return pausaLigada(linha?.valor);
    } catch {
        return true;
    }
}

/** Liga ou desliga a pausa. Usa a tabela config, que já existe: nada é criado nem apagado no banco. */
export function definirPausaDoInstagram(ligada: boolean): void {
    const db = banco();
    if (!db) throw new Error("Banco indisponível");
    db.prepare("INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor").run(CHAVE, ligada ? "1" : "0");
}
