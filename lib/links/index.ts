import { banco } from "@/lib/db";
import { diaDeBrasilia } from "@/lib/social/story";
import { LINKS_INICIAIS } from "./regras";
import type { LinkCurto } from "./regras";

export interface LinkComCliques extends LinkCurto {
    criado_em: string;
    cliques: number;
    cliques30: number;
}

let semeado = false;
/** Na primeira vez, cadastra os links da bio e dos destaques. Depois disso, quem manda é o painel. */
function semear(): void {
    const db = banco();
    if (!db || semeado) return;
    semeado = true;
    if (db.prepare("SELECT valor FROM config WHERE chave = 'links_iniciais'").get()) return;
    const inserir = db.prepare("INSERT OR IGNORE INTO link_curto (codigo, titulo, destino, utm_source, utm_medium, utm_campaign, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const agora = new Date().toISOString();
    for (const l of LINKS_INICIAIS) inserir.run(l.codigo, l.titulo, l.destino, l.utm_source, l.utm_medium, l.utm_campaign, agora);
    db.prepare("INSERT OR REPLACE INTO config (chave, valor) VALUES ('links_iniciais', ?)").run(agora);
}

export function linkPorCodigo(codigo: string): LinkCurto | null {
    semear();
    return (banco()?.prepare("SELECT codigo, titulo, destino, utm_source, utm_medium, utm_campaign FROM link_curto WHERE codigo = ?").get(codigo) as LinkCurto | undefined) ?? null;
}

export function todosOsLinks(): LinkComCliques[] {
    semear();
    const desde = diaDeBrasilia(new Date(Date.now() - 29 * 86400e3));
    return (
        (banco()
            ?.prepare(
                `SELECT l.codigo, l.titulo, l.destino, l.utm_source, l.utm_medium, l.utm_campaign, l.criado_em,
                        COALESCE((SELECT SUM(cliques) FROM link_clique c WHERE c.codigo = l.codigo), 0) AS cliques,
                        COALESCE((SELECT SUM(cliques) FROM link_clique c WHERE c.codigo = l.codigo AND c.dia >= ?), 0) AS cliques30
                 FROM link_curto l ORDER BY l.criado_em DESC, l.codigo`,
            )
            .all(desde) as LinkComCliques[] | undefined) ?? []
    );
}

/** Cria ou altera. Com "anterior", o código pode mudar e os cliques acompanham. */
export function guardarLink(link: LinkCurto, anterior = ""): void {
    const db = banco();
    if (!db) throw new Error("Banco indisponível.");
    semear();
    const troca = db.transaction(() => {
        if (anterior && anterior !== link.codigo) {
            if (db.prepare("SELECT 1 FROM link_curto WHERE codigo = ?").get(link.codigo)) throw new Error(`Já existe um link com o código ${link.codigo}.`);
            db.prepare("UPDATE link_curto SET codigo = ? WHERE codigo = ?").run(link.codigo, anterior);
            db.prepare("UPDATE link_clique SET codigo = ? WHERE codigo = ?").run(link.codigo, anterior);
        } else if (!anterior && db.prepare("SELECT 1 FROM link_curto WHERE codigo = ?").get(link.codigo)) {
            throw new Error(`Já existe um link com o código ${link.codigo}.`);
        }
        db.prepare(
            `INSERT INTO link_curto (codigo, titulo, destino, utm_source, utm_medium, utm_campaign, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(codigo) DO UPDATE SET titulo = excluded.titulo, destino = excluded.destino, utm_source = excluded.utm_source, utm_medium = excluded.utm_medium, utm_campaign = excluded.utm_campaign`,
        ).run(link.codigo, link.titulo.trim(), link.destino, link.utm_source, link.utm_medium, link.utm_campaign, new Date().toISOString());
    });
    troca();
}

export function apagarLink(codigo: string): void {
    const db = banco();
    if (!db) return;
    db.prepare("DELETE FROM link_curto WHERE codigo = ?").run(codigo);
    db.prepare("DELETE FROM link_clique WHERE codigo = ?").run(codigo);
}

/** Soma um clique no dia. Guarda só a contagem: sem IP, sem cookie, nada que identifique a pessoa. */
export function contarClique(codigo: string): void {
    banco()?.prepare("INSERT INTO link_clique (dia, codigo, cliques) VALUES (?, ?, 1) ON CONFLICT(dia, codigo) DO UPDATE SET cliques = cliques + 1").run(diaDeBrasilia(), codigo);
}
