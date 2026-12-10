import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin/sessao";

/** A tela do Instagram agora é uma página da Agenda. O endereço antigo leva para lá, com a linha aberta se veio uma. */
export default async function InstagramPage({ searchParams }: { searchParams: Promise<{ abrir?: string }> }) {
    await exigirAdmin();
    const { abrir } = await searchParams;
    redirect(abrir && /^[a-z0-9-]{1,80}$/.test(abrir) ? `/admin/agenda/instagram?abrir=${abrir}#roteiro-${abrir}` : "/admin/agenda/instagram");
}
