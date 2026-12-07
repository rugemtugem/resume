"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { EVENTO_CONSENTIMENTO, lerConsentimento, type Consentimento } from "@/lib/consent";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import { pixelPodeCarregar } from "@/lib/meta-pixel-regras";

/**
 * Pixel da Meta. Desligado enquanto NEXT_PUBLIC_META_PIXEL_ID estiver vazio,
 * e mesmo com ID só carrega depois do aceite no aviso de cookies.
 */
export function MetaPixelLoader() {
    const pathname = usePathname();
    const [consentimento, setConsentimento] = useState<Consentimento | null>(null);

    useEffect(() => {
        const atualizar = () => setConsentimento(lerConsentimento());
        atualizar();
        window.addEventListener(EVENTO_CONSENTIMENTO, atualizar);
        return () => window.removeEventListener(EVENTO_CONSENTIMENTO, atualizar);
    }, []);

    const ligado = pixelPodeCarregar(META_PIXEL_ID, consentimento, pathname);
    const ultimaPagina = useRef<string | null>(null);

    // A primeira visita já sai no script. Troca de página no navegador não recarrega nada: avisa a Meta na mão.
    useEffect(() => {
        if (!ligado) return;
        if (ultimaPagina.current === null) {
            ultimaPagina.current = pathname;
            return;
        }
        if (ultimaPagina.current !== pathname) {
            ultimaPagina.current = pathname;
            window.fbq?.("track", "PageView");
        }
    }, [pathname, ligado]);

    if (!ligado) return null;

    return (
        <Script id="meta-pixel" strategy="afterInteractive">
            {`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
          n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
          document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
        </Script>
    );
}
