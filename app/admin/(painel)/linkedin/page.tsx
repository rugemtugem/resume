import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin/sessao";

/**
 * A tela do LinkedIn agora é uma página da Agenda. A volta da autorização do LinkedIn chega aqui com ?r=...
 * e é repassada, para a página mostrar o resultado no cartão da conta.
 */
export default async function LinkedinPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
    await exigirAdmin();
    const { r } = await searchParams;
    redirect(r && /^[a-z]{1,20}$/.test(r) ? `/admin/agenda/linkedin?r=${r}#conta` : "/admin/agenda/linkedin");
}
