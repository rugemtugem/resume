"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sessao";
import { apagarLink, guardarLink } from "@/lib/links";
import { limparCodigo, problemasDoLink } from "@/lib/links/regras";

export interface Retorno {
    erro: string | null;
    ok: string | null;
}

const utm = (valor: FormDataEntryValue | null) => String(valor || "").trim().toLowerCase();

/** Cria um link ou salva a edição de um que já existe (campo "anterior" com o código antigo). */
export async function acaoGuardarLink(_anterior: Retorno, dados: FormData): Promise<Retorno> {
    await exigirAdmin();
    const titulo = String(dados.get("titulo") || "").trim().slice(0, 80);
    const link = {
        // Código em branco sai do nome: "Bio: casos de clientes" vira "bio-casos-de-clientes".
        codigo: limparCodigo(String(dados.get("codigo") || "") || titulo),
        titulo,
        destino: String(dados.get("destino") || "").trim(),
        utm_source: utm(dados.get("utm_source")),
        utm_medium: utm(dados.get("utm_medium")),
        utm_campaign: utm(dados.get("utm_campaign")),
    };
    const problemas = problemasDoLink(link);
    if (problemas.length > 0) return { erro: problemas.join(" "), ok: null };
    const anterior = String(dados.get("anterior") || "");
    try {
        guardarLink(link, anterior);
    } catch (e) {
        return { erro: e instanceof Error ? e.message : "Não foi possível guardar o link.", ok: null };
    }
    revalidatePath("/admin/links");
    revalidatePath("/admin");
    return { erro: null, ok: anterior ? "Link atualizado." : `Link criado: rugemtugem.dev/r/${link.codigo}` };
}

export async function acaoApagarLink(dados: FormData): Promise<void> {
    await exigirAdmin();
    apagarLink(String(dados.get("codigo") || ""));
    revalidatePath("/admin/links");
    revalidatePath("/admin");
}
