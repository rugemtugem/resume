import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin/sessao";

/**
 * A tela do LinkedIn foi para dentro da Agenda. A volta da autorização do LinkedIn chega aqui com ?r=...
 * e é repassada, para a Agenda mostrar o resultado no cartão da conta.
 */
export default async function LinkedinPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
    await exigirAdmin();
    const { r } = await searchParams;
    redirect(r && /^[a-z]{1,20}$/.test(r) ? `/admin/agenda?r=${r}#contas` : "/admin/agenda#fila-linkedin");
}
