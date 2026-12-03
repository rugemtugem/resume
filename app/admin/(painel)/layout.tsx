import Image from "next/image";
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin/sessao";
import { acaoSair } from "./acoes";
import { MenuDoPainel } from "./menu";

export const metadata = { title: "Painel | Rugemtugem", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Moldura do painel: barra de topo na cor noite da marca, menu lateral e o conteúdo ao lado. */
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
    await exigirAdmin();

    return (
        <div className="min-h-dvh">
            <header className="sticky top-0 z-40 h-14 bg-[#1a202c] text-[#f7fafc] border-b border-[#2d3748]">
                <div className="h-full px-4 md:px-6 flex items-center justify-between gap-4">
                    <Link href="/admin" className="flex items-center gap-3 min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8a5b]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                            <Image src="/images/logo-nova.png" alt="" width={24} height={28} className="h-7 w-auto" />
                        </span>
                        <span className="font-extrabold tracking-tight">Rugemtugem</span>
                        <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2d3748] border border-[#4a5568] text-[#cbd5e0]">Painel</span>
                    </Link>
                    <form action={acaoSair}>
                        <button type="submit" className="min-h-10 px-4 rounded-lg border border-[#4a5568] text-sm font-semibold hover:border-[#ff8a5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8a5b]">
                            Sair
                        </button>
                    </form>
                </div>
            </header>
            <div className="lg:flex">
                <aside className="lg:w-60 lg:shrink-0 lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <MenuDoPainel />
                </aside>
                <main className="flex-1 min-w-0 px-4 md:px-8 py-8">
                    <div className="max-w-6xl">{children}</div>
                </main>
            </div>
        </div>
    );
}
