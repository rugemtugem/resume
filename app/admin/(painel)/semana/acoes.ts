"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sessao";
import { gerarRelatorioSemana } from "@/lib/metricas/semana";

/** Gera ou atualiza o relatório da semana fechada agora, sem esperar o domingo de manhã. */
export async function acaoGerarRelatorioSemana(): Promise<void> {
    await exigirAdmin();
    await gerarRelatorioSemana({ salvar: true });
    revalidatePath("/admin/semana");
}
