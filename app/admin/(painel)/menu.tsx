"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, CalendarRange, ChartNoAxesColumn, Globe, House, Link2, Palette, SearchCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// A tela de um roteiro (/admin/social/...) é aberta a partir da Agenda, então marca a Agenda.
const ITENS: { href: string; nome: string; icone: LucideIcon; tambem?: string[] }[] = [
    { href: "/admin", nome: "Início", icone: House },
    { href: "/admin/agenda", nome: "Agenda", icone: CalendarCheck, tambem: ["/admin/social", "/admin/instagram", "/admin/linkedin"] },
    { href: "/admin/metricas", nome: "Métricas", icone: ChartNoAxesColumn },
    { href: "/admin/semana", nome: "Semana", icone: CalendarRange },
    { href: "/admin/links", nome: "Links", icone: Link2 },
    { href: "/admin/indexacao", nome: "Indexação", icone: SearchCheck },
];
const FORA: { href: string; nome: string; icone: LucideIcon }[] = [
    { href: "/a-marca", nome: "Guia de marca", icone: Palette },
    { href: "/", nome: "Ver o site", icone: Globe },
];

const base =
    "flex items-center gap-3 min-h-11 px-3 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)]";

/**
 * Menu do painel. No computador fica na lateral; no celular vira uma faixa que rola para o lado.
 * A tela atual é marcada com cor, fundo e aria-current.
 */
export function MenuDoPainel() {
    const caminho = usePathname() || "";
    const atual = (item: (typeof ITENS)[number]) =>
        item.href === "/admin" ? caminho === "/admin" : caminho === item.href || caminho.startsWith(`${item.href}/`) || Boolean(item.tambem?.some((t) => caminho.startsWith(t)));

    return (
        <nav aria-label="Painel" className="flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-visible lg:h-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {ITENS.map((item) => {
                const Icone = item.icone;
                const aqui = atual(item);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={aqui ? "page" : undefined}
                        className={`${base} ${aqui ? "bg-[var(--primary-color)]/10 text-[var(--primary-color)]" : "text-[var(--text-secondary)] hover:bg-[var(--border-color)]/50 hover:text-[var(--text-primary)]"}`}
                    >
                        <Icone aria-hidden="true" focusable="false" className="h-5 w-5 shrink-0" />
                        {item.nome}
                    </Link>
                );
            })}
            <span className="hidden lg:block lg:mt-auto lg:pt-3 lg:border-t lg:border-[var(--border-color)]" aria-hidden="true" />
            {FORA.map((item) => {
                const Icone = item.icone;
                return (
                    <Link key={item.href} href={item.href} className={`${base} font-normal text-[var(--text-secondary)] hover:bg-[var(--border-color)]/50 hover:text-[var(--text-primary)]`}>
                        <Icone aria-hidden="true" focusable="false" className="h-5 w-5 shrink-0" />
                        {item.nome}
                    </Link>
                );
            })}
        </nav>
    );
}
