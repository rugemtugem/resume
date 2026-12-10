"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sessao";
import { definirPausaDoInstagram } from "@/lib/canais";
import { impedimentoParaReligar } from "@/lib/canais/regras";
import { filaDoInstagram } from "@/lib/instagram/fila";

export interface Retorno {
    erro: string | null;
    ok: string | null;
}

/** Liga ou desliga a pausa do Instagram. Não desliga com item vencido na fila: ele sairia na verificação seguinte. */
export async function acaoPausarInstagram(_anterior: Retorno, dados: FormData): Promise<Retorno> {
    await exigirAdmin();
    const ligar = dados.get("pausa") === "ligar";
    if (!ligar) {
        const impedimento = impedimentoParaReligar(filaDoInstagram(), Date.now());
        if (impedimento) return { erro: impedimento, ok: null };
    }
    try {
        definirPausaDoInstagram(ligar);
    } catch (e) {
        return { erro: e instanceof Error ? e.message : "Não foi possível gravar.", ok: null };
    }
    revalidatePath("/admin/agenda", "layout");
    return { erro: null, ok: ligar ? "Instagram pausado. Nada é agendado nem publicado lá." : "Pausa desligada. O Instagram volta a ser agendado e publicado." };
}
