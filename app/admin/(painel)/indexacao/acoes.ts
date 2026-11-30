"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin/sessao";
import { atualizarIndexacao } from "@/lib/seo/indexacao";

/** Consulta o Google de novo para todas as páginas do sitemap. */
export async function acaoAtualizarIndexacao(): Promise<void> {
    await exigirAdmin();
    await atualizarIndexacao(true);
    revalidatePath("/admin/indexacao");
    revalidatePath("/admin");
}
