import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin/sessao";

/** A tela do Instagram foi para dentro da Agenda. O endereço antigo leva para a fila de lá. */
export default async function InstagramPage({ searchParams }: { searchParams: Promise<{ abrir?: string }> }) {
    await exigirAdmin();
    const { abrir } = await searchParams;
    redirect(abrir && /^[a-z0-9-]{1,80}$/.test(abrir) ? `/admin/agenda?abrir=${abrir}#postagem-${abrir}` : "/admin/agenda#fila-instagram");
}
