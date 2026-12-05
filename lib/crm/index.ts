import { banco } from "@/lib/db";
import { TERMOS_DO_ALERTA, paraVagaDoAlerta, vagaAderente, type VagaDaBusca, type VagaDoAlerta } from "@/lib/crm/regras";

// Os dados do CRM ficam no banco do servidor, atrás da senha do painel, para o celular e o computador verem o mesmo.

export type EstadoDoCrm = { versao: number; estado: { oportunidades: unknown[]; atividades: unknown[] } | null; em: string | null };

export function lerEstadoDoCrm(): EstadoDoCrm {
    const linha = banco()?.prepare("SELECT versao, json, em FROM crm_estado WHERE id = 1").get() as { versao: number; json: string; em: string } | undefined;
    if (!linha) return { versao: 0, estado: null, em: null };
    return { versao: linha.versao, estado: JSON.parse(linha.json), em: linha.em };
}

/** Grava só se ninguém gravou depois da versão que o aparelho leu. Devolve a versão nova, ou null se perdeu a vez. */
export function gravarEstadoDoCrm(versaoLida: number, estado: unknown): number | null {
    const db = banco();
    if (!db) throw new Error("Banco indisponível.");
    const em = new Date().toISOString();
    const json = JSON.stringify(estado);
    return db.transaction(() => {
        const atual = (db.prepare("SELECT versao FROM crm_estado WHERE id = 1").get() as { versao: number } | undefined)?.versao ?? 0;
        if (atual !== versaoLida) return null;
        db.prepare("INSERT INTO crm_estado (id, versao, json, em) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET versao = excluded.versao, json = excluded.json, em = excluded.em").run(atual + 1, json, em);
        return atual + 1;
    })();
}

export type VagaGuardada = VagaDoAlerta & { achada_em: string; termo: string; status: string };

export function listarVagasDoAlerta(): VagaGuardada[] {
    const desde = new Date(Date.now() - 30 * 86400e3).toISOString();
    const linhas = (banco()?.prepare("SELECT slug, titulo, empresa, local, link, publicada_em, achada_em, termo, ingles, status FROM crm_vaga WHERE achada_em >= ? ORDER BY publicada_em DESC, achada_em DESC").all(desde) ?? []) as (Omit<VagaGuardada, "ingles"> & { ingles: number })[];
    return linhas.map((l) => ({ ...l, ingles: l.ingles === 1 }));
}

export function marcarVaga(slug: string, status: string): boolean {
    const r = banco()?.prepare("UPDATE crm_vaga SET status = ? WHERE slug = ?").run(status, slug);
    return Boolean(r && r.changes > 0);
}

/** Busca diária no agregador freehire.me (API pública). Guarda só vaga nova e aderente; a que já foi vista não volta. */
export async function buscarVagasDoAlerta(): Promise<{ novas: number; erros: number }> {
    const db = banco();
    if (!db) return { novas: 0, erros: 0 };
    const agora = Date.now();
    const inserir = db.prepare("INSERT OR IGNORE INTO crm_vaga (slug, titulo, empresa, local, link, publicada_em, achada_em, termo, ingles) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    let novas = 0, erros = 0;
    for (const termo of TERMOS_DO_ALERTA) {
        try {
            const url = `https://freehire.me/api/v1/jobs/search?q=${encodeURIComponent(termo)}&countries=br&limit=50`;
            const resposta = await fetch(url, { headers: { "user-agent": "rugemtugem.dev (alerta de vagas)" }, signal: AbortSignal.timeout(20_000) });
            if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
            const corpo = (await resposta.json()) as { data?: VagaDaBusca[] };
            for (const v of corpo.data ?? []) {
                if (!vagaAderente(v, agora)) continue;
                const vaga = paraVagaDoAlerta(v);
                const r = inserir.run(vaga.slug, vaga.titulo, vaga.empresa, vaga.local, vaga.link, vaga.publicada_em, new Date(agora).toISOString(), termo, vaga.ingles ? 1 : 0);
                novas += r.changes;
            }
        } catch (erro) {
            erros++;
            console.error(`Alerta de vagas (${termo}):`, erro instanceof Error ? erro.message : erro);
        }
    }
    return { novas, erros };
}
