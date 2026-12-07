import { lerConsentimento } from "@/lib/consent";
import { pixelPodeCarregar } from "@/lib/meta-pixel-regras";

// O ID vem do ambiente. Vazio, o pixel não existe: nem script, nem evento.
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim();

declare global {
    interface Window {
        fbq?: (...args: unknown[]) => void;
    }
}

/** Evento padrão da Meta (Lead, Contact). Sem ID, sem aceite ou no painel, não faz nada. */
export function trackMeta(evento: "Lead" | "Contact", parametros: Record<string, string> = {}): void {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return;
    if (!pixelPodeCarregar(META_PIXEL_ID, lerConsentimento(), window.location.pathname)) return;
    window.fbq("track", evento, parametros);
}
